import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ListError, type OpenList } from "../../../src/data/types";
import {
  PhotoSource,
  PhotoFileError,
  photoErrorOf,
} from "../../../src/ui/trunk/photo";
import { texts } from "../../../src/ui/trunk/texts";

describe("PhotoSource", () => {
  const open = new Set<string>();
  let count = 0;
  const urls = {
    createObjectURL: () => {
      const url = `blob:${++count}`;
      open.add(url);
      return url;
    },
    revokeObjectURL: (url: string) => void open.delete(url),
  };
  const photo = vi.fn<(id: string) => Promise<Blob | null>>();
  const list = { photo } as unknown as OpenList;
  const source = () => new PhotoSource(() => undefined, urls);

  beforeEach(() => {
    vi.useFakeTimers();
    open.clear();
    photo.mockReset().mockResolvedValue(new Blob(["x"]));
  });
  afterEach(() => vi.useRealTimers());

  it("keeps one address, and frees it with the photo", async () => {
    const it = source();
    it.show(list, "1");
    expect(it.state.kind).toBe("coming");
    await vi.advanceTimersByTimeAsync(0);
    it.show(list, "1");
    expect(photo).toHaveBeenCalledTimes(1);
    expect(it.state.kind).toBe("ready");
    it.show(list, "2");
    await vi.advanceTimersByTimeAsync(0);
    expect(open.size).toBe(1);
    it.stop();
    expect(open.size).toBe(0);
    expect(it.state.kind).toBe("none");
  });

  it("ignores a photo that arrives after the next one", async () => {
    let arrive: (blob: Blob) => void = () => undefined;
    photo.mockReturnValueOnce(new Promise((resolve) => (arrive = resolve)));
    const it = source();
    it.show(list, "slow");
    it.show(list, "2");
    await vi.advanceTimersByTimeAsync(0);
    const { state } = it;
    arrive(new Blob(["old"]));
    await vi.advanceTimersByTimeAsync(0);
    expect(it.state).toBe(state);
    expect(open.size).toBe(1);
  });

  it("asks again until the photo is there, then says it is late", async () => {
    photo.mockResolvedValue(null).mockRejectedValueOnce(new Error("lost"));
    const it = source();
    it.show(list, "1");
    await vi.advanceTimersByTimeAsync(0);
    expect(it.state).toEqual({ kind: "coming", isLate: false });
    await vi.advanceTimersByTimeAsync(6_000);
    expect(it.state).toEqual({ kind: "coming", isLate: true });
    photo.mockResolvedValue(new Blob(["x"]));
    it.retry();
    await vi.advanceTimersByTimeAsync(0);
    expect(it.state.kind).toBe("ready");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("frees a photo that cannot be shown", async () => {
    const it = source();
    it.show(list, "1");
    await vi.advanceTimersByTimeAsync(0);
    if (it.state.kind === "ready") it.fail(it.state.url);
    expect(it.state.kind).toBe("unreadable");
    expect(open.size).toBe(0);
  });
});

it("says what went wrong with a photo", () => {
  expect(photoErrorOf(new PhotoFileError("tooLarge"))).toBe("tooLarge");
  expect(photoErrorOf(new ListError("invalid"))).toBe("unreadable");
  expect(photoErrorOf(new ListError("refused"))).toBe("refused");
  expect(photoErrorOf(new ListError("disconnected"))).toBe("notSent");
  expect(photoErrorOf(new Error("?"))).toBe("notSent");
});

it("has the same texts, with the same values, in both languages", () => {
  const values = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  expect(Object.keys(texts.en)).toEqual(Object.keys(texts.fr));
  for (const [key, text] of Object.entries(texts.fr)) {
    expect(key).toMatch(/^trunk/);
    expect(values(texts.en[key as keyof typeof texts.en]), key).toEqual(
      values(text),
    );
  }
});

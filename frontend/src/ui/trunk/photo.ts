// The photo on its way to the screen, and from the camera to the list.
import type { OpenList } from "../../data/types";
import { ListError } from "../../data/types";

export type PhotoState =
  | { readonly kind: "none" }
  /** Another device sent its row before its content, or it is being read. */
  | { readonly kind: "coming"; readonly isLate: boolean }
  | { readonly kind: "ready"; readonly url: string }
  | { readonly kind: "unreadable" };

interface Urls {
  createObjectURL(blob: Blob): string;
  revokeObjectURL(url: string): void;
}

const RETRIES = [2_000, 4_000, 8_000, 15_000, 30_000];
const NONE: PhotoState = { kind: "none" };

/** Loads one photo at a time, and frees the memory of the previous one. */
export class PhotoSource {
  private current: PhotoState = NONE;
  private list: OpenList | null = null;
  private id: string | null = null;
  private attempt = 0;
  private isLoading = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly onChange: () => void,
    private readonly urls: Urls = URL,
  ) {}

  get state(): PhotoState {
    return this.current;
  }

  /** Safe to call at each change: does nothing if the photo is the same. */
  show(list: OpenList | null, id: string | null): void {
    if (list === this.list && id === this.id) return;
    this.release();
    this.list = list;
    this.id = id;
    this.attempt = 0;
    this.isLoading = false;
    this.set(id === null ? NONE : { kind: "coming", isLate: false });
    if (id !== null) void this.load();
  }

  /** Something changed: the photo may have arrived. */
  retry(): void {
    if (this.current.kind === "coming" && !this.isLoading) void this.load();
  }

  /** The browser cannot show what was received. */
  fail(url: string): void {
    if (this.current.kind !== "ready" || this.current.url !== url) return;
    this.release();
    this.set({ kind: "unreadable" });
  }

  stop(): void {
    this.show(null, null);
  }

  private async load(): Promise<void> {
    const { list, id } = this;
    if (!list || id === null) return;
    clearTimeout(this.timer);
    this.isLoading = true;
    // Lost or refused: the same as not there yet.
    const blob = await list.photo(id).catch(() => null);
    if (list !== this.list || id !== this.id) return;
    this.isLoading = false;
    if (blob) {
      this.set({ kind: "ready", url: this.urls.createObjectURL(blob) });
      return;
    }
    const wait = RETRIES[Math.min(this.attempt, RETRIES.length - 1)];
    this.attempt += 1;
    this.set({ kind: "coming", isLate: this.attempt > 2 });
    this.timer = setTimeout(() => void this.load(), wait);
  }

  private release(): void {
    clearTimeout(this.timer);
    if (this.current.kind === "ready")
      this.urls.revokeObjectURL(this.current.url);
  }

  private set(state: PhotoState): void {
    this.current = state;
    this.onChange();
  }
}

const MAX_FILE_BYTES = 50 * 1024 * 1024;

export type PhotoError = "tooLarge" | "unreadable" | "refused" | "notSent";

/** Refused before it is sent: the list makes a light copy of all the others. */
export class PhotoFileError extends Error {
  constructor(readonly code: "tooLarge" | "unreadable") {
    super(code);
  }
}

/** Fails early, before any question, if the browser cannot read this file. */
export async function checkPhoto(file: Blob, address: string): Promise<void> {
  if (file.size > MAX_FILE_BYTES) throw new PhotoFileError("tooLarge");
  const image = new Image();
  image.src = address;
  try {
    await image.decode();
  } catch {
    throw new PhotoFileError("unreadable");
  }
}

export function photoErrorOf(error: unknown): PhotoError {
  if (error instanceof PhotoFileError) return error.code;
  if (!(error instanceof ListError)) return "notSent";
  switch (error.code) {
    case "invalid":
      return "unreadable";
    case "refused":
    case "access_lost":
    case "too_many":
      return "refused";
    default:
      return "notSent";
  }
}

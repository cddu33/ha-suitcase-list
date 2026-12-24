// The commands of the integration, over the connection that Home Assistant opened.
import type { ErrorCode } from "./types";
import { ListError } from "./types";

/** Only what is used of the connection of Home Assistant. */
export interface Connection {
  readonly connected?: boolean;
  sendMessagePromise(message: Message): Promise<unknown>;
  subscribeMessage(
    callback: (event: unknown) => void,
    message: Message,
    options: { resubscribe: boolean },
  ): Promise<() => Promise<unknown>>;
  addEventListener(name: ConnectionEvent, callback: () => void): void;
  removeEventListener(name: ConnectionEvent, callback: () => void): void;
}

type ConnectionEvent = "ready" | "disconnected";
type Message = Record<string, unknown> & { type: string };

/** A connection can be lost long before the browser says so. */
const ANSWER_LIMIT = 30_000;

/** What `sendMessagePromise` rejects with when the connection is lost. */
const CONNECTION_LOST = 3;

export function toListError(error: unknown): ListError {
  return error instanceof ListError ? error : new ListError(codeOf(error));
}

function codeOf(error: unknown): ErrorCode {
  if (error === CONNECTION_LOST) return "disconnected";
  if (typeof error !== "object" || error === null) return "unknown";
  // The connection wraps its own errors once more.
  if ("error" in error) return codeOf(error.error);
  const { code, message } = error as { code?: unknown; message?: unknown };
  switch (code) {
    // The last two: Home Assistant is starting.
    case CONNECTION_LOST:
    case "not_loaded":
    case "unknown_command":
      return "disconnected";
    case "unauthorized":
      return "access_lost";
    case "invalid_format":
      return "invalid";
    case "refused": {
      const reason = typeof message === "string" ? message : "";
      if (reason.includes("too many")) return "too_many";
      return reason === "wrong name" ? "invalid" : "refused";
    }
    default:
      return "unknown";
  }
}

/** The connection while something is open. */
export class Remote {
  #isUp = true;
  #isClosed = true;
  readonly #waiting = new Set<(error: ListError) => void>();

  constructor(
    private readonly connection: Connection,
    private readonly onReady: () => void,
    private readonly onDrop: () => void,
  ) {}

  get isUp(): boolean {
    return this.#isUp;
  }

  open(): void {
    if (!this.#isClosed) return;
    this.#isClosed = false;
    this.#isUp = this.connection.connected !== false;
    this.connection.addEventListener("ready", this.#ready);
    this.connection.addEventListener("disconnected", this.#drop);
  }

  /** What was already asked can still be answered. */
  close(): void {
    this.#isClosed = true;
    this.connection.removeEventListener("ready", this.#ready);
    this.connection.removeEventListener("disconnected", this.#drop);
  }

  #ready = (): void => {
    this.#isUp = true;
    this.onReady();
  };

  #drop = (): void => {
    this.#isUp = false;
    // Nobody will answer them: do not wait for the limit.
    for (const fail of this.#waiting) fail(new ListError("disconnected"));
    this.#waiting.clear();
    this.onDrop();
  };

  call<T>(
    command: string,
    payload: Record<string, unknown> = {},
    limit = ANSWER_LIMIT,
  ): Promise<T> {
    return this.#limited(
      () =>
        this.connection.sendMessagePromise({
          type: `suitcase_list/${command}`,
          ...payload,
        }) as Promise<T>,
      limit,
    );
  }

  /** Not renewed by the connection, which would hide a refusal. */
  async subscribe(
    command: string,
    payload: Record<string, unknown>,
    onEvent: (event: unknown) => void,
  ): Promise<() => void> {
    let isWanted = true;
    const subscription = this.connection.subscribeMessage(
      (event) => {
        if (isWanted) onEvent(event);
      },
      { type: `suitcase_list/${command}`, ...payload },
      { resubscribe: false },
    );
    const stop = (): void => {
      isWanted = false;
      // The server already forgot it if the connection was lost.
      subscription.then((unsubscribe) => unsubscribe()).catch(() => undefined);
    };
    try {
      await this.#limited(() => subscription, ANSWER_LIMIT);
    } catch (error) {
      stop();
      throw error;
    }
    return stop;
  }

  #limited<T>(action: () => Promise<T>, limit: number): Promise<T> {
    if (!this.#isUp) return Promise.reject(new ListError("disconnected"));
    return new Promise<T>((resolve, reject) => {
      const fail = (error: unknown): void => {
        clearTimeout(timer);
        this.#waiting.delete(fail);
        reject(toListError(error));
      };
      const timer = setTimeout(
        () => fail(new ListError("disconnected")),
        limit,
      );
      this.#waiting.add(fail);
      action().then((answer) => {
        clearTimeout(timer);
        this.#waiting.delete(fail);
        resolve(answer);
      }, fail);
    });
  }
}

import type { ReactiveController, ReactiveControllerHost } from "lit";

/** Renders its host again when the given object, such as the list, changes. */
export class Watcher implements ReactiveController {
  private heard: EventTarget | undefined;
  private readonly onChange = () => this.host.requestUpdate();

  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly wanted: () => EventTarget | undefined,
  ) {
    host.addController(this);
  }

  hostUpdate(): void {
    this.listen(this.wanted());
  }

  hostConnected(): void {
    this.listen(this.wanted());
  }

  hostDisconnected(): void {
    this.listen(undefined);
  }

  private listen(target: EventTarget | undefined): void {
    if (target === this.heard) return;
    for (const type of ["change", "status"]) {
      this.heard?.removeEventListener(type, this.onChange);
      target?.addEventListener(type, this.onChange);
    }
    this.heard = target;
  }
}

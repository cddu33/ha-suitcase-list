import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { OpenList } from "../../data/types";

/** Renders again when the open list changes. */
export class ListWatcher implements ReactiveController {
  private listened: OpenList | undefined;
  private readonly onChange = () => this.host.requestUpdate();

  constructor(
    private readonly host: ReactiveControllerHost & {
      list?: OpenList | undefined;
    },
  ) {
    host.addController(this);
  }

  hostUpdate(): void {
    this.listen(this.host.list);
  }

  hostConnected(): void {
    this.listen(this.host.list);
  }

  hostDisconnected(): void {
    this.listen(undefined);
  }

  private listen(list: OpenList | undefined): void {
    if (list === this.listened) return;
    for (const type of ["change", "status"]) {
      this.listened?.removeEventListener(type, this.onChange);
      list?.addEventListener(type, this.onChange);
    }
    this.listened = list;
  }
}

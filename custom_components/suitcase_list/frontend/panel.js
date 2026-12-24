// Panel of Home Assistant that shows the app in an iframe.
//
// The app has no access of its own: it asks this element, which uses the
// connection that Home Assistant already opened for the current user. The app
// finds it through `window.frameElement.valiseHost`.

// Page to open again: Home Assistant removes a panel left in the background.
let lastLocation = "";

// A notification opens the list of its reminder: `/suitcase-list?list=…`. Given once:
// the user can then open another list.
const takeRequestedList = () => {
  const url = new URL(window.location.href);
  const list = url.searchParams.get("list");
  if (list === null) return null;
  url.searchParams.delete("list");
  window.history.replaceState(window.history.state, "", url);
  return list;
};

class SuitcaseListPanel extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    this._show();
  }

  set panel(panel) {
    this._panel = panel;
    this._show();
  }

  // Set each time the address changes, also when the page is already open.
  set route(_) {
    if (this._frame && new URLSearchParams(window.location.search).has("list")) {
      this._reopen();
    }
  }

  set narrow(narrow) {
    if (this._narrow === narrow) return;
    this._narrow = narrow;
    this._layOut();
    this._narrowChanged?.(this._hasMenuButton());
  }

  connectedCallback() {
    this._layOut();
    this._show();
  }

  disconnectedCallback() {
    this._close();
  }

  // The connection of Home Assistant outlives the iframe: it must not call a page
  // that no longer exists.
  _close() {
    for (const stop of this._stops ?? []) stop();
    this._stops = undefined;
    this._frame?.remove();
    this._frame = undefined;
    this._narrowChanged = undefined;
  }

  // The pages of a list mean nothing in another one.
  _reopen() {
    this._close();
    lastLocation = "";
    this._show();
  }

  // Home Assistant gives no height to a panel, and tells it which edges are
  // under the bars of the phone. On a wide screen, the menu is on the left.
  _layOut() {
    const inset = (side) => `var(--safe-area-inset-${side}, 0px)`;
    this.style.cssText = `display:block;box-sizing:border-box;height:100vh;
      padding:${inset("top")} ${inset("right")} ${inset("bottom")}
        ${this._narrow ? inset("left") : "0px"};
      background:var(--app-header-background-color)`;
  }

  // Otherwise the menu is already on the screen.
  _hasMenuButton() {
    return Boolean(this._narrow) || this._hass.dockedSidebar === "always_hidden";
  }

  _show() {
    if (this._frame || !this.isConnected || !this._hass || !this._panel) return;
    const frame = document.createElement("iframe");
    frame.title = this._panel.title ?? "Suitcase List";
    frame.allow = "clipboard-read; clipboard-write";
    frame.style.cssText = "display:block;width:100%;height:100%;border:0";
    frame.valiseHost = this._host();
    frame.src = this._panel.config.app_url + lastLocation;
    this._frame = frame;
    this.replaceChildren(frame);
  }

  _host() {
    const connection = this._hass.connection;
    const stops = (this._stops = new Set());
    const requestedList = takeRequestedList();
    return {
      requestedList,
      reopen: () => this._reopen(),

      userId: this._hass.user.id,
      language: this._hass.language,
      timeZone: this._hass.config.time_zone,

      isConnected: () => connection.connected,

      // Always answers: {"result": …} or {"error": "code"}.
      call: async (message) => {
        try {
          const result = await connection.sendMessagePromise(
            JSON.parse(message)
          );
          return JSON.stringify({ result });
        } catch (error) {
          return JSON.stringify({ error: String(error?.code ?? "unknown") });
        }
      },

      // Calls `onEvent` now and after each change, with what the command sends.
      // The app subscribes again by itself after an interruption.
      subscribe: async (message, onEvent) => {
        let isOpen = this._stops === stops;
        const unsubscribe = await connection.subscribeMessage(
          (event) => {
            // The first one can arrive before the end of this call.
            if (isOpen && this._stops === stops) onEvent(JSON.stringify(event));
          },
          JSON.parse(message),
          { resubscribe: false }
        );
        // Fails if the connection is lost: there is nothing left to stop.
        const stop = () => {
          if (!stops.delete(stop)) return;
          isOpen = false;
          void Promise.resolve(unsubscribe()).catch(() => {});
        };
        stops.add(stop);
        // The iframe was closed in the meantime.
        if (this._stops !== stops) stop();
        return stop;
      },

      // Starts the download of a list from the main page, as the backups
      // of Home Assistant: its mobile app does not take a file made by a page.
      // Answers like `call`.
      exportData: async (listId) => {
        try {
          const { path } = await connection.sendMessagePromise({
            type: "auth/sign_path",
            path: `/api/suitcase_list/export?list_id=${encodeURIComponent(listId)}`,
          });
          const link = document.createElement("a");
          link.href = path;
          link.target = "_blank";
          link.download = "";
          link.style.display = "none";
          document.body.append(link);
          link.click();
          link.remove();
          return JSON.stringify({ result: true });
        } catch (error) {
          return JSON.stringify({ error: String(error?.code ?? "unknown") });
        }
      },

      onConnection: (listener) => {
        const onReady = () => listener(true);
        const onLost = () => listener(false);
        connection.addEventListener("ready", onReady);
        connection.addEventListener("disconnected", onLost);
        stops.add(() => {
          connection.removeEventListener("ready", onReady);
          connection.removeEventListener("disconnected", onLost);
        });
      },

      hasMenuButton: () => this._hasMenuButton(),
      onMenuButton: (listener) => {
        this._narrowChanged = listener;
      },
      toggleMenu: () =>
        this.dispatchEvent(
          new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true })
        ),

      rememberLocation: (path) => {
        lastLocation = `#${path}`;
      },
    };
  }
}

customElements.get("suitcase-list-panel") ??
  customElements.define("suitcase-list-panel", SuitcaseListPanel);

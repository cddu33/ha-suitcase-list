// Panel of Home Assistant that shows the app in an iframe.
//
// The app has no access of its own: it asks this element, which uses the
// connection that Home Assistant already opened for the current user. The app
// finds it through `window.frameElement.valiseHost`.

// Page to open again: Home Assistant removes a panel left in the background.
let lastLocation = "";

class SuitcaseListPanel extends HTMLElement {
  set hass(hass) {
    this._hass = hass;
    this._show();
  }

  set panel(panel) {
    this._panel = panel;
    this._show();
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
    this._frame?.remove();
    this._frame = undefined;
    this._narrowChanged = undefined;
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
    return {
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

      // Calls `onState` now and after each change. The app subscribes again by
      // itself after an interruption.
      subscribe: async (onState) => {
        const stop = await connection.subscribeMessage(
          (state) => onState(JSON.stringify(state)),
          { type: "suitcase_list/subscribe" },
          { resubscribe: false }
        );
        // Fails if the connection is lost: there is nothing left to stop.
        return () => void Promise.resolve(stop()).catch(() => {});
      },

      // Starts the download of all the lists from the main page, as the backups
      // of Home Assistant: its mobile app does not take a file made by a page.
      // Answers like `call`.
      exportData: async () => {
        try {
          const { path } = await connection.sendMessagePromise({
            type: "auth/sign_path",
            path: "/api/suitcase_list/export",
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
        connection.addEventListener("ready", () => listener(true));
        connection.addEventListener("disconnected", () => listener(false));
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

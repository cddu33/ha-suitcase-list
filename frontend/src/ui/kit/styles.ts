import { css } from "lit";

/** Shared by all the screens: rows, fields, and the plain replacements of ha.ts. */
export const styles = css`
  :host {
    display: block;
    color: var(--primary-text-color);
    font-size: var(--ha-font-size-m, 14px);
    line-height: var(--ha-line-height-normal, 1.6);
    --gap: var(--ha-space-4, 16px);
  }
  * {
    box-sizing: border-box;
  }
  [hidden] {
    display: none !important;
  }
  .icon {
    width: 24px;
    height: 24px;
    flex: none;
    fill: currentColor;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  h2,
  h3 {
    margin: 0;
    font-size: var(--ha-font-size-l, 16px);
    font-weight: var(--ha-font-weight-medium, 500);
  }
  p {
    margin: 0;
  }
  small,
  .secondary {
    color: var(--secondary-text-color);
    font-size: var(--ha-font-size-m, 14px);
  }
  .strong {
    color: var(--primary-color);
    font-weight: var(--ha-font-weight-medium, 500);
  }
  .warn {
    color: var(--warning-color);
    font-weight: var(--ha-font-weight-medium, 500);
  }

  /* The page */
  .page {
    display: flex;
    flex-direction: column;
    gap: var(--gap);
    width: 100%;
    max-width: 1040px;
    margin: 0 auto;
    padding: var(--gap) var(--gap) 96px;
  }
  .page.thin {
    max-width: 640px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
    gap: var(--gap);
  }
  .section-title {
    padding: var(--ha-space-2, 8px) var(--ha-space-1, 4px) 0;
  }
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ha-space-3, 12px);
    padding: 48px 24px;
    text-align: center;
  }
  .empty > .icon {
    width: 48px;
    height: 48px;
    color: var(--secondary-text-color);
  }
  .add {
    position: fixed;
    z-index: 1;
    inset-inline-end: calc(16px + var(--safe-area-inset-right, 0px));
    bottom: calc(16px + var(--sl-bottom, 0px));
    --ha-button-height: 48px;
    --ha-button-box-shadow: var(--ha-box-shadow-l, 0 4px 12px #0004);
  }

  /* Rows */
  .card,
  ha-card {
    display: block;
    overflow: hidden;
  }
  .card {
    border: 1px solid var(--divider-color);
    border-radius: var(--ha-card-border-radius, 12px);
    background: var(--card-background-color, #fff);
  }
  .rows {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .row {
    display: flex;
    align-items: center;
    min-height: 56px;
    padding-inline-end: var(--ha-space-2, 8px);
  }
  .rows > .row + .row {
    border-top: 1px solid var(--divider-color);
  }
  .main {
    display: flex;
    flex: 1;
    align-items: center;
    gap: var(--gap);
    min-width: 0;
    min-height: 56px;
    padding: 10px var(--gap);
    border: none;
    color: inherit;
    background: none;
    font: inherit;
    text-align: start;
    text-decoration: none;
  }
  a.main,
  button.main {
    cursor: pointer;
  }
  .check-space {
    display: flex;
    justify-content: center;
    width: 40px;
    margin-inline-start: var(--ha-space-2, 8px);
  }
  .check-space + .main {
    padding-inline-start: var(--ha-space-2, 8px);
  }
  a.main:hover,
  button.main:hover {
    background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.04);
  }
  :is(a, button, summary):focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: -2px;
  }
  .text {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .name {
    font-size: var(--ha-font-size-l, 16px);
  }
  .badge {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .bar {
    height: 6px;
    margin-top: 6px;
    border-radius: 3px;
    overflow: hidden;
    background: color-mix(
      in srgb,
      var(--secondary-text-color) 25%,
      transparent
    );
  }
  .bar > div {
    height: 100%;
    border-radius: 3px;
    background: var(--primary-color);
  }
  /* At the top of the page of a suitcase or of an item. */
  .head {
    display: flex;
    align-items: center;
    gap: var(--gap);
    padding: var(--gap) 4px var(--gap) var(--gap);
  }
  /* A menu goes out of its card. */
  .menu-card {
    overflow: visible;
  }
  .muted {
    color: var(--secondary-text-color);
  }

  /* Forms */
  .form {
    display: flex;
    flex-direction: column;
    gap: var(--gap);
    /* Room for the outline of the focused field. */
    padding-top: 2px;
  }
  .footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: var(--ha-space-2, 8px);
    width: 100%;
  }
  .footer .far {
    margin-inline-end: auto;
  }
  ha-filter-chip {
    --selected: color-mix(in srgb, var(--primary-color) 22%, transparent);
    --ha-filter-chip-selected-container-color: var(--selected);
    /* Its name in Home Assistant 2026.10. */
    --md-filter-chip-selected-container-color: var(--selected);
  }
  ha-filter-chip[selected] {
    --ha-chip-label-color: var(--primary-color);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ha-space-2, 8px);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .field input,
  .field select {
    width: 100%;
    min-height: 48px;
    padding: 0 12px;
    border: 1px solid var(--ha-color-border-neutral-normal, #888);
    border-radius: var(--ha-border-radius-md, 8px);
    color: inherit;
    background: var(--card-background-color, #fff);
    font: inherit;
    font-size: 16px;
    color-scheme: light dark;
  }
  .error {
    color: var(--error-color);
  }
  .toggle {
    display: flex;
    justify-content: flex-start;
    /* Its width would otherwise follow its text, and the form center it. */
    width: 100%;
    align-items: center;
    min-height: 48px;
  }
  /* Home Assistant 2026.10 only leaves room for one line. */
  ha-switch.toggle::part(base) {
    height: auto;
  }
  .toggle-text {
    display: flex;
    flex: 1;
    text-align: start;
    flex-direction: column;
  }
  .line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap);
    min-height: 48px;
  }

  /* Only where Home Assistant has no element */
  .button,
  .chip,
  .icon-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 16px;
    border: 1px solid transparent;
    border-radius: 20px;
    color: var(--primary-color);
    background: none;
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }
  .button.accent,
  .chip[aria-pressed="true"] {
    color: var(--text-primary-color, #fff);
    background: var(--primary-color);
  }
  .button.outlined,
  .chip {
    border-color: var(--divider-color);
  }
  .button.danger {
    color: var(--error-color);
  }
  .icon-button {
    width: 48px;
    height: 48px;
    padding: 0;
    color: inherit;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 40px;
  }
  .check input {
    width: 20px;
    height: 20px;
    accent-color: var(--primary-color);
  }
  .menu {
    position: relative;
  }
  .menu summary {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    list-style: none;
    cursor: pointer;
  }
  .menu-items {
    position: absolute;
    z-index: 3;
    inset-inline-end: 0;
    min-width: 200px;
    border: 1px solid var(--divider-color);
    border-radius: 12px;
    background: var(--card-background-color, #fff);
  }
  .menu-items button {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 48px;
    padding: 0 16px;
    border: none;
    color: inherit;
    background: none;
    font: inherit;
  }
  .alert {
    padding: 12px 16px;
    border-inline-start: 4px solid var(--warning-color);
    background: var(--card-background-color, #fff);
  }
`;

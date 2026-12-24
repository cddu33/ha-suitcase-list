// The elements of Home Assistant that the page uses, each with a plain replacement.
//
// Home Assistant does not promise them to a panel: which ones exist, and when,
// changes between its versions. Everything else of the page goes through here.
import { html, nothing, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { icons, type IconName } from "./icons";

const USED = [
  "ha-menu-button",
  "ha-card",
  "ha-button",
  "ha-icon-button",
  "ha-svg-icon",
  "ha-adaptive-dialog",
  "ha-input",
  "ha-input-search",
  "ha-select",
  "ha-checkbox",
  "ha-switch",
  "ha-dropdown",
  "ha-dropdown-item",
  "ha-spinner",
  "ha-alert",
  "ha-filter-chip",
];

export const has = (tag: string): boolean =>
  customElements.get(tag) !== undefined;

/** Home Assistant may still be loading them: the page would change while used. */
export async function haElementsLoaded(patience = 1500): Promise<void> {
  const all = USED.map((tag) => customElements.whenDefined(tag));
  let timer: number | undefined;
  const enough = new Promise((done) => {
    timer = window.setTimeout(done, patience);
  });
  await Promise.race([Promise.all(all), enough]);
  clearTimeout(timer);
}

type Click = (event: Event) => void;

export function icon(name: IconName, slot?: string): TemplateResult {
  // Not with ha-svg-icon: a drawing this simple does not need an element.
  return html`<svg
    class="icon"
    slot=${ifDefined(slot)}
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path d=${icons[name]}></path>
  </svg>`;
}

export function iconButton(options: {
  icon: IconName;
  label: string;
  onClick?: Click;
  disabled?: boolean;
  slot?: string;
}): TemplateResult {
  const { label, onClick, disabled = false, slot } = options;
  return has("ha-icon-button")
    ? html`<ha-icon-button
        slot=${ifDefined(slot)}
        .path=${icons[options.icon]}
        .label=${label}
        .disabled=${disabled}
        @click=${onClick}
      ></ha-icon-button>`
    : html`<button
        type="button"
        class="icon-button"
        slot=${ifDefined(slot)}
        title=${label}
        aria-label=${label}
        ?disabled=${disabled}
        @click=${onClick}
      >
        ${icon(options.icon)}
      </button>`;
}

export function button(options: {
  label: string;
  onClick: Click;
  icon?: IconName;
  look?: "accent" | "filled" | "outlined" | "plain";
  danger?: boolean;
  disabled?: boolean;
  slot?: string;
  className?: string;
}): TemplateResult {
  const { label, onClick, look = "accent", danger, disabled = false } = options;
  const start = options.icon ? icon(options.icon, "start") : nothing;
  return has("ha-button")
    ? html`<ha-button
        class=${ifDefined(options.className)}
        slot=${ifDefined(options.slot)}
        .appearance=${look}
        .variant=${danger ? "danger" : "brand"}
        .disabled=${disabled}
        @click=${onClick}
        >${start}${label}</ha-button
      >`
    : html`<button
        type="button"
        class="button ${look} ${danger ? "danger" : ""} ${
          options.className ?? ""
        }"
        slot=${ifDefined(options.slot)}
        ?disabled=${disabled}
        @click=${onClick}
      >
        ${start}${label}
      </button>`;
}

const valueOf = (event: Event) =>
  (event.currentTarget as HTMLInputElement).value;
const checkedOf = (event: Event) =>
  (event.currentTarget as HTMLInputElement).checked;

export function textField(options: {
  label: string;
  value: string;
  onInput: (value: string) => void;
  type?: "text" | "search" | "number" | "date" | "time" | "datetime-local";
  hint?: string;
  error?: string;
  maxLength?: number;
  required?: boolean;
  autofocus?: boolean;
  min?: number;
  max?: number;
  className?: string;
}): TemplateResult {
  const { label, value, hint, error, required = false } = options;
  const type = options.type ?? "text";
  const onInput = (event: Event) => options.onInput(valueOf(event));
  // The pickers of dates and hours are those of the browser: they already follow
  // the language of the device, and ha-input shows them badly on some phones.
  const isPlain = !has("ha-input") || type === "datetime-local";
  if (type === "search" && has("ha-input-search")) {
    // Its placeholder is "Search": the label says more.
    return html`<ha-input-search
      appearance="outlined"
      .placeholder=${label}
      .accessibleLabel=${label}
      .value=${live(value)}
      @input=${onInput}
    ></ha-input-search>`;
  }
  return isPlain
    ? html`<label class="field ${options.className ?? ""}">
        <span>${label}</span>
        <input
          type=${type}
          .value=${live(value)}
          maxlength=${ifDefined(options.maxLength)}
          min=${ifDefined(options.min)}
          max=${ifDefined(options.max)}
          ?required=${required}
          ?autofocus=${options.autofocus}
          aria-invalid=${error ? "true" : "false"}
          @input=${onInput}
        />
        ${
          (error ?? hint)
            ? html`<small class=${error ? "error" : ""}
                >${error ?? hint}</small
              >`
            : nothing
        }
      </label>`
    : html`<ha-input
        class=${ifDefined(options.className)}
        .label=${label}
        .value=${live(value)}
        .type=${type}
        .hint=${hint ?? ""}
        .maxlength=${options.maxLength}
        .min=${options.min}
        .max=${options.max}
        .required=${required}
        .invalid=${error !== undefined}
        .validationMessage=${error ?? ""}
        ?autofocus=${options.autofocus}
        @input=${onInput}
      ></ha-input>`;
}

export interface Option {
  value: string;
  label: string;
}

export function select(options: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}): TemplateResult {
  const { label, value, onChange } = options;
  return has("ha-select")
    ? html`<ha-select
        .label=${label}
        .value=${value}
        .options=${options.options}
        @selected=${(event: CustomEvent<{ value: string }>) =>
          onChange(event.detail.value)}
      ></ha-select>`
    : html`<label class="field">
        <span>${label}</span>
        <select @change=${(event: Event) => onChange(valueOf(event))}>
          ${
            // Nothing chosen: a browser would otherwise show the first one.
            options.options.some((one) => one.value === value)
              ? nothing
              : html`<option value="" selected disabled hidden></option>`
          }
          ${options.options.map(
            (one) =>
              html`<option value=${one.value} ?selected=${one.value === value}>
                ${one.label}
              </option>`,
          )}
        </select>
      </label>`;
}

/** `name` is what a screen reader says when the box stands alone. */
export function checkbox(options: {
  name: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  indeterminate?: boolean;
  disabled?: boolean;
  label?: string;
}): TemplateResult {
  const { name, checked, disabled = false, indeterminate = false } = options;
  const onChange = (event: Event) => options.onChange(checkedOf(event));
  const label = html`<span class=${options.label ? "" : "visually-hidden"}
    >${options.label ?? name}</span
  >`;
  return has("ha-checkbox")
    ? html`<ha-checkbox
        .checked=${live(checked)}
        .indeterminate=${indeterminate}
        .disabled=${disabled}
        @change=${onChange}
        >${label}</ha-checkbox
      >`
    : html`<label class="check">
        <input
          type="checkbox"
          .checked=${live(checked)}
          .indeterminate=${indeterminate}
          ?disabled=${disabled}
          @change=${onChange}
        />${label}
      </label>`;
}

export function toggle(options: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}): TemplateResult {
  const { label, hint, checked } = options;
  const onChange = (event: Event) => options.onChange(checkedOf(event));
  const text = html`<span class="toggle-text"
    >${label}${hint ? html`<small>${hint}</small>` : nothing}</span
  >`;
  return has("ha-switch")
    ? html`<ha-switch
        class="toggle"
        .checked=${live(checked)}
        @change=${onChange}
        >${text}</ha-switch
      >`
    : html`<label class="toggle check">
        <input
          type="checkbox"
          role="switch"
          .checked=${live(checked)}
          @change=${onChange}
        />${text}
      </label>`;
}

export function chip(options: {
  label: string;
  selected: boolean;
  onClick: () => void;
}): TemplateResult {
  const { label, selected, onClick } = options;
  return has("ha-filter-chip")
    ? html`<ha-filter-chip
        .label=${label}
        .selected=${live(selected)}
        @click=${onClick}
      ></ha-filter-chip>`
    : html`<button
        type="button"
        class="chip"
        aria-pressed=${selected}
        @click=${onClick}
      >
        ${label}
      </button>`;
}

export interface MenuItem {
  label: string;
  icon: IconName;
  onSelect: () => void;
  danger?: boolean;
  selected?: boolean;
}

/** `trigger`: what opens the menu, instead of the three dots. */
export function menu(options: {
  label: string;
  items: MenuItem[];
  trigger?: TemplateResult;
}): TemplateResult {
  const { label, items } = options;
  if (!has("ha-dropdown") || !has("ha-dropdown-item")) {
    return html`<details class="menu">
      <summary aria-label=${label} title=${label}>${icon("dots")}</summary>
      <div class="menu-items">
        ${items.map(
          (item) =>
            html`<button
              type="button"
              class=${item.danger ? "danger" : ""}
              @click=${(event: Event) => {
                (event.currentTarget as HTMLElement)
                  .closest("details")!
                  .removeAttribute("open");
                item.onSelect();
              }}
            >
              ${icon(item.icon)}${item.label}
            </button>`,
        )}
      </div>
    </details>`;
  }
  return html`<ha-dropdown
    @wa-select=${(event: CustomEvent<{ item: { value: string } }>) =>
      items[Number(event.detail.item.value)]?.onSelect()}
  >
    ${options.trigger ?? iconButton({ icon: "dots", label, slot: "trigger" })}
    ${items.map(
      (item, index) =>
        html`<ha-dropdown-item
          .value=${String(index)}
          .variant=${item.danger ? "danger" : "default"}
          .selected=${item.selected ?? false}
        >
          ${icon(item.icon, "icon")}${item.label}
        </ha-dropdown-item>`,
    )}
  </ha-dropdown>`;
}

export function card(content: unknown, className = ""): TemplateResult {
  return has("ha-card")
    ? html`<ha-card class=${className}>${content}</ha-card>`
    : html`<div class="card ${className}">${content}</div>`;
}

export function alert(options: {
  text: string;
  type?: "info" | "warning" | "error";
  action?: TemplateResult;
}): TemplateResult {
  const { text, type = "info", action = nothing } = options;
  return has("ha-alert")
    ? html`<ha-alert .alertType=${type}>${text}${action}</ha-alert>`
    : html`<div class="alert ${type}" role="alert">${text}${action}</div>`;
}

export function spinner(label: string): TemplateResult {
  return has("ha-spinner")
    ? html`<ha-spinner aria-label=${label}></ha-spinner>`
    : html`<p role="status">${label}</p>`;
}

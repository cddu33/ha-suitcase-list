import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { repeat } from "lit/directives/repeat.js";
import type { Hass, OpenList, Snapshot } from "../../data/types";
import {
  decodeText,
  MAX_TEXT_BYTES,
  TextError,
  type TextIssue,
} from "../../transfer/decode";
import {
  chosen,
  createDraft,
  importLines,
  resolve,
  withMeaning,
  type Draft,
  type HeadingDraft,
  type LineDraft,
  type Meaning,
  type Problem,
  type Resolved,
  type ResolvedLine,
  type Target,
} from "../../transfer/draft";
import { MAX_QUANTITY, parseText } from "../../transfer/parse";
import {
  codeOf,
  DialogElement,
  has,
  icon,
  kitStyles,
  notice,
  plural,
} from "./kit";
import { ListWatcher } from "./list-watcher";
import { WRITE_ERRORS } from "./sl-file-import";

const ISSUES: Record<TextIssue, string> = {
  empty: "transferTextErrorEmpty",
  too_large: "transferTextErrorTooLarge",
  too_many_lines: "transferTextErrorTooManyLines",
  unreadable: "transferTextErrorUnreadable",
  open_quote: "transferTextErrorOpenQuote",
};

const PROBLEMS: Record<Problem, string> = {
  name_missing: "transferTextProblemName",
  name_long: "transferTextProblemLong",
  target_long: "transferTextProblemTarget",
  quantity: "transferTextProblemQuantity",
};

const MEANINGS: [Meaning, string][] = [
  ["title", "transferTextIsTitle"],
  ["person", "transferTextIsPerson"],
  ["suitcase", "transferTextIsSuitcase"],
  ["item", "transferTextIsItem"],
];

/**
 * Brings in a list that is already written: pasted, or in a .txt or .csv file.
 *
 * What was typed stays if the dialog is closed by mistake. The text is only ever
 * shown as text.
 */
@customElement("sl-text-import")
export class SlTextImport extends DialogElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) list?: OpenList;

  @state() private text = "";
  @state() private draft: Draft | null = null;
  @state() private ignoredColumns = 0;
  @state() private withTicked = true;
  /** Line whose details are shown. */
  @state() private edited: number | null = null;
  @state() private error: string | null = null;

  /** Its suitcases and its persons are not those of another list. */
  private draftList: OpenList | undefined;

  constructor() {
    super();
    new ListWatcher(this);
  }

  protected override onOpen(): void {
    this.error = null;
    if (this.draftList !== this.list) this.draft = null;
  }

  private check(text: string, isTable = false): void {
    const snapshot = this.list?.snapshot;
    if (!snapshot) return;
    this.error = null;
    try {
      if (text.length > MAX_TEXT_BYTES) throw new TextError("too_large");
      const parsed = parseText(text, isTable);
      this.draft = createDraft(parsed, snapshot);
      this.draftList = this.list;
      this.ignoredColumns = parsed.ignoredColumns;
      this.withTicked = true;
      this.edited = null;
    } catch (error) {
      this.error =
        ISSUES[error instanceof TextError ? error.issue : "unreadable"];
    }
    void this.focusStep();
  }

  private async read(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > MAX_TEXT_BYTES) throw new TextError("too_large");
      const text = decodeText(new Uint8Array(await file.arrayBuffer()));
      const isTable = /\.(csv|tsv|tab)$/i.test(file.name);
      // A text can be corrected here if it is not understood.
      if (!isTable) this.text = text;
      this.check(text, isTable);
    } catch (error) {
      this.error =
        ISSUES[error instanceof TextError ? error.issue : "unreadable"];
    } finally {
      input.value = "";
    }
  }

  private change(
    line: number,
    change: (entry: Draft[number]) => Draft[number],
  ): void {
    this.draft =
      this.draft?.map((entry) =>
        entry.line === line ? change(entry) : entry,
      ) ?? null;
  }

  private changeLine(line: ResolvedLine, values: Partial<LineDraft>): void {
    this.change(line.line, (entry) =>
      entry.kind === "item"
        ? { ...entry, ...values }
        : // A title that is an item, once changed, becomes one for good.
          {
            kind: "item",
            line: entry.line,
            name: entry.name,
            quantity: 1,
            packed: false,
            separate: false,
            ...values,
          },
    );
  }

  private chooseTicked(isChosen: boolean): void {
    this.withTicked = isChosen;
    const selected = isChosen ? undefined : false;
    this.draft =
      this.draft?.map((entry) =>
        entry.kind === "item" && entry.packed ? { ...entry, selected } : entry,
      ) ?? null;
  }

  private submit(resolved: Resolved): void {
    if (!this.list) return;
    this.error = null;
    try {
      const { count, undo } = importLines(this.list, resolved);
      this.toast(this.count("transferTextDone", count), undo);
    } catch (error) {
      this.error = WRITE_ERRORS[codeOf(error)];
      return;
    }
    this.draft = null;
    this.text = "";
    this.open = false;
  }

  private count(key: string, count: number): string {
    return plural(this.t, this.hass?.language ?? "en", key, count);
  }

  protected override render() {
    const { t, list, draft } = this;
    const snapshot = list?.snapshot;
    if (!list?.info.canWrite || !snapshot) {
      return this.dialog({
        title: t("transferTextTitle"),
        content:
          list && snapshot ? notice("info", t("transferReadOnly")) : nothing,
      });
    }
    return draft ? this.renderCheck(draft, snapshot) : this.renderSource();
  }

  // Where the text comes from

  private renderSource() {
    const { t } = this;
    const onInput = (event: Event) => {
      this.text = (event.currentTarget as HTMLTextAreaElement).value;
      this.error = null;
    };
    return this.dialog({
      title: t("transferTextTitle"),
      isSticky: this.text !== "",
      content: html`<p>${t("transferTextIntro")}</p>
        ${this.error ? notice("error", t(this.error)) : nothing}
        ${
          has("ha-textarea")
            ? html`<ha-textarea
                data-focus
                .label=${t("transferTextLabel")}
                .placeholder=${t("transferTextExample")}
                .rows=${8}
                .value=${live(this.text)}
                @input=${onInput}
              ></ha-textarea>`
            : html`<label class="field"
                ><span>${t("transferTextLabel")}</span
                ><textarea
                  data-focus
                  rows="8"
                  placeholder=${t("transferTextExample")}
                  .value=${live(this.text)}
                  @input=${onInput}
                ></textarea>
              </label>`
        }
        <label class="file">
          <input
            type="file"
            @change=${(event: Event) => void this.read(event)}
          />
          <span>${t("transferTextFile")}</span>
        </label>`,
      actions: [
        {
          label: t("transferCancel"),
          onClick: () => {
            this.open = false;
          },
          isPlain: true,
        },
        {
          label: t("transferTextCheck"),
          onClick: () => this.check(this.text),
          isDisabled: !this.text.trim(),
        },
      ],
    });
  }

  // What it becomes

  private renderCheck(draft: Draft, snapshot: Snapshot) {
    const { t } = this;
    const resolved = resolve(draft, snapshot);
    const lines = chosen(resolved);
    const problems = lines.filter((line) => line.problem).length;
    const existing = resolved.filter(
      (line) => line.kind === "line" && line.existing && !line.selected,
    ).length;
    const ticked = draft.filter(
      (entry) => entry.kind === "item" && entry.packed,
    ).length;
    const created = new Set(
      lines.flatMap(({ person, suitcase }) =>
        [person, suitcase].flatMap((target) =>
          target && !target.id ? [target.name] : [],
        ),
      ),
    );
    return this.dialog({
      title: t("transferTextCheckTitle"),
      isSticky: true,
      content: html`<div class="summary" tabindex="-1" data-focus>
          ${this.error ? notice("error", t(this.error)) : nothing}
          ${
            problems
              ? notice("warning", this.count("transferTextProblems", problems))
              : nothing
          }
          ${existing ? html`<p>${this.count("transferTextExisting", existing)}</p>` : nothing}
          ${
            this.ignoredColumns
              ? html`<p>
                  ${this.count("transferTextIgnored", this.ignoredColumns)}
                </p>`
              : nothing
          }
          ${
            created.size
              ? html`<p>
                  ${t("transferTextCreates", { names: [...created].join(", ") })}
                </p>`
              : nothing
          }
          ${
            ticked || !this.withTicked
              ? html`<label class="choice"
                  ><input
                    type="checkbox"
                    .checked=${live(this.withTicked)}
                    @change=${(event: Event) =>
                      this.chooseTicked(
                        (event.target as HTMLInputElement).checked,
                      )}
                  /><span
                    >${t("transferTextTicked", { count: ticked })}<br /><span
                      class="secondary"
                      >${t("transferTextTickedHint")}</span
                    ></span
                  ></label
                >`
              : nothing
          }
        </div>
        <ul class="lines">
          ${repeat(
            resolved,
            (entry) => entry.draft.line,
            (entry) =>
              entry.kind === "heading"
                ? this.renderHeading(entry.draft, snapshot)
                : this.renderLine(entry, snapshot),
          )}
        </ul>`,
      actions: [
        {
          label: t("transferBack"),
          onClick: () => {
            this.draft = null;
            this.error = null;
            void this.focusStep();
          },
          isPlain: true,
        },
        {
          label: this.count("transferTextSubmit", lines.length),
          onClick: () => this.submit(resolved),
          isDisabled: lines.length === 0 || problems > 0,
        },
      ],
    });
  }

  private renderMeaning(heading: HeadingDraft, snapshot: Snapshot) {
    const { t } = this;
    return html`<select
      aria-label=${t("transferTextHeading", { name: heading.name })}
      @change=${(event: Event) => {
        const meaning = (event.target as HTMLSelectElement).value as Meaning;
        this.change(heading.line, () =>
          withMeaning(heading, meaning, snapshot),
        );
      }}
    >
      ${MEANINGS.map(
        ([value, key]) =>
          html`<option value=${value} ?selected=${value === heading.meaning}>
            ${t(key)}
          </option>`,
      )}
    </select>`;
  }

  private renderHeading(heading: HeadingDraft, snapshot: Snapshot) {
    return html`<li class="heading">
      <strong
        >${heading.meaning === "title" ? heading.name : this.nameOf(heading.target)}</strong
      >
      ${this.renderMeaning(heading, snapshot)}
    </li>`;
  }

  private nameOf(target: Target): string {
    return target.id
      ? target.name
      : this.t("transferTextNew", { name: target.name });
  }

  private renderLine(line: ResolvedLine, snapshot: Snapshot) {
    const { t } = this;
    const isEdited = this.edited === line.line;
    const name = line.name || "…";
    const details = [
      line.person && this.nameOf(line.person),
      line.suitcase && this.nameOf(line.suitcase),
      line.packed && t("transferTextPacked"),
    ].filter(Boolean);
    const flag = line.existing
      ? t("transferTextExists") +
        (line.selected
          ? ` · ${t(line.separate ? "transferTextSeparate" : "transferTextAdd")}`
          : "")
      : line.twin !== null && line.selected && !line.separate
        ? t("transferTextTwin", { number: line.twin })
        : null;
    return html`<li class="line ${line.selected ? "" : "left-out"}">
      <div class="row">
        <label class="take">
          <input
            type="checkbox"
            aria-label=${t("transferTextTake", { name })}
            .checked=${live(line.selected)}
            @change=${(event: Event) =>
              this.changeLine(line, {
                selected: (event.target as HTMLInputElement).checked,
              })}
          />
        </label>
        <button
          type="button"
          class="shown"
          aria-expanded=${isEdited}
          aria-label=${t("transferTextEdit", { name })}
          @click=${() => {
            this.edited = isEdited ? null : line.line;
          }}
        >
          <span class="texts">
            <span
              >${
                Number.isNaN(line.quantity)
                  ? "? × "
                  : line.quantity === 1
                    ? ""
                    : `${String(line.quantity)} × `
              }${name}</span
            >
            ${details.length ? html`<span class="secondary">${details.join(" · ")}</span>` : nothing}
            ${flag ? html`<span class="flag">${flag}</span>` : nothing}
            ${
              line.selected && line.problem
                ? html`<span class="problem"
                    >${t(PROBLEMS[line.problem])}</span
                  >`
                : nothing
            }
          </span>
          ${icon("edit")}
        </button>
      </div>
      ${isEdited ? this.renderEditor(line, snapshot) : nothing}
    </li>`;
  }

  private renderEditor(line: ResolvedLine, snapshot: Snapshot) {
    const { t } = this;
    return html`<div class="editor">
      ${
        line.draft.kind === "heading"
          ? html`<div class="wide">
              ${this.renderMeaning(line.draft, snapshot)}
            </div>`
          : nothing
      }
      <label class="field wide"
        ><span>${t("transferTextName")}</span
        ><input
          type="text"
          .value=${live(line.draft.name)}
          @input=${(event: Event) =>
            this.changeLine(line, {
              name: (event.target as HTMLInputElement).value,
            })}
      /></label>
      ${this.renderTarget(line, "person", snapshot.persons)}
      ${this.renderTarget(line, "suitcase", snapshot.suitcases)}
      <label class="field"
        ><span>${t("transferTextQuantity")}</span
        ><input
          type="number"
          inputmode="numeric"
          min="1"
          max=${MAX_QUANTITY}
          .value=${live(Number.isNaN(line.quantity) ? "" : String(line.quantity))}
          @input=${(event: Event) =>
            this.changeLine(line, {
              quantity: (event.target as HTMLInputElement).valueAsNumber,
            })}
      /></label>
      ${
        line.suitcase
          ? html`<label class="choice"
              ><input
                type="checkbox"
                .checked=${live(line.packed)}
                @change=${(event: Event) =>
                  this.changeLine(line, {
                    packed: (event.target as HTMLInputElement).checked,
                  })}
              />${t("transferTextPacked")}</label
            >`
          : nothing
      }
      ${
        line.existing || line.twin !== null
          ? html`<label class="field wide"
              ><span>${t("transferTextWhenExists")}</span
              ><select
                @change=${(event: Event) =>
                  this.changeLine(line, {
                    selected: true,
                    separate:
                      (event.target as HTMLSelectElement).value === "separate",
                  })}
              >
                <option value="add" ?selected=${!line.separate}>
                  ${t("transferTextAdd")}
                </option>
                <option value="separate" ?selected=${line.separate}>
                  ${t("transferTextSeparate")}
                </option>
              </select></label
            >`
          : nothing
      }
    </div>`;
  }

  /** The persons or the suitcases of the list, and those that the text would create. */
  private renderTarget(
    line: ResolvedLine,
    kind: "person" | "suitcase",
    known: readonly { id: string; name: string }[],
  ) {
    const { t } = this;
    const current = line[kind];
    const options = new Map<string, Target>(known.map((one) => [one.id, one]));
    for (const entry of this.draft ?? []) {
      const target =
        entry.kind === "item"
          ? entry[kind]
          : entry.meaning === kind
            ? entry.target
            : null;
      if (target && !target.id) options.set(`new ${target.name}`, target);
    }
    if (current && !current.id) options.set(`new ${current.name}`, current);
    const selected = current ? (current.id ?? `new ${current.name}`) : "";
    const isPerson = kind === "person";
    return html`<label class="field"
      ><span
        >${t(isPerson ? "transferTextPerson" : "transferTextSuitcase")}</span
      ><select
        @change=${(event: Event) => {
          const target =
            options.get((event.target as HTMLSelectElement).value) ?? null;
          this.changeLine(
            line,
            isPerson ? { person: target } : { suitcase: target },
          );
        }}
      >
        <option value="" ?selected=${!current}>
          ${t(isPerson ? "transferTextNobody" : "transferTextNoSuitcase")}
        </option>
        ${[...options].map(
          ([value, target]) =>
            html`<option value=${value} ?selected=${value === selected}>
              ${this.nameOf(target)}
            </option>`,
        )}
      </select></label
    >`;
  }

  static override styles = [
    kitStyles,
    css`
      textarea {
        resize: vertical;
      }
      .summary {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .summary:focus {
        outline: none;
      }
      .lines > li {
        border-top: 1px solid var(--divider-color, #e0e0e0);
        /* A thousand lines stay smooth. */
        content-visibility: auto;
        contain-intrinsic-size: auto 56px;
      }
      .heading {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
      }
      .heading strong {
        flex: 1;
        min-width: 0;
        font-weight: 500;
        color: var(--primary-color, #009ac7);
      }
      .heading select {
        width: auto;
        max-width: 50%;
      }
      .row {
        display: flex;
        align-items: stretch;
      }
      .take {
        flex: none;
        display: grid;
        place-items: center;
        width: 44px;
        margin-inline-start: -12px;
        cursor: pointer;
      }
      .shown {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        min-height: 56px;
        padding: 8px 4px;
        border: 0;
        background: none;
        text-align: start;
        cursor: pointer;
      }
      .shown .icon {
        flex: none;
        width: 20px;
        height: 20px;
        color: var(--secondary-text-color, #727272);
      }
      .texts {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .texts > :first-child {
        font-size: var(--ha-font-size-l, 16px);
      }
      .left-out .texts > :first-child {
        color: var(--secondary-text-color, #727272);
        text-decoration: line-through;
      }
      .flag {
        font-weight: 500;
      }
      .problem {
        color: var(--error-color, #db4437);
        font-weight: 500;
      }
      .editor {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        padding: 4px 0 16px 32px;
        align-items: end;
      }
      .wide {
        grid-column: 1 / -1;
      }
      @media (max-width: 599px) {
        .editor {
          padding-inline-start: 0;
        }
      }
    `,
  ];
}

import { css, html, LitElement, nothing } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import type { Hass, OpenList, Reminder } from "../../data/types";
import { formatMoment, localNow } from "../dates";
import type { Translate } from "../i18n";
import "../kit/dialog";
import type { SlDialog } from "../kit/dialog";
import { button, chip, iconButton, select, textField, toggle } from "../kit/ha";
import { styles } from "../kit/styles";
import { haPersons } from "../people/ha-persons";
import { momentOf, splitDelay, type Unit, UNITS } from "./moments";

const SUGGESTIONS = [
  "reminderCoolBox",
  "reminderMedicine",
  "reminderPhones",
  "reminderBins",
];
const MAX_DELAY = 30 * UNITS.days;

interface Form {
  label: string;
  isRelative: boolean;
  /** "2026-07-04T08:00", or empty. */
  date: string;
  /** What is typed: it can be empty or wrong for a moment. */
  count: string;
  unit: Unit;
  onlyIfMissing: boolean;
  itemIds: string[];
  userIds: string[];
}

/** Adds a reminder, or changes `reminder`. */
@customElement("sl-reminder-dialog")
export class SlReminderDialog extends LitElement {
  @property({ attribute: false }) hass!: Hass;
  @property({ attribute: false }) list!: OpenList;
  @property({ attribute: false }) t!: Translate;
  @property({ attribute: false }) reminder?: Reminder;

  @state() private form!: Form;
  @state() private isChecked = false;
  @state() private hasFailed = false;
  @query("sl-dialog") private dialog!: SlDialog;

  protected override willUpdate(): void {
    if (this.hasUpdated) return;
    const { reminder } = this;
    // Half an hour before leaving, there is still time to do something.
    const minutes = reminder ? reminder.minutesBeforeDeparture : 30;
    const { count, unit } = splitDelay(minutes ?? 30);
    this.form = {
      label: reminder?.label ?? "",
      isRelative: minutes !== null,
      date: reminder?.scheduledAt ?? "",
      count: String(count),
      unit,
      onlyIfMissing: reminder?.onlyIfMissing ?? false,
      itemIds: reminder?.items.map((item) => item.id) ?? [],
      userIds: reminder?.userIds ?? [],
    };
  }

  private change(fields: Partial<Form>): void {
    this.form = { ...this.form, ...fields };
    this.hasFailed = false;
  }

  /** Null if what is typed is not a delay. */
  private get minutes(): number | null {
    const { count, unit } = this.form;
    if (!/^\d+$/.test(count.trim())) return null;
    const minutes = Number(count) * UNITS[unit];
    return minutes <= MAX_DELAY ? minutes : null;
  }

  private get errors(): { label?: string; when?: string } {
    const { t, form } = this;
    const hasSubject =
      form.label.trim() !== "" || form.onlyIfMissing || form.itemIds.length > 0;
    const when = form.isRelative
      ? this.minutes === null
        ? t("reminderDelayInvalid")
        : undefined
      : form.date === ""
        ? t("reminderDateMissing")
        : undefined;
    return { label: hasSubject ? undefined : t("reminderLabelMissing"), when };
  }

  private save(): void {
    this.isChecked = true;
    const { form, errors } = this;
    if (errors.label || errors.when) return;
    try {
      this.list.saveReminder({
        id: this.reminder?.id,
        label: form.label,
        scheduledAt: form.isRelative ? null : form.date,
        minutesBeforeDeparture: form.isRelative ? this.minutes : null,
        onlyIfMissing: form.onlyIfMissing,
        itemIds: form.itemIds,
        userIds: form.userIds,
      });
      this.dialog.close();
    } catch {
      this.hasFailed = true;
    }
  }

  protected override render() {
    const { t, form, reminder } = this;
    const errors = this.isChecked ? this.errors : {};
    return html`<sl-dialog
      sticky
      .heading=${t(reminder ? "reminderEdit" : "reminderNew")}
      @sl-closed=${() => this.dispatchEvent(new CustomEvent("sl-closed"))}
    >
      <div class="form">
        ${textField({
          label: t("reminderLabel"),
          value: form.label,
          maxLength: 120,
          error: errors.label,
          hint:
            form.itemIds.length > 0 ? t("reminderLabelFromItems") : undefined,
          autofocus: !reminder,
          onInput: (label) => this.change({ label }),
        })}
        ${
          form.label || reminder
            ? nothing
            : html`<div class="chips">
                ${SUGGESTIONS.map((key) =>
                  chip({
                    label: t(key),
                    selected: false,
                    onClick: () => this.change({ label: t(key) }),
                  }),
                )}
              </div>`
        }
        ${this.renderItems()}
        ${toggle({
          label: t("reminderOnlyIfMissing"),
          hint: t(
            form.itemIds.length > 0
              ? "reminderOnlyIfMissingItems"
              : "reminderOnlyIfMissingHint",
          ),
          checked: form.onlyIfMissing,
          onChange: (onlyIfMissing) => this.change({ onlyIfMissing }),
        })}
        ${this.renderWhen(errors.when)} ${this.renderUsers()}
      </div>
      <div slot="footer" class="footer">
        ${
          this.hasFailed
            ? html`<span class="error far" role="alert">${t("notSaved")}</span>`
            : nothing
        }
        ${button({
          label: t("cancel"),
          look: "plain",
          onClick: () => this.dialog.close(),
        })}
        ${button({
          label: t(reminder ? "save" : "add"),
          onClick: () => this.save(),
        })}
      </div>
    </sl-dialog>`;
  }

  private renderItems() {
    const { t } = this;
    const { itemIds } = this.form;
    const { items } = this.list.snapshot!;
    if (items.length === 0) return nothing;
    const nameOf = (item: (typeof items)[number]) =>
      item.owner ? `${item.name} (${item.owner.name})` : item.name;
    const chosen = items.filter((item) => itemIds.includes(item.id));
    const others = items.filter((item) => !itemIds.includes(item.id));
    return html`<div role="group" aria-label=${t("reminderItems")}>
      ${chosen.map(
        (item) =>
          html`<div class="line">
            <span>${nameOf(item)}</span>
            ${iconButton({
              icon: "close",
              label: t("reminderRemoveItem", { item: item.name }),
              onClick: () =>
                this.change({
                  itemIds: itemIds.filter((id) => id !== item.id),
                }),
            })}
          </div>`,
      )}
      ${
        others.length > 0
          ? select({
              label: t("reminderAddItem"),
              value: "",
              options: others.map((item) => ({
                value: item.id,
                label: nameOf(item),
              })),
              onChange: (id) => this.change({ itemIds: [...itemIds, id] }),
            })
          : nothing
      }
    </div>`;
  }

  /** Whose phones ring: the persons of Home Assistant that can log in. */
  private renderUsers() {
    const { t } = this;
    const { userIds } = this.form;
    const persons = haPersons(this.hass).filter((one) => one.userId !== null);
    if (persons.length === 0) return nothing;
    const toggleUser = (id: string) =>
      this.change({
        userIds: userIds.includes(id)
          ? userIds.filter((one) => one !== id)
          : [...userIds, id],
      });
    return html`<div class="form" role="group" aria-label=${t("reminderWho")}>
      <div class="chips">
        <span class="secondary">${t("reminderWho")}</span>
        ${chip({
          label: t("reminderEverybody"),
          selected: userIds.length === 0,
          onClick: () => this.change({ userIds: [] }),
        })}
        ${persons.map(({ name, userId }) =>
          chip({
            label: name,
            selected: userIds.includes(userId!),
            onClick: () => toggleUser(userId!),
          }),
        )}
      </div>
      ${
        userIds.length > 0
          ? html`<p class="secondary">${t("reminderWhoHint")}</p>`
          : nothing
      }
    </div>`;
  }

  private renderWhen(error?: string) {
    const { t, form } = this;
    return html`<div class="form" role="group" aria-label=${t("reminderWhen")}>
      <div class="chips">
        ${chip({
          label: t("reminderRelative"),
          selected: form.isRelative,
          onClick: () => this.change({ isRelative: true }),
        })}
        ${chip({
          label: t("reminderFixed"),
          selected: !form.isRelative,
          onClick: () => this.change({ isRelative: false }),
        })}
      </div>
      ${
        form.isRelative
          ? html`<div class="delay">
              ${textField({
                label: t("reminderDelay"),
                type: "number",
                value: form.count,
                min: 0,
                error,
                onInput: (count) => this.change({ count }),
              })}
              ${select({
                label: t("reminderUnit"),
                value: form.unit,
                options: [
                  { value: "minutes", label: t("reminderUnitMinutes") },
                  { value: "hours", label: t("reminderUnitHours") },
                  { value: "days", label: t("reminderUnitDays") },
                ],
                onChange: (unit) => this.change({ unit: unit as Unit }),
              })}
            </div>`
          : textField({
              label: t("reminderDateTime"),
              type: "datetime-local",
              value: form.date,
              error,
              onInput: (date) => this.change({ date }),
            })
      }
      ${this.renderMoment()}
    </div>`;
  }

  /** The exact time, to see at once a mistake. */
  private renderMoment() {
    const { t, form, minutes } = this;
    if (form.isRelative ? minutes === null : form.date === "") return nothing;
    const moment = momentOf(
      {
        scheduledAt: form.isRelative ? null : form.date,
        minutesBeforeDeparture: minutes,
      },
      this.list.snapshot!.departure,
    );
    if (moment === null) {
      return html`<p class="warn">${t("reminderNeedsDeparture")}</p>`;
    }
    const isPast = moment < localNow(this.hass);
    return html`<p class=${isPast ? "warn" : "secondary"} aria-live="polite">
      ${t(isPast ? "reminderPast" : "reminderWillRing", {
        moment: formatMoment(this.hass, moment),
      })}
    </p>`;
  }

  static override styles = [
    styles,
    css`
      .chips .secondary {
        flex-basis: 100%;
      }
      .delay {
        display: grid;
        grid-template-columns: 1fr 1fr;
        align-items: start;
        gap: var(--gap);
      }
    `,
  ];
}

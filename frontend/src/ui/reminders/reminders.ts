import { css, html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import type { Reminder } from "../../data/types";
import { formatMoment, localNow } from "../dates";
import { button, card, checkbox, icon, menu } from "../kit/ha";
import { styles } from "../kit/styles";
import { reminderTitle } from "../parts";
import { Screen } from "../screen";
import { haPersons } from "../people/ha-persons";
import "./departure-dialog";
import { describeDelay, momentOf } from "./moments";
import "./reminder-dialog";

type Section = "missed" | "upcoming" | "waiting" | "done";
const TITLES: Record<Section, string> = {
  missed: "reminderMissed",
  upcoming: "reminderUpcoming",
  waiting: "reminderWaiting",
  done: "reminderFinished",
};

type Dialog = { kind: "departure" } | { kind: "edit"; reminder?: Reminder };

/** The departure, and the reminders sent by Home Assistant to the phones. */
@customElement("sl-reminders")
export class SlReminders extends Screen {
  @state() private dialog?: Dialog;
  private timer?: number;

  override connectedCallback(): void {
    super.connectedCallback();
    // An upcoming reminder becomes a missed one while the page is open.
    this.timer = window.setInterval(() => this.requestUpdate(), 30_000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearInterval(this.timer);
  }

  private sectionOf(reminder: Reminder, now: string): Section {
    if (reminder.isDone) return "done";
    const moment = momentOf(reminder, this.data.departure);
    if (moment === null) return "waiting";
    return moment < now ? "missed" : "upcoming";
  }

  protected override render() {
    const { t } = this;
    const { reminders } = this.data;
    const now = localNow(this.hass);
    return html`<div class="page thin">
        ${this.renderDeparture()}
        ${
          reminders.length === 0
            ? html`<div class="empty">
                ${icon("bell")}
                <p>${t("reminderNone")}</p>
              </div>`
            : (Object.keys(TITLES) as Section[]).map((section) =>
                this.renderSection(
                  section,
                  reminders.filter(
                    (one) => this.sectionOf(one, now) === section,
                  ),
                ),
              )
        }
        <p class="secondary notice">${t("reminderNotice")}</p>
      </div>
      ${
        this.canWrite
          ? button({
              className: "add",
              icon: "plus",
              label: t("reminderAdd"),
              onClick: () => (this.dialog = { kind: "edit" }),
            })
          : nothing
      }
      ${this.renderDialog()}`;
  }

  private renderDeparture() {
    const { departure } = this.data;
    const content = html`<span class="badge">${icon("car")}</span>
      <span class="text">
        <span class="name">${this.t("departure")}</span>
        <span class="secondary"
          >${
            departure === null
              ? this.t("departureNone")
              : formatMoment(this.hass, departure)
          }</span
        >
      </span>`;
    return card(
      this.canWrite
        ? html`<button
            type="button"
            class="main"
            @click=${() => (this.dialog = { kind: "departure" })}
          >
            ${content}${icon("pencil")}
          </button>`
        : html`<div class="main">${content}</div>`,
    );
  }

  private renderSection(section: Section, reminders: Reminder[]) {
    if (reminders.length === 0) return nothing;
    return html`<section>
      <h2 class="section-title">${this.t(TITLES[section])}</h2>
      ${card(
        html`<ul class="rows">
          ${reminders.map((reminder) => this.renderReminder(reminder))}
        </ul>`,
        "menu-card",
      )}
    </section>`;
  }

  private renderReminder(reminder: Reminder) {
    const { t } = this;
    const title = reminderTitle(t, reminder);
    const moment = momentOf(reminder, this.data.departure);
    const minutes = reminder.minutesBeforeDeparture;
    const users = haPersons(this.hass)
      .filter(({ userId }) => userId && reminder.userIds.includes(userId))
      .map(({ name }) => name);
    const lines = [
      moment && formatMoment(this.hass, moment),
      minutes !== null && describeDelay(t, minutes),
      reminder.onlyIfMissing && t("reminderIfMissing"),
      users.length > 0 && t("reminderFor", { names: users.join(", ") }),
    ].filter((line) => typeof line === "string");
    const content = html`<span class="text ${reminder.isDone ? "muted" : ""}">
      <span class="name">${title}</span>
      ${lines.map((line) => html`<span class="secondary">${line}</span>`)}
    </span>`;
    const edit = () => (this.dialog = { kind: "edit", reminder });
    return html`<li class="row">
      <span class="check-space">
        ${checkbox({
          name: t("reminderMarkDone", { reminder: title }),
          checked: reminder.isDone,
          disabled: !this.canWrite,
          onChange: (isDone) => this.setDone(reminder, isDone, title),
        })}
      </span>
      ${
        this.canWrite
          ? html`<button type="button" class="main" @click=${edit}>
                ${content}
              </button>
              ${menu({
                label: t("moreOf", { name: title }),
                items: [
                  { label: t("edit"), icon: "pencil", onSelect: edit },
                  {
                    label: t("delete"),
                    icon: "trash",
                    danger: true,
                    onSelect: () =>
                      this.write(
                        () => this.list.deleteReminder(reminder.id),
                        t("reminderDeleted"),
                      ),
                  },
                ],
              })}`
          : html`<div class="main">${content}</div>`
      }
    </li>`;
  }

  private setDone(reminder: Reminder, isDone: boolean, title: string): void {
    const { list } = this;
    this.write(
      () => {
        list.setReminderDone(reminder.id, isDone);
        return () => list.setReminderDone(reminder.id, !isDone);
      },
      isDone ? this.t("reminderDone", { reminder: title }) : undefined,
    );
  }

  private renderDialog() {
    const { dialog } = this;
    if (!dialog) return nothing;
    const onClosed = () => (this.dialog = undefined);
    return dialog.kind === "departure"
      ? html`<sl-departure-dialog
          .list=${this.list}
          .t=${this.t}
          @sl-closed=${onClosed}
        ></sl-departure-dialog>`
      : html`<sl-reminder-dialog
          .hass=${this.hass}
          .list=${this.list}
          .t=${this.t}
          .reminder=${dialog.reminder}
          @sl-closed=${onClosed}
        ></sl-reminder-dialog>`;
  }

  static override styles = [
    styles,
    css`
      section {
        display: flex;
        flex-direction: column;
        gap: var(--ha-space-2, 8px);
      }
      ha-card > .main {
        width: 100%;
      }
      .main > .icon {
        color: var(--secondary-text-color);
      }
      .notice {
        padding: 0 4px;
      }
    `,
  ];
}

import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import type { ErrorCode, Hass } from "../../data/types";
import {
  FileError,
  MAX_FILE_BYTES,
  readExport,
  type ExportedFile,
  type FileIssue,
} from "../../transfer/file";
import type { ImportingList, ImportSummary } from "../../transfer/needs";
import { codeOf, DialogElement, kitStyles, notice, plural } from "./kit";
import { ListWatcher } from "./list-watcher";

const ISSUES: Record<FileIssue, string> = {
  not_an_export: "transferFileErrorFormat",
  damaged: "transferFileErrorDamaged",
  too_recent: "transferFileErrorRecent",
  too_large: "transferFileErrorLarge",
};

export const WRITE_ERRORS: Record<ErrorCode, string> = {
  disconnected: "transferErrorOffline",
  refused: "transferErrorRefused",
  access_lost: "transferErrorRefused",
  too_many: "transferErrorTooMany",
  invalid: "transferErrorUnknown",
  unknown: "transferErrorUnknown",
};

/** Reads a file made by `sl-export`, shows what it would do, then does it. */
@customElement("sl-file-import")
export class SlFileImport extends DialogElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) list?: ImportingList;

  @state() private file: ExportedFile | null = null;
  @state() private summary: ImportSummary | null = null;
  @state() private error: string | null = null;
  @state() private isBusy = false;

  /** The file being read: another one may have been chosen since. */
  private current: symbol | null = null;

  constructor() {
    super();
    new ListWatcher(this);
  }

  protected override onOpen(): void {
    this.current = null;
    this.file = null;
    this.summary = null;
    this.error = null;
    this.isBusy = false;
  }

  private async read(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const chosen = input.files?.[0];
    // The same file can be chosen again after a correction.
    const bytes =
      chosen && chosen.size <= MAX_FILE_BYTES ? chosen.arrayBuffer() : null;
    input.value = "";
    if (!chosen || !this.list) return;
    this.onOpen();
    const reading = (this.current = Symbol());
    this.isBusy = true;
    let error: string | null = null;
    try {
      if (!bytes) throw new FileError("too_large");
      const file = await readExport(new Uint8Array(await bytes));
      const summary = await this.list.importRows(
        file.rows,
        file.exportedAt,
        true,
      );
      if (this.current !== reading) return;
      this.file = file;
      this.summary = summary;
    } catch (reason) {
      error =
        reason instanceof FileError
          ? ISSUES[reason.issue]
          : // The browser could not read it, such as a file that is only online.
            reason instanceof DOMException
            ? "transferFileErrorFormat"
            : WRITE_ERRORS[codeOf(reason)];
    }
    if (this.current !== reading) return;
    this.error = error;
    this.isBusy = false;
    void this.focusStep();
  }

  /** The photos of the places that have none here. */
  private newPhotos(file: ExportedFile): ExportedFile["photos"] {
    return file.photos.filter(
      ({ place }) => !this.list?.snapshot?.photos[place],
    );
  }

  private async bringIn(): Promise<void> {
    const { file, list } = this;
    if (!file || !list || this.isBusy) return;
    this.isBusy = true;
    this.error = null;
    try {
      await list.importRows(file.rows, file.exportedAt);
    } catch (error) {
      this.error = WRITE_ERRORS[codeOf(error)];
      this.isBusy = false;
      return;
    }
    // The lists are here even if a photo does not follow.
    let message = "transferFileDone";
    for (const { place, image } of this.newPhotos(file)) {
      try {
        await list.setPhoto(place, image, true);
      } catch {
        message = "transferFileDoneWithoutPhoto";
      }
    }
    this.isBusy = false;
    this.toast(this.t(message));
    this.open = false;
  }

  protected override render() {
    const { t, file, summary, list } = this;
    const canWrite = list?.info.canWrite ?? false;
    const photos = file ? this.newPhotos(file).length : 0;
    const hasChanges =
      summary !== null && summary.added + summary.changed + photos > 0;
    return this.dialog({
      title: t("transferFileTitle"),
      isSticky: this.isBusy,
      content: !canWrite
        ? notice("info", t("transferReadOnly"))
        : html`${file ? nothing : html`<p>${t("transferFileHint")}</p>`}
            <label class="file ${this.isBusy ? "disabled" : ""}">
              <input
                type="file"
                ?disabled=${this.isBusy}
                @change=${(event: Event) => void this.read(event)}
              />
              <span
                >${t(file || this.error ? "transferFileOther" : "transferFileChoose")}</span
              >
            </label>
            ${
              this.isBusy && !file
                ? html`<p class="secondary" role="status">
                    ${t("transferFileReading")}
                  </p>`
                : nothing
            }
            ${this.error ? notice("error", t(this.error)) : nothing}
            ${file && summary ? this.renderPreview(file, summary, hasChanges) : nothing}`,
      actions: canWrite
        ? [
            {
              label: t(
                file && !hasChanges ? "transferClose" : "transferCancel",
              ),
              onClick: () => {
                this.open = false;
              },
              isPlain: true,
              isDisabled: this.isBusy && file !== null,
            },
            ...(hasChanges
              ? [
                  {
                    label: t("transferFileAction"),
                    onClick: () => void this.bringIn(),
                    isDisabled: this.isBusy,
                  },
                ]
              : []),
          ]
        : [],
    });
  }

  private count(key: string, count: number): string | null {
    return count
      ? plural(this.t, this.hass?.language ?? "en", key, count)
      : null;
  }

  private renderPreview(
    file: ExportedFile,
    summary: ImportSummary,
    hasChanges: boolean,
  ) {
    const { t } = this;
    const { counts } = file;
    const newPhotos = this.newPhotos(file).length;
    const lines = (texts: (string | null)[]) =>
      html`<ul class="facts">
        ${texts.filter(Boolean).map((text) => html`<li>${text}</li>`)}
      </ul>`;
    const { newThings, added, changed } = summary;
    return html`<section>
        <h3 tabindex="-1" data-focus>${t("transferFileIn")}</h3>
        ${lines([
          this.count("transferFileSuitcases", counts.suitcases),
          this.count("transferFileItems", counts.items),
          this.count("transferFilePersons", counts.persons),
          this.count("transferFileReminders", counts.reminders),
          file.departure &&
            t("transferFileDeparture", { date: this.format(file.departure) }),
          this.count("transferFilePhotos", file.photos.length),
        ])}
      </section>
      ${[
        this.count("transferFilePersonal", file.personalReminders),
        this.count("transferFileBadPhotos", file.unusablePhotos),
      ].map((text) => (text ? notice("warning", text) : nothing))}
      ${
        hasChanges
          ? html`<section>
              <h3>${t("transferFileResult")}</h3>
              ${lines([
                this.count("transferFileNew", newThings),
                !newThings && added ? t("transferFileLinked") : null,
                this.count("transferFileChanged", changed),
                this.count("transferFileNewPhotos", newPhotos),
              ])}
              <p class="secondary">
                ${t("transferFileKept")}
                ${newPhotos < file.photos.length ? t("transferFileKeptPhotos") : nothing}
              </p>
            </section>`
          : notice("info", t("transferFileNothing"))
      }`;
  }

  /** A departure has no time zone: it is the time on the clock there. */
  private format(date: string): string {
    return new Intl.DateTimeFormat(this.hass?.language, {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(new Date(`${date}Z`));
  }

  static override styles = [
    kitStyles,
    css`
      .facts {
        margin: 8px 0;
        padding-inline-start: 20px;
        list-style: disc;
      }
      h3:focus {
        outline: none;
      }
    `,
  ];
}

import type { Hass } from "../data/types";

/**
 * Starts the download of everything in a list.
 *
 * Home Assistant makes the file and gives it at a signed address, like its own
 * backups: its mobile apps do not take a file made by a page.
 */
export async function downloadExport(
  hass: Pick<Hass, "connection">,
  listId: string,
) {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
  const { path } = (await hass.connection.sendMessagePromise({
    type: "auth/sign_path",
    path: `/api/suitcase_list/export?list_id=${encodeURIComponent(listId)}`,
  })) as { path: string };
  const link = document.createElement("a");
  link.href = path;
  link.target = "_blank";
  link.download = "";
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
}

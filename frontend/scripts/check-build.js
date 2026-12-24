// Fails if the page of the repository is not the one that was just built: the users
// install the files of the repository, and nobody builds them again.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const changes = execFileSync(
  "git",
  ["status", "--porcelain", "--ignored", "--", "native"],
  {
    cwd: fileURLToPath(
      new URL(
        "../../custom_components/suitcase_list/frontend",
        import.meta.url,
      ),
    ),
    encoding: "utf8",
  },
);
if (changes) {
  console.error(`Run "npm run build" and commit its result:\n${changes}`);
  process.exitCode = 1;
}

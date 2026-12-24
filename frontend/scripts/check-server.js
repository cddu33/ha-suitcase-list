// Runs test/real/check.ts against a TEST server of Home Assistant:
//
//   HA_URL=http://localhost:8123 HA_ADMIN=name:password HA_READER=name:password \
//     node scripts/check-server.js
//
// The reader is a user without the rights of an administrator. HA_RESTART: optional
// command that restarts the server and ends once it answers.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

for (const name of ["HA_URL", "HA_ADMIN", "HA_READER"]) {
  if (!process.env[name]) throw new Error(`${name} is missing`);
}
const folder = mkdtempSync(join(tmpdir(), "suitcase-list-"));
try {
  const outfile = join(folder, "check.mjs");
  await build({
    absWorkingDir: fileURLToPath(new URL("..", import.meta.url)),
    entryPoints: ["test/real/check.ts"],
    outfile,
    bundle: true,
    platform: "node",
    format: "esm",
  });
  await import(pathToFileURL(outfile).href);
} finally {
  rmSync(folder, { recursive: true });
}

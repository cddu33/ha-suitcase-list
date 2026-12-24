// Writes the whole page in one file, which Home Assistant loads as a module.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build, context } from "esbuild";

const output = new URL(
  "../../custom_components/suitcase_list/frontend/",
  import.meta.url,
);
const root = fileURLToPath(new URL("..", import.meta.url));

const options = {
  absWorkingDir: root,
  entryPoints: ["src/panel.ts"],
  outfile: "../custom_components/suitcase_list/frontend/panel.js",
  bundle: true,
  format: "esm",
  target: "es2022",
  minify: true,
  legalComments: "eof",
  logLevel: "info",
};

if (process.argv.includes("--watch")) {
  await (await context({ ...options, sourcemap: "inline" })).watch();
} else {
  await build(options);
  await writeFile(
    new URL("build.json", output),
    `${JSON.stringify({ id: await hashFiles() })}\n`,
  );
}

/** Browsers keep the files for a month: other files must have another address. */
async function hashFiles() {
  const hash = createHash("sha256");
  const catalog = await readdir(new URL("catalog/", output));
  const names = [
    "panel.js",
    ...catalog.sort().map((name) => `catalog/${name}`),
  ];
  for (const name of names) {
    hash.update(name).update(await readFile(new URL(name, output)));
  }
  return hash.digest("hex").slice(0, 12);
}

// Writes the page, which Home Assistant loads as a module, and the texts of each
// language, which the page loads when it needs them.
import { createHash } from "node:crypto";
import { readdir, readFile, rm, writeFile } from "node:fs/promises";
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
  outdir: "../custom_components/suitcase_list/frontend",
  splitting: true,
  // Without a hash: the address of the whole folder already changes.
  chunkNames: "texts/[name]",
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
  await rm(new URL("texts/", output), { recursive: true, force: true });
  await build(options);
  await writeFile(
    new URL("build.json", output),
    `${JSON.stringify({ id: await hashFiles() })}\n`,
  );
}

/** Browsers keep the files for a month: other files must have another address. */
async function hashFiles() {
  const hash = createHash("sha256");
  const found = await readdir(output, { recursive: true });
  const names = found.filter((name) => /\/|^panel\.js$/.test(name)).sort();
  for (const name of names) {
    hash.update(name).update(await readFile(new URL(name, output)));
  }
  return hash.digest("hex").slice(0, 12);
}

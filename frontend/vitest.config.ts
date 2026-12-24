import { defineConfig } from "vitest/config";

// A test of the screens asks for a page with "// @vitest-environment happy-dom".
export default defineConfig({
  test: { include: ["test/**/*.test.ts"], environment: "node" },
});

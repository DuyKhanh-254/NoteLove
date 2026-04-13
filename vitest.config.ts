import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const resolveFromRoot = (relativePath: string) =>
  fileURLToPath(new URL(relativePath, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@ka/core": resolveFromRoot("./packages/core/src/index.ts"),
      "@ka/data": resolveFromRoot("./packages/data/src/index.ts"),
      "@ka/design": resolveFromRoot("./packages/design/src/index.ts"),
      "@ka/types": resolveFromRoot("./packages/types/src/index.ts")
    }
  },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    passWithNoTests: false
  }
});

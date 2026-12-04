import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src"), "server-only": path.resolve(__dirname, "tests/stubs/server-only.ts") } },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // ЛЗ 10: порог покрытия модульными тестами — для логики без базы данных и браузера.
    // Код, работающий с PostgreSQL, проверяют интеграционные тесты (tests/e2e) — в этот замер он не входит.
    coverage: {
      provider: "v8",
      include: [
        "src/lib/assistant.ts", "src/lib/question-router.ts", "src/lib/roles.ts", "src/lib/mentor-utils.ts",
        "src/lib/utils/**/*.ts", "src/lib/server/ai.ts", "src/lib/server/assistant.ts", "src/lib/server/rate-limit.ts",
      ],
      thresholds: { lines: 60, statements: 60, functions: 60, branches: 50 },
      reporter: ["text-summary", "text"],
    },
  },
});

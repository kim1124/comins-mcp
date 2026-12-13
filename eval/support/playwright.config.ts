import { defineConfig } from "@playwright/test";

const appDir = process.env.GRADE_APP_DIR;
const port = process.env.GRADE_PORT;
const taskId = process.env.GRADE_TASK;
if (!appDir || !port || !taskId) throw new Error("GRADE_APP_DIR, GRADE_PORT, GRADE_TASK가 필요합니다.");

export default defineConfig({
  testDir: `../tasks/${taskId}`,
  testMatch: "grade.spec.ts",
  outputDir: `${appDir}/.grade-results`,
  timeout: 30_000,
  retries: 0,
  workers: 1,
  reporter: [["json", { outputFile: `${appDir}/.grade-report.json` }]],
  use: { baseURL: `http://127.0.0.1:${port}`, viewport: { width: 1280, height: 900 }, trace: "off" },
  webServer: {
    command: `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${port} --strictPort`,
    cwd: appDir,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
  },
});

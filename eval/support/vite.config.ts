// 채점 사본에서만 쓰는 빌드 설정. 앱의 CominsTable 호출을 기록하는 대역을 끼운다.
import path from "node:path";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^comins-table$/, replacement: path.join(root, "grade-shim.ts") },
      {
        find: /^comins-table-original$/,
        replacement: path.join(root, "node_modules/comins-table/dist/index.js"),
      },
    ],
  },
});

// 과제와 채점 환경의 해시를 고정한다. 본 실행은 이 값과 다르면 시작하지 않는다.
import { writeFile } from "node:fs/promises";

import { LOCK_FILE, taskHashes } from "./tasks";

await writeFile(LOCK_FILE, `${JSON.stringify(await taskHashes(), null, 2)}\n`);

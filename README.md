# comins-mcp

앱에 설치된 Comins 라이브러리 버전의 문서와 API를 찾는 로컬 stdio MCP 서버입니다. 현재 React용 `comins-table` **0.2.3**, **0.2.5**를 수록합니다.

서버는 사용자의 컴퓨터에서 실행되며 네트워크에 접속하거나 앱 파일을 읽고 쓰지 않습니다. Node.js 22 이상이 필요합니다.

## 설치

사용하는 AI 코딩 도구에 등록합니다.

```sh
# Claude Code
claude mcp add --transport stdio comins -- npx -y comins-mcp

# Codex
codex mcp add comins -- npx -y comins-mcp

# OpenCode
opencode mcp add comins -- npx -y comins-mcp
```

`mcpServers` 형식의 설정 파일을 쓰는 도구에서는 다음 값을 적습니다. Windows에서 `npx`를 찾지 못하면 `command`를 `cmd`로, `args`를 `["/c", "npx", "-y", "comins-mcp"]`로 바꿉니다.

```json
{
  "mcpServers": {
    "comins": { "command": "npx", "args": ["-y", "comins-mcp"] }
  }
}
```

## 도구

| 도구 | 하는 일 |
| --- | --- |
| `comins_resolve` | 앱에 설치된 버전의 문서가 있는지 확인하고 `contextId`를 준다 |
| `comins_search` | 하려는 일, 증상, API 이름으로 문서의 절과 타입 선언을 찾는다 |
| `comins_read` | 검색 결과의 `id`나 API 이름으로 본문과 타입 선언을 읽는다 |

수록하지 않은 버전이나 지원하지 않는 기능은 다른 버전의 내용으로 대신하지 않고 그 사실을 알립니다.

## 저장소에서 실행

```sh
npm ci
node src/server.ts
```

저장소에서는 Node.js 24 이상을 사용합니다. 등록할 때는 `npx -y comins-mcp` 대신 `node /absolute/path/to/src/server.ts`를 적습니다.

## 새 버전 수록과 검증

`src/sources.ts`에 배포 버전, 커밋, npm tarball URL과 무결성 값을 추가한 뒤 `npm run bundle`을 실행합니다. 생성에는 npm 레지스트리 접속과 배포 커밋이 있는 원본 Git 저장소가 필요합니다. 원본 저장소의 기본 경로는 `../comins/data-table`이며 `COMINS_TABLE_REPO`로 바꿀 수 있습니다.

```sh
npm ci --prefix eval/template
npm run typecheck
npm test
npm run check:package
npx playwright install chromium
npm run eval:selfcheck
```

`npm run check:package`는 배포 파일을 만들어 빈 폴더에 설치하고 실제로 실행해 봅니다.

## 라이선스

MIT. 수록한 `comins-table` 문서와 타입 선언도 MIT이며 고지는 각 묶음의 `docs/LICENSE`에 있습니다.

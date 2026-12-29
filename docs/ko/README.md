# Comins MCP

[English](https://github.com/kim1124/comins-mcp/blob/main/README.md) · [연결 가이드](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/01-connect-a-host.md) · [변경 이력](https://github.com/kim1124/comins-mcp/blob/main/CHANGELOG.md) · [Comins 홈페이지](https://comins-website.vercel.app/ko/)

<a href="https://comins-website.vercel.app/ko/"><img src="https://raw.githubusercontent.com/kim1124/comins-layout/main/example/public/comins-symbol.svg" width="64" height="64" alt="Comins 홈페이지" /></a>

[![npm version](https://img.shields.io/npm/v/comins-mcp.svg)](https://www.npmjs.com/package/comins-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/kim1124/comins-mcp/blob/main/LICENSE)

`comins-mcp`는 앱에 설치한 Comins 버전에 맞는 한국어 가이드와 API 선언을 찾는 로컬 stdio MCP 서버다. `comins-table`, `comins-sortable`, `comins-grid-layout`, `comins-capture`의 문서 묶음을 함께 배포한다.

**Keywords:** MCP, Model Context Protocol, stdio, Comins, Korean guides, API declarations, comins-table, comins-sortable, comins-grid-layout, comins-capture, Claude Code, Codex, OpenCode

## 0.2.3의 새로운 점

- Table 0.2.7, Grid Layout 0.3.2, Sortable 0.1.10, Capture 0.0.3의 가이드와 API 선언을 추가한다. 이전 버전도 계속 조회할 수 있다.
- Grid Layout React·Vue 가이드(0.3.1, 0.3.2)에 `fitWidgetToColumns`가 결과 너비를 `maxW` 이내로 유지하며, 이미 `maxW`보다 넓은 위젯은 줄어든다는 내용을 추가한다.
- Table 0.2.7에서 React Server Components를 미지원으로 표시한다. "RSC", "서버 컴포넌트" 검색은 `UNSUPPORTED`를 반환하고, SSR 검색은 가이드를 반환한다.
- Capture 0.0.3의 `window` 부재 안내를 래스터 출력과 재구성되는 SVG 출력으로 좁힌다. 변경 없는 SVG는 `window` 없이 반환된다.
- Capture에서 설치 버전에 맞는 브라우저 지원 절을 반환한다. 0.0.3에서는 래스터 자르기, 워터마크, 제한적 요소 제외 지원과 일부 래스터 축소만 분할 렌더링된다는 점을 안내한다.

자세한 내용은 [변경 이력](https://github.com/kim1124/comins-mcp/blob/main/CHANGELOG.md)을 참고한다.

## 설치

Node.js 22 이상, `npx`를 포함한 npm, 로컬 stdio MCP 서버를 실행할 수 있는 AI 코딩 호스트가 필요하다. 앱 폴더에서 터미널을 열고 호스트에 `comins` 서버를 등록한다.

```sh
# Claude Code — 같은 프로젝트에서 Claude Code를 열고 /mcp로 확인
claude mcp add --transport stdio comins -- npx -y comins-mcp
claude mcp list

# Codex — 새 Codex 세션을 열고 /mcp로 확인
codex mcp add comins -- npx -y comins-mcp
codex mcp list

# OpenCode 2.x — 목록에서 comins와 연결 상태 확인
opencode mcp add comins -- npx -y comins-mcp
opencode mcp list
```

수동 JSON/TOML 설정, 설정 범위, Windows 설정, 서버 버전 고정은 [호스트 연결 가이드](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/01-connect-a-host.md)를 참고한다.

## 빠른 시작

앱에 설치된 `comins-table`의 `package.json`에서 `version`을 확인하거나 다음 명령을 실행한다.

```sh
npm ls comins-table
```

이 예시는 **0.2.7**을 조회한다. 실제 작업에서는 앱에 설치한 버전을 사용하고, 호스트에 아래 메시지를 보낸다.

> comins MCP 서버로 React용 comins-table 0.2.7을 확인해 줘. “컬럼 왼쪽 고정”을 검색하고 관련 절을 읽어서 왼쪽에 고정하는 방법을 알려 줘. 출처도 알려 주고 파일은 수정하지 마.

아래는 로컬 stdio 서버 호출의 구조화 응답을 줄인 것이다(호스트에 따라 텍스트로 보일 수 있다).

1. `comins_resolve`를 `{"version":"0.2.7"}`으로 호출한다.

   ```json
   { "status": "OK", "contextId": "comins-table@0.2.7/react" }
   ```

2. `comins_search`를 `{"contextId":"comins-table@0.2.7/react","query":"컬럼 왼쪽 고정"}`으로 호출한다.

   ```json
   { "status": "OK", "items": [{ "id": "22-column-pinning#column-pinning", "title": "Column Pinning" }] }
   ```

3. `comins_read`를 `{"contextId":"comins-table@0.2.7/react","id":"22-column-pinning#column-pinning"}`으로 호출한다.

   ```json
   {
     "status": "OK",
     "version": "comins-table@0.2.7",
     "source": "docs/ko/22-column-pinning.md:1 (커밋 aabcc4a)",
     "body": "# Column Pinning > Column Pinning\n\nColumn Pinning은 Body, Header와 Summary가 수평 Scroll될 때 configured Column을 계속 표시합니다. Column 또는 2단계 Header Group에 `pinned: \"left\"` 또는 `pinned: \"right\"`를 지정합니다."
   }
   ```

`source` 경로는 표시된 커밋의 `comins-table` 저장소 기준이다. [0.2.7 원본 가이드](https://github.com/kim1124/comins-table/blob/aabcc4a51f4acf2f1d6a53239d92922fc6b3d29f/docs/ko/22-column-pinning.md)

## 지원 패키지

아래 표는 서버 0.2.3에 수록한 자료다. 0.1.1까지는 React용 Table만 제공한다.

| npm | version | framework |
| --- | --- | --- |
| `comins-table` | `0.2.3`, `0.2.5`, `0.2.6`, `0.2.7` | `react` |
| `comins-sortable` | `0.1.8`, `0.1.9`, `0.1.10` | `vanilla`, `react`, `vue`, `svelte`, `core` |
| `comins-grid-layout` | `0.3.1`, `0.3.2` | `react`, `vue`, `core` |
| `comins-capture` | `0.0.2`, `0.0.3` | `vanilla`, `react`, `vue`, `svelte` |

패키지를 생략하면 `comins-table`, 프레임워크를 생략하면 `react`로 조회한다. Capture는 모든 환경에서 같은 루트 API를 사용하며 연동 예제가 다르다.

## 도구

| 도구 | 입력 | 응답 |
| --- | --- | --- |
| `comins_resolve` | 필수 `version`, 선택 `package`·`framework` | `status`, `available`, 성공 시 `contextId` |
| `comins_search` | 필수 `contextId`, `query` | `status`, 최대 5개 결과(`id`, `title`, `excerpt`) |
| `comins_read` | 필수 `contextId`, `id` | `status`, 성공 시 `body`, 가이드 절의 경우 `source` |

글자 수 제한, Vue용 Sortable 호출 예, `contextId` 규칙, 상태별·연결 문제 해결은 [도구와 문제 해결 가이드](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/02-tools-and-troubleshooting.md)를 참고한다.

## 네트워크와 개인정보

- `npx`는 패키지와 의존성을 확인하거나 내려받을 때 설정된 npm 레지스트리에 접속할 수 있다. [npm exec 문서](https://docs.npmjs.com/cli/v11/commands/npm-exec/)
- MCP 서버는 로컬에서 stdio로 실행되며 동봉한 문서와 선언을 읽는다. 네트워크에 접속하거나 앱 파일을 읽고 쓰지 않는다. 설치 버전은 호스트나 사용자가 넘긴다.
- 코딩 호스트는 프롬프트, 도구 인자, 응답을 설정된 모델 제공자에게 보낼 수 있다. 이 데이터에는 호스트와 모델 제공자의 처리 정책이 적용된다.

## 문서

- 호스트 연결: [한국어](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/01-connect-a-host.md) · [English](https://github.com/kim1124/comins-mcp/blob/main/docs/user/01-connect-a-host.md)
- 도구와 문제 해결: [한국어](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/02-tools-and-troubleshooting.md) · [English](https://github.com/kim1124/comins-mcp/blob/main/docs/user/02-tools-and-troubleshooting.md)
- 유지보수 문서(한국어): [설계](https://github.com/kim1124/comins-mcp/blob/main/docs/design.md) · [평가 기록](https://github.com/kim1124/comins-mcp/blob/main/docs/evaluation.md)

## 개발

이 저장소를 내려받아 실행할 때는 Node.js 24 이상을 사용한다. 호스트에서 내려받은 소스를 사용하려면 `npx` 실행 명령과 인자를 `node /absolute/path/to/src/server.ts`로 바꾼다.

```sh
npm ci
node src/server.ts          # stdio로 MCP 메시지를 기다림
npm run typecheck
npm test
npm run check:package       # 배포 파일을 만들어 임시 프로젝트에 설치하고 서버 실행
```

평가 자체 검사를 하려면 먼저 평가용 앱의 의존성과 Chromium을 설치한다.

```sh
npm ci --prefix eval/template && npx playwright install chromium && npm run eval:selfcheck
```

유지보수 명령: `npm run check:latest`는 npm에 접속해 네 제품의 최신 버전과 무결성을 확인한다. `npm run eval:products`는 Ollama의 `comins-eval-gemma4` 모델에 네 제품 질문 12개를 묻고 답변 원문을 `.local/eval/products.json`에 저장한다(정규식 판정은 1차 확인이므로 답변을 직접 읽는다). 묶음을 다시 만들 때는 `COMINS_ROOT=/path/to/comins npm run bundle -- comins-sortable@0.1.10`을 실행한다.

## 라이선스와 지원

[MIT](https://github.com/kim1124/comins-mcp/blob/main/LICENSE). 네 제품에서 수록한 문서와 선언도 MIT 라이선스를 따른다. 고지는 [bundles](https://github.com/kim1124/comins-mcp/tree/main/bundles) 아래 각 묶음의 `docs/LICENSE`에 있다.

보안 취약점은 [SECURITY.md](https://github.com/kim1124/comins-mcp/blob/main/SECURITY.md)에 따라 비공개로 신고한다. 최신 배포된 `0.x` 버전만 보안 수정을 받는다.

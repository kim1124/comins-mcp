# comins-mcp

[npm](https://www.npmjs.com/package/comins-mcp)
· [English](https://github.com/kim1124/comins-mcp/blob/main/README.md)
· [Comins 홈페이지](https://comins-website.vercel.app/ko/)
· [변경 이력](https://github.com/kim1124/comins-mcp/blob/main/CHANGELOG.md)

## 목차

- [소개와 요구 사항](#소개와-요구-사항)
- [설치와 연결 확인](#설치와-연결-확인)
- [첫 질문과 실제 응답](#첫-질문과-실제-응답)
- [도구 입력·응답·제한](#도구-입력응답제한)
- [문제 해결](#문제-해결)
- [서버 버전 고정과 업데이트](#서버-버전-고정과-업데이트)
- [네트워크와 개인정보](#네트워크와-개인정보)
- [개발과 검증](#개발과-검증)
- [라이선스](#라이선스)

## 소개와 요구 사항

comins-mcp는 앱에 설치한 Comins 버전에 맞는 한국어 가이드와 API 선언을 찾는 로컬 stdio MCP 서버다. 아래 표는 서버 0.2.3에 수록한 자료다. 0.1.1까지는 React용 Table만 제공한다.

| npm | version | framework |
| --- | --- | --- |
| `comins-table` | `0.2.3`, `0.2.5`, `0.2.6`, `0.2.7` | `react` |
| `comins-sortable` | `0.1.8`, `0.1.9`, `0.1.10` | `vanilla`, `react`, `vue`, `svelte`, `core` |
| `comins-grid-layout` | `0.3.1`, `0.3.2` | `react`, `vue`, `core` |
| `comins-capture` | `0.0.2`, `0.0.3` | `vanilla`, `react`, `vue`, `svelte` |

패키지를 생략하면 Table, 프레임워크를 생략하면 React로 조회한다. Capture는 모든 환경에서 같은 루트 API를 사용하며 연동 예제가 다르다. 아래는 Vue에서 Sortable을 조회하는 도구별 입력이다. 실제 호출에는 첫 응답의 `contextId`를 사용한다.

1. `comins_resolve` → `{"package":"comins-sortable","version":"0.1.10","framework":"vue"}`
2. `comins_search` → `{"contextId":"comins-sortable@0.1.10/vue","query":"SortableRoot"}`
3. `comins_read` → `{"contextId":"comins-sortable@0.1.10/vue","id":"SortableRoot"}`

Node.js 22 이상, `npx`를 포함한 npm, 로컬 stdio MCP 서버를 실행할 수 있는 AI 코딩 호스트가 필요하다.

## 설치와 연결 확인

앱 폴더에서 터미널을 열고 사용하는 호스트의 절차를 따른다. 각 명령은 `comins`라는 이름으로 서버를 등록한다. 호스트가 연결할 때 서버를 실행한다.

### Claude Code

```sh
claude mcp add --transport stdio comins -- npx -y comins-mcp
claude mcp list
```

기본 등록 범위는 현재 프로젝트다. 목록에서 `comins`를 찾는다. 같은 프로젝트에서 Claude Code를 열고 `/mcp`로 연결을 확인한다. 수동으로 프로젝트에 설정하려면 프로젝트 루트의 `.mcp.json`에 항목을 추가하고, 호스트가 묻는 경우 승인한다. [Claude Code MCP 문서](https://code.claude.com/docs/en/mcp)

```json
{
  "mcpServers": {
    "comins": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "comins-mcp"]
    }
  }
}
```

### Codex

```sh
codex mcp add comins -- npx -y comins-mcp
codex mcp list
```

목록에서 `comins`가 등록됐는지 확인한다. 새 Codex 세션을 열고 `/mcp`에서 서버와 도구를 확인한다. 수동 설정은 `~/.codex/config.toml` 또는 신뢰한 프로젝트의 `.codex/config.toml`에 다음 항목을 추가한다. [Codex MCP 문서](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)

```toml
[mcp_servers.comins]
command = "npx"
args = ["-y", "comins-mcp"]
```

### OpenCode 2.x

```sh
opencode mcp add comins -- npx -y comins-mcp
opencode mcp list
```

같은 프로젝트에서 목록 명령을 실행해 `comins`와 연결 상태를 확인한다. 수동 설정은 프로젝트의 `opencode.json` 또는 `opencode.jsonc`에 항목을 추가한다. OpenCode 1.x의 설정 형식은 전환 가이드를 참고한다. [OpenCode MCP 문서](https://opencode.ai/docs/mcp-servers#local) · [OpenCode 전환 가이드](https://opencode.ai/docs/migrate-v1/#mcp-servers)

```json
{
  "mcp": {
    "servers": {
      "comins": {
        "type": "local",
        "command": ["npx", "-y", "comins-mcp"]
      }
    }
  }
}
```

기존 설정 파일에는 `comins` 항목을 합친다. 어느 호스트에서든 첫 도구 호출이 성공하면 서버가 응답하는 것을 확인할 수 있다.

## 첫 질문과 실제 응답

앱에 설치된 `comins-table` 버전을 확인한다. 설치된 패키지의 `package.json`에서 `version`을 읽는다. npm을 사용한다면 다음 명령으로도 확인할 수 있다.

```sh
npm ls comins-table
```

이 예시는 **0.2.7**을 조회한다. 구현 방법을 물을 때는 앱에 설치한 버전을 사용한다. 조회를 시험하려면 호스트에 아래 메시지를 보낸다.

> comins MCP 서버로 React용 comins-table 0.2.7을 확인해 줘. “컬럼 왼쪽 고정”을 검색하고 관련 절을 읽어서 왼쪽에 고정하는 방법을 알려 줘. 출처도 알려 주고 파일은 수정하지 마.

아래는 로컬 stdio 서버를 실제로 호출해 받은 구조화 응답을 줄인 것이다. 호스트에 따라 텍스트로 보일 수 있다.

1. `comins_resolve`를 `{"version":"0.2.7"}`으로 호출한다. 응답에서 `contextId` 문자열을 가져온다.

   ```json
   {
     "status": "OK",
     "contextId": "comins-table@0.2.7/react"
   }
   ```

2. `comins_search`를 `{"contextId":"comins-table@0.2.7/react","query":"컬럼 왼쪽 고정"}`으로 호출한다. 질문에 맞는 절의 `id`를 가져온다.

   ```json
   {
     "status": "OK",
     "items": [
       {
         "id": "22-column-pinning#column-pinning",
         "title": "Column Pinning"
       }
     ]
   }
   ```

3. `comins_read`를 `{"contextId":"comins-table@0.2.7/react","id":"22-column-pinning#column-pinning"}`으로 호출한다. 가이드는 컬럼 정의에 `pinned: "left"`를 지정하는 방법을 안내한다.

   ```json
   {
     "status": "OK",
     "version": "comins-table@0.2.7",
     "source": "docs/ko/22-column-pinning.md:1 (커밋 aabcc4a)",
     "body": "# Column Pinning > Column Pinning\n\nColumn Pinning은 Body, Header와 Summary가 수평 Scroll될 때 configured Column을 계속 표시합니다. Column 또는 2단계 Header Group에 `pinned: \"left\"` 또는 `pinned: \"right\"`를 지정합니다."
   }
   ```

`source` 경로는 표시된 커밋의 comins-table 저장소 기준이다. [0.2.7 원본 가이드](https://github.com/kim1124/comins-table/blob/aabcc4a51f4acf2f1d6a53239d92922fc6b3d29f/docs/ko/22-column-pinning.md)

## 도구 입력·응답·제한

| 도구 | 입력 | 응답 |
| --- | --- | --- |
| `comins_resolve` | `version`은 필수다. 선택 입력인 `package`의 기본값은 `comins-table`, `framework`의 기본값은 `react`다. 각 입력은 최대 100자다. | `status`, `available`, 성공 시 `contextId`를 반환한다. |
| `comins_search` | `contextId`(최대 200자), `query`(1~500자)가 필요하다. 하려는 일, 증상, API 이름으로 검색한다. | `status`와 최대 5개 결과를 반환한다. 각 결과에는 `id`, `title`, `excerpt`가 있다. |
| `comins_read` | `contextId`(최대 200자), `id`(1~300자)가 필요하다. 검색 결과의 ID, API 이름, prop 이름을 쓴다. | `status`와 성공 시 절이나 선언을 담은 `body`를 반환한다. 가이드 절에는 `source`가 있고, 선언은 본문에 파일명과 줄 번호가 나온다. |

`0.2.7`처럼 정확한 설치 버전을 넘긴다. 버전 범위, 태그, 경로로는 문서 묶음을 고를 수 없다. 다음 도구에는 `comins_resolve`가 준 `contextId` 문자열만 그대로 넘긴다.

API를 사용하기 전에 질문에 맞는 절을 읽는다. 검색에는 비슷한 결과가 나올 수 있고, 읽기 응답은 필수 설정이 담긴 다른 절을 안내할 수 있다. 텍스트 응답과 구조화 데이터를 JSON으로 바꾼 값은 각각 20,000자 한도가 있다. 본문이 잘렸으면 범위를 좁혀 다시 검색한다.

## 문제 해결

- **서버가 없거나 연결되지 않는다.** 호스트를 실행하는 환경에서 `node --version`과 `npx --version`으로 확인한다. 설정 범위와 프로젝트 승인 상태를 확인한 뒤 호스트를 다시 연다. 호스트가 `npx`를 찾지 못하면 호스트의 `PATH`에 추가하거나 절대 경로를 설정한다. Windows에서 호스트가 `npx`를 직접 실행하지 못하면 `cmd.exe`와 인자 `["/c", "npx", "-y", "comins-mcp"]`를 사용한다.
- **도구가 보이지 않거나 호출되지 않는다.** 호스트에서 서버를 확인한 뒤 위의 첫 질문처럼 Comins로 조회하라고 명시한다.
- **입력 오류 또는 알 수 없는 `contextId`.** 필수 입력인 `version`을 빠뜨렸으면 넣는다. 컨텍스트 값이 잘못됐으면 `package`, 설치된 `version`, `framework`를 함께 넣어 `comins_resolve`를 다시 호출하고 그 응답의 `contextId` 문자열을 사용한다. 예: `comins_resolve({ package: "comins-sortable", version: "0.1.10", framework: "vue" })`. `package`와 `framework`를 빼면 Table의 React 문서를 찾는다.
- **`NEEDS_VERSION`.** 범위, 태그, 경로, 빈 값 대신 설치된 패키지의 정확한 `version` 값을 보낸다.
- **`VERSION_NOT_INDEXED`.** `available`을 확인한다. 설치한 버전이 목록에 없으면 해당 버전의 문서나 선언을 직접 확인한다. 서버는 다른 버전으로 대체하지 않는다.
- **`UNSUPPORTED`.** 응답에 해당 버전에서 미지원으로 표시된 기능이 나온다. 사용자에게 미지원임을 안내하고 prop이나 import를 지어내지 않는다. 질문의 다른 부분에 대한 검색 결과가 함께 올 수 있다.
- **`NO_EVIDENCE`.** 버전 확인에서 나오면 `available`에 패키지와 프레임워크가 있는지 확인한다. 검색이나 읽기에서 나오면 다른 표현, 정확한 API 이름, 또는 검색이 돌려준 ID로 다시 시도한다.

## 서버 버전 고정과 업데이트

예시처럼 서버 버전을 생략하면 `npx`가 프로젝트에 이미 설치된 버전을 쓸 수 있다. 최신 릴리스를 쓰려면 `comins-mcp@latest`를, 여러 환경에서 같은 버전을 쓰려면 `comins-mcp@0.2.3`처럼 버전을 적는다. 이 값은 서버 버전이고, `comins_resolve`에 넘기는 버전은 앱에 설치된 라이브러리의 버전이다.

고정한 서버를 업데이트하려면 호스트 설정의 버전을 바꾼다. 호스트를 다시 연 뒤 연결을 확인하고 앱의 버전으로 첫 조회를 다시 실행한다. 문서 묶음은 서버 패키지와 함께 배포된다. npm에는 배포 패키지의 README가 표시되므로 저장소의 README 수정은 다음 배포 때 반영된다. [npm 패키지 README 문서](https://docs.npmjs.com/about-package-readme-files/)

## 네트워크와 개인정보

- `npx`는 패키지와 의존성을 확인하거나 내려받을 때 설정된 npm 레지스트리에 접속할 수 있다. [npm exec 문서](https://docs.npmjs.com/cli/v11/commands/npm-exec/)
- MCP 서버는 로컬에서 stdio로 실행되며 동봉한 문서와 선언을 읽는다. 네트워크에 접속하거나 앱 파일을 읽고 쓰지 않는다. 설치 버전은 호스트나 사용자가 넘긴다.
- 코딩 호스트는 프롬프트, 도구 인자, 응답을 설정된 모델 제공자에게 보낼 수 있다. 이 데이터에는 호스트와 모델 제공자의 처리 정책이 적용된다.

## 개발과 검증

이 저장소를 내려받아 실행할 때는 Node.js 24 이상을 사용한다.

```sh
npm ci
node src/server.ts
```

서버는 stdio로 MCP 메시지를 기다린다. 호스트에서 내려받은 소스를 사용하려면 `npx` 실행 명령과 인자를 `node /absolute/path/to/src/server.ts`로 바꾼다.

```sh
npm run typecheck
npm test
npm run check:package
```

패키지 검사는 배포 파일을 만들어 임시 프로젝트에 설치하고 설치된 서버를 실행한다. 평가 자체 검사를 하려면 먼저 평가용 앱의 의존성과 Chromium을 설치한다.

```sh
npm ci --prefix eval/template
npx playwright install chromium
npm run eval:selfcheck
```

[설계](https://github.com/kim1124/comins-mcp/blob/main/docs/design.md)와 [평가 기록](https://github.com/kim1124/comins-mcp/blob/main/docs/evaluation.md)은 한국어다.

유지보수 시 `npm run check:latest`로 npm에 접속해 각 제품의 최신 버전과 무결성을 확인한다. 묶음을 다시 만들 때는 제품 저장소들이 있는 상위 경로를 지정한다.

로컬 LLM 점검은 Ollama의 `comins-eval-gemma4` 모델에 네 제품 질문 12개를 묻는다. 답변 원문은 `.local/eval/products.json`에 저장된다. 정규식 판정은 1차 확인이므로 답변을 직접 읽는다.

```sh
npm run eval:products
```

```sh
COMINS_ROOT=/path/to/comins npm run bundle -- comins-sortable@0.1.10
```

## 라이선스

[MIT](https://github.com/kim1124/comins-mcp/blob/main/LICENSE). 네 제품에서 수록한 문서와 선언도 MIT 라이선스를 따른다. 고지는 각 묶음의 `docs/LICENSE`에 있다. [comins-table 0.2.6 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-table/0.2.6/docs/LICENSE), [comins-table 0.2.7 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-table/0.2.7/docs/LICENSE) · [comins-sortable 0.1.8 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-sortable/0.1.8/docs/LICENSE), [comins-sortable 0.1.9 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-sortable/0.1.9/docs/LICENSE), [comins-sortable 0.1.10 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-sortable/0.1.10/docs/LICENSE) · [comins-grid-layout 0.3.1 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-grid-layout/0.3.1/docs/LICENSE), [comins-grid-layout 0.3.2 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-grid-layout/0.3.2/docs/LICENSE) · [comins-capture 0.0.2 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-capture/0.0.2/docs/LICENSE), [comins-capture 0.0.3 고지](https://github.com/kim1124/comins-mcp/blob/main/bundles/comins-capture/0.0.3/docs/LICENSE)

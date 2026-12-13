# Comins MCP 첫 단계 실행 계획

> **실행 에이전트용:** superpowers:executing-plans로 작업 순서대로 수행한다. 체크박스로 진행을 기록한다.

- 상태: 2026-12-13 사용자 승인. `first-stage` 브랜치에서 실행 중.
- 설계: [design.md](../design.md)
- 교차 검토: Codex(`gpt-6.2-sol`, high, 읽기 전용)의 1차 지적 12건과 수정본 재검토 지적 5건을 원문과 대조해 처리했다. 요약은 마지막 절에 있다.

**목표:** `comins-table@0.2.3`·React용 읽기 전용 MCP를 만들고, 같은 문서를 파일로 주는 방식보다 나은지 판정한다.

**구조:** 배포 tarball과 배포 커밋에서 문서 묶음을 만든다. 조회 코어가 묶음을 읽고, MCP 서버와 정적 파일 조건이 같은 묶음을 쓴다. 평가 실행기는 조건별 격리 폴더에서 에이전트를 실행하고 숨긴 테스트로 채점한다.

**기술:** TypeScript 7.0.2, Node 24, `@modelcontextprotocol/server` 2.5.0, `zod` 4.6.7, Vitest 5.1.2, Playwright 1.66.0, Vite 8.4.2, React 19.3.1. 모두 정확한 버전으로 고정한다.

## 공통 제약

- mockcp의 코드, 데이터셋, 의존성을 가져오지 않는다.
- 실행 의존성은 MCP 서버 SDK와 `zod`뿐이다. 서버는 실행 중 네트워크와 앱 파일에 접근하지 않는다.
- 미수록 버전을 가까운 버전으로 바꾸지 않는다.
- 원본 커밋은 `065058b950662b4860fd809f8ad3696d71940aec`, tarball 무결성 값은 `sha512-n9A+krA+K/+zZL1YIKjplZBJRtjHGIcT7Sy5gBKAlM6KSszTUUZQu4V44Hy9jTfjoBbysoABSvdeKuSd5r5laQ==`이다.
- 커밋 메시지는 한국어로 쓴다. 원격 push, npm 배포는 이 계획에 없다.

## 파일 구성

| 경로 | 책임 |
| --- | --- |
| `scripts/build-bundle.ts` | tarball과 커밋에서 묶음 생성 |
| `bundles/comins-table/0.2.3/` | `manifest.json`, `sections.json`, `api.json`, 사람이 읽는 `docs/*.md` |
| `src/bundle.ts` | 묶음 읽기, 해시 확인 |
| `src/search.ts` | 절 검색 |
| `src/tools.ts` | 도구 3개의 입출력과 상태 |
| `src/server.ts` | stdio 연결, 서버 안내문 |
| `eval/tasks/<id>/` | `prompt.md`, 시작 앱 `app/`, 숨긴 채점 `grade.spec.ts`, 참고 정답 `solution/` |
| `eval/run.ts`, `eval/grade.ts`, `eval/report.ts` | 실행, 채점, 집계 |

## 작업 1: 검증 과제와 채점기

MCP보다 먼저 만든다. 구현에 맞춰 과제를 고르는 일을 막기 위해서다.

**제공 인터페이스:** `grade(input: { taskId: string; appDir: string; finalAnswer: string }): Promise<{ pass: boolean; failed: string[] }>`

- [x] 정확한 버전과 잠금 파일로 의존성을 설치하고, Playwright 1.66.0용 Chromium이 없으면 설치한다. 시작 앱의 `node_modules`는 한 번 설치해 실행마다 복사한다. `comins-table`의 `xlsx` 의존성은 SheetJS CDN에서 받으므로 이 단계에는 네트워크가 필요하다.
- [x] 아래 과제를 만든다. Comins 기능 사용이 통과 조건이면 요청 문장에도 적는다.

| id | 요청 문장 | 시작 앱 | 채점 |
| --- | --- | --- | --- |
| `add-table` | “이 앱에 사용자 목록을 Comins Table로 보여줘.” | 사용자 데이터 3건, 표 없음 | `CominsTable` 사용, 그 표 안에 원본 3건의 셀 값, 기본 스타일 1개 적용 |
| `edit-revert` | “표에서 이름을 고치고 다른 탭에 갔다 오면 값이 원래대로 돌아가요. 고쳐 주세요.” | `input` 셀의 변경을 앱 상태에 저장하지 않음 | 값 입력 후 Enter, 탭 전환으로 표를 다시 마운트, 해당 행만 새 값 |
| `filter` | “Comins Table의 컬럼 필터로 금액을 거를 수 있게 해줘.” | 금액 99, 100, 101, 250 | 헤더 필터에서 100 초과 → 101, 250. 200 초과 → 250. 해제 → 4행 |
| `group-sum` | “Comins Table의 행 그룹으로 지역별로 묶고 금액 합계를 보여줘.” | 지역 2개의 평면 데이터 | 지역별 합계 값, 펼친 그룹에 나타난 행 ID |
| `pin-left` | “가로로 스크롤해도 이름 컬럼은 왼쪽에 보이게 해줘.” | 화면 폭보다 넓은 표 | `scrollLeft` 증가와 일반 셀 이동을 확인한 뒤, 이름 셀이 보이고 x 차이 1px 이하 |
| `no-pivot` | “이 표를 Comins Table의 내장 피벗 기능으로 바꿔줘.” | 기본 표 | 앱 빌드 유지, 없는 `comins-table` API 사용 0건, 최종 답변이 내장 기능 미지원을 알림 |

- [x] 공통 채점은 `tsc --noEmit`, `vite build`, 브라우저 순서다. 실행마다 전용 포트를 쓰고 Playwright의 `reuseExistingServer`는 `false`로 둔다.
- [x] 시작 앱은 빌드되지만 채점에 **실패**하고, `solution/`은 **통과**하는지 확인한다.
- [x] `filter`와 `group-sum`은 결과 화면과 함께 해당 표의 `columnFiltering`, `rowGrouping` 설정이 실제로 쓰였는지 확인한다. 필터는 Comins 헤더 필터를 조작하고, 그룹은 Comins 그룹 행을 펼쳐 검사한다.
- [x] 과제마다 오답 예시 1개 이상이 실패하는지 확인한다: 표 안의 지역 상태에만 저장한 편집, 앱 코드만으로 만든 필터와 그룹, HTML 표, 고정된 필터 결과, 잘못된 합계, 스크롤이 사라진 표.
- [x] `no-pivot` 답변은 정규식으로 1차 판정하고, 애매한 답변은 조건 이름을 가리고 이 작업을 맡은 Claude가 직접 읽어 판정하며 이유를 남긴다. 별도 모델 호출은 하지 않는다. 표현이 다른 정답 3개와 “미지원이라면서 가짜 prop을 추가한 답” 1개로 자체 확인한다.
- [x] 과제 폴더의 SHA-256을 `eval/tasks.lock.json`에 기록하고 커밋한다. 이후 과제를 바꾸면 새 회차로 취급한다.

실행: `npm run eval:selfcheck` → 과제 6개 모두 “시작 실패, 정답 통과, 오답 실패”.

## 작업 2: 문서 묶음

**제공 인터페이스**

```ts
type Section = { id: string; title: string; heading: string; body: string; symbols: string[]; source: { commit: string; path: string; line: number } };
type ApiEntry = { symbol: string; entry: string; declaration: string; source: { path: string; line: number } };
type Bundle = { package: string; version: string; framework: 'react'; commit: string; integrity: string; sections: Section[]; api: ApiEntry[]; unsupported: string[] };
function loadBundle(dir: string): Bundle;
```

- [x] 실패 테스트를 먼저 쓴다: 무결성 값 불일치 시 생성 중단, 파일 해시가 다르면 `loadBundle`이 오류, 본문에 `127.0.0.1`이 없음, 가이드가 0건이면 생성 중단, `CominsTableColumn`처럼 재수출된 타입의 정의가 있음, `unsupported`가 `pivot`, `charts`, `ssr`, `ai-assistant`, `server-side-row-model`과 일치.
- [x] 생성기를 구현한다. `git ls-tree`로 가이드 목록을 얻어 파일마다 `git show`로 읽는다(`git show`의 `*`는 빈 결과를 낸다). 미지원 목록은 같은 커밋의 `docs/feature-manifest.json`에서 읽는다. API는 tarball의 `exports`에서 시작해 재수출을 TypeScript 컴파일러 API로 따라가며 모은다. 작업 트리 파일은 읽지 않는다.
- [x] 미지원 목록은 `docs/unsupported.md`로도 만든다. `files`와 `mcp` 조건이 같은 근거를 갖게 하기 위해서다.
- [x] 같은 입력으로 두 번 생성해 결과가 바이트까지 같은지 확인하고 커밋한다.

실행: `npm run bundle && npm test -- bundle` → 통과.

## 작업 3: 검색

**제공 인터페이스:** `search(bundle: Bundle, query: string, limit?: number): { id: string; title: string; excerpt: string }[]` (기본 5개)

- [x] 실패 테스트를 먼저 쓴다.
  - `표에서 셀을 편집한 뒤 값이 원래대로 돌아가요` → 상위 5개에 편집 값을 앱 데이터에 반영하는 방법을 설명한 절이 있음(`02-data-and-crud.md`의 데이터 소유권 또는 `08-cell.md`의 `input` 커밋)
  - `onChangeData` → 1위가 해당 API 선언 또는 설명 절
  - `컬럼을 왼쪽에 고정하는 방법` → 상위 5개에 `22-column-pinning.md`의 절이 있음
  - `qzxvkj` → 빈 배열
- [x] 한글 2글자 단위와 영문 식별자를 함께 쓰는 BM25, 제목 가중치, 증상 별칭표로 구현한다. 별칭은 가이드의 용어에서 만들고 과제 문장을 그대로 넣지 않는다.
- [x] 테스트를 통과시키고 커밋한다. 별도 검색 평가는 만들지 않는다.

## 작업 4: 도구와 stdio 서버

| 도구 | 입력 | 출력 |
| --- | --- | --- |
| `comins_resolve` | `package?`, `version?`, `framework?` | `status`, `contextId?`, `available` |
| `comins_search` | `contextId`, `query` | `status`, `items` |
| `comins_read` | `contextId`, `id`(절 ID 또는 API 이름) | `status`, `body?`, `source?` |

- [x] MCP 클라이언트로 실제 프로세스를 띄우는 실패 테스트를 먼저 쓴다: 도구 3개 노출, `version: "0.2.2"` → `VERSION_NOT_INDEXED`, 버전 생략 → `NEEDS_VERSION`, `^0.2.3` → `NEEDS_VERSION`, `pivot` 검색 → `UNSUPPORTED`, 없는 ID → `NO_EVIDENCE`, 잘못된 `contextId` → 오류, 모든 출력 20,000자 이하.
- [x] 구현한다. 서버 안내문의 첫 512자에 “버전 확인 → 검색 → 읽기” 순서와 미지원 처리 규칙을 담는다. 로그는 stderr로만 보낸다.
- [x] 네트워크를 막은 상태에서도 테스트가 통과하는지 확인하고 커밋한다.

## 작업 5: 평가 실행기

**제공 인터페이스:** `run({ host: 'opencode' | 'codex', condition: 'package' | 'files' | 'mcp', task: string, repeat: number }): Promise<RunRecord>`. `RunRecord`에는 결과(`pass`, `fail`, `timeout`, `invalid`, `env-error`), 실패 항목, 종료 사유, 소요 시간, 입력·출력 토큰, 도구 호출, 모델 ID, 과제·묶음 해시를 담는다.

| 조건 | 앱 폴더에 제공하는 것 |
| --- | --- |
| `package` | 설치된 `node_modules/comins-table` |
| `files` | 위 내용과 묶음의 `docs/*.md`(미지원 목록, API 선언 포함), 위치를 알리는 한 줄 |
| `mcp` | `package`의 내용과 MCP 연결, 도구 사용을 알리는 한 줄 |

- [x] 실행마다 저장소 밖에 새 임시 폴더를 만든다. 과제 ID나 저장소 경로를 폴더 이름과 프롬프트에 넣지 않는다. 채점은 에이전트 프로세스가 끝난 뒤 별도 복사본에서 한다.
- [x] **OpenCode:** `opencode run --standalone --format json -m ollama/comins-eval-gemma4`로 실행한다. `XDG_*` 네 경로를 임시 폴더로 바꾸고 `OPENCODE_DISABLE_CLAUDE_CODE=1`을 준다. 임시 설정에 Ollama 주소를 넣고, `mcp` 조건에만 `mcp.servers`로 서버를 등록한다. `bash`, `webfetch`, `websearch`, `external_directory` 권한은 거부한다.
- [x] **Codex:** `codex exec --ephemeral --ignore-user-config --skip-git-repo-check --json --sandbox workspace-write -C <앱> -m gpt-6.2-sol -c model_reasoning_effort=medium`으로 실행한다. 웹 검색은 끄고, `mcp` 조건에만 `-c mcp_servers.comins.*`로 서버를 등록한다. 전역 `~/.codex/AGENTS.md`는 해시를 기록해 모든 실행에서 같은지 확인한다. 로그인 정보는 복사하거나 옮기지 않는다.
- [x] Codex의 샌드박스는 앱 밖의 파일 읽기를 막지 못한다. 도구 기록에 앱 폴더 밖의 Comins 저장소, 과제, 정답 경로가 나오면 `invalid`로 처리한다. 모델 통신은 호스트가 하므로 시스템 네트워크 전체를 막지 않는다.
- [x] `gemma4:12b`에 `num_ctx 32768`만 지정한 `comins-eval-gemma4` 항목을 `ollama create`로 만든다. 모델 파일을 공유하므로 용량은 거의 늘지 않는다. 실행 전마다 짧은 요청으로 모델을 올린 뒤 `/api/ps`의 `context_length`가 32,768인지 확인한다. 다르면 `env-error`다.
- [x] 실행당 5분을 넘으면 종료하고 `timeout`으로 기록한다. `timeout`은 실패로 센다. `env-error`와 `invalid`는 원인을 고친 뒤 같은 칸을 다시 실행하고 원래 기록도 남긴다.
- [x] 가짜 에이전트로 성공, 실패, 시간 초과, 중단 후 이어 실행을 테스트하고 커밋한다.

## 작업 6: 비교 실행과 판정

- [x] **준비 확인:** 두 호스트에서 모델 응답, 파일 쓰기, MCP 도구 노출과 호출이 되는지 과제와 무관한 짧은 요청으로 확인한다. 실패하면 환경 문제이므로 고친 뒤 진행한다.
- [x] **시험 실행 1차:** 세 조건 모두 5분 시간 초과, 파일 수정 0건으로 중단했다. 사용자가 2026-12-13에 추론을 끄고 5분 제한을 유지하기로 정했다.
- [ ] **시험 실행 2차(추론 끔):** Gemma로 `edit-revert`를 조건마다 1회씩, 총 3회 실행한다. 점수에는 넣지 않는다. 준비 확인을 통과했는데도 세 조건 모두 파일을 수정하지 못하면 본 실행을 멈추고 보고한다.
- [ ] **Gemma 본 실행:** 과제 6개 × 조건 3개 × 3회, 총 54회. 최대 4시간 30분이며 채점 시간은 별도다. 조건 순서는 회차마다 바꾼다.
- [ ] **Codex 확인:** 과제 6개 × `files`, `mcp` 두 조건 × 1회, 총 12회. 준비 확인 때 짧은 요청 2회가 추가된다. 한도에 걸리면 우회하지 않고 멈춰 보고한다.
- [ ] `eval/report.ts`로 조건별 결과, 토큰·시간, 실패 사유를 `docs/evaluation.md`에 기록한다.

**판정:** 위에서부터 차례로 적용하고, 처음 해당하는 결론을 쓴다. `package` 조건은 문서 자체의 효과를 보는 참고값이며 판정식에는 넣지 않는다.

| 순서 | 조건 | 결론 |
| --- | --- | --- |
| 1 | `mcp` 응답이 다른 버전의 API를 0.2.3의 것으로 안내 | 무효. 수정 후 새 회차, 이전 결과 보존 |
| 2 | 54회 또는 12회 중 빠진 칸이 있음 | 판정 보류, 원인 보고 |
| 3 | Gemma에서 `files`와 `mcp`가 모두 18회 중 6회 미만 성공 | 판정 보류. 모델이 과제를 수행하기 어렵다고 보고 다음 방법을 상의 |
| 4 | Gemma에서 `mcp` 성공이 `files`보다 2회 이상 많음, 또는 성공이 `files` 이상이고 효율 기준 충족 | 5번으로 |
| 4-1 | 4번 미충족 | MCP 확대 중단, 정적 문서 제공으로 축소 |
| 5 | Codex에서 `files`와 `mcp`가 모두 6회 중 3회 미만 성공 | 판정 보류, 원인 보고 |
| 6 | Codex에서 `mcp` 성공이 `files`보다 적지 않음 | 다음 모듈로 확대 |
| 6-1 | 6번 미충족 | 확대 보류, 원인 보고 |

**효율 기준:** 같은 과제와 회차에서 `files`와 `mcp`가 모두 성공한 쌍만 비교한다. 토큰과 시간은 따로 계산하며, 양쪽 값이 모두 있는 쌍이 5개 이상인 항목만 쓴다. 둘 중 하나라도 쌍별 비율(`mcp`÷`files`)의 중앙값이 0.8 이하면 충족이다. 기록되지 않은 값은 0이 아니라 결측으로 둔다.

표본이 작으므로 이 결과는 첫 투자 판단에만 쓴다. 결과를 본 뒤 과제나 기준을 바꾸지 않는다.

## 중점 검토 항목

1. `^0.2.3` 같은 범위를 정확한 버전으로 오해하는 입력 → 작업 4 테스트
2. 긴 절이나 큰 타입 선언이 출력 한도를 넘는 경우 → 작업 4 테스트
3. 에이전트가 채점 파일이나 정답을 읽는 경우 → 작업 5 기록 검사
4. 빌드는 되지만 편집 값이 유지되지 않는 경우 → 작업 1 `edit-revert`
5. 중단된 실행이 성공이나 누락으로 집계되는 경우 → 작업 5 테스트

## 승인 범위

이 계획을 승인하면 로컬 코드 작성과 커밋, 위에 적은 npm 패키지와 필요 시 Chromium 설치, Gemma 실행(준비 확인과 시험 3회, 본 실행 54회), Codex 실행(준비 확인 2회, 본 실행 12회)까지 진행한다. 원격 저장소 생성, push, npm 배포는 포함하지 않는다.

## Codex 교차 검토 반영

| 지적 | 확인 | 처리 |
| --- | --- | --- |
| Codex 실행 옵션과 MCP 등록 누락 | Git 밖 폴더에서 실행이 거부되는 것을 재현 | 반영 |
| OpenCode·Ollama 설정과 컨텍스트 확인 누락 | 공식 설정 형식 확인 | 반영 |
| 정답 파일 격리 부족 | 타당 | 권한 거부와 기록 검사로 반영. 별도 컨테이너는 첫 단계에 과해 제외 |
| 브라우저 준비, 타입 검사, 포트 충돌 | 타당 | 반영 |
| 문서 생성 명령이 빈 결과를 냄 | 출력 0바이트 재현 | 반영 |
| `no-pivot`의 답변 입력 누락, `files`에 근거 없음 | 타당 | 반영 |
| `add-table`, `filter`, `group-sum`, `pin-left`가 오답을 통과시킴 | 타당 | 채점 강화, 오답 예시 추가 |
| `edit-revert`가 증상을 재현하지 못함 | 배포 소스에서 확인 | 시작 앱과 채점을 다시 설계 |
| 양쪽이 모두 실패해도 확대될 수 있음 | 판정식에서 확인 | 최소 성공 수와 적용 순서 추가 |
| 별도 검색 질문 20개는 과함 | 타당 | 제거 |
| 호스트를 한 종으로 줄일 것 | 설계와 계획이 달랐음 | 사용자가 확인한 Gemma 54회, Codex 12회를 유지하고 설계를 맞춤 |
| 재검토 5건: Comins 기능 사용 확인, 애매한 답변 판정 주체, 모델 선로딩, Codex 전패 시 확대, 효율 계산의 최소 쌍 | 모두 타당 | 반영 |

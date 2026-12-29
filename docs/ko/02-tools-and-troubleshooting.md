# 도구와 문제 해결

## 도구 입력, 응답, 글자 수 제한

| 도구 | 입력 | 응답 |
| --- | --- | --- |
| `comins_resolve` | `version`은 필수다. 선택 입력인 `package`의 기본값은 `comins-table`, `framework`의 기본값은 `react`다. 각 입력은 최대 100자다. | `status`, `available`, 성공 시 `contextId`를 반환한다. |
| `comins_search` | `contextId`(최대 200자), `query`(1~500자)가 필요하다. 하려는 일, 증상, API 이름으로 검색한다. | `status`와 최대 5개 결과를 반환한다. 각 결과에는 `id`, `title`, `excerpt`가 있다. |
| `comins_read` | `contextId`(최대 200자), `id`(1~300자)가 필요하다. 검색 결과의 ID, API 이름, prop 이름을 쓴다. | `status`와 성공 시 절이나 선언을 담은 `body`를 반환한다. 가이드 절에는 `source`가 있고, 선언은 본문에 파일명과 줄 번호가 나온다. |

API를 사용하기 전에 질문에 맞는 절을 읽는다. 검색에는 비슷한 결과가 나올 수 있고, 읽기 응답은 필수 설정이 담긴 다른 절을 안내할 수 있다.

텍스트 응답과 구조화 데이터를 JSON으로 바꾼 값은 각각 20,000자 한도가 있다. 본문이 잘렸으면 범위를 좁혀 다시 검색한다.

## `contextId` 규칙

- `0.2.7`처럼 정확한 설치 버전을 넘긴다. 버전 범위, 태그, 경로로는 문서 묶음을 고를 수 없다.
- `comins_search`와 `comins_read`에는 `comins_resolve`가 준 `contextId` 문자열만 그대로 넘긴다.
- `package`를 생략하면 `comins-table`, `framework`를 생략하면 `react`가 선택된다.

## 예: Vue용 Sortable 조회

아래는 Vue에서 Sortable을 조회하는 도구별 입력이다. 실제 호출에는 첫 응답의 `contextId`를 사용한다.

1. `comins_resolve` → `{"package":"comins-sortable","version":"0.1.10","framework":"vue"}`
2. `comins_search` → `{"contextId":"comins-sortable@0.1.10/vue","query":"SortableRoot"}`
3. `comins_read` → `{"contextId":"comins-sortable@0.1.10/vue","id":"SortableRoot"}`

## 상태별 문제 해결

- **`NEEDS_VERSION`.** 범위, 태그, 경로, 빈 값 대신 설치된 패키지의 정확한 `version` 값을 보낸다.
- **`VERSION_NOT_INDEXED`.** `available`을 확인한다. 설치한 버전이 목록에 없으면 해당 버전의 문서나 선언을 직접 확인한다. 서버는 다른 버전으로 대체하지 않는다.
- **`UNSUPPORTED`.** 응답에 해당 버전에서 미지원으로 표시된 기능이 나온다. 사용자에게 미지원임을 안내하고 prop이나 import를 지어내지 않는다. 질문의 다른 부분에 대한 검색 결과가 함께 올 수 있다.
- **`NO_EVIDENCE`.** 버전 확인에서 나오면 `available`에 패키지와 프레임워크가 있는지 확인한다. 검색이나 읽기에서 나오면 다른 표현, 정확한 API 이름, 또는 검색이 돌려준 ID로 다시 시도한다.
- **입력 오류 또는 알 수 없는 `contextId`.** 필수 입력인 `version`을 빠뜨렸으면 넣는다. 컨텍스트 값이 잘못됐으면 `package`, 설치된 `version`, `framework`를 함께 넣어 `comins_resolve`를 다시 호출하고 그 응답의 `contextId` 문자열을 사용한다. 예: `comins_resolve({ package: "comins-sortable", version: "0.1.10", framework: "vue" })`. `package`와 `framework`를 빼면 Table의 React 문서를 찾는다.

## 연결 문제 해결

- **서버가 없거나 연결되지 않는다.** 호스트를 실행하는 환경에서 `node --version`과 `npx --version`으로 확인한다. 설정 범위와 프로젝트 승인 상태를 확인한 뒤 호스트를 다시 연다. 호스트가 `npx`를 찾지 못하면 호스트의 `PATH`에 추가하거나 절대 경로를 설정한다. WSL 밖의 Windows에서는 [호스트별 실행 명령](01-connect-a-host.md#windows)을 참고한다.
- **도구가 보이지 않거나 호출되지 않는다.** 호스트에서 서버를 확인한 뒤 [빠른 시작의 첫 질문](https://github.com/kim1124/comins-mcp/blob/main/docs/ko/README.md#빠른-시작)처럼 Comins로 조회하라고 명시한다.

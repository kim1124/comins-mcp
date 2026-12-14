# MCP 정확도 개선 명세

- 작성일: 2026-12-13
- 시점: 1회차 결과를 바탕으로 2회차 전에 작성한 명세다. 결과는 [평가 기록](../../evaluation.md)에 있다.
- 근거: `.local/eval/round-1-main`의 Gemma MCP 실행 18회와 Codex 실행 12회의 도구 호출 기록
- 승인: 사용자가 원인 분석, 수정 계획, Codex Astra 검토, 테스트 재실행을 지시했다(2026-12-13).

## 원인

도구 호출 기록을 읽고 사람이 판단한 분류다. Gemma MCP 실패 12회의 주된 원인은 문서 미도달 4회, 검색 순위 2회, 받은 문서를 활용하지 못함 4회, 검색 성공 전 실패 2회다. 한 실행에 원인이 겹치기도 한다. MCP가 틀린 내용을 준 사례는 찾지 못했다.

### 원인 1. 첫 호출에서 빠져나오지 못한다

- Gemma는 MCP 18회 중 9회에서 `comins_resolve`에 `path`, `packagePath`, `package_path`, `package_json_path`로 파일 경로를 넘겼다. 서버 안내문이 `node_modules/comins-table/package.json의 정확한 버전으로 comins_resolve를 호출한다`라고 써서 경로를 넘기라는 말로 읽힌다.
- `version`이 선택 인자이고 모르는 인자는 조용히 버려진다. 그래서 잘못 부른 호출이 오류 없이 `NEEDS_VERSION`만 반복한다. 한 실행에서 최대 21번 반복했다.
- 반대로 필수 인자 `id`를 빠뜨린 `comins_read`는 호스트가 `id: Missing key`로 거부했고, `add-table` 3회차, `edit-revert` 3회차, `filter` 3회차에서 다음 시도들에 바로잡았다.
- 응답에 보이는 `comins-table@0.2.3`이나 `comins-table@0.2.3 (react)`를 `contextId`로 쓰면 거부한다. 실제 값 `comins-table@0.2.3/react`는 성공 응답에만 나온다.

### 원인 2. 가이드가 타입 선언에 밀린다

- 가이드 절 104개와 API 선언 303개가 한 순위표에서 경쟁한다. 선언은 짧고(색인 기준 중앙값 211자, 가이드 899자), 이름 조각이 제목 가중치 3배를 받는다. `CominsTableComponentOption` 같은 이름이 `Table component`를 독점한다.
- 영문 어형을 맞추지 않는다. `filter`는 제목 `Column Filtering`과 맞지 않는다.
- 한국어를 가이드 용어로 잇는 별칭만 있고, 기본 사용법을 묻는 말을 Quick Start로 잇는 규칙이 없다.

| 질문 | 기대 가이드 | 현재 순위(5위까지 전달) |
| --- | --- | --- |
| `Table component` | Quick Start | 35 |
| `How to render a basic table with data` | Quick Start | 8 |
| `filter` | Column Filtering | 31 |
| `column filter` | Column Filtering | 23 |
| `how to update cell value` | Data And CRUD | 21 |
| `column pinning` | Column Pinning | 1 |

### 원인 3. 검색 뒤에 본문을 읽지 않는다

`group-sum` 1회차는 맞는 절이 검색 결과에 있었지만 인자를 빠뜨린 `comins_read`를 두 번 실패한 뒤 본문 없이 없는 import를 썼다. `filter` 1회차는 `comins_resolve` 응답 객체를 통째로 `contextId`에 넣어 검색에 실패했다. 응답이 다음 호출 형태를 알려 주지 않는다. 다만 이 둘은 모델 한계일 수도 있다.

### 원인 4. 평가 격리가 부족하다

- Codex 샌드박스는 앱 밖 읽기를 막지 않는다. 화면 검증용 Playwright를 찾다가 12회 중 6회가 개발 저장소에 닿아 무효가 됐다. 유효한 6회 중 3회도 평가 앱 밖의 의존성을 썼다.
- `npm run`이 `cominsmcp/node_modules/.bin`을 PATH에 넣어 저장소 경로가 드러난다.

## 요구사항

1. `comins_resolve`의 `version`을 필수로 한다. 모르는 인자는 지금처럼 무시한다(여분 인자가 있어도 성공한 호출이 16회 있었다). 오류만 보고 다음 호출을 고칠 수 있어야 한다.
2. 안내문과 도구 설명은 파일 경로가 아니라 호출 예시로 순서를 알린다.
3. `contextId`는 `comins_resolve`가 준 값만 받는다. `패키지@버전`을 받아 주면 설치 버전 확인을 건너뛰게 된다. 대신 오류가 올바른 호출을 알려 준다.
4. 일반 질문에는 가이드 절을 타입 선언보다 먼저 준다. API 이름을 그대로 물으면 그 선언이나 설명이 1위다.
5. 성공 응답은 다음에 할 호출을 실제 값으로 알려 준다.
6. Codex 평가에서 개발 저장소, 과거 기록, `/private/tmp`를 읽지 못하게 한다.

## 완료 조건

- [x] `packagePath`만 넘긴 호출이 `isError`이고, 오류에 `version`이 나온다. `version`이 있으면 여분 인자가 있어도 성공한다.
- [x] `^0.2.3`, `latest`는 `NEEDS_VERSION`, `0.2.2`는 `VERSION_NOT_INDEXED`다.
- [x] `comins-table@0.2.3`과 `comins-table@0.2.3 (react)`를 `contextId`로 쓰면 오류이고, `comins_resolve` 호출 예시가 나온다.
- [x] 위 표의 질문 6개에서 기대 가이드가 3위 안에 든다.
- [x] **검증용 질문:** 구현을 고정한 뒤 Codex Astra가 구현을 보지 않고 만든 질문 묶음에서 기대 절이 5위 안에 드는 비율이 수정 전보다 높고 80% 이상이다. 질문 묶음은 받은 뒤 고치지 않고, 결과를 본 뒤 검색도 고치지 않는다.
- [x] 기존 검색, 미지원, 출력 한도 테스트가 통과한다.
- [x] 샌드박스 안에서 개발 저장소, 홈, 공용 임시 폴더 읽기가 실패하고 앱 폴더 쓰기와 `node` 실행은 된다.
- [x] 2회차 Codex 12회가 모두 유효하다.
- [x] 2회차 Gemma 54회가 기록되고, 1회차와 같은 판정표로 결론을 낸다.

## 엣지 케이스

- 앱에 다른 버전이 설치돼 있으면 `VERSION_NOT_INDEXED`를 유지한다. 수록 버전을 설치 버전인 것처럼 쓰게 하지 않는다.
- 미지원 기능 질문에도 같은 순위 규칙을 쓴다.

## 하지 않을 것

- 과제, 정답, 오답, 채점기, 판정 기준 변경
- 문서 묶음의 내용 변경, 벡터 검색, 새 도구, 새 의존성
- 과제 문장을 별칭표에 넣기
- 커밋, push, 배포

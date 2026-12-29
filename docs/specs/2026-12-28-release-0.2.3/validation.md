# comins-mcp 0.2.3 검증 기록

- 작업일: 2026-12-28 KST
- 기준: `9325359`(0.2.2 배포 뒤 main)
- 상태: 로컬 검증과 리뷰 완료. npm 스테이징과 공개는 하지 않았다.

## 바꾼 내용

1. Table 0.2.7(`aabcc4a`), Grid Layout 0.3.2(`60d0bef`), Sortable 0.1.10(`5e92a1b`), Capture 0.0.3(`5f1580e`)의 가이드와 API 선언을 추가했다. 이전 버전은 유지한다.
2. Grid Layout React·Vue 가이드에도 `fitWidgetToColumns`의 `maxW` 제한을 적었다. 0.3.1과 0.3.2의 `fitDashboardWidgetToColumns`에서 확인했다. 0.2.2에서는 Core에만 있었다.
3. Capture 0.0.3에서 `window`가 필요한 경우를 래스터 출력과 SVG를 다시 구성하는 출력으로 좁혔다. 바꿀 것이 없는 SVG는 `window` 없이 반환한다(`src/output/svg-renderer.ts`).
4. Table 0.2.7의 미지원 목록에 React Server Components를 넣고 자연어 검색에서도 미지원으로 답한다.
5. Capture 지원 범위는 설치한 버전의 절을 준다. 0.0.3에서는 crop·워터마크·요소 제외를 미지원으로 적은 문장을 바로잡았다.

## 결과

| 검사 | 결과 |
| --- | --- |
| 타입 검사 | 통과 |
| 단위 테스트 | 646건 통과 |
| 배포 파일과 설치본 조회 | 288개 파일, 33개 조합 통과 |
| 평가 자체 검사 | 통과 |
| npm 최신 버전과 무결성(`check:latest`) | 네 제품 일치 |
| 로컬 LLM | 실행하지 않았다. |

## 다른 모델의 점검

새 맥락의 Opus, Codex(gpt-6.2-sol high), Gemini(gemini-4-neon high)가 같은 입력을 따로 검토했다.

- 반영: Capture 0.0.3 지원 범위 절이 조회에서 빠지고 옛 crop 미지원 문구만 남던 문제(3개 모델), React Server Components 자연어 질문이 미지원으로 판정되지 않던 문제(3개 모델), Table 0.2.7 API 조회 테스트 추가(Codex), 설계 문서의 수록 버전(Opus).
- 반영하지 않음: `maxW`가 소수일 때 반올림으로 상한을 넘는다는 지적(Codex). 코드상 맞지만 너비와 `maxW`는 열 단위 정수로 쓰므로 안내 문구를 바꾸지 않았다.
- 수정 뒤 전체 재리뷰는 하지 않았다. 위 결과 표의 검사를 다시 실행했다.

## 남은 항목

- npm 스테이징과 공개. 공개 전에 CHANGELOG의 날짜를 적는다.
- 홈페이지 문서는 0.2.3이 npm에 공개된 뒤 병합한다.

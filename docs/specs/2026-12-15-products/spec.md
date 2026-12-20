# 제품별 MCP 지원

- 설치한 패키지, 정확한 버전, 프레임워크로 문서와 API를 검색하고 원문 위치를 읽는다. 기존 세 도구, 생략 시 Table과 React 기본값, Table 0.2.3과 0.2.5를 유지한다.
- Sortable은 Vanilla, React, Vue, Svelte와 Core를, Grid Layout은 React, Vue와 Core를, Capture는 공통 API와 Vanilla, React, Vue, Svelte 연동을 지원한다.
- 패키지와 어댑터가 다르면 선언과 import를 섞지 않는다. 공통 가이드에 포함된 비교 설명은 유지한다. 미등록 버전이나 어댑터를 다른 자료로 대체하지 않는다.
- 배포 자료는 해시와 커밋을 검증하고 런타임은 오프라인으로 유지한다. 전체 조합을 실제 설치본에서 확인하고 기존 회귀 검사와 평가 자체 점검을 통과한다.
- 제품 코드와 평가 정답, 원격 저장소 및 npm 공개 상태를 변경하지 않는다.

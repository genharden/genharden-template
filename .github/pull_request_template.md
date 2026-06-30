<!--
genharden PR 템플릿. Codex 리뷰어와 디스패처가 이 PR 을 평가합니다.
- 본문 첫 줄에 'Closes #<이슈번호>' 를 유지하세요(머지 시 이슈 자동 close = 완료 신호).
- 시크릿 값을 본문/스크린샷/로그에 절대 포함하지 마세요.
-->

Closes #

## 변경 요약 (무엇을 / 왜)

<!-- 이 PR 이 무엇을 바꾸고 왜 필요한지 1~3문단으로. -->

## 수용 기준 매핑

<!-- 이슈의 각 수용 기준을 이 PR 의 어떤 변경/테스트가 충족하는지 1:1로 매핑. -->

| 수용 기준 | 충족 방식 (코드/테스트 위치) |
| --- | --- |
|  |  |

## 테스트 근거

<!-- 어떤 테스트를 추가/실행했고 결과가 어떤지. `node tools/gen.mjs verify` 결과를 붙이세요. -->

- [ ] `node tools/gen.mjs verify` (lint / typecheck / test / build / e2e / security) 통과
- [ ] 새 수용 기준마다 테스트 추가
- [ ] 모킹 우선 — 외부 인프라/키 없이 CI 통과

```
# node tools/gen.mjs verify 출력 요약(또는 핵심 테스트 결과)
```

## UI 스크린샷 / 증거 (UI 변경 시)

<!-- UI 가 있으면 스크린샷 또는 Playwright 결과. 없으면 'N/A'. 민감정보는 가리세요. -->

N/A

## 보호 경로 / 시크릿 체크리스트

- [ ] auth / payments / migrations / infra 등 보호 경로를 건드리지 않음 (건드리면 인간 승인 필요)
- [ ] 게이트 파일(`.github/`, `tools/gen.mjs`, `genharden.gates.mjs`, `.claude/`) 미수정
- [ ] 시크릿 값을 소스/로그/테스트/본문에 포함하지 않음

# 인프라 (Infrastructure) — 모킹 우선 → 실제 진행

원칙: **단순한 방식부터, 안 되는 경우에만 복잡성.** 기본은 시크릿 0·인프라 0 으로 전체 기능을 만들고, 수용 기준이 진짜로 실제 인프라를 요구할 때만 단계적으로 실물로 승격한다.

## Phase 0 — 모킹 우선 (기본, 시크릿 0)

- 인메모리/SQLite, MSW 등 목, 시드 픽스처, 가짜 인증으로 전체 기능과 UI 를 구현한다.
- 모든 CI 게이트(`node tools/gen.mjs verify`)가 **오프라인으로** 통과해야 한다.
- 대부분의 작업은 여기서 완료된다.

## Phase 1 — 온디맨드 실제 인프라

수용 기준이 실제 영속/인증/3rd-party 를 요구할 때만 진입한다. 시크릿은 `docs/SECURITY.md` 의 out-of-band 흐름으로 사람이 직접 주입한다.

- 워커는 인프라/키를 발명하지 않고 `.genharden/NEEDS_HUMAN.json` 에 **무엇을/왜/정확한 단계** 를 적고 멈춘다(값 금지).
- 도입 순서(의존성 낮은 것부터): **DB/Supabase → Auth → 외부(AWS/fly/render)**.
- 인프라용 MCP(예: Supabase)는 템플릿에 넣지 않는다. 실제 도입 이슈에서 `.mcp.json` 에 추가하고 키는 env 로만 주입한다(기본 `.mcp.json` 은 playwright 만).

## Phase 2 — 실제 환경 검증

1. 마이그레이션 실행.
2. 통합 테스트.
3. 프리뷰 배포.
4. 라이브 `$PREVIEW_URL` 대상 Playwright + `curl /api/health`.
5. 증거(로그/스크린샷)를 PR 에 첨부.

## 프로덕션 승격

- 루프의 기본 타깃은 **dev/staging** 이다.
- 프로덕션 승격은 **별도 HITL 게이트**(`/approve`)로만 진행한다. 자동 루프는 프로덕션에 직접 배포하지 않는다.

## 격리 (병렬 작업 안전)

- 각 워커는 자기 `git worktree`(`genharden/issue-<N>` 브랜치)에서 작업한다.
- 이슈 번호에서 파생한 **고유 포트**, 워커별 **DB 스키마/데이터 네임스페이스** 로 병렬 충돌(마이그레이션/Playwright)을 피한다.
- 의존성 설치는 `node tools/gen.mjs setup` 이 워크트리별로 처리한다.
- `parallel` 라벨은 **권고**일 뿐이다. 실제 동시 안전성은 머지 시점(직렬 머지 + `strict` 리베이스 + CI 재검증)에서 강제된다.

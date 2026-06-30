# 품질 게이트 (Quality Gates)

이 저장소의 품질은 "주장"이 아니라 **게이트**로 강제한다. 머지에는 **객관 게이트(CI)** 와 **판단 게이트(Codex 리뷰)** 가 둘 다 통과해야 한다. LLM 점수는 빨간 CI 를 절대 덮어쓰지 못한다.

## 1. Node 게이트 러너 계약 (단일 인터페이스, 크로스플랫폼)

모든 스택은 동일한 표준 게이트를 통해 검증된다. 러너는 **Node**(`tools/gen.mjs`)이고 — 모든 호스트에 Node 가 있다고 가정 — 스택 차이는 `genharden.gates.mjs` 구현에만 있다(`make` 미사용 → macOS/Windows/Linux 동일).

```bash
node tools/gen.mjs <setup|lint|typecheck|test|build|e2e|security|verify>
# verify = lint typecheck test build e2e security 를 순서대로 실행
```

- `tools/gen.mjs` — 게이트 러너. `genharden.gates.mjs` 의 게이트를 실행하고, 구현이 없는 게이트는 no-op(green).
- `genharden.gates.mjs` — 각 게이트의 **실제 구현**(스택별). `setup-project.sh` 가 `stacks/<stack>.mjs`(node/python/go)로 교체한다.
- 게이트는 `async (ctx) => {...}` 함수이며 `ctx = { sh, shOk, exists, hasBin, hasScript, nop }` 헬퍼를 받는다. 예:
  ```js
  export default {
    lint({ sh, hasScript, nop }) { if (hasScript('lint')) sh('npm run lint'); else nop('no lint script'); },
    // typecheck 함수 생략 → 자동 no-op(green)
  };
  ```
- **스택에 없는 게이트는 자동 no-op green**(예: 동적 언어의 `typecheck`, UI 없는 프로젝트의 `e2e`) — 함수를 생략하거나 `ctx.nop()` 호출.
- 로컬에서도 CI 와 동일하게: `node tools/gen.mjs setup && node tools/gen.mjs verify`.

## 2. CI (`.github/workflows/ci.yml`)

- 트리거: `pull_request`(→ main) + `push`(main).
- 6개 잡 = 표준 게이트 이름과 1:1: **`lint` `typecheck` `test` `build` `e2e` `security`**.
- 각 잡: `ubuntu-latest` → `checkout` → `setup-node` → `node tools/gen.mjs setup` → `node tools/gen.mjs <잡>`.
- 같은 ref 의 이전 실행은 취소(빠른 피드백). 잡은 병렬로 돌아 빠르게 실패한다.
- 러너에 Node 는 `setup-node` 로 보장하고, python/go 등 추가 스택 도구는 사전 설치 또는 `setup` 게이트가 처리한다.

## 3. 머지 바 (Merge bar)

PR 이 머지되려면:

1. **객관 CI** — 브랜치 보호의 필수 상태 체크(위 6개)가 **전부 green**.
2. **판단 게이트** — Codex 리뷰 점수가 **현재 head SHA 기준 ≥ 4 ∧ blockers=[]**. (리뷰한 SHA ≠ head 면 재리뷰)
3. **베이스 최신** — 브랜치 보호 `strict=true`. 뒤처지면 `update-branch` 로 베이스 병합 후 CI 재실행·재리뷰.
4. **보호 경로** — diff 가 `CODEOWNERS` 보호 경로(auth/payments/migrations/infra, 게이트 파일)를 건드리면 인간 승인 필요 → 디스패처가 `state:blocked` + Slack `/approve` 요청.

머지는 **디스패처만**(단일 직렬 액터, squash + delete-branch)이 수행한다. 머지가 이슈를 close = 완료.

## 4. 게이트 이름을 바꾸지 말 것

게이트/잡 이름은 브랜치 보호 필수 체크 컨텍스트와 1:1 로 묶여 있고 모든 repo 가 동일하다. 이름을 바꾸면 보호가 깨진다. 게이트 파일(`.github/`, `tools/gen.mjs`, `genharden.gates.mjs`, `.claude/`)은 `CODEOWNERS` 로 보호되며 구현 워커는 수정하지 않는다.

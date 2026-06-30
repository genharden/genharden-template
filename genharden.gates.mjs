// genharden.gates.mjs — quality-gate implementations for THIS project's stack.
//
// setup-project.sh replaces this file with the chosen stack adapter (genharden-os/stacks/<stack>.mjs:
// node / python / go). This default exports no gates -> every gate is no-op (green) until filled in.
//
// Each gate is `async (ctx) => { ... }` where ctx = { sh, shOk, exists, hasBin, hasScript, nop }:
//   sh(cmd)        run a shell command, fail the gate on non-zero exit
//   shOk(cmd)      run but tolerate failure (advisory)
//   exists(path)   fs.existsSync
//   hasBin(name)   is an executable on PATH?
//   hasScript(n)   does package.json define this npm script?
//   nop(msg)       mark this gate not-applicable (green)
//
// This is a GATE FILE — the implementation worker must NOT weaken it.
// (Protected by CODEOWNERS + .claude/settings.json deny rules.)
export default {
  // setup(ctx)     { ctx.sh('npm ci'); },
  // lint(ctx)      { ctx.sh('npm run lint'); },
  // typecheck(ctx) { ctx.sh('npx tsc --noEmit'); },
  // test(ctx)      { ctx.sh('npm test'); },
  // build(ctx)     { ctx.sh('npm run build'); },
  // e2e(ctx)       { ctx.sh('npx playwright test'); },
  // security(ctx)  { ctx.shOk('npm audit --audit-level=high'); },
};

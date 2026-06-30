#!/usr/bin/env node
// template/tools/gen.mjs — cross-platform quality-gate runner (Node only; replaces make).
//
// Usage: node tools/gen.mjs <setup|lint|typecheck|test|build|e2e|security|verify>
//   - The 6 gate names (lint/typecheck/test/build/e2e/security) match the CI job names AND the
//     branch-protection required-status-check contexts, so every repo uses the same protection config.
//   - 'verify' runs all 6 in order. A gate not implemented for the stack is a no-op (green).
//   - Gate implementations live in ../genharden.gates.mjs (the stack adapter, swapped in by setup-project.sh).
//
// This is a GATE FILE — do not weaken it. (Protected by CODEOWNERS + .claude/settings.json.)
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const GATES = ['lint', 'typecheck', 'test', 'build', 'e2e', 'security'];
const gate = process.argv[2];
let current = gate;

const ctx = {
  // Run a shell command (inherits stdio). Throws on non-zero exit -> the gate fails.
  sh(cmd, opts = {}) { console.log(`$ ${cmd}`); execSync(cmd, { stdio: 'inherit', shell: true, ...opts }); },
  // Run but tolerate failure (advisory steps, e.g. audits).
  shOk(cmd) { try { this.sh(cmd); return true; } catch { return false; } },
  exists: (p) => existsSync(p),
  // Is an executable on PATH? (cross-platform)
  hasBin(name) {
    try { execSync(process.platform === 'win32' ? `where ${name}` : `command -v ${name}`, { stdio: 'ignore', shell: true }); return true; }
    catch { return false; }
  },
  // Does package.json define this npm script?
  hasScript(name) {
    try { const pj = JSON.parse(readFileSync('package.json', 'utf8')); return Boolean(pj.scripts && pj.scripts[name]); }
    catch { return false; }
  },
  // Mark the current gate not-applicable (green).
  nop(msg) { console.log(`n/a: ${current}${msg ? ' — ' + msg : ''}`); },
};

let adapter = {};
try { adapter = (await import(new URL('../genharden.gates.mjs', import.meta.url))).default || {}; }
catch (e) { console.error('failed to load genharden.gates.mjs:', e.message); process.exit(1); }

async function run(g) {
  current = g;
  const fn = adapter[g];
  if (typeof fn !== 'function') { ctx.nop(); return; }
  await fn(ctx);
}

try {
  if (gate === 'verify') { for (const g of GATES) { console.log(`\n== ${g} ==`); await run(g); } }
  else if (gate === 'setup' || GATES.includes(gate)) { await run(gate); }
  else { console.error(`usage: node tools/gen.mjs <setup|${GATES.join('|')}|verify>`); process.exit(2); }
} catch (e) {
  console.error(`gate '${current}' failed: ${e?.message ?? e}`);
  process.exit(1);
}

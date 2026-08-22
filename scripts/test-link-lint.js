#!/usr/bin/env node
/**
 * Contract tests for the deterministic memOrb vault link linter.
 * The linter must protect the Obsidian graph without rewriting user files.
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const SANDBOX_DIR = path.join(REPO_ROOT, 'sandbox', 'link-lint-tests');
const LINTER = path.join(REPO_ROOT, 'skills', 'core', 'memorb-lint', 'scripts', 'lint-vault-links.js');
let caseNumber = 0;

fs.rmSync(SANDBOX_DIR, { recursive: true, force: true });
fs.mkdirSync(SANDBOX_DIR, { recursive: true });

function makeVault(files) {
  caseNumber += 1;
  const root = path.join(SANDBOX_DIR, `case-${String(caseNumber).padStart(2, '0')}`);
  fs.mkdirSync(root, { recursive: true });
  for (const [relativePath, content] of Object.entries(files)) {
    const fullPath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
  }
  return root;
}

function lint(vault) {
  return spawnSync(process.execPath, [LINTER, vault], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
}

function expectPass(name, files) {
  const vault = makeVault(files);
  try {
    const result = lint(vault);
    assert.strictEqual(result.status, 0, `${name}\nstdout:\n${result.stdout}\nstderr:\n${result.stderr}`);
    console.log(`  ✓ ${name}`);
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
}

function expectFailure(name, files, diagnostic) {
  const vault = makeVault(files);
  try {
    const result = lint(vault);
    const output = `${result.stdout}\n${result.stderr}`;
    assert.notStrictEqual(result.status, 0, `${name} should fail\n${output}`);
    assert.ok(output.includes(diagnostic), `${name} should report ${diagnostic}\n${output}`);
    console.log(`  ✓ ${name}`);
  } finally {
    fs.rmSync(vault, { recursive: true, force: true });
  }
}

console.log('🧪 Running vault link-lint contract tests...');
console.log(`   Sandbox: ${SANDBOX_DIR}\n`);

expectPass('accepts a resolved full-path wikilink and ignores code examples', {
  'memorbs/log.md': '# Memory Commit Journal — since 2026-08-22\n\n## [2026-08-22 15:30] ingest | Alpha\n- 影響頁面：[[memorbs/HQ/OrbTrack/2026-08-22-Alpha]]\n- 操作註記：建立 orb。\n',
  'memorbs/HQ/OrbTrack/2026-08-22-Alpha.md': '# Alpha\n\n```text\nmemorbs/Long-Term/People/Alex.md\n```\n\n- [[memorbs/Long-Term/People/Alex|Alex]]\n',
  'memorbs/Long-Term/People/Alex.md': '# Alex\n',
});

expectPass('ignores unresolved placeholder links inside Templates', {
  'memorbs/Templates/People Template.md': '# Person\n\n- [[memorbs/Long-Term/Orgs/{PascalCompany}|{Company}]]\n',
});

expectFailure('rejects a bare internal note path in a relationship field', {
  'memorbs/HQ/Belief/compounding-knowledge.md': '---\nderived_from: memorbs/HQ/Core/2026-01-15-launch.md\n---\n# Compounding knowledge\n',
  'memorbs/HQ/Core/2026-01-15-launch.md': '# Launch\n',
}, 'BARE_INTERNAL_PATH');

expectFailure('rejects a broken wikilink', {
  'memorbs/HQ/OrbTrack/2026-08-22-Alpha.md': '# Alpha\n\n- [[memorbs/Long-Term/People/Missing]]\n',
}, 'BROKEN_WIKILINK');

expectFailure('rejects a markdown link to an internal note path', {
  'memorbs/HQ/OrbTrack/2026-08-22-Alpha.md': '# Alpha\n\n[Alex](memorbs/Long-Term/People/Alex.md)\n',
  'memorbs/Long-Term/People/Alex.md': '# Alex\n',
}, 'BARE_INTERNAL_PATH');

expectFailure('rejects an extensionless bare internal note path', {
  'memorbs/HQ/OrbTrack/2026-08-22-Alpha.md': '# Alpha\n\nSee memorbs/Long-Term/People/Alex for context.\n',
  'memorbs/Long-Term/People/Alex.md': '# Alex\n',
}, 'BARE_INTERNAL_PATH');

console.log('\n✅ Vault link-lint contract tests passed.');

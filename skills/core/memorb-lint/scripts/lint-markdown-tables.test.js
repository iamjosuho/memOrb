const {test} = require('node:test');
const assert = require('node:assert/strict');
const {auditText} = require('./lint-markdown-tables.js');

test('finds alias pipe that shifts a row into another column', () => {
  const result = auditText('| Person | State |\n| --- | --- |\n| [[People/Steven|Steven]] | active |');
  assert.deepEqual(result.issues.map(x => x.code), ['TABLE_COLUMN_MISMATCH', 'UNESCAPED_WIKILINK_PIPE']);
  assert.equal(result.issues[0].line, 3);
  assert.equal(result.issues[0].actual, 3);
});
test('escaped aliases, embeds and multiple links keep the declared columns', () => {
  assert.equal(auditText('| Person | State |\n| :--- | ---: |\n| [[P\\|Steven]] ![[Q\\|Q]] | [[R\\|R]] |').issues.length, 0);
});
test('detects missing and extra cells even without wikilinks', () => {
  assert.deepEqual(auditText('A | B\n--- | ---\none\ntwo | three | four').issues.map(x => x.actual), [1, 3]);
  const result = auditText('| A | B |\n| --- | --- |\n| one |\n| two | three | four |');
  assert.deepEqual(result.issues.map(x => x.actual), [1, 3]);
});
test('ignores YAML, backtick and tilde fenced examples', () => {
  const bad = '| A | B |\n| --- | --- |\n| [[P|name]] | ok |';
  assert.equal(auditText('---\nexample: |\n'+bad+'\n---\n```md\n'+bad+'\n```\n~~~md\n'+bad+'\n~~~').tables, 0);
});
test('handles escaped backslashes and independent table widths', () => {
  assert.equal(auditText('| A | B |\n| --- | --- |\n| [[P\\\\|name]] | ok |').issues.length, 2);
  assert.equal(auditText('| A |\n| --- |\n| one |\n\nA | B | C\n--- | --- | ---\na | b | c').tables, 2);
});
test('escaped table links also pass the existing vault link audit', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const {spawnSync} = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'table-link-audit-'));
  try {
    fs.mkdirSync(path.join(dir, 'memorbs/Long-Term/People'), {recursive: true});
    fs.writeFileSync(path.join(dir, 'memorbs/Long-Term/People/P.md'), '# P\n');
    fs.writeFileSync(path.join(dir, 'memorbs/Example.md'), '| Name |\n| --- |\n| [[memorbs/Long-Term/People/P\\|P]] |\n');
    const result = spawnSync(process.execPath, [path.join(__dirname, 'lint-vault-links.js'), dir], {encoding: 'utf8'});
    assert.equal(result.status, 0, result.stderr);
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
});

#!/usr/bin/env node
// Read-only Markdown table audit. Exit 1 for findings, 2 for invalid input.
const fs = require('node:fs');
const path = require('node:path');

function unescapedPipes(line) {
  const positions = [];
  for (let i = 0; i < line.length; i++) {
    if (line[i] !== '|') continue;
    let slashes = 0;
    for (let j = i - 1; j >= 0 && line[j] === '\\'; j--) slashes++;
    if (slashes % 2 === 0) positions.push(i);
  }
  return positions;
}

function cells(line) {
  const text = line.trim();
  const pipes = unescapedPipes(text);
  let start = 0;
  const parts = [];
  for (const pos of pipes) {
    parts.push(text.slice(start, pos).trim());
    start = pos + 1;
  }
  parts.push(text.slice(start).trim());
  if (pipes[0] === 0) parts.shift();
  if (pipes.at(-1) === text.length - 1) parts.pop();
  return parts;
}

function isSeparator(line) {
  const parts = cells(line);
  return unescapedPipes(line).length > 0 && parts.length > 0 &&
    parts.every(part => /^:?-{3,}:?$/.test(part));
}

function auditText(text, file = '<text>') {
  const lines = text.split(/\r?\n/);
  const active = [];
  let frontmatter = lines[0]?.trim() === '---';
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (frontmatter) {
      active.push(false);
      if (i > 0 && /^(---|\.\.\.)\s*$/.test(line)) frontmatter = false;
      continue;
    }
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      active.push(false);
      if (marker && marker[1][0] === fence.char && marker[1].length >= fence.size && !marker[2].trim()) fence = null;
    } else if (marker) {
      fence = {char: marker[1][0], size: marker[1].length};
      active.push(false);
    } else active.push(true);
  }
  const issues = [];
  let tables = 0;
  for (let i = 1; i < lines.length; i++) {
    if (!active[i] || !active[i - 1] || !isSeparator(lines[i]) || !unescapedPipes(lines[i - 1]).length) continue;
    tables++;
    const expected = cells(lines[i]).length;
    const rows = [i - 1];
    let end = i + 1;
    while (end < lines.length && active[end] && lines[end].trim() &&
      !/^\s{0,3}(?:#{1,6}\s|>\s?|[-+*]\s|\d+[.)]\s|<)/.test(lines[end])) rows.push(end++);
    for (const row of rows) {
      const actual = cells(lines[row]).length;
      if (actual !== expected) issues.push({file, line: row + 1, code: 'TABLE_COLUMN_MISMATCH', expected, actual});
      for (const match of lines[row].matchAll(/!?\[\[[^\]\n]+\]\]/g)) {
        for (const offset of unescapedPipes(match[0])) {
          issues.push({file, line: row + 1, column: match.index + offset + 1, code: 'UNESCAPED_WIKILINK_PIPE', link: match[0]});
        }
      }
    }
    i = end - 1;
  }
  return {tables, issues};
}

function collect(input, files) {
  const stat = fs.statSync(input);
  if (stat.isFile()) {
    if (!input.endsWith('.md')) throw new Error(`Expected Markdown: ${input}`);
    files.add(path.resolve(input));
  } else if (stat.isDirectory()) {
    for (const entry of fs.readdirSync(input, {withFileTypes: true})) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.isSymbolicLink()) continue;
      if (entry.isDirectory() || entry.name.endsWith('.md')) collect(path.join(input, entry.name), files);
    }
  }
}

if (require.main === module) {
  try {
    const inputs = process.argv.slice(2);
    if (!inputs.length) throw new Error('Usage: node lint-markdown-tables.js <file-or-directory> [...]');
    const files = new Set();
    inputs.forEach(input => collect(input, files));
    let tables = 0;
    const issues = [];
    for (const file of [...files].sort()) {
      const result = auditText(fs.readFileSync(file, 'utf8'), file);
      tables += result.tables;
      issues.push(...result.issues);
    }
    console.log(JSON.stringify({files: files.size, tables, issues}, null, 2));
    process.exitCode = issues.length ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}

module.exports = {auditText, unescapedPipes};

#!/usr/bin/env node
/**
 * Deterministic Obsidian wikilink linter for a memOrb vault.
 *
 * Usage:
 *   node scripts/lint-vault-links.js /path/to/vault
 *   node scripts/lint-vault-links.js /path/to/vault/memorbs
 *
 * The script is deliberately read-only. It reports structural problems so an
 * agent and the user can agree on repairs before any vault file changes.
 */

const fs = require('fs');
const path = require('path');

function usage(message) {
  if (message) console.error(`ERROR: ${message}`);
  console.error('Usage: node scripts/lint-vault-links.js <vault-or-memorbs-path>');
  process.exit(2);
}

function resolveMemorbsRoot(input) {
  const resolved = path.resolve(input);
  if (!fs.existsSync(resolved)) usage(`Path does not exist: ${resolved}`);

  const direct = path.join(resolved, 'memorbs');
  if (fs.existsSync(direct) && fs.statSync(direct).isDirectory()) return direct;
  if (path.basename(resolved) === 'memorbs' && fs.statSync(resolved).isDirectory()) return resolved;

  usage(`Expected a vault containing memorbs/ or the memorbs/ directory itself: ${resolved}`);
}

function collectMarkdownFiles(dir, result = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectMarkdownFiles(fullPath, result);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      result.push(fullPath);
    }
  }
  return result;
}

function canonicalId(memorbsRoot, filePath) {
  const relative = path.relative(path.dirname(memorbsRoot), filePath).split(path.sep).join('/');
  return relative.replace(/\.md$/i, '');
}

function buildIndex(memorbsRoot) {
  const files = collectMarkdownFiles(memorbsRoot)
    .filter((filePath) => path.relative(memorbsRoot, filePath).split(path.sep)[0] !== 'Templates')
    .sort();
  const byCanonicalId = new Map();
  const byBasename = new Map();

  for (const filePath of files) {
    const id = canonicalId(memorbsRoot, filePath);
    byCanonicalId.set(id, filePath);
    const basename = path.posix.basename(id);
    const candidates = byBasename.get(basename) || [];
    candidates.push(filePath);
    byBasename.set(basename, candidates);
  }

  return { files, byCanonicalId, byBasename };
}

function maskNonLinkContexts(line, inFence) {
  let masked = line;
  let fenceState = inFence;
  const fence = /^\s*```/;
  if (fence.test(masked)) return { masked: '', inFence: !fenceState };
  if (fenceState) return { masked: '', inFence: fenceState };

  // Inline code documents commands and paths; it is not a vault relationship.
  masked = masked.replace(/`[^`]*`/g, '');
  return { masked, inFence: fenceState };
}

function normalizeWikilinkTarget(rawTarget) {
  let target = rawTarget.trim();
  if (!target) return '';
  // Markdown tables escape the alias separator; remove that syntax before
  // resolving the note target, rather than treating it as a path separator.
  target = target.replace(/\\\|/g, '|');
  target = target.split('|', 1)[0].trim();
  target = target.split('#', 1)[0].trim();
  target = target.split('^', 1)[0].trim();
  target = target.replace(/\\/g, '/');
  target = target.replace(/\.md$/i, '');
  return target.replace(/^\.\//, '');
}

function resolveWikilink(target, index) {
  if (!target) return { kind: 'broken' };

  if (target.startsWith('memorbs/')) {
    return index.byCanonicalId.has(target) ? { kind: 'ok' } : { kind: 'broken' };
  }

  if (target.includes('/')) {
    return { kind: 'broken' };
  }

  const candidates = index.byBasename.get(target) || [];
  if (candidates.length === 1) return { kind: 'ok' };
  if (candidates.length > 1) return { kind: 'ambiguous' };
  return { kind: 'broken' };
}

function lintFile(filePath, memorbsRoot, index) {
  const relative = path.relative(path.dirname(memorbsRoot), filePath).split(path.sep).join('/');
  const content = fs.readFileSync(filePath, 'utf8');
  const diagnostics = [];
  const lines = content.split(/\r?\n/);
  let inFence = false;

  for (let indexLine = 0; indexLine < lines.length; indexLine += 1) {
    const lineNumber = indexLine + 1;
    const context = maskNonLinkContexts(lines[indexLine], inFence);
    inFence = context.inFence;
    let line = context.masked;
    if (!line) continue;

    const wikiPattern = /!?\[\[([^\]]+)\]\]/g;
    let match;
    while ((match = wikiPattern.exec(line)) !== null) {
      const target = normalizeWikilinkTarget(match[1]);
      const resolution = resolveWikilink(target, index);
      if (resolution.kind === 'broken') {
        diagnostics.push({
          code: 'BROKEN_WIKILINK',
          file: relative,
          line: lineNumber,
          detail: `Cannot resolve [[${match[1]}]]`,
        });
      } else if (resolution.kind === 'ambiguous') {
        diagnostics.push({
          code: 'AMBIGUOUS_WIKILINK',
          file: relative,
          line: lineNumber,
          detail: `Basename link [[${match[1]}]] matches multiple notes; use a full memorbs/... path`,
        });
      }
    }

    // Strip valid wikilinks before finding path-shaped text so a canonical
    // [[memorbs/...]] edge is not misclassified as a bare path.
    line = line.replace(/!?\[\[[^\]]+\]\]/g, '');

    // A concrete memOrb note path is a relationship, not prose. It must use
    // Obsidian wikilink syntax. The pattern intentionally does not flag the
    // namespace root `memorbs/` by itself or paths inside inline/fenced code.
    const barePathPattern = /(?:^|[^\w/])((?:memorbs\/(?:HQ|Long-Term|Islands|Dump|Templates)\/[^\s\]\)>"'`|，。；：！？]+|memorbs\/log(?:\/[^\s\]\)>"'`|，。；：！？]+)?))/gu;
    while ((match = barePathPattern.exec(line)) !== null) {
      const barePath = match[1].replace(/\.md$/i, '');
      diagnostics.push({
        code: 'BARE_INTERNAL_PATH',
        file: relative,
        line: lineNumber,
        detail: `Use [[${barePath}]] instead of a bare internal path`,
      });
    }
  }

  return diagnostics;
}

function lintVault(input) {
  const memorbsRoot = resolveMemorbsRoot(input);
  const index = buildIndex(memorbsRoot);
  const diagnostics = index.files.flatMap((filePath) => lintFile(filePath, memorbsRoot, index));

  console.log(`🔗 Linting ${index.files.length} Markdown note(s) under ${memorbsRoot}`);
  if (diagnostics.length === 0) {
    console.log('✅ Vault link lint passed: no broken wikilinks or bare internal note paths.');
    return 0;
  }

  for (const diagnostic of diagnostics) {
    console.error(`❌ ${diagnostic.code} ${diagnostic.file}:${diagnostic.line} — ${diagnostic.detail}`);
  }
  console.error(`\n❌ Vault link lint failed: ${diagnostics.length} issue(s). No files were changed.`);
  return 1;
}

if (require.main === module) {
  const input = process.argv[2];
  if (!input) usage('Vault path is required.');
  process.exit(lintVault(input));
}

module.exports = { lintVault };

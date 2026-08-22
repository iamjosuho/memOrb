#!/usr/bin/env node
// Development/package launcher. The shipped helper lives with memorb-lint.
const { lintVault } = require('../skills/core/memorb-lint/scripts/lint-vault-links.js');

const input = process.argv.slice(2).find((argument) => argument !== '--');
if (!input) {
  console.error('Usage: node scripts/lint-vault-links.js <vault-or-memorbs-path>');
  process.exit(2);
}
process.exit(lintVault(input));

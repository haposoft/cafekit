'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

function read(skill, file = 'SKILL.md') {
  const body = fs.readFileSync(path.resolve(__dirname, '../../src/claude/skills', skill, file), 'utf8');
  return body.replace(/\s+/g, ' ');
}

test('the machine example distinguishes the Git base from the checkout digest and verifies its own payload', () => {
  const body = fs.readFileSync(path.resolve(__dirname,
    '../../src/claude/skills/test/references/execution-strategy.md'), 'utf8');
  const { payload_sha256, ...payload } = JSON.parse(body.match(/```json\n([\s\S]*?)\n```/)[1]);
  assert.match(payload.provenance.base, /^[a-f0-9]{40}(?:[a-f0-9]{24})?$/);
  assert.match(payload.provenance.head, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(payload.observed, /task-.* is a symlink/);
  const stable = JSON.stringify(payload, (_, value) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
      : value);
  assert.equal(createHash('sha256').update(stable).digest('hex'), payload_sha256);
  assert.match(body, /provenance\.cjs[\s\S]*SHA-256[\s\S]*checkout/);
  assert.doesNotMatch(body, /canonical Git\s+SHAs/);
});

test('each integrated wave closes tasks before dependents and preserves final validation', () => {
  const waves = read('develop', 'references/parallel-waves.md');
  assert.match(waves, /dependency is `done` with a valid current Receipt/);
  assert.match(waves, /each wave.*Verification Plan.*review.*literal `PASS`.*writes inline Receipts.*`Status: done`.*next wave/i);
  assert.match(waves, /After the final wave.*integration and reachability.*final-Head fixed point.*GATE-DONE/);
});

test('review references use risk and the shared verdict instead of local stage gates', () => {
  for (const name of ['adversarial-review', 'pre-landing-checklists', 'spec-compliance-review']) {
    const body = read('code-review', `references/${name}.md`);
    assert.match(body, /SKILL\.md.*[Vv]erdict/);
    assert.doesNotMatch(body, /Stage [123]|changed (?:files|lines) <=|must block the merge|Critical or Warning|\[REJECTED\]/i);
  }
  assert.match(read('code-review', 'references/adversarial-review.md'), /risk and blast radius.*independent/i);
});

test('reviewer capacity never removes required lenses or lets the author stand in', () => {
  const body = read('specs', 'references/review.md');
  assert.doesNotMatch(body, /Reviewer count is fixed/i);
  assert.match(body, /runtime.*every material lens.*claim budget/i);
  assert.match(body, /no independent reviewer.*blocked/i);
});

test('explicit rebind requires fresh execution, preserves failures and rejects snapshot drift', () => {
  assert.match(read('sync'), /rebind.*already `done`.*rerun/i);
  const body = read('sync', 'references/rebind-and-audit.md');
  assert.match(body, /every selected Command verbatim.*Status: blocked.*historical/);
  assert.match(body, /before.*after.*Base or Head.*BLOCKED/i);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const skills = path.resolve(__dirname, '../../src/claude/skills');
const scripts = path.join(skills, 'web-testing/scripts');
const read = file => fs.readFileSync(path.join(skills, file), 'utf8');

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'web-tool-check-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function analyze(t, xml, ...args) {
  const file = path.join(temp(t), 'report.xml');
  fs.writeFileSync(file, xml);
  return spawnSync(process.execPath, [
    path.join(scripts, 'analyze-test-results.js'), '--junit', file, '--output', 'json', ...args,
  ], { encoding: 'utf8' });
}

test('JUnit counts nested aggregates once, includes errors and associates problems with their own cases', t => {
  const result = analyze(t, `<?xml version="1.0"?>
    <testsuites tests="4" errors="1" skipped="1" failures="1" time="2">
      <testsuite name="outer" tests="4">
        <testsuite name="first" tests='3' time="1.5">
          <testcase name="good"/>
          <testcase name="bad"><failure><![CDATA[<oops>]]></failure></testcase>
          <testcase name="broken"><error message="a &amp; b"/></testcase>
        </testsuite>
        <testsuite name="second" tests="1" skipped="1" time=".5"/>
      </testsuite>
    </testsuites>`);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /below threshold/);
  const report = JSON.parse(result.stdout);
  assert.deepEqual([report.total, report.passed, report.failed, report.skipped, report.duration], [4, 1, 2, 1, 2000]);
  assert.deepEqual(report.suites.map(s => s.name), ['first', 'second']);
  assert.deepEqual(report.failures.map(f => [f.name, f.error]), [['bad', '<oops>'], ['broken', 'a & b']]);
});

test('JUnit summary-only leaves count errors and compare fractional thresholds without rounding', t => {
  const xml = '<testsuite tests="4" errors="1" skipped="1"/>';
  const allowed = analyze(t, xml, '--fail-threshold', '66.66');
  assert.equal(allowed.status, 0, allowed.stderr);
  assert.equal(JSON.parse(allowed.stdout).failed, 1);
  assert.equal(analyze(t, xml, '--fail-threshold', '66.67').status, 1);
  assert.equal(analyze(t, '<testsuite tests="100" failures="71"/>', '--fail-threshold', '29').status, 0);
  for (const invalid of ['-1', '101', '50oops', 'NaN', '']) {
    assert.equal(analyze(t, xml, '--fail-threshold', invalid).status, 1);
  }
});

test('JUnit rejects invalid, empty and all-skipped reports even with a passing second input', t => {
  const file = path.join(temp(t), 'playwright.json');
  fs.writeFileSync(file, JSON.stringify({ suites: [{ specs: [{ tests: [{ status: 'expected' }] }] }] }));
  for (const xml of [
    '<testsuite tests="1" disabled="1"/>', '<testsuites/>', '<testsuite tests="1" skipped="1"/>', '<testsuite tests="1">',
    '<testsuite tests="1" errors="2"/>', '<testsuite tests="1x"/>', '<testsuite tests="1" time="NaN"/>',
    '<testsuite tests="2"><testcase/></testsuite>', '<!DOCTYPE x><testsuite tests="1"/>',
  ]) {
    const result = analyze(t, xml, '--playwright', file, '--fail-threshold', '0');
    assert.equal(result.status, 1, xml);
    assert.match(result.stderr, /No tests executed|Invalid JUnit report/);
  }
});

test('JUnit identifies the missing Python runtime and JSON-only analysis remains available', t => {
  const dir = temp(t);
  const json = path.join(dir, 'vitest.json');
  fs.writeFileSync(json, JSON.stringify({ testResults: [{ name: 'test', assertionResults: [{ status: 'passed' }] }] }));
  const run = (...args) => spawnSync(process.execPath, [path.join(scripts, 'analyze-test-results.js'), ...args], {
    encoding: 'utf8', env: { ...process.env, PATH: dir },
  });
  const missing = run('--junit', 'test.xml');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /requires Python 3/);
  assert.equal(run('--vitest', json).status, 0);
  fs.writeFileSync(json, 'invalid');
  assert.equal(run('--vitest', json).status, 1);
});

test('mixed reports include flaky and unexpected Playwright results, and missing inputs fail', t => {
  const dir = temp(t);
  const json = path.join(dir, 'playwright.json');
  const vitest = path.join(dir, 'vitest.json');
  const tests = ['unexpected', 'flaky', 'skipped'].map(status => ({ status }));
  fs.writeFileSync(json, JSON.stringify({ suites: [{ title: 'pw', specs: [{ tests }] }] }));
  const xml = '<testsuite><testcase name="passed"/></testsuite>';
  const args = ['--playwright', json, '--vitest', vitest, '--fail-threshold', '75'];
  assert.equal(analyze(t, xml, ...args).status, 1);
  fs.writeFileSync(vitest, JSON.stringify({ testResults: [{ name: 'unit', assertionResults: [{ status: 'passed' }] }] }));
  const result = analyze(t, xml, ...args);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.suites[0], { name: 'pw', source: 'playwright', passed: 1, failed: 1, skipped: 1 });
  assert.equal(report.flaky, 1);
  assert.equal(report.total, 5);
});

test('Playwright --ct config uses the application gallery and does not replace an existing config', t => {
  const dir = temp(t);
  const args = [path.join(scripts, 'init-playwright.js'), '--dir', dir, '--ct'];
  const result = spawnSync(process.execPath, args, { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const file = path.join(dir, 'playwright-ct.config.ts');
  const config = fs.readFileSync(file, 'utf8');
  assert.match(config, /from '@playwright\/test'/);
  assert.match(config, /baseURL: gallery/);
  assert.match(config, /forbidOnly: !!process\.env\.CI/);
  assert.match(config, /retries: process\.env\.CI \? 2 : 0/);
  assert.match(config, /playwright\/gallery\/index.html/);
  assert.doesNotMatch(config + result.stdout, /experimental-ct|ctPort/);
  fs.writeFileSync(file, 'custom');
  assert.equal(spawnSync(process.execPath, args).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), 'custom');
});

test('browser instructions use explicit recording paths, supported CLI syntax and isolated profiles', () => {
  const cli = read('agent-browser/SKILL.md');
  for (const example of ['wait --load networkidle', 'set viewport', 'record start recording.webm',
    'scrollintoview @e1', 'screenshot ss.png', 'find role button click']) {
    assert.ok(cli.includes('agent-browser ' + example), example);
  }
  assert.doesNotMatch(cli, /agent-browser (?:screenshot -o|wait --idle|pdf -o|cookies set \w+=)/);
  const chrome = read('chrome-devtools/SKILL.md');
  assert.doesNotMatch(chrome, /--use-default-profile true/);
  assert.match(chrome, /Chrome 136/);
  const launcher = read('chrome-devtools/scripts/connect-chrome.js');
  assert.match(launcher, /mkdtempSync\(join\(tmpdir\(\)/);
  assert.match(launcher, /--user-data-dir=\$\{profile\}/);
  assert.match(launcher, /--remote-debugging-address=127\.0\.0\.1/);
});

test('JUnit accepts both pipe spellings and reports XML errors before failing the gate', () => {
  for (const file of ['-', '/dev/stdin']) {
    const input = '<testsuite tests="1" errors="1"><testcase name="broken"><error/></testcase></testsuite>';
    const result = spawnSync(process.execPath, [
      path.join(scripts, 'analyze-test-results.js'), '--junit', file, '--output', 'json',
    ], { encoding: 'utf8', input });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /below threshold/);
    assert.equal(JSON.parse(result.stdout).failed, 1);
  }
});

test('JUnit separates disabled and skipped cases and reconciles both through nested suites', t => {
  const disabled = '<testcase name="x" status="notrun" result="suppressed"/>';
  const suite = `<testsuite tests="1" disabled="1">${disabled}</testsuite>`;
  const noTests = analyze(t, suite, '--fail-threshold', '0');
  assert.equal(noTests.status, 1);
  assert.match(noTests.stderr, /No tests executed/);
  const report = analyze(t, `<testsuites tests="4" disabled="2" skipped="1">
    ${suite}
    <testsuite tests="3" skipped="1" disabled="1"/>
  </testsuites>`);
  assert.equal(report.status, 0, report.stderr);
  const summary = JSON.parse(report.stdout);
  assert.deepEqual([summary.total, summary.passed, summary.disabled, summary.skipped], [4, 1, 2, 1]);
  for (const xml of [
    '<testsuite tests="1" disabled="1"><testcase name="unknown"/></testsuite>',
    '<testsuite tests="1" skipped="1" disabled="1"/>',
    `<testsuites disabled="0">${suite}<testsuite tests="1"/></testsuites>`,
    '<testsuite><testcase status="notrun"><error/></testcase></testsuite>',
  ]) {
    const invalid = analyze(t, xml, '--fail-threshold', '0');
    assert.equal(invalid.status, 1);
    assert.match(invalid.stderr, /Invalid JUnit report/);
  }
});

test('Chrome session cleanup only unlinks the matching browser endpoint', async t => {
  const file = path.join(temp(t), 'session.json');
  const { pathToFileURL } = require('node:url');
  const { browserSession } = await import(pathToFileURL(path.join(skills, 'chrome-devtools/scripts/lib/browser-session.js')));
  const session = browserSession(file);
  const a = 'ws://127.0.0.1:9222/devtools/browser/a';
  const b = 'ws://127.0.0.1:9222/devtools/browser/b';
  session.write(a);
  const before = fs.readFileSync(file, 'utf8');
  session.clear(b);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  session.clear(a);
  assert.equal(fs.existsSync(file), false);
});

test('Vitest run errors and contradictory totals fail independently of the assertion threshold', t => {
  const file = path.join(temp(t), 'vitest.json');
  const run = (fields, statuses = ['passed']) => {
    const assertionResults = statuses.map(status => ({ status }));
    fs.writeFileSync(file, JSON.stringify({ ...fields, testResults: [{ name: 'file', assertionResults }] }));
    return spawnSync(process.execPath, [path.join(scripts, 'analyze-test-results.js'),
      '--vitest', file, '--fail-threshold', '50'], { encoding: 'utf8' });
  };
  for (const fields of [{ success: false }, { numTotalTests: 2 }, { numFailedTests: 1 }, { numPassedTests: 0 }]) {
    assert.equal(run(fields).status, 1);
  }
  assert.equal(run({ success: false, numFailedTests: 1 }, ['passed', 'failed']).status, 0);
  assert.equal(run({ success: true, numTodoTests: 1, numPendingTests: 1 }, ['passed', 'todo', 'skipped']).status, 0);
});

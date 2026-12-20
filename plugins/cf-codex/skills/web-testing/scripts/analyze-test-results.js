#!/usr/bin/env node
/**
 * Analyze and summarize test results from multiple formats
 * Usage: node analyze-test-results.js [options]
 *
 * Options:
 *   --playwright <path>  Path to Playwright JSON results
 *   --vitest <path>      Path to Vitest JSON results
 *   --junit <path>       JUnit XML path or - for stdin
 *   --output <format>    Output format: text, json, markdown (default: text)
 *   --fail-threshold <n> Exit with code 1 if pass rate below n% (default: 100, skips excluded)
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('node:child_process');
const parseVitest = require('./parse-vitest');

const summary = {
  total: 0, passed: 0, failed: 0, skipped: 0, disabled: 0, flaky: 0,
  duration: 0, suites: [], failures: [],
};

function parseOptions(argv) {
  const options = {};
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (!/^--(playwright|vitest|junit|output|fail-threshold)$/.test(flag)
      || !value || value.startsWith('--') || Object.hasOwn(options, flag.slice(2))) {
      throw new Error(`Invalid or duplicate option, or missing value: ${flag}`);
    }
    options[flag.slice(2)] = value;
  }
  const threshold = options['fail-threshold'] ?? '100';
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(threshold) || Number(threshold) > 100) {
    throw new Error('--fail-threshold must be a percentage from 0 to 100');
  }
  if (!['text', 'json', 'markdown'].includes(options.output ?? 'text')) {
    throw new Error('Expected --output text, json or markdown');
  }
  return { ...options, threshold: Number(threshold) };
}

function addSuite(suite) {
  const before = summary.total;
  for (const key of ['passed', 'failed', 'skipped', 'disabled']) {
    summary[key] += suite[key] ?? 0;
    summary.total += suite[key] ?? 0;
  }
  if (summary.total > before) summary.suites.push(suite);
}

function parsePlaywrightSuite(suite) {
  const name = suite.title || suite.file || 'Unknown';
  const source = 'playwright';
  const counts = { name, source, passed: 0, failed: 0, skipped: 0 };
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      if (test.status === 'unexpected') {
        counts.failed++;
        summary.failures.push({
          name: `${name} > ${spec.title}`, source,
          error: test.results?.[0]?.error?.message || 'Unknown error',
        });
      } else if (test.status === 'skipped') {
        counts.skipped++;
      } else if (['expected', 'flaky'].includes(test.status)) {
        counts.passed++;
        if (test.status === 'flaky') summary.flaky++;
      } else {
        throw new Error('Invalid Playwright status');
      }
    }
  }
  addSuite(counts);
  for (const child of suite.suites ?? []) parsePlaywrightSuite(child);
}

function parseJunit(filePath) {
  const python = process.platform === 'win32' ? 'python' : 'python3';
  const result = spawnSync(python, ['-I', path.join(__dirname, 'parse-junit.py'), filePath],
    { stdio: ['inherit', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (result.error?.code === 'ENOENT') throw new Error(`--junit requires Python 3 (${python} on PATH)`);
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'JUnit parser failed');
  const data = JSON.parse(result.stdout);
  for (const suite of data.suites) addSuite(suite);
  for (const failure of data.failures) summary.failures.push(failure);
  summary.duration += data.duration;
}

function analyze(options) {
  for (const source of ['playwright', 'vitest', 'junit']) {
    if (!options[source]) continue;
    const before = summary.passed + summary.failed;
    if (source === 'junit') {
      parseJunit(options.junit);
    } else {
      const data = JSON.parse(fs.readFileSync(options[source], 'utf8'));
      if (source === 'playwright') {
        if (data.errors?.length) throw new Error('Playwright reported run errors');
        for (const suite of data.suites) parsePlaywrightSuite(suite);
        summary.duration += data.stats?.duration ?? 0;
      } else {
        summary.duration += parseVitest(data, summary.failures, addSuite);
      }
    }
    if (before === summary.passed + summary.failed) throw new Error(`No tests executed in ${source}`);
  }
  if (!summary.total) throw new Error('No test results found. Specify --playwright, --vitest or --junit');
  if (!Number.isSafeInteger(summary.total) || !Number.isFinite(summary.duration) || summary.duration < 0) {
    throw new Error('Invalid test count or duration');
  }
  return (100 * summary.passed) / (summary.passed + summary.failed);
}

// Output formatters
function outputText(passRate) {
  console.log('\n📊 Test Results Summary');
  console.log('='.repeat(50));
  console.log(`Total:   ${summary.total}`);
  console.log(`Passed:  ${summary.passed} ✅`);
  console.log(`Failed:  ${summary.failed} ❌`);
  console.log(`Skipped: ${summary.skipped} ⏭️`);
  if (summary.disabled) console.log(`Disabled: ${summary.disabled}`);
  if (summary.flaky > 0) {
    console.log(`Flaky:   ${summary.flaky} ⚠️`);
  }
  console.log(`Pass Rate: ${passRate.toFixed(1)}%`);
  console.log(`Duration: ${(summary.duration / 1000).toFixed(2)}s`);

  if (summary.failures.length > 0) {
    console.log('\n❌ Failures:');
    for (const failure of summary.failures.slice(0, 10)) {
      console.log(`  - [${failure.source}] ${failure.name}`);
      console.log(`    ${failure.error.slice(0, 100)}...`);
    }
    if (summary.failures.length > 10) {
      console.log(`  ... and ${summary.failures.length - 10} more`);
    }
  }

  console.log('');
}

function outputMarkdown(passRate) {
  console.log('## Test Results Summary\n');
  console.log('| Metric | Value |');
  console.log('|--------|-------|');
  console.log(`| Total | ${summary.total} |`);
  console.log(`| Passed | ${summary.passed} ✅ |`);
  console.log(`| Failed | ${summary.failed} ❌ |`);
  console.log(`| Skipped | ${summary.skipped} |`);
  if (summary.disabled) console.log(`| Disabled | ${summary.disabled} |`);
  console.log(`| Pass Rate | ${passRate.toFixed(1)}% |`);
  console.log(`| Duration | ${(summary.duration / 1000).toFixed(2)}s |`);

  if (summary.failures.length > 0) {
    console.log('\n### Failures\n');
    for (const failure of summary.failures.slice(0, 10)) {
      console.log(`- **[${failure.source}]** ${failure.name}`);
    }
  }
}

try {
  const options = parseOptions(process.argv.slice(2));
  const passRate = analyze(options);
  if (options.output === 'json') console.log(JSON.stringify(summary, null, 2));
  else if (options.output === 'markdown') outputMarkdown(passRate);
  else outputText(passRate);
  if (passRate < options.threshold) {
    throw new Error(`Pass rate ${passRate.toFixed(1)}% below threshold ${options.threshold}%`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

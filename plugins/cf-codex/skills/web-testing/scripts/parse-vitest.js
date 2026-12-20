const path = require('node:path');

function parseVitestFile(file, failures, totals) {
  const name = path.basename(file.name);
  const source = 'vitest';
  const counts = { name, source, passed: 0, failed: 0, skipped: 0 };
  for (const test of file.assertionResults) {
    if (test.status === 'failed') {
      counts.failed++;
      failures.push({
        name: test.fullName || test.title, source,
        error: test.failureMessages?.[0] || 'Unknown error',
      });
    } else if (['skipped', 'pending', 'todo', 'disabled'].includes(test.status)) {
      counts.skipped++;
      if (test.status === 'todo') totals.numTodoTests++;
      else totals.numPendingTests++;
    } else if (test.status === 'passed') {
      counts.passed++;
    } else {
      throw new Error('Invalid Vitest status');
    }
  }
  if (file.status === 'failed' && !counts.failed) throw new Error('Vitest suite failed');
  totals.numPassedTests += counts.passed;
  totals.numFailedTests += counts.failed;
  totals.numTotalTests += file.assertionResults.length;
  return counts;
}

// Keep run-level errors distinct from ordinary assertion failures. Only the
// latter can be evaluated against a caller-supplied pass-rate threshold.
module.exports = function parseVitest(data, failures, addSuite) {
  const totals = {
    numPassedTests: 0, numFailedTests: 0, numTotalTests: 0, numPendingTests: 0, numTodoTests: 0,
  };
  let end = 0;
  for (const file of data.testResults) {
    addSuite(parseVitestFile(file, failures, totals));
    end = Math.max(end, file.endTime ?? 0);
  }
  for (const [key, count] of Object.entries(totals)) {
    if (key in data && data[key] !== count) throw new Error(`Inconsistent Vitest ${key}`);
  }
  if (!totals.numFailedTests && (data.success === false || data.numFailedTestSuites > 0)) {
    throw new Error('Vitest run failed outside the reported assertions');
  }
  if ('success' in data && data.success !== (totals.numFailedTests === 0)) {
    throw new Error('Inconsistent Vitest success flag');
  }
  return data.startTime && end ? end - data.startTime : 0;
};

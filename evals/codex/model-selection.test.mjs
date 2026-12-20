import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { captureSessions, commandFor, runCell } from './run.mjs';

const runner = fileURLToPath(new URL('run.mjs', import.meta.url));
const preview = (...args) => spawnSync(process.execPath, [runner, ...args], { encoding: 'utf8' });

test('preview and execution arguments agree without changing historical defaults', () => {
  for (const model of ['gpt-6.1-sol', 'gpt-6.2-sol', 'gpt-6.3-astra']) {
    const baseline = model === 'gpt-6.1-sol';
    const result = baseline ? preview() : preview('--model', model);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).model, model);
    const args = commandFor('/room', 'inspect', 'output', false, baseline ? {} : { model });
    assert.equal(args[args.indexOf('-m') + 1], model);
    assert.ok(args.includes('model_reasoning_effort="medium"'));
    assert.throws(() => runCell(null, null, null, null, { model }), /opt-in/);
  }
});

test('reject invalid or ambiguous model selections before execution', () => {
  for (const args of [['--model'], ['--model', 'x', '--model', 'y'], ['--model=bad'], ['--model', 'bad"\nmode = "x']]) {
    const result = preview(...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /--model/);
  }
});

test('the session verifier rejects silent substitution of the historical model', t => {
  const room = fs.mkdtempSync(path.join(os.tmpdir(), 'ck-model-check-'));
  t.after(() => fs.rmSync(room, { recursive: true, force: true }));
  fs.mkdirSync(path.join(room, 'sessions'));
  const events = [{ type: 'thread.started', thread_id: 'root' }];
  const records = [
    { type: 'session_meta', payload: { id: 'root', cwd: room, timestamp: new Date().toISOString() } },
    { type: 'turn_context', payload: { model: 'gpt-6.1-sol', effort: 'medium', sandbox_policy: { type: 'workspace-write' } } },
  ];
  const write = () => fs.writeFileSync(path.join(room, 'sessions', 'sample.jsonl'),
    records.map(record => JSON.stringify(record)).join('\n'));
  const verify = () => captureSessions(room, path.join(room, 'output'), room, events, 0, 'gpt-6.3-astra');
  write();
  assert.throws(verify, /role\/model/);
  records[1].payload.model = 'gpt-6.3-astra';
  write();
  verify();
  assert.ok(JSON.parse(fs.readFileSync(path.join(room, 'output', 'capture.json'))).sessions[0].valid);
});

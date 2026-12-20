'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const skills = path.resolve(__dirname, '../../src/claude/skills');
const scripts = path.join(skills, 'ai-multimodal/scripts');
const batch = path.join(scripts, 'gemini_batch_process.py');
const recalc = path.join(skills, 'xlsx/recalc.py');

test('installer discovers the XLSX reader and flags LibreOffice as a separate system tool', () => {
  const { collectRequirements, SYSTEM_TOOLS } = require('../lib/skill-deps');
  const reader = collectRequirements(skills).find(entry => entry.skill === 'xlsx');
  assert.ok(reader);
  assert.match(require('node:fs').readFileSync(reader.file, 'utf8'), /^openpyxl>=3\.1\.5,<4$/m);
  assert.ok(SYSTEM_TOOLS.some(tool => tool.cmd === 'soffice' && tool.skills.includes('xlsx')));
});

function python(args, vars = {}) {
  const env = { PATH: process.env.PATH, ...vars };
  return spawnSync('python3', ['-B', '-S', ...args], { encoding: 'utf8', env, timeout: 15000 });
}

function inspect(args, vars) {
  return python([batch, '--dry-run', ...args], vars);
}

test('reject unsafe outputs, empty responses and partial conversions without losing previous work', () => {
  for (const args of [
    ['--files', 'original.png', '--output', './original.png'],
    ['--task', 'extract', '--files', 'notes.error.txt', '--output', 'notes.png'],
    ['--task', 'generate', '--prompt', 'lake', '--output', 'notes.mp4'],
    ['--files', 'a.png', 'b.png', '--output', 'out.png'],
    ['--task', 'generate', '--prompt', 'lake', '--num-images', '2'],
  ]) assert.equal(inspect(args).status, 2);

  const result = python(['-c', String.raw`
import sys, tempfile
from pathlib import Path
from types import SimpleNamespace as NS
from unittest.mock import Mock
sys.path.insert(0, sys.argv[1])
import gemini_batch_process as batch, document_converter as docs

with tempfile.TemporaryDirectory() as tmp:
    root = Path(tmp)
    a = batch.save_generated_image(root, 'same', b'first')
    b = batch.save_generated_image(root, 'same', b'second')
    assert a != b and a.read_bytes() == b'first' and b.read_bytes() == b'second'
    previous = root / 'notes.error.txt'
    previous.write_text('keep me')
    for extension in ['.png', '.mp4']:
        media = root / ('notes' + extension)
        try:
            batch.save_results([{'status': 'error', 'error': 'missing data'}], media, 'text')
        except ValueError as exc:
            assert 'missing data' in str(exc)
        else:
            raise AssertionError('reported media output without a file')
        assert previous.read_text() == 'keep me' and not media.exists()
    output = root / 'out.md'
    output.write_text('existing')
    responses = iter(['', 'valid', '  '])
    client = NS(models=NS(generate_content=lambda **kwargs: NS(text=next(responses))))
    batch.types = docs.types = NS(Part=NS(from_bytes=lambda **kwargs: kwargs))
    docs.genai = NS(Client=Mock(return_value=client))
    docs.find_api_key = lambda: 'offline-fixture'
    assert batch.process_file(client, a, 'read', 'custom', 'analyze', 'text')['status'] == 'error'
    sys.argv = ['document_converter.py', '--input', str(a), str(b), '--output', str(output)]
    try:
        docs.main()
    except SystemExit as exc:
        assert exc.code == 1
    else:
        raise AssertionError('reported success for incomplete batch')
    docs.genai.Client.assert_called_once_with(api_key='offline-fixture')
    assert output.read_text() == 'existing'
`, scripts]);
  assert.equal(result.status, 0, result.stderr);
});

test('multimodal CLI routes files to text or image output without credentials or SDK', () => {
  for (const [file, task] of [['clip.wav', 'transcribe'], ['pic.png', 'analyze'],
    ['film.mp4', 'analyze'], ['file.pdf', 'extract']]) {
    const result = inspect(['--files', file]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Model: gemini-3\.8-flash\n/);
    assert.ok(result.stdout.includes('Task: ' + task));
  }
  const image = inspect(['--task', 'generate', '--prompt', 'a lake']);
  assert.equal(image.status, 0, image.stderr);
  assert.match(image.stdout, /Model: gemini-3\.1-flash-image\n/);
});

test('CLI and capability overrides win over legacy variables, incompatible routes fail early', () => {
  const audio = ['--files', 'clip.mp3'];
  const image = ['--task', 'generate', '--prompt', 'lake'];
  const video = ['--task', 'generate-video', '--prompt', 'lake'];
  const vars = { MULTIMODAL_MODEL: 'custom-audio', GEMINI_MODEL: 'legacy',
    IMAGE_GEN_MODEL: 'gemini-3-pro-image', GEMINI_IMAGE_GEN_MODEL: 'gemini-legacy-image' };
  assert.match(inspect(audio, vars).stdout, /Model: custom-audio/);
  assert.match(inspect(audio, { GEMINI_MODEL: 'legacy' }).stdout, /Model: legacy/);
  assert.match(inspect([...audio, '--model', 'explicit'], vars).stdout, /Model: explicit/);
  assert.match(inspect(image, vars).stdout, /Model: gemini-3-pro-image/);
  assert.match(inspect(image, { GEMINI_IMAGE_GEN_MODEL: 'gemini-legacy-image' }).stdout, /Model: gemini-legacy-image/);
  assert.match(inspect(video, { VIDEO_GEN_MODEL: 'veo-custom' }).stdout, /Model: veo-custom/);
  for (const args of [video, [...audio, '--model', 'gemma-4-31b-it'],
    [...image, '--model', 'gemini-3.8-flash'], [...image, '--model', 'gemma-4-31b-it-image'],
    ['--files', 'image.png', 'audio.wav', '--model', 'gemma-4-31b-it']]) {
    assert.equal(inspect(args).status, 2, args.join(' '));
  }
});

test('recalc isolates Calc settings, cleans up and refuses stale or failed output', () => {
  // Exercise the CLI and its real subprocess timeout, with a local executable
  // that can only exit, sleep or write an invalid file. No installed Office needed.
  const result = python(['-c', String.raw`
import json, os, runpy, subprocess, sys, tempfile
from pathlib import Path
from unittest.mock import patch
from xml.etree import ElementTree

script = sys.argv[1]
real_run = subprocess.run
with tempfile.TemporaryDirectory(prefix='recalc test ') as tmp:
    root = Path(tmp).resolve()
    os.environ['HOME'] = str(root)
    os.environ['USERPROFILE'] = str(root)
    book = root / 'Annual report.xlsx'
    book.write_bytes(b'original')
    profiles = []
    def run(cmd, **kwargs):
        assert cmd[0] == 'soffice'
        profile = next(arg.split('=', 1)[1] for arg in cmd if arg.startswith('-env:UserInstallation='))
        out = Path(cmd[cmd.index('--outdir') + 1])
        assert out.parent == root and out != root
        assert (out / 'profile').as_uri() == profile
        assert profile not in profiles
        profiles.append(profile)
        settings = ElementTree.parse(out / 'profile/user/registrymodifications.xcu')
        prop = settings.find('./item/prop')
        assert 'OOXMLRecalcMode' in prop.attrib.values() and prop.findtext('value') == '0'
        assert kwargs['timeout'] == 1
        if mode == 'missing':
            raise FileNotFoundError('soffice unavailable')
        code = {'timeout': 'import time; time.sleep(8)', 'error': 'raise SystemExit(124)',
                'noop': 'pass', 'invalid': 'import pathlib,sys; pathlib.Path(sys.argv[1]).write_bytes(b"bad")'}[mode]
        return real_run([sys.executable, '-B', '-S', '-c', code, str(out / book.name)], **kwargs)
    for mode, expected in [('timeout','timed out'), ('error','124'), ('noop','no recalculated'),
                           ('missing','unavailable'), ('invalid','openpyxl')]:
        with patch.object(subprocess, 'run', run), patch.object(sys, 'argv', [script, str(book), '1']):
            import contextlib, io
            stdout = io.StringIO()
            with contextlib.redirect_stdout(stdout):
                try:
                    runpy.run_path(script, run_name='__main__')
                except SystemExit as ex:
                    assert ex.code == 1
                else:
                    raise AssertionError('CLI did not report failure')
            assert expected in json.loads(stdout.getvalue())['error'], stdout.getvalue()
        assert book.read_bytes() == b'original'
        assert list(root.iterdir()) == [book]
    assert len(profiles) == 5
`, recalc]);
  assert.equal(result.status, 0, result.stderr || String(result.error));
});

test('recalc rejects invalid timeout arguments before launching LibreOffice', () => {
  const result = python([recalc, 'book.xlsx', 'bad']);
  assert.equal(result.status, 2);
  assert.match(JSON.parse(result.stdout).error, /Timeout/);
});

test('image requests use the selected SDK route once on billing or missing image output', () => {
  const result = python(['-c', String.raw`
import sys
from types import SimpleNamespace as NS
from unittest.mock import Mock
sys.path.insert(0, sys.argv[1])
import gemini_batch_process as batch

models = Mock()
batch.types = NS(GenerateContentConfig=dict, GenerateImagesConfig=dict, ImageConfig=dict)
batch.genai = NS(Client=lambda api_key: NS(models=models))
batch.find_api_key = lambda: 'offline-fixture'
batch.KEY_ROTATION_AVAILABLE = False
models.generate_images.side_effect = ValueError('billing required')
models.generate_content.return_value = NS(candidates=[], text=None)
def process(model):
    return batch.batch_process([], 'lake', model, 'generate', 'json')[0]
assert process('imagen-custom')['status'] == 'error'
models.generate_images.assert_called_once()
for model, expected in [('models/imagen-custom', '2K'), ('models/imagen-fast-custom', None)]:
    models.generate_images.reset_mock()
    assert batch.batch_process([], 'lake', model, 'generate', 'json', size='2K')[0]['status'] == 'error'
    models.generate_images.assert_called_once()
    assert models.generate_images.call_args.kwargs['config'].get('imageSize') == expected
models.generate_content.assert_not_called()
assert process(batch.get_default_model('generate'))['status'] == 'error'
models.generate_content.assert_called_once()
args = models.generate_content.call_args.kwargs
assert args['model'] == 'gemini-3.1-flash-image'
assert args['config'] == {'response_modalities': ['IMAGE'], 'image_config': {'image_size': '1K'}}
`, scripts]);
  assert.equal(result.status, 0, result.stderr);
});

test('workbook inspection rejects lost or uncached formulas and reports Excel error cells', () => {
  const result = python(['-c', String.raw`
import runpy, sys
from types import SimpleNamespace as NS
from unittest.mock import patch

inspect = runpy.run_path(sys.argv[1])['inspect_output']
def workbook(path, read_only, data_only=False):
    cell = value if data_only else (source if path == 'input' else output)
    sheet = NS(title='Sheet', iter_rows=lambda: [[cell]])
    return NS(worksheets=[sheet], close=lambda: None)
def cell(data_type, value):
    return NS(data_type=data_type, value=value, coordinate='A1')
with patch.dict(sys.modules, openpyxl=NS(load_workbook=workbook)):
    source = cell('f', '=1/0')
    for output, value, error in [(source, cell('n', None), 'Missing cached'),
                                 (cell('n', 1), cell('n', 1), 'dropped formulas')]:
        try:
            inspect('input', 'output')
        except ValueError as ex:
            assert error in str(ex)
        else:
            raise AssertionError(error)
    output = source
    value = cell('e', '#DIV/0!')
    report = inspect('input', 'output')
    assert report['status'] == 'errors_found' and report['total_errors'] == 1
    assert report['error_summary']['#DIV/0!']['locations'] == ['Sheet!A1']
    value = cell('n', 0)
    assert inspect('input', 'output')['status'] == 'success'
`, recalc]);
  assert.equal(result.status, 0, result.stderr);
});

test('recalc preserves the original on a concurrent edit or VBA loss', () => {
  const result = python(['-c', String.raw`
import runpy, sys, tempfile
from pathlib import Path
from zipfile import ZipFile
api = runpy.run_path(sys.argv[1])
with tempfile.TemporaryDirectory() as tmp:
    source, output = Path(tmp)/'in.xlsm', Path(tmp)/'out.xlsm'
    for path in [source, output]:
        with ZipFile(path,'w') as book:
            if path == source:
                book.writestr('xl/vbaProject.bin', b'preserve')
    initial = api['file_version'](source)
    original = source.read_bytes()
    for expected in ['VBA', 'changed during']:
        try:
            api['publish'](source, output, initial)
        except ValueError as ex:
            assert expected in str(ex)
        else:
            raise AssertionError('overwrote source')
        assert source.read_bytes() == original
        output.write_bytes(original)
        original += b'concurrent edit'
        source.write_bytes(original)
`, recalc]);
  assert.equal(result.status, 0, result.stderr);
});

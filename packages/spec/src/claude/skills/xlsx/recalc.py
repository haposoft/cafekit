#!/usr/bin/env python3
"""Recalculate Excel formulas with a disposable LibreOffice user profile."""

import json
import shutil
import subprocess
import sys
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

# Windows UTF-8 compatibility (works for both local and global installs)
CLAUDE_ROOT = Path(__file__).parent.parent.parent.parent
sys.path.insert(0, str(CLAUDE_ROOT / 'scripts'))
try:
    from win_compat import ensure_utf8_stdout
    ensure_utf8_stdout()
except ImportError:
    if sys.platform == 'win32':
        import io
        if hasattr(sys.stdout, 'buffer'):
            sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')


# Calc.xcs defines OOXMLRecalcMode 0 as "Recalc always" on load.
CALC_SETTINGS = """<?xml version="1.0" encoding="UTF-8"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry">
  <item oor:path="/org.openoffice.Office.Calc/Formula/Load">
    <prop oor:name="OOXMLRecalcMode" oor:op="fuse"><value>0</value></prop>
  </item>
</oor:items>
"""


def formula_locations(path):
    from openpyxl import load_workbook

    with closing(load_workbook(path, read_only=True)) as workbook:
        return {(sheet.title, cell.coordinate)
                for sheet in workbook.worksheets
                for row in sheet.iter_rows() for cell in row if cell.data_type == 'f'}


def inspect_output(source, output):
    """Reject lost formulas and missing cached values before publishing."""
    from openpyxl import load_workbook

    formulas = formula_locations(output)
    if not formula_locations(source).issubset(formulas):
        raise ValueError('LibreOffice dropped formulas during recalculation')

    errors = {}
    pending = formulas.copy()
    with closing(load_workbook(output, read_only=True, data_only=True)) as workbook:
        for sheet in workbook.worksheets:
            for row in sheet.iter_rows():
                for cell in row:
                    # Empty string results have a string type even when read as None.
                    if cell.value is None and cell.data_type not in ('s', 'str', 'inlineStr'):
                        continue
                    pending.discard((sheet.title, cell.coordinate))
                    if cell.data_type == 'e':
                        entry = errors.setdefault(cell.value, {'count': 0, 'locations': []})
                        entry['count'] += 1
                        if entry['count'] <= 20:
                            entry['locations'].append(f'{sheet.title}!{cell.coordinate}')
    if pending:
        raise ValueError(f'Missing cached results for {len(pending)} formulas')
    return {
        'status': 'errors_found' if errors else 'success',
        'total_errors': sum(entry['count'] for entry in errors.values()),
        'total_formulas': len(formulas),
        'error_summary': errors,
    }


def file_version(path):
    info = path.stat()
    return info.st_dev, info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns


def vba_parts(path):
    with ZipFile(path) as book:
        return {name: book.read(name) for name in book.namelist()
                if name.lower().startswith('xl/vbaproject')}


def publish(source, output, original_version):
    if source.suffix.lower() == '.xlsm' and vba_parts(source) != vba_parts(output):
        raise ValueError('LibreOffice changed or removed VBA content')
    shutil.copymode(source, output)
    if file_version(source) != original_version:
        raise ValueError('Source workbook changed during recalculation')
    output.replace(source)


def recalc(filename, timeout=30):
    """Convert to a fresh workbook and only replace the source on success."""
    try:
        source = Path(filename).resolve(strict=True)
        extension = source.suffix.lower().lstrip('.')
        if not source.is_file() or extension not in ('xlsx', 'xlsm'):
            raise ValueError('Expected an .xlsx or .xlsm workbook')
        if timeout <= 0:
            raise ValueError('Timeout must be positive')

        original_version = file_version(source)
        # Same filesystem for atomic replacement. No personal macros or running
        # LibreOffice sessions are involved, even if soffice times out.
        with TemporaryDirectory(prefix='.recalc-', dir=source.parent) as temp:
            stage = Path(temp)
            profile = stage / 'profile'
            user = profile / 'user'
            user.mkdir(parents=True)
            (user / 'registrymodifications.xcu').write_text(CALC_SETTINGS, encoding='utf-8')
            result = subprocess.run([
                'soffice', f'-env:UserInstallation={profile.as_uri()}',
                '--headless', '--norestore', '--convert-to', extension,
                '--outdir', str(stage), str(source),
            ], capture_output=True, text=True, timeout=timeout)
            if result.returncode:
                detail = result.stderr.strip() or result.stdout.strip()
                raise RuntimeError(f'LibreOffice exited {result.returncode}: {detail}')

            output = stage / f'{source.stem}.{extension}'
            if not output.is_file() or not output.stat().st_size:
                raise RuntimeError('LibreOffice produced no recalculated workbook')
            report = inspect_output(source, output)
            if report['status'] == 'success':
                publish(source, output, original_version)
            return report
    except subprocess.TimeoutExpired:
        return {'error': f'LibreOffice timed out after {timeout} seconds'}
    except Exception as exc:
        return {'error': str(exc)}


def main():
    if len(sys.argv) not in (2, 3):
        print('Usage: python recalc.py <excel_file> [timeout_seconds]', file=sys.stderr)
        return 2
    try:
        timeout = int(sys.argv[2]) if len(sys.argv) == 3 else 30
    except ValueError:
        print(json.dumps({'error': 'Timeout must be an integer in seconds'}))
        return 2

    result = recalc(sys.argv[1], timeout)
    print(json.dumps(result, indent=2))
    return 0 if result.get('status') == 'success' else 1


if __name__ == '__main__':
    sys.exit(main())

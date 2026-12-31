"""Build FA. locally. The default single-file edition has no third-party dependencies."""
import argparse
import base64
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
JS = ('encoder load search service field agent diagnostic release cloud '
      'diagnostic-ui community camera film action devices app').split()
CSS = 'style minimal community fa dual diagnostic'.split()


def read(path):
    return (ROOT / path).read_text(encoding='utf-8-sig')


def load(path):
    return json.loads(read(path))


def literal(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def illustrations():
    original = read('web/art.svg')
    palette = ['#a2d5d3', '#f5ebd9', '#ffcf94', '#ffba72', '#92bdbc', '#477f81']
    scenes = ['#101b3a #735691 #ff8b6b #ffbd86 #615d8e #2d4464',
              '#226285 #75c5da #f9d8ab #ffebc5 #6da5b2 #357587',
              '#14375e #38afb9 #d4eef2 #ffdf98 #339197 #145c73',
              '#477197 #b0d8f3 #f6e6cf #ffeebe #99bdde #4c7599',
              '#2c5650 #a5beb0 #f8ce85 #ef9741 #698d7a #436657',
              '#101a34 #474989 #d17185 #ffd191 #454e7c #273962',
              '#101a34 #474989 #d17185 #ffd191 #454e7c #273962']
    for i, scene in enumerate(scenes):
        svg = original
        for old, new in zip(palette, scene.split()):
            svg = svg.replace(old, new)
        if i >= 3:
            svg = svg.replace('ACE PRO ', 'ACTION ').replace('>2</tspan>', '>4</tspan>')
        encoded = base64.b64encode(svg.encode('utf8')).decode('ascii')
        yield '<img alt="" src="data:image/svg+xml;base64,' + encoded + '">'


def semantic(folder):
    """Optionally embed locally supplied BGE weights, index and ONNX Runtime Web."""
    folder = folder.resolve()
    index = json.loads(subprocess.check_output(
        ['node', str(ROOT / 'tools/index.cjs'), str(folder)], cwd=ROOT))
    parts = []
    files = {'mjs': 'ort-wasm-simd-threaded.mjs', 'wasm': 'ort-wasm-simd-threaded.wasm',
             'onnx': 'model_quantized.onnx', 'vocab': 'vocab.txt'}
    for key, name in files.items():
        body = base64.b64encode((folder / name).read_bytes()).decode('ascii')
        parts.append(f'<script id="{key}" type="application/octet-stream">{body}</script>')
    notices = '\n\n'.join(read(folder / f) for f in ['ORT-LICENSE.txt', 'Flag-LICENSE.txt', 'ORT-NOTICES.txt'])
    parts.append('<script type="text/plain" id="notices">' + notices.replace('</', '<\\/') + '</script>')
    parts.append('<script>' + read(folder / 'ort.wasm.min.js').split('//# sourceMappingURL')[0] + '</script>')
    return index, ''.join(parts)


def assemble(folder=None):
    ace, dji = load('data/ace.json'), load('data/action4.json')
    if len({c['id'] for c in ace + dji}) != len(ace + dji):
        raise ValueError('Duplicate card ID')
    index, assets = semantic(folder) if folder else ({}, '')

    def vectors(cards):
        if not folder:
            return {}
        if any(len(index[c['id']]) != 1 + len(c['queries']) for c in cards):
            raise ValueError('Incomplete semantic index')
        return {c['id']: index[c['id']] for c in cards}

    action = {'cards': dji, 'vectors': vectors(dji),
              **load('data/action4-research.json'), **load('evaluation/action4.json')}
    data = (
        'const cards=' + literal(ace) + ',vectors=' + literal(vectors(ace))
        + ',analysisData=' + literal(load('evaluation/ace-benchmark.json'))
        + ',fixes=' + literal(load('evaluation/changes.json')) + ';\n'
        + 'const fieldData=' + literal(load('data/ace-research.json'))
        + ',fieldStats=' + literal(load('evaluation/ace-field.json')) + ';\n'
        + 'const actionData=' + literal(action) + ';\n'
        + 'globalThis.faExperiment=' + literal(read('evaluation/comparison.html')) + ';\n'
        + 'globalThis.faHistory=' + literal(load('evaluation/history.json')) + ';\n'
    )
    code = data + '\n'.join(read(f'web/{name}.js') for name in JS)
    style = '\n'.join(read(f'web/{name}.css') for name in CSS)
    return (read('web/shell.html').replace('/*CSS*/', style)
            .replace('<!--art-->', ''.join(illustrations()))
            .replace('<!--js-->', assets + '<script>' + code + '</script>'))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    options = cli.add_mutually_exclusive_group()
    options.add_argument('--zip', action='store_true', help='Also write the portable demo ZIP')
    options.add_argument('--semantic', type=Path, help='Local BGE + ONNX asset directory (requires Node)')
    args = cli.parse_args()
    page = assemble(args.semantic).encode('utf-8')
    (ROOT / 'index.html').write_bytes(page)
    print(f'index.html ({len(page):,} bytes)')
    if args.zip:
        with ZipFile(ROOT / 'FA-demo.zip', 'w') as zf:
            entry = ZipInfo('FA.html')
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            zf.writestr(entry, page, compress_type=ZIP_DEFLATED, compresslevel=9)

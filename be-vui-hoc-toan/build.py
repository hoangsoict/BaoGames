"""Gộp src/ thành một file index.html duy nhất để xuất bản lên claude.ai."""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'
shell = (SRC / 'shell.html').read_text(encoding='utf-8')
js = '\n'.join((SRC / f).read_text(encoding='utf-8') for f in ['questions.js', 'avatar.js', 'app.js'])
js = js.replace('</script', '<\\/script')
(ROOT / 'index.html').write_text(shell.replace('/*__JS__*/', js), encoding='utf-8')
print('Đã build index.html')

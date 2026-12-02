"""Gộp src/ thành dist/index.html (một file duy nhất để xuất bản lên claude.ai).

Mọi file JS chạy chung một <script>, nên THỨ TỰ dưới đây quan trọng:
hằng số / dữ liệu phải đứng trước chỗ dùng chúng ở cấp cao nhất. Hàm (function) thì không cần.
Thêm file mới → thêm tên vào danh sách tương ứng.
"""
import pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / 'src'
FEATURES = ['auth', 'home', 'game', 'wardrobe', 'shop', 'leaderboard', 'admin', 'collection', 'pets', 'battle', 'install']  # thứ tự màn hình

JS = [
    'core/util.js', 'core/svg.js',
    'content/questions/_kit.js', 'content/questions/grade1.js', 'content/questions/grade2.js',
    'content/questions/grade3.js', 'content/questions/grade4.js', 'content/questions/grade5.js',
    'content/characters.js', 'content/items.js', 'content/sets.js', 'content/backgrounds.js',
    'content/boxes.js', 'content/economy.js', 'content/stats.js', 'content/setbonus.js', 'content/pets.js', 'content/monsters.js',
    'avatar/catalog.js', 'avatar/body.js', 'avatar/head.js', 'avatar/clothes.js', 'avatar/accessories.js', 'avatar/render.js', 'pet/parts.js', 'pet/render.js', 'battle/monster.js', 'battle/engine.js',
    'core/cloud.js', 'core/store.js', 'core/fx.js', 'core/stats.js', 'core/state.js',
    *[f'features/{f}/{f}.js' for f in FEATURES],
    'features/home/acts.js', 'features/pets/acts.js',
    'main.js',
]
CSS = ['core/base.css', *[f'features/{f}/{f}.css' for f in FEATURES], 'core/overlay.css']
HTML = [f'features/{f}/{f}.html' for f in FEATURES]

def read(rel, required=True):
    p = SRC / rel
    if not p.exists():
        if required: sys.exit(f'Thiếu file: src/{rel}')
        return ''
    return p.read_text(encoding='utf-8').rstrip('\n')

def build():
    listed = set(JS) | set(CSS) | set(HTML) | {'shell.html'}
    stray = [str(p.relative_to(SRC)).replace('\\', '/') for p in SRC.rglob('*') if p.is_file()]
    stray = [s for s in stray if s not in listed]
    if stray: print('⚠️  File chưa có trong build.py:', ', '.join(stray))
    js = '\n\n'.join(f'/* ==== {f} ==== */\n' + read(f) for f in JS).replace('</script', '<\\/script')
    css = '\n'.join(read(f, False) for f in CSS)
    html = '\n\n'.join(x for x in (read(f, False) for f in HTML) if x)
    out = read('shell.html').replace('/*__CSS__*/', css).replace('/*__SCREENS__*/', html).replace('/*__JS__*/', js)
    dist = ROOT / 'dist'; dist.mkdir(exist_ok=True)
    (dist / 'index.html').write_text(out + '\n', encoding='utf-8')
    print(f'Đã build dist/index.html ({len(out) // 1024} KB)')

if __name__ == '__main__':
    build()

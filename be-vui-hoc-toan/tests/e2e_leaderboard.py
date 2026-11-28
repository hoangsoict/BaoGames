"""Test bảng xếp hạng với kho dữ liệu giả (tests/mock_db.js).
Cần: pip install playwright && playwright install chromium
Chạy: python tests/e2e_leaderboard.py   (sau khi đã chạy python build.py)
Ảnh chụp lưu ở tests/shots/
"""
import os, pathlib
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
PAGE = (HERE.parent / 'dist' / 'index.html').as_uri()
SHOTS = HERE / 'shots'; SHOTS.mkdir(exist_ok=True)
CHROME = os.environ.get('CHROME_PATH')  # để trống: dùng Chromium của Playwright
def launch(p): return p.chromium.launch(executable_path=CHROME) if CHROME else p.chromium.launch()
errs=[]
mock=(HERE/'mock_db.js').read_text(encoding='utf-8')
with sync_playwright() as p:
    b=launch(p)
    pg=b.new_page(viewport={'width':1100,'height':900})
    pg.add_init_script(mock)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(PAGE); pg.wait_for_timeout(600)
    pg.click('#tabReg'); pg.fill('#rgName','Minh Anh'); pg.fill('#rgPw','1234'); pg.fill('#rgPw2','1234')
    pg.click('#regGrades button[data-g="2"]'); pg.click('#regBox button[type=submit]'); pg.wait_for_timeout(500); pg.click('#mLater')
    pg.click('#topics .mode[data-k="g2_mul"]'); pg.wait_for_timeout(300)
    for i in range(10):
        ans=pg.evaluate('game.cur.ans'); pg.evaluate("ans=>[...document.querySelectorAll('#choices .choice')].find(b=>b.textContent===ans).click()",ans); pg.wait_for_timeout(1200)
    pg.wait_for_timeout(800); pg.click('#mHome'); pg.wait_for_timeout(600)
    print('my lb doc:', pg.evaluate("JSON.stringify(window.__store['leaderboard/u_me'])")[:300])
    print('private doc exists:', pg.evaluate("Object.keys(window.__store).filter(k=>k.startsWith('data/'))"))
    pg.screenshot(path=str(SHOTS/'l1_home.png'))
    pg.click('#btnLB'); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/'l2_lb.png'),full_page=True)
    pg.click('#lbTabs button[data-t="collect"]'); pg.wait_for_timeout(200)
    pg.screenshot(path=str(SHOTS/'l3_lb.png'),full_page=True)
    pg.click('#podium .rm >> nth=0'); pg.wait_for_timeout(300)
    print('after remove rows', pg.evaluate('LB.rows.length'))
    pg.uncheck('#lbShow'); pg.wait_for_timeout(600)
    print('after hide', pg.evaluate("JSON.stringify(window.__store['leaderboard/u_me'])"))
    pg.click('#homeBtn'); pg.click('[data-install] >> nth=1') if pg.locator('[data-install]').count()>1 else None
    pg.wait_for_timeout(200); pg.screenshot(path=str(SHOTS/'l4_install.png'))
    pg.set_viewport_size({'width':390,'height':844}); pg.evaluate('closeModal();openLB()'); pg.wait_for_timeout(300)
    pg.evaluate("me.lbShow=true;save();LB.sync(true)"); pg.wait_for_timeout(600)
    pg.screenshot(path=str(SHOTS/'l5_mobile.png'),full_page=True)
    # read-only viewer simulation
    pg2=b.new_page(viewport={'width':1100,'height':900}); pg2.add_init_script(mock+";window.__readonly=true;")
    pg2.on('pageerror',lambda e:errs.append(str(e)))
    pg2.goto(PAGE); pg2.wait_for_timeout(600)
    pg2.click('#tabReg'); pg2.fill('#rgName','Khach'); pg2.fill('#rgPw','1234'); pg2.fill('#rgPw2','1234'); pg2.click('#regBox button[type=submit]'); pg2.wait_for_timeout(1200); pg2.click('#mLater')
    pg2.click('#btnLB'); pg2.wait_for_timeout(300); print('readonly note:', pg2.inner_text('#lbNote'))
    b.close()
print('Lỗi JS:', errs or 'không có')
assert not errs

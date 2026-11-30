"""Test toàn bộ luồng: đăng ký, chơi 1 lượt, mở quà, tủ đồ, bộ sưu tập, đăng nhập lại.
Cần: pip install playwright && playwright install chromium
Chạy: python tests/e2e_game.py   (sau khi đã chạy python build.py)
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
with sync_playwright() as p:
    b=launch(p)
    pg=b.new_page(viewport={'width':1100,'height':900})
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
    pg.add_init_script((HERE/'mock_db.js').read_text(encoding='utf-8'))
    pg.goto(PAGE); pg.wait_for_timeout(800)
    pg.screenshot(path=str(SHOTS/'1_auth.png'))
    pg.fill('#rgName','Minh Anh'); pg.fill('#rgPw','1234'); pg.fill('#rgPw2','1234')
    pg.click('#regGrades button[data-g="2"]'); pg.click('#regChars button[data-c="ch_girl"]')
    pg.click('#regBox button[type=submit]'); pg.wait_for_timeout(600)
    pg.click('#mLater'); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/'2_home.png'),full_page=True)
    # play round on clock topic answering correctly via JS
    pg.click('#topics .mode[data-k="g2_clock"]'); pg.wait_for_timeout(400)
    pg.screenshot(path=str(SHOTS/'3_game.png'))
    for i in range(10):
        ans=pg.evaluate('game.cur.ans')
        if i==0:
            # wrong first
            wrong=[c for c in pg.evaluate('game.cur.ch') if c!=ans][0]
            pg.locator('#choices .choice',has_text=wrong).first.click(); pg.wait_for_timeout(200)
            pg.screenshot(path=str(SHOTS/'3b_wrong.png'))
        pg.evaluate("ans=>[...document.querySelectorAll('#choices .choice')].find(b=>b.textContent===ans).click()",ans)
        pg.wait_for_timeout(1250)
    pg.wait_for_timeout(500)
    pg.screenshot(path=str(SHOTS/'4_end.png'))
    print('coins',pg.evaluate('me.coins'))
    pg.evaluate("me.coins=2000;renderHeader()")
    pg.click('#mShop'); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/'5_shop.png'),full_page=True)
    pg.click('button[data-b="gold"]'); pg.wait_for_timeout(1800)
    pg.screenshot(path=str(SHOTS/'6_open.png'))
    for k in range(6):
        if pg.locator('#mMore').count(): pg.click('#mMore'); pg.wait_for_timeout(1700)
    pg.click('#mWard'); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/'7_ward.png'),full_page=True)
    pg.click('#wTabs button[data-t="makeup"]'); pg.wait_for_timeout(200)
    pg.screenshot(path=str(SHOTS/'7b_makeup.png'))
    pg.evaluate("SETS[0].items.forEach(([id])=>{me.frags.ice=(me.frags.ice||[]);if(!me.frags.ice.includes(id))me.frags.ice.push(id);if(!me.items.includes(id))me.items.push(id)});if(!me.sets.includes('ice'))me.sets.push('ice')")
    pg.click('#homeBtn'); pg.click('#btnCol'); pg.wait_for_timeout(300)
    pg.click('[data-wearset="ice"]'); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/'8_col.png'),full_page=True)
    # logout and login again
    pg.click('#logoutBtn'); pg.wait_for_timeout(300)
    pg.fill('#lgName','minh anh'); pg.fill('#lgPw','9999'); pg.click('#loginBox button[type=submit]'); pg.wait_for_timeout(300)
    print('wrong pw msg:',pg.inner_text('#authMsg'))
    pg.fill('#lgPw','1234'); pg.click('#loginBox button[type=submit]'); pg.wait_for_timeout(400)
    print('logged in:',pg.evaluate('me&&me.name'), 'items',pg.evaluate('me.items.length'))
    pg.set_viewport_size({'width':390,'height':844}); pg.click('#homeBtn'); pg.wait_for_timeout(300)
    pg.screenshot(path=str(SHOTS/'9_mobile.png'),full_page=True)
    b.close()
print('Lỗi JS:', errs or 'không có')
assert not errs

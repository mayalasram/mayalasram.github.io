"""Optional Playwright regression for the local development build. Use a clean context."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
out=Path('qa-screens')
out.mkdir(exist_ok=True)
with sync_playwright() as runtime:
    browser=runtime.chromium.launch(executable_path=os.getenv('GF_CHROME'))
    errors=[]
    for action in ['Space','Enter','mouse','touch']:
        touch=action=='touch'
        page=browser.new_page(viewport={'width':390 if touch else 1280,'height':844},has_touch=touch)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        page.on('dialog',lambda dialog:dialog.accept())
        page.set_default_timeout(10000)
        page.goto('http://127.0.0.1:8765/gf-core-preview/lab/')
        page.screenshot(path=out/f'welcome-{action}.png',full_page=True)
        page.click('#hubNav [data-go="identity"]')
        page.check('#consent')
        page.click('#guest')
        page.wait_for_selector('#identityStatus:text("ephemeral")')
        page.click('#validate')
        page.wait_for_selector('#identityStatus:text("locked")')
        page.click('#hubNav [data-go="worlds"]')
        for city,cast in [('Belgrade',['Nika','Vuk']),('Tunis',['Zoufreya','Zoufri'])]:
            page.click('#choose'+city)
            frame=page.frame_locator('#stage iframe')
            frame.get_by_text('SOUND OFF',exact=True).first.click()
            frame.locator('.gsb-play').click()
            cards=frame.locator('.cast-card')
            cards.first.wait_for()
            assert frame.locator('.cast-name').all_text_contents()==cast
            page.screenshot(path=out/f'{city}-{action}.png')
            if action=='mouse':
                cards.nth(1).click()
            elif touch:
                cards.nth(1).tap()
            else:
                cards.first.focus()
                for key in ['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','ArrowRight',action]:
                    page.keyboard.press(key)
            assert frame.locator('#cast-display-name').input_value()==cast[1]
            frame.locator('#cast-start').click()
            cards.first.wait_for(state='detached')
            page.screenshot(path=out/f'{city}-map-{action}.png')
            page.click('#return')
            assert page.locator('iframe').count()==0
            assert not page.evaluate('Object.keys(localStorage).filter(k=>k.startsWith("gf:")||k.startsWith("girvinia."))')
            print(city,action,'OK')
        page.close()
    browser.close()
    assert not errors, errors

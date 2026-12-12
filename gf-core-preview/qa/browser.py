"""Optional Playwright regression for the local development build. Use a clean context."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
out=Path('qa-screens')
out.mkdir(exist_ok=True)
with sync_playwright() as runtime:
    browser=runtime.chromium.launch(executable_path=os.getenv('GF_CHROME'))
    errors=[]
    for action in ['mouse','touch']:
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
        page.select_option('#look-hair','Bun')
        page.select_option('#look-accessory','Glasses')
        page.select_option('#look-tool','Camera')
        page.locator('#avatarSave').scroll_into_view_if_needed()
        assert page.locator('#avatarPreview').bounding_box()['y'] >= 0
        page.screenshot(path=out/f'studio-{action}.png')
        page.click('#avatarSave')
        for city in ['Belgrade','Tunis']:
            page.click('#choose'+city)
            frame=page.frame_locator('#stage iframe')
            frame.locator('.gsb-choice-button').last.click()
            frame.locator('.gsb-play').click()
            frame.locator('[aria-label^="Top-down"]').first.wait_for()
            assert frame.locator('.cast-card').count()==0
            assert 'Camera' in page.inner_text('#label')
            page.screenshot(path=out/f'{city}-map-{action}.png')
            page.click('#return')
            assert page.locator('iframe').count()==0
            assert not page.evaluate('Object.keys(localStorage).filter(k=>k.startsWith("gf:")||k.startsWith("girvinia."))')
            print(city,action,'OK')
        page.close()
    browser.close()
    assert not errors, errors

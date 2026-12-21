"""Exercise the square pond, shared fishing rules and mobile controls."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]


def desktop(browser, url):
    page = browser.new_page(viewport={"width": 1120, "height": 810})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    wait, check = page.wait_for_function, page.evaluate
    wait("frame>5")
    assert check("summer && $('failure').hidden && journal.total===0 && !tools.C")
    assert page.title().startswith("空格之夏")
    page.keyboard.press("c")
    wait("!entering")
    page.wait_for_timeout(760)
    x, y = check("""()=>{const k=deckKeys.find(k=>k.label==='F');
      return [(k.x-v.x)/v.w*innerWidth,(k.y-v.y)/v.h*innerHeight]}""")
    page.mouse.click(x, y)
    assert check("keyTone.key?.label==='F' && fish.state==='idle' && gear.lit<0")
    page.keyboard.press("b")
    wait("stones.length>0")
    page.locator("#keyZ").click()
    assert check("gear.close")
    page.keyboard.down("Space")
    wait("fish.power>.55")
    assert check("!gear.close && $('target').offsetWidth>0")
    page.keyboard.up("Space")
    wait("fish.state==='wait'")
    assert check("fish.catch.id===1 && fish.pos[1]>pondEdge(fish.pos[0])+44")
    page.mouse.click(x, y)
    assert check("fish.state==='wait' && keyTone.key.label==='F' && t-keyTone.at<.4")
    wait("fish.state==='bite'")
    page.mouse.move(742, 492)
    page.mouse.down()
    wait("fish.state==='fight'")
    wait("fish.boost")
    assert check("fish.inZone && fish.progress>0")
    while check("fish.state==='fight'"):
        wait("fish.tension>.69 || fish.state!=='fight'")
        page.mouse.up()
        wait("fish.tension<.24 || fish.state!=='fight'")
        if check("fish.state==='fight'"):
            page.mouse.down()
    wait("dialog==='catch'")
    assert page.locator(".catch h3").inner_text() == "红白锦鲤"
    page.get_by_role("button", name="放入鱼篓").click()
    wait("creel.hit>0 && fish.state==='idle'")
    page.reload()
    wait("frame>3")
    assert check("journal.kept.length===1 && journal.total===1")
    page.keyboard.press("Tab")
    page.get_by_role("button", name="喂猫").click()
    wait("delivery?.landed && fish.state==='idle'")
    assert check("journal.fed===1 && !journal.kept.length")
    page.keyboard.press("Slash")
    assert "琴音" in page.locator("#panel").inner_text()
    with page.expect_navigation(wait_until="load"):
        page.locator("a.swap").click()
    wait("frame>3 && !summer")
    assert check("journal.total===0 && species[1].name==='赤鳍鲷'")
    page.keyboard.press("Slash")
    with page.expect_navigation(wait_until="load"):
        page.locator("a.swap").click()
    wait("frame>3 && summer")
    assert check("journal.total===1 && journal.fed===1")
    assert not errors, errors
    print("PASS pond, notes, cast, koi, keep, feed, scene change, separate saves")
    page.close()


def mobile(browser, url):
    page = browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url)
    wait, check = page.wait_for_function, page.evaluate
    wait("frame>3")
    assert page.locator("#stick").is_hidden()
    assert check("summer && !tools.C && !tools.V && touch")
    session = page.context.new_cdp_session(page)
    session.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 270, "y": 576}]})
    wait("fish.power>.44")
    session.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    wait("fish.state==='wait'")
    page.set_viewport_size({"width": 852, "height": 393})
    wait("v.w>v.h")
    assert check("fish.pos[0]<v.x+v.w && fish.pos[1]>v.y && fish.pos[1]<v.y+v.h")
    page.locator("#cancel").tap()
    assert check("fish.state==='idle'")
    page.set_viewport_size({"width": 393, "height": 852})
    wait("v.w<v.h")
    check("()=>{fish.catch={id:3,cm:28,grams:390,site:1};showCatch(fish.catch)}")
    page.get_by_role("button",name="放生").tap()
    wait("delivery?.landed && fish.state==='idle'")
    assert check("journal.total===1 && delivery.shore[1]>pondEdge(delivery.shore[0])+44")
    assert not errors, errors
    print("PASS pond touch, resize and release")
    page.close()


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--browser")
    cli.add_argument("--live", action="store_true")
    opts = cli.parse_args()
    url = ("https://n0tanti.github.io/night-fishing-0217/?scene=keys" if opts.live
           else (root / "out" / "空格之夏.html").as_uri())
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=opts.browser, args=["--enable-gpu"])
        desktop(browser, url)
        mobile(browser, url)
        browser.close()

"""Optional end-to-end check. Use an isolated browser profile and local files."""
from pathlib import Path
import argparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def play(page, game):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(game.resolve().as_uri())
    check = page.evaluate
    wait = page.wait_for_function
    wait("frame>3", timeout=15000)
    assert page.locator("#failure").is_hidden()
    key = page.keyboard
    mouse = page.mouse

    start = check("heel.slice()")
    key.down("s")
    wait("heel[1]>580")
    key.up("s")
    wait("walk.pace<.04")
    assert check("walk.marks.length>0 && v.y>55")
    key.down("ArrowUp")
    wait("heel[1]<515")
    key.up("ArrowUp")
    wait("walk.pace<.05")
    assert abs(check("heel[1]") - start[1]) < 35
    key.press("c")
    wait("gear.lit>=0 && t-gear.lit>1.5")
    key.press("c")
    assert check("t-gear.puff<0.5")
    key.down("c")
    wait("gear.lit<0")
    key.up("c")
    for letter in "vrbfxqh":
        key.press(letter)
    assert check("gear.radio===1 && gear.sit && gear.light && gear.hide")
    key.press("h")

    mouse.move(1010, 280)
    mouse.down()
    wait("fish.power>.7")
    mouse.up()
    wait("fish.state==='wait'")
    wait("fish.state==='bite'")
    mouse.down()
    wait("fish.state==='fight'")
    while check("fish.state==='fight'"):
        wait("fish.tension>.75 || fish.state!=='fight'")
        mouse.up()
        if check("fish.state!=='fight'"):
            break
        wait("fish.tension<.28 || fish.state!=='fight'")
        if check("fish.state==='fight'"):
            mouse.down()
    wait("dialog==='catch'")
    page.get_by_role("button", name="放入鱼篓").click()
    page.reload()
    wait("frame>2")
    assert check("journal.total===1 && journal.kept.length===1")
    key.press("Tab")
    page.get_by_role("button", name="喂猫").click()
    assert check("journal.fed===1 && journal.kept.length===0")
    assert not errors, errors

    # Exercise failure branches with an accelerated simulation clock.
    for scenario, message in [
        ("press();release()", "提早"),
        ("fishing(10);fishing(3)", "叼走"),
        ("fishing(10);press();for(let i=0;i<200;i++)fishing(.025);release()", "断线"),
        ("fishing(10);press();release();for(let i=0;i<280;i++)fishing(.025)", "脱钩"),
    ]:
        actual = check("()=>{press();release();fishing(1);fish.catch={id:4,cm:50,grams:1600};" + scenario +
                       ";return [fish.state,$('notice').textContent]}")
        assert actual[0] == "idle" and message in actual[1], actual
    assert not errors, errors
    check("()=>{fish.catch={id:2,cm:31,grams:310,site:2};showCatch(fish.catch)}")
    page.get_by_role("button", name="放生").click()
    wait("returns.some(f=>!f.feed && f.landed)")
    assert check("journal.total===2 && journal.kept.length===0")
    key.press("x")
    key.down("d")
    wait("walk.zone===2")
    key.up("d")
    assert check("!gear.sit && heel[0]>670")
    wait("walk.pace<.05")
    key.down("Space")
    wait("fish.power>.99")
    key.up("Space")
    wait("fish.state==='wait'")
    key.press("Escape")
    assert check("fish.state==='idle'")
    assert not errors, errors
    print("PASS", game.name)


def mobile(browser, game):
    context = browser.new_context(is_mobile=True, has_touch=True,
                                  viewport={"width": 393, "height": 852})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(game.resolve().as_uri())
    page.wait_for_function("frame>2")
    session = context.new_cdp_session(page)

    def touch(kind, x=0, y=0):
        points = [] if kind == "touchEnd" else [{"x": x, "y": y}]
        session.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    rect = page.locator("#stick").bounding_box()
    x, y = rect["x"] + rect["width"]/2, rect["y"] + rect["height"]/2
    touch("touchStart", x, y)
    touch("touchMove", x+30, y+25)
    page.wait_for_function("walk.travel>90", timeout=6500)
    touch("touchEnd")
    page.wait_for_function("walk.stick===null && walk.pace<.04")
    touch("touchStart", 291, 388)
    page.wait_for_function("fish.power>.5")
    touch("touchEnd")
    page.wait_for_function("fish.state==='wait'")
    page.set_viewport_size({"width": 852, "height": 393})
    page.wait_for_function("v.w>v.h")
    assert page.evaluate("fish.pos[0]<v.x+v.w && fish.pos[1]>v.y")
    page.locator("#cancel").tap()
    assert page.evaluate("fish.state==='idle'")
    assert not errors, errors
    context.close()
    print("PASS touch")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", help="optional path to a Chromium executable")
    parser.add_argument("--packed", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.browser, args=["--enable-gpu"])
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        game = ROOT / ("out/夜钓.html" if args.packed else "index.html")
        play(page, game)
        page.close()
        mobile(browser, game)
        browser.close()

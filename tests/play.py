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
        ("press();release()", "空钩"),
        ("fishing(10);fishing(3)", "叼走"),
        ("fishing(10);press();for(let i=0;i<200;i++)fishing(.025);release()", "断了"),
        ("fishing(10);press();release();for(let i=0;i<280;i++)fishing(.025)", "脱钩"),
    ]:
        actual = check("()=>{press();release();fishing(1);" + scenario +
                       ";return [fish.state,$('notice').textContent]}")
        assert actual[0] == "idle" and message in actual[1], actual
    assert not errors, errors
    print("PASS", game.name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", help="optional path to a Chromium executable")
    parser.add_argument("--packed", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.browser, args=["--enable-gpu"])
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        play(page, ROOT / ("out/夜钓.html" if args.packed else "index.html"))
        browser.close()

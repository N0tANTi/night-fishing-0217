"""Optional end-to-end check. Use a fresh browser profile against local files or the public Pages site."""
from pathlib import Path
import argparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def play(page, game):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(game)
    check = page.evaluate
    wait = page.wait_for_function
    wait("frame>3", timeout=15000)
    assert page.locator("#failure").is_hidden()
    key = page.keyboard
    mouse = page.mouse
    mouse.move(822, 360)
    wait("getComputedStyle($('water')).cursor==='none'")
    cursor = page.locator("#catCursor")
    rect = cursor.bounding_box()
    assert abs(rect["x"]+rect["width"]/2-822)<.1 and abs(rect["y"]+rect["height"]/2-360)<.1
    assert check("document.elementFromPoint(822,360)===$('water')")
    assert check("$('catCursor').getContext('2d').getImageData(99,115,1,1).data[3]>0")
    mouse.move(-2, -2)
    assert cursor.is_hidden()

    start = check("heel.slice()")
    basket = check("basketBase()")
    key.down("s")
    wait("heel[1]>580")
    key.up("s")
    wait("walk.pace<.04")
    assert check("walk.marks.length>0 && v.y>55")
    assert check("basketBase()") == basket
    assert check("!entering && $('opening').hidden")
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
    assert page.locator("#keyQ").count() == 0
    page.get_by_role("button", name="冰可乐 V").click()
    wait("gesture.name==='V' && gesture.cue===1")
    started = check("gesture.start")
    key.press("v")
    assert check("gesture.start") == started
    wait("gesture.cue===2")
    # During each swallow the rim stays against the lips and the base tilts up.
    assert check("""[cola.first, cola.second].every(at=>{
        const c=colaPose(at), [x,y]=colaGrip(c,0,-89,[10,-103]);
        return c.tilt>Math.PI/2 && c.swallow>.5 &&
          Math.abs(x-Math.cos(c.tilt)-9*Math.sin(c.tilt)-10.9)<.001 &&
          Math.abs(y+Math.sin(c.tilt)-9*Math.cos(c.tilt)+103)<.001
    })""")
    wait("gesture.cue===4 && t-gesture.start>=cola.end")
    assert check("!colaPose(t-gesture.start) && gear.lit<0")
    key.press("v")
    key.down("Space")
    wait("gesture.interrupted && fish.state==='charge'")
    key.press("Escape")
    key.up("Space")
    wait("t-gesture.start>cola.open")
    assert check("gesture.cue===0 && !colaPose(t-gesture.start)")
    for letter in "rbfxh":
        key.press(letter)
    assert check("gear.radio===1 && gear.sit && gear.light && gear.hide")
    key.press("h")

    mouse.move(1010, 280)
    mouse.down()
    wait("fish.power>.7")
    assert cursor.is_visible()
    assert check("$('catCursor').getContext('2d').getImageData(88,89,1,1).data[2]<200")
    mouse.up()
    wait("fish.state==='wait'")
    wait("fish.state==='bite'")
    mouse.down()
    wait("fish.state==='fight'")
    assert check("fish.band.low>0 && fish.band.high<.73")
    assert check("$('target').offsetWidth>0 && $('needle').offsetWidth>0")
    while check("fish.state==='fight'"):
        wait("fish.tension>.75 || fish.state!=='fight'")
        mouse.up()
        if check("fish.state!=='fight'"):
            break
        wait("fish.tension<.28 || fish.state!=='fight'")
        if check("fish.state==='fight'"):
            mouse.down()
    wait("dialog==='catch'")
    assert check("fish.state==='land' && Math.hypot(...fish.pos.map((p,i)=>p-carriedFish()[i]))<.01")
    page.get_by_role("button", name="放入鱼篓").click()
    wait("delivery?.what==='keep' && !delivery.landed")
    key.press("Escape")
    key.press("Space")
    assert check("fish.state==='handoff' && journal.kept.length===1")
    wait("delivery?.landed && creel.hit>0 && fish.state==='idle'")
    page.reload()
    wait("frame>2")
    assert check("journal.total===1 && journal.kept.length===1")
    key.press("Slash")
    mouse.move(551,258)
    assert cursor.is_visible() and check("dialog==='help'")
    assert check("getComputedStyle($('panel')).cursor==='none'")
    page.locator('[data-level="music"]').fill("47")
    assert check("audio.levels.music===.47 && audio.levels.sea===1")
    key.press("Escape")
    key.press("Tab")
    page.get_by_role("button", name="喂猫").click()
    assert check("journal.fed===1 && journal.kept.length===0 && delivery.bag")
    wait("delivery?.what==='feed' && catMotion().jump>.88")
    wait("delivery?.landed && fish.state==='idle'")
    assert check("kitten.meal===delivery.impact && catMotion().chew>0")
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
    wait("delivery?.what==='free' && delivery.landed && fish.state==='idle'")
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
    # For the same fish at rest, compare the exact winding distances on either side of the band.
    result = check("""()=>{
      press();release();fishing(1);fish.catch={id:1,cm:27,grams:310,site:0};fishing(9);press();
      const b=fish.band,span=b.high-b.low;
      function sample(tension) {
        fish.tension=tension;fish.progress=0;
        updateFight(.01);hint();
        return [fish.progress,fish.boost,$('meterName').textContent]
      }
      const slow=sample(.08),fast=sample((b.low+b.high)/2),high=sample(.71);
      const before=b.low;
      fish.age=b.end-.001;tensionBand();
      const moved=Math.abs(b.low-before);
      const safe=b.low>0 && b.high<.73 && Math.abs(b.high-b.low-span)<.001;
      reset();return [fast[0]/slow[0],fast[1],fast[2],high[1],moved,safe]
    }""")
    assert abs(result[0]-1.5)<.001 and result[1:4] == [True, "收线 ×1.5", False], result
    assert result[4]>.03 and result[5], result
    # Out on the other shore, a seated angler can still throw a fish to the cat.
    key.press("x")
    wait("gear.seat>.99")
    check("()=>{fish.catch={id:6,cm:34,grams:500,site:2};showCatch(fish.catch)}")
    page.get_by_role("button", name="喂猫").click()
    wait("delivery?.what==='feed' && delivery.landed && fish.state==='idle'")
    assert check("journal.fed===2 && journal.total===3 && Math.abs(kitten.x-heel[0]+127)<1")
    assert not errors, errors
    for x in (-175, 1010):
        check(f"()=>{{heel[0]={x};heel[1]=.79*heel[0]+210;locate();fish.catch={{id:3,cm:25,grams:260,site:1}};showCatch(fish.catch)}}")
        page.get_by_role("button", name="放入鱼篓").click()
        wait("delivery?.landed && t-delivery.impact<.26")
        assert check("creel.x>v.x+25 && creel.x<v.x+v.w-25 && creel.y>v.y+48 && creel.y<v.y+v.h-32")
        wait("fish.state==='idle'")
        assert check("basketBase()") == basket
        assert check("Math.abs(heel[0]-v.x-v.w*.412)<2")
    assert not errors, errors
    print("PASS", game)


def encounters(browser, game):
    page = browser.new_page(viewport={"width": 1136, "height": 720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(game)
    check = page.evaluate
    wait = page.wait_for_function
    wait("frame>4")
    check("()=>{action('R');action('R');action('R')}")
    assert check("gear.radio===3 && echoes.next-t<=8")
    check("()=>{press();echoes.next=t;updateEcho()}")
    assert check("!echoes.active")
    # Start in a reproducible order, while leaving timing and poses live.
    check("()=>{reset();echoes.pool=['mirror'];updateEcho()}")
    wait("echoes.active?.kind==='mirror' && t-echoes.active.start>1.5")
    page.keyboard.down("d")
    wait("walk.travel>65")
    delay, separation, size = check("()=>{const p=pastPose();return [t-p.time,heel[0]-p.x,echoes.history.length]}")
    page.keyboard.up("d")
    assert .44<delay<.68 and separation>31 and size<=24, (delay, separation, size)
    check("()=>{beginEcho('angler');heel[0]=echoes.active.x;heel[1]=echoes.active.y;updateEcho()}")
    assert check("echoes.active.length<1.7 && !pastPose()")
    wait("!echoes.active")
    assert check("echoes.next>t")
    for kind in ("reverse", "shadow"):
        check("beginEcho('"+kind+"')")
        wait("t-echoes.active.start>.21")
    assert check("!dialog && fish.state==='idle' && $('failure').hidden")
    assert not errors, errors
    page.close()
    print("PASS encounters")


def mobile(browser, game):
    context = browser.new_context(is_mobile=True, has_touch=True,
                                  viewport={"width": 393, "height": 852})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(game + "?mode=cola")
    page.wait_for_function("frame>2")
    assert page.locator("#keyC").count() == 0
    page.keyboard.press("c")
    assert page.evaluate("gear.lit<0 && cDown<0")
    page.keyboard.press("Slash")
    shortcuts = page.locator(".shortcuts").inner_text()
    assert "冰可乐" in shortcuts and "烟" not in shortcuts
    page.keyboard.press("Escape")
    page.get_by_role("button", name="冰可乐 V").tap()
    page.wait_for_function("gesture.name==='V' && gesture.cue>=1")
    session = context.new_cdp_session(page)

    def touch(kind, x=0, y=0):
        points = [] if kind == "touchEnd" else [{"x": x, "y": y}]
        session.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

    rect = page.locator("#stick").bounding_box()
    x, y = rect["x"] + rect["width"]/2, rect["y"] + rect["height"]/2
    touch("touchStart", x, y)
    touch("touchMove", x+30, y+25)
    assert page.locator("#catCursor").is_hidden()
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
    assert page.locator("#catCursor").is_hidden()
    assert page.evaluate("fish.state==='idle'")
    page.set_viewport_size({"width": 393, "height": 852})
    page.evaluate("()=>{press();release();fishing(1);fishing(10);press()}")
    page.wait_for_function("fish.state==='fight' && $('hud').dataset.mode==='fight'")
    assert page.evaluate("$('rail').getBoundingClientRect().right<innerWidth && $('target').offsetWidth>40")
    page.locator("#cancel").tap()
    page.evaluate("()=>{fish.catch={id:0,cm:15,grams:35,site:1};showCatch(fish.catch)}")
    page.get_by_role("button", name="放入鱼篓").tap()
    page.wait_for_function("delivery?.landed && t-delivery.impact<.25")
    assert page.evaluate("creel.x>v.x+24 && creel.x<v.x+v.w-24 && journal.kept.length===1")
    page.wait_for_function("fish.state==='idle'")
    assert page.evaluate("Math.abs(heel[0]-v.x-v.w*.34)<2 && creel.x===307")
    assert not errors, errors
    context.close()
    print("PASS touch")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", help="optional path to a Chromium executable")
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--packed", action="store_true")
    source.add_argument("--live", action="store_true", help="test the deployed GitHub Pages game")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.browser, args=["--enable-gpu"])
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        local = ROOT / ("out/夜钓.html" if args.packed else "index.html")
        game = "https://n0tanti.github.io/night-fishing-0217/" if args.live else local.resolve().as_uri()
        play(page, game)
        page.close()
        encounters(browser, game)
        mobile(browser, game)
        browser.close()

"""Render a self-contained gameplay take using the live game and its offline stereo mix."""
from pathlib import Path
import argparse
import subprocess
import tempfile

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"
FPS, SECONDS = 30, 39
WIDTH, HEIGHT = 1920, 1080


def capture(page, directory, draft, music, summer):
    page.on('console', lambda m: print(m.text, flush=True))
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script("window.requestAnimationFrame=callback=>{window.nextTick=callback}")
    page.goto((OUT / "夜钓.html").as_uri() + ("?scene=keys" if summer else "?mode=cola"))
    page.add_script_tag(path=str(ROOT / "cinema/director.js"))
    duration=56 if music else SECONDS
    page.evaluate(f"()=>{{window.take=director({FPS},{duration})}}")
    if music:
        with page.expect_download() as download:
            page.evaluate("take.theme()")
        download.value.save_as(directory / "theme.wav")
        return
    encoder = None
    if not draft:
        encoder = subprocess.Popen([
            'ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS),
            '-vcodec', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709',
            '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-threads', '5', '-preset', 'fast', '-crf', '17',
            '-colorspace', 'bt709', str(directory / 'video.mp4')], stdin=subprocess.PIPE)
    try:
        for i in range(FPS*SECONDS):
            page.evaluate("i=>take.frameAt(i)", i)
            if errors:
                raise RuntimeError(errors)
            if draft and (i % (FPS//2) == 0 or (not summer and 6*FPS <= i < 10*FPS and i % 3 == 0)):
                page.screenshot(path=str(directory / f'frame-{i:04}.jpg'), quality=93)
            if encoder:
                encoder.stdin.write(page.screenshot(type='jpeg',quality=96))
            if i%(5*FPS)==0:
                print(f'{i//FPS} / {SECONDS}s', flush=True)
    finally:
        if encoder:
            encoder.stdin.close()
            if encoder.wait():
                raise RuntimeError('H.264 encoding failed')
    with page.expect_download() as download:
        page.evaluate("take.soundtrack()")
    download.value.save_as(directory / "mix.wav")


def render(directory, args):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.browser, args=['--enable-gpu', '--use-angle=d3d11'])
        page = browser.new_page(viewport={'width': 1440 if args.summer else WIDTH, 'height': 1440 if args.summer else HEIGHT})
        capture(page, directory, args.draft, args.music, args.summer)
        browser.close()
    if args.music:
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(directory / 'theme.wav'),
                        '-af','afade=t=out:st=52:d=3.8,loudnorm=I=-18:TP=-2:LRA=12',
                        '-c:a','libmp3lame','-b:a','256k','-ar','48000',
                        str(OUT / ('空格之夏-钢琴主题.mp3' if args.summer else '夜钓-钢琴主题.mp3'))],check=True)
    elif not args.draft:
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y',
                        '-i',str(directory / 'video.mp4'),'-i',str(directory / 'mix.wav'),
                        '-af',f'afade=t=in:d=0.38,afade=t=out:st={SECONDS-2.4}:d=1.97,loudnorm=I=-17:TP=-1.7:LRA=10',
                        '-c:v','copy','-c:a','aac','-ar','48000','-b:a','256k','-movflags','+faststart',
                        str(OUT / ('空格之夏-精绘版.mp4' if args.summer else '夜钓-冰可乐.mp4'))],check=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--browser',help='Chromium executable')
    parser.add_argument('--summer',action='store_true',help='Square keyboard pond edition')
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--music',action='store_true',help='Render one pass of the piano score without surf and effects')
    mode.add_argument('--draft',action='store_true',help='Check timing with two stills per second and the raw mix')
    args=parser.parse_args()
    if args.draft:
        draft=OUT/('pond-draft' if args.summer else 'draft')
        draft.mkdir(parents=True,exist_ok=True)
        render(draft,args)
    else:
        with tempfile.TemporaryDirectory(dir=OUT) as folder:
            render(Path(folder),args)

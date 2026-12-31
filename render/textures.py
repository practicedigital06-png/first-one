"""UI textures for the 3D renders, laid out as HTML and captured with Chromium.

Usage: python3 textures.py base    (no dependencies)
       python3 textures.py art     (needs raw/art_*.png from gallery.py)
"""
import base64
import os
import re
import sys

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
TEX = os.path.join(HERE, "textures")
RAW = os.path.join(HERE, "raw")
os.makedirs(TEX, exist_ok=True)


def uri(path, mime):
    with open(path, "rb") as f:
        return f"data:{mime};base64,{base64.b64encode(f.read()).decode()}"


def font(family, pkg, file, extra=""):
    path = os.path.join(ROOT, "node_modules", "@fontsource-variable", pkg, "files", file)
    return f"@font-face{{font-family:'{family}';src:url({uri(path, 'font/woff2')}) format('woff2');font-weight:400 900;{extra}}}"


CSS = (
    font("G", "schibsted-grotesk", "schibsted-grotesk-latin-wght-normal.woff2")
    + font("G", "schibsted-grotesk", "schibsted-grotesk-latin-ext-wght-normal.woff2", "unicode-range:U+20A0-20C0;")
    + font("B", "bodoni-moda", "bodoni-moda-latin-opsz-normal.woff2")
    + font("B", "bodoni-moda", "bodoni-moda-latin-opsz-italic.woff2", "font-style:italic;")
    + "*{margin:0;padding:0;box-sizing:border-box}html,body{background:transparent;color:#fff;font-family:G,sans-serif}"
      "body{overflow:hidden}.row{display:flex;align-items:center}.col{display:flex;flex-direction:column}"
)


def icon(name, size=48, color="#fff", width=1.75):
    with open(os.path.join(ROOT, "node_modules", "lucide-static", "icons", name + ".svg")) as f:
        svg = f.read()
    svg = svg[svg.index("<svg"):]
    svg = re.sub(r'width="24"', f'width="{size}"', svg, count=1)
    svg = re.sub(r'height="24"', f'height="{size}"', svg, count=1)
    svg = svg.replace('stroke="currentColor"', f'stroke="{color}"')
    return svg.replace('stroke-width="2"', f'stroke-width="{width}"')


def shot(page, name, w, h, body):
    page.set_viewport_size({"width": w, "height": h})
    page.set_content(f"<!doctype html><meta charset='utf-8'><style>{CSS}</style>"
                     f"<body style='width:{w}px;height:{h}px'>{body}</body>")
    page.evaluate("document.fonts.ready.then(() => true)")
    page.screenshot(path=os.path.join(TEX, name + ".png"), omit_background=True)
    print("tex", name)


# ------------------------------------------------------------------ no inputs
def base(page):
    for name in ("mail", "calendar-check", "message-circle", "table-2", "file-text", "bell", "sparkles", "check", "bot"):
        shot(page, "icon_" + name, 512, 512,
             f"<div style='width:512px;height:512px;display:grid;place-items:center'>{icon(name, 320, width=1.6)}</div>")

    shot(page, "label", 1400, 246,
         "<div class='col' style='width:1400px;height:246px;background:#f5e6cd;color:#3a1c06;align-items:center;justify-content:center'>"
         "<div style=\"font-family:B;font-style:italic;font-weight:600;font-size:128px;line-height:1;font-variation-settings:'opsz' 24\">glow</div>"
         "<div style='font-size:31px;font-weight:600;letter-spacing:1px;margin-top:6px'>daily face serum, 30 ml</div></div>")

    def panel(inner, bg, radius=44, pad=44):
        return (f"<div class='col' style='width:100%;height:100%;border-radius:{radius}px;padding:{pad}px;"
                f"background:{bg};border:2px solid rgba(255,255,255,.22);overflow:hidden'>{inner}</div>")

    rows = "".join(
        f"<div class='row' style='gap:22px;padding:22px 24px;border-radius:24px;background:rgba(255,255,255,.07);margin-top:18px'>"
        f"<div style='width:62px;height:62px;border-radius:18px;background:#1d5fe6;display:grid;place-items:center'>{icon(i, 34)}</div>"
        f"<div style='flex:1;font-size:30px;font-weight:600'>{t}</div>"
        f"<div style='width:76px;height:42px;border-radius:30px;background:{'#4ea2ff' if on else 'rgba(255,255,255,.18)'};position:relative'>"
        f"<div style='position:absolute;top:5px;{'right' if on else 'left'}:5px;width:32px;height:32px;border-radius:50%;background:#fff'></div></div></div>"
        for i, t, on in (("mail", "Lead to CRM", True), ("file-text", "Invoice to sheet", True), ("bell", "Weekly report", False)))
    shot(page, "dash_auto", 820, 560, panel(
        f"<div class='row' style='justify-content:space-between'><div style='font-size:42px;font-weight:700'>Workflows</div>"
        f"<div style='font-size:24px;color:#9cc7ff'>2 running</div></div>{rows}",
        "linear-gradient(150deg,rgba(17,52,132,.95),rgba(4,14,42,.93))"))

    bars = "".join(f"<div style='flex:1;height:{v}%;border-radius:10px 10px 3px 3px;background:linear-gradient(#7cc0ff,#1d5fe6)'></div>"
                   for v in (34, 52, 44, 68, 60, 82, 96))
    shot(page, "stat_auto", 560, 380, panel(
        f"<div style='font-size:30px;font-weight:600;color:#bcd8ff'>Tasks automated</div>"
        f"<div class='row' style='gap:16px;align-items:flex-end;flex:1;margin-top:28px'>{bars}</div>",
        "linear-gradient(150deg,rgba(17,52,132,.94),rgba(4,14,42,.92))", radius=40, pad=38))

    # business dashboard
    def kpi(label, value, ic):
        return (f"<div class='col' style='flex:1;padding:28px 30px;border-radius:28px;background:rgba(255,255,255,.065)'>"
                f"<div class='row' style='justify-content:space-between;color:#a8d8c4;font-size:26px'>{label}{icon(ic, 32, '#3be3a3')}</div>"
                f"<div style='font-size:70px;font-weight:700;margin-top:10px;line-height:1'>{value}</div></div>")

    area = ("<svg viewBox='0 0 860 340' width='100%' height='100%' preserveAspectRatio='none'>"
            "<defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#3be3a3' stop-opacity='.55'/>"
            "<stop offset='1' stop-color='#3be3a3' stop-opacity='0'/></linearGradient></defs>"
            + "".join(f"<line x1='0' x2='860' y1='{y}' y2='{y}' stroke='#fff' stroke-opacity='.08' stroke-width='2'/>" for y in (60, 140, 220, 300))
            + "<path d='M0 280C70 268 110 214 180 220S300 270 370 214 470 130 550 156 660 180 720 110 810 60 860 44V340H0Z' fill='url(#g)'/>"
              "<path d='M0 280C70 268 110 214 180 220S300 270 370 214 470 130 550 156 660 180 720 110 810 60 860 44' fill='none' stroke='#5cf5ba' stroke-width='7' stroke-linecap='round'/>"
              "</svg>")
    todo = "".join(
        f"<div class='row' style='gap:20px;margin-top:30px;font-size:28px'>"
        f"<div style='width:40px;height:40px;border-radius:50%;display:grid;place-items:center;{'background:#3be3a3' if d else 'border:3px solid rgba(255,255,255,.35)'}'>{icon('check', 26, '#03140e', 3.5) if d else ''}</div>{t}</div>"
        for t, d in (("Research idea", True), ("Outline product", True), ("Draft landing page", True), ("Email first users", False), ("Review results", False)))
    nav = "".join(f"<div style='width:66px;height:66px;border-radius:20px;display:grid;place-items:center;{'background:#3be3a3' if i == 0 else ''}'>{icon(n, 34, '#03140e' if i == 0 else '#86b8a4')}</div>"
                  for i, n in enumerate(("layout-grid", "trending-up", "users", "list-checks", "settings")))
    shot(page, "dash_biz", 1500, 1000,
         "<div class='row' style='width:1500px;height:1000px;border-radius:54px;overflow:hidden;align-items:stretch;"
         "background:linear-gradient(150deg,rgba(12,48,36,.97),rgba(2,10,8,.95));border:2px solid rgba(255,255,255,.2)'>"
         f"<div class='col' style='width:140px;align-items:center;gap:26px;padding-top:48px;border-right:2px solid rgba(255,255,255,.09)'>{nav}</div>"
         "<div class='col' style='flex:1;padding:48px 52px'>"
         "<div class='row' style='justify-content:space-between'><div style='font-size:52px;font-weight:700'>This week</div>"
         "<div style='font-size:26px;padding:16px 30px;border-radius:50px;background:#3be3a3;color:#03140e;font-weight:700'>New project</div></div>"
         f"<div class='row' style='gap:26px;margin-top:34px'>{kpi('Tasks done', '24', 'list-checks')}{kpi('New leads', '128', 'users')}{kpi('Hours saved', '11', 'clock')}</div>"
         "<div class='row' style='gap:26px;margin-top:28px;flex:1;align-items:stretch'>"
         f"<div class='col' style='flex:1.75;border-radius:28px;background:rgba(255,255,255,.065);padding:28px'><div style='font-size:28px;color:#a8d8c4'>Activity</div><div style='flex:1;min-height:0;margin-top:14px'>{area}</div></div>"
         f"<div class='col' style='flex:1;border-radius:28px;background:rgba(255,255,255,.065);padding:28px 32px'><div style='font-size:28px;color:#a8d8c4'>Today</div>{todo}</div>"
         "</div></div></div>")

    shot(page, "chat", 760, 520, panel(
        f"<div class='row' style='gap:18px'><div style='width:66px;height:66px;border-radius:50%;background:#3be3a3;display:grid;place-items:center'>{icon('bot', 38, '#03140e')}</div>"
        "<div style='font-size:34px;font-weight:700'>Assistant</div></div>"
        "<div style='align-self:flex-end;margin-top:30px;padding:20px 30px;border-radius:34px 34px 8px 34px;background:#3be3a3;color:#03140e;font-size:29px;font-weight:600'>Plan my product launch</div>"
        "<div style='margin-top:24px;padding:26px 30px;border-radius:34px 34px 34px 8px;background:rgba(255,255,255,.1);font-size:29px;line-height:1.55'>"
        "Start with one page and ten conversations. I have drafted both for you.</div>",
        "linear-gradient(150deg,rgba(15,66,48,.96),rgba(3,18,13,.94))"))

    shot(page, "pill_biz", 620, 160,
         "<div class='row' style='width:620px;height:160px;border-radius:80px;gap:30px;padding:0 34px;"
         "background:linear-gradient(150deg,rgba(15,66,48,.96),rgba(3,18,13,.94));border:2px solid rgba(255,255,255,.24)'>"
         f"<div style='width:96px;height:96px;border-radius:50%;background:#3be3a3;display:grid;place-items:center'>{icon('check', 58, '#03140e', 3)}</div>"
         "<div><div style='font-size:38px;font-weight:700'>Report sent</div><div style='font-size:28px;color:#a8d8c4'>Every Monday, 9:00</div></div></div>")


# ------------------------------------------------------- built on the artworks
def art(page):
    a = {k: uri(os.path.join(RAW, f"art_{k}.png"), "image/png") for k in ("bloom", "dunes", "arches", "glass", "serum")}

    def cover(key, pos="center"):
        return f"background:url({a[key]}) {pos}/cover no-repeat"

    side = "".join(f"<div style='filter:drop-shadow(0 3px 8px rgba(0,0,0,.45))'>{icon(n, 62, width=2)}</div>"
                   for n in ("heart", "message-circle", "bookmark", "send"))
    shot(page, "phone", 780, 1688,
         f"<div style='position:relative;width:780px;height:1688px;{cover('serum', 'center 30%')};background-color:#3a1604'>"
         "<div style='position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,.42),transparent 17%,transparent 58%,rgba(20,7,0,.9))'></div>"
         "<div class='row' style='position:absolute;top:118px;left:44px;right:44px;gap:12px'>"
         "<div style='flex:1;height:8px;border-radius:8px;background:#fff'></div>"
         "<div style='flex:1;height:8px;border-radius:8px;background:linear-gradient(90deg,#fff 55%,rgba(255,255,255,.35) 55%)'></div>"
         "<div style='flex:1;height:8px;border-radius:8px;background:rgba(255,255,255,.35)'></div></div>"
         "<div style='position:absolute;top:158px;left:44px;font-size:30px;font-weight:600;padding:12px 26px;border-radius:40px;background:rgba(0,0,0,.34)'>Sponsored</div>"
         f"<div class='col' style='position:absolute;right:40px;bottom:520px;gap:52px;align-items:center'>{side}</div>"
         "<div style='position:absolute;left:48px;right:48px;bottom:82px'>"
         "<div style=\"font-family:B;font-size:90px;line-height:1.02;font-weight:600;font-variation-settings:'opsz' 40\">Your morning,<br>glowing.</div>"
         "<div style='font-size:34px;margin-top:20px;color:rgba(255,255,255,.82)'>glow daily face serum</div>"
         "<div style='margin-top:40px;height:118px;border-radius:70px;background:#fff;color:#2a1102;display:grid;place-items:center;font-size:42px;font-weight:700'>Shop now</div>"
         "</div></div>")

    def video(name, key, w, h, title, length, pos="center"):
        shot(page, name, w, h,
             f"<div style='position:relative;width:{w}px;height:{h}px;border-radius:38px;overflow:hidden;{cover(key, pos)}'>"
             "<div style='position:absolute;inset:0;background:linear-gradient(transparent 52%,rgba(0,0,0,.72))'></div>"
             "<div style='position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:128px;height:128px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center'>"
             f"{icon('play', 56, '#1f0c00', 2.4).replace('fill=' + chr(34) + 'none' + chr(34), 'fill=' + chr(34) + '#1f0c00' + chr(34))}</div>"
             f"<div class='row' style='position:absolute;left:30px;right:30px;bottom:50px;justify-content:space-between;font-size:32px;font-weight:600'><span>{title}</span><span>{length}</span></div>"
             "<div style='position:absolute;left:30px;right:30px;bottom:26px;height:8px;border-radius:8px;background:rgba(255,255,255,.3)'><div style='width:42%;height:8px;border-radius:8px;background:#ffab3d'></div></div>"
             "</div>")

    video("vf_hook", "serum", 800, 450, "Hook", "0:03", "center 52%")
    video("vf_scene", "arches", 450, 800, "Scene", "0:06")
    video("vf_offer", "dunes", 800, 450, "Offer", "0:04", "center 62%")
    video("vf_demo", "serum", 450, 800, "Demo", "0:09", "center 40%")

    handles = "".join(f"<div style='position:absolute;{v}:56px;{h}:56px;width:26px;height:26px;margin:-13px;background:#fff;border-radius:5px'></div>"
                      for v in ("top", "bottom") for h in ("left", "right") if v == "top") + (
        "<div style='position:absolute;bottom:190px;left:56px;width:26px;height:26px;margin:-13px;background:#fff;border-radius:5px'></div>"
        "<div style='position:absolute;bottom:190px;right:56px;width:26px;height:26px;margin:-13px;background:#fff;border-radius:5px'></div>")
    shot(page, "canvas", 900, 1125,
         f"<div style='position:relative;width:900px;height:1125px;border-radius:54px;overflow:hidden;{cover('bloom')}'>"
         "<div style='position:absolute;left:56px;right:56px;top:56px;bottom:190px;border:4px solid rgba(255,255,255,.95)'></div>"
         f"{handles}"
         "<div class='row' style='position:absolute;left:44px;right:44px;bottom:42px;height:104px;border-radius:60px;padding:0 14px 0 34px;gap:20px;background:rgba(16,8,38,.82);border:2px solid rgba(255,255,255,.2)'>"
         f"{icon('sparkles', 40, '#c29bff', 2)}<span style='flex:1;font-size:31px'>liquid chrome flower</span>"
         f"<div style='width:76px;height:76px;border-radius:50%;background:#c29bff;display:grid;place-items:center'>{icon('arrow-up', 42, '#160a30', 2.6)}</div></div></div>")

    for name, key, caption in (("card_dunes", "dunes", "Campaign still"), ("card_glass", "glass", "Cover art")):
        shot(page, name, 640, 800,
             f"<div style='position:relative;width:640px;height:800px;border-radius:44px;overflow:hidden;{cover(key)}'>"
             f"<div style='position:absolute;left:28px;bottom:28px;font-size:30px;font-weight:600;padding:16px 30px;border-radius:40px;background:rgba(16,8,38,.72)'>{caption}</div></div>")

    actions = "".join(icon(n, 46, width=2) for n in ("heart", "message-circle", "send"))
    shot(page, "post", 720, 900,
         "<div class='col' style='width:720px;height:900px;border-radius:48px;padding:30px;background:linear-gradient(160deg,rgba(64,30,128,.96),rgba(17,8,40,.95));border:2px solid rgba(255,255,255,.22)'>"
         "<div class='row' style='gap:20px'><div style='width:70px;height:70px;border-radius:50%;background:linear-gradient(135deg,#ffb36b,#b45fa8 55%,#5a3bd6)'></div>"
         "<div style='font-size:32px;font-weight:700'>your.brand</div></div>"
         f"<div style='height:560px;border-radius:30px;margin-top:24px;{cover('arches', 'center 45%')}'></div>"
         f"<div class='row' style='gap:30px;margin-top:28px'>{actions}<div style='flex:1'></div>{icon('bookmark', 46, width=2)}</div>"
         "<div style='height:18px;width:86%;border-radius:9px;background:rgba(255,255,255,.55);margin-top:30px'></div>"
         "<div style='height:18px;width:58%;border-radius:9px;background:rgba(255,255,255,.28);margin-top:18px'></div></div>")


if __name__ == "__main__":
    groups = sys.argv[1:] or ["base", "art"]
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        for g in groups:
            {"base": base, "art": art}[g](page)
        browser.close()

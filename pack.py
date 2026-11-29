"""Package BLUE BALLS as a single HTML file plus a zip that is safe to email.

Usage:  python pack.py
Output: dist/Blue Balls.html   (the whole game, Three.js inlined; double-click to play)
        dist/Blue-Balls.zip    (that file + OPEN ME.txt; attach this to the email)
"""
import re, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)

html = (ROOT / "index.html").read_text(encoding="utf-8")
three = (ROOT / "vendor" / "three.min.js").read_text(encoding="utf-8")
licence = (ROOT / "vendor" / "THREE-LICENSE").read_text(encoding="utf-8").strip()
if "</script" in three.lower():
    raise SystemExit("three.min.js contains '</script', cannot inline safely")

tag = re.compile(r'<script src="vendor/three\.min\.js"></script>')
if not tag.search(html):
    raise SystemExit("could not find the vendor/three.min.js script tag in index.html")
inline = "<script>/*\n" + licence + "\n*/\n" + three + "\n</script>"
single = tag.sub(lambda _: inline, html, count=1)


def minify_script(src: str) -> str:
    """Strip whole-line comments, blank lines and indentation from the inline game script.

    No renaming and no joining of lines, so strings, regex literals and template
    literals are untouched (the game script has no multi-line literals)."""
    out = []
    for line in src.split("\n"):
        s = line.strip()
        if not s or s.startswith("//"):
            continue
        out.append(s)
    return "\n".join(out)


game = re.compile(r"(<script>\n)(\(\(\) => \{[\s\S]*?\n\}\)\(\);)(\n</script>)")
m = game.search(single)
if not m:
    raise SystemExit("could not find the inline game script in index.html")
single = single[: m.start(2)] + minify_script(m.group(2)) + single[m.end(2):]

out_html = DIST / "Blue Balls.html"
out_html.write_text(single, encoding="utf-8")

note = (
    "BLUE BALLS - Alpha vs Beta\r\n"
    "\r\n"
    "1. Unzip this file anywhere (right-click > Extract All on Windows).\r\n"
    "2. Double-click \"Blue Balls.html\". It opens in your web browser and runs there.\r\n"
    "\r\n"
    "No install and no internet needed. Mouse to aim, hold to fire, WASD to dodge,\r\n"
    "Q to switch gun, E for the RPG, P or Escape to pause (settings are there).\r\n"
    "Your best score saves in the browser.\r\n"
)
out_zip = DIST / "Blue-Balls.zip"
with zipfile.ZipFile(out_zip, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(out_html, out_html.name)
    z.writestr("OPEN ME.txt", note)

print(f"{out_html}  {out_html.stat().st_size/1024:.0f} KB")
print(f"{out_zip}  {out_zip.stat().st_size/1024:.0f} KB")

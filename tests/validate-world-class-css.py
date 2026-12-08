from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text(encoding="utf-8")
css_path = root / "assets/anrsh-world-class-2027.css"
css = css_path.read_text(encoding="utf-8")

link = re.search(
    r'<link\\b(?=[^>]*rel=["\\']stylesheet["\\'])(?=[^>]*href=["\\']\\./assets/anrsh-world-class-2027\\.css(?:\\?[^"\\']*)?["\\'])[^>]*>',
    html,
    re.IGNORECASE,
)
if not link:
    sys.exit("FAIL: World Class stylesheet is not linked from index.html")

theme_end = html.find("</style>", html.find('id="anrsh-orange-brand-theme"'))
if theme_end < 0 or link.start() < theme_end:
    sys.exit("FAIL: World Class stylesheet must load after the existing brand theme")

required = {
    "mobile breakpoint": r"@media\\s*\\(max-width:\\s*760px\\)",
    "desktop breakpoint": r"@media\\s*\\(min-width:\\s*1100px\\)",
    "reduced-motion support": r"@media\\s*\\(prefers-reduced-motion:\\s*reduce\\)",
    "keyboard focus visibility": r":focus-visible\\s*\\{",
    "gallery styling": r"#photo-gallery\\s+\\.magazine-gallery-card",
    "article reading styling": r"\\.article-reading-content",
}
for label, pattern in required.items():
    if not re.search(pattern, css):
        sys.exit("FAIL: missing " + label)

if "prefers-reduced-motion:reduce" not in css.replace(" ", ""):
    sys.exit("FAIL: reduced-motion rule missing")

print("PASS: World Class stylesheet linked after brand theme")
print("PASS: responsive, accessibility, gallery and reading styles present")

from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "assets/anrsh-world-class-2027.css").read_text(encoding="utf-8")

link = re.search(
    r"<link\b(?=[^>]*rel=['\"]stylesheet['\"])(?=[^>]*href=['\"]\./assets/anrsh-world-class-2027\.css(?:\?[^'\"]*)?['\"])[^>]*>",
    html,
    re.IGNORECASE,
)
if not link:
    sys.exit("FAIL: World Class stylesheet is not linked from index.html")

theme_start = html.find('id="anrsh-orange-brand-theme"')
theme_end = html.find("</style>", theme_start)
if theme_start < 0 or theme_end < 0 or link.start() < theme_end:
    sys.exit("FAIL: World Class stylesheet must load after the existing brand theme")

required = {
    "mobile breakpoint": r"@media\s*\(max-width:\s*760px\)",
    "desktop breakpoint": r"@media\s*\(min-width:\s*1100px\)",
    "reduced-motion support": r"@media\s*\(prefers-reduced-motion:\s*reduce\)",
    "keyboard focus visibility": r":focus-visible\s*\{",
    "gallery styling": r"#photo-gallery\s+\.magazine-gallery-card",
    "article reading styling": r"\.article-reading-content",
}
for label, pattern in required.items():
    if not re.search(pattern, css):
        sys.exit("FAIL: missing " + label)

print("PASS: World Class stylesheet linked after brand theme")
required_notice_features = {
    "memorial category": r'condolences:\{',
    "congratulations category": r'congratulations:\{',
    "dedicated memorial section": r'id:"anrsh-memorials"',
    "dedicated congratulations section": r'id:"anrsh-congratulations"',
    "editorial category routing": r'categoryRaw==="condolences"',
    "multi-image upload control": r'name="image_files"[^>]*multiple',
}
for label, pattern in required_notice_features.items():
    if not re.search(pattern, html):
        sys.exit("FAIL: missing " + label)

print("PASS: responsive, accessibility, gallery and reading styles present")
print("PASS: memorial and congratulations sections, categories and image upload are wired")

robot_features = {
    "draggable reader robot": r'function ensureANRSHRobot\(',
    "AI chat endpoint wiring": r'/api/ai/ask',
    "touch and pointer movement": r'addEventListener\("pointermove"',
    "honest unavailable response": r'لم أُنشئ إجابة تخمينية',
}
for label, pattern in robot_features.items():
    if not re.search(pattern, html):
        sys.exit("FAIL: missing " + label)

worker = (root / "worker.js").read_text(encoding="utf-8")
for provider in ['provider:"ChatGPT"', 'provider:"Claude"', 'provider:"Gemini"']:
    if provider not in worker:
        sys.exit("FAIL: missing AI provider identification: " + provider)

if "world-class-2027-preview.anrsh-presse.pages.dev" not in worker:
    sys.exit("FAIL: preview origin is not permitted by the Worker CORS allowlist")

print("PASS: draggable reader robot, safe fallback, three AI providers and preview CORS are wired")

if 'id="anrshRobotProvider"' not in html or 'provider:providerChoice' not in html:
    sys.exit("FAIL: missing reader-side AI provider selector")
for choice in ['providerPreference==="chatgpt"', 'providerPreference==="claude"', 'providerPreference==="gemini"']:
    if choice not in worker:
        sys.exit("FAIL: missing explicit provider routing: " + choice)

print("PASS: reader can choose automatic, ChatGPT, Claude or Gemini")



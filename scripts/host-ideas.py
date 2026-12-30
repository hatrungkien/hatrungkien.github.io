#!/usr/bin/env python3
"""Copy the study pages from the "Ideas" project files into public/ and apply the edits hosting needs.

Usage: python3 scripts/host-ideas.py <project-files-dir> [slug ...]
Every edit must match exactly once, so a changed source page fails loudly instead of being half-adapted.
"""
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent / 'public'
BACK = '<a class="ve-ideas" href="/ideas/" aria-label="Quay về Ideas" title="Quay về Ideas">←</a>'

# slug: (source folder, emoji for the tab icon, text the ← link goes after, extra CSS for the link)
PAGES = {
    'hoc-hr': ('hoc-lieu-hr', None, '<header><div class="w">', 'color:var(--ink)'),
    'tieng-han': ('web-tieng-han/trang', '🚇', '<nav aria-label="Chính"><div class="w">', ''),
    'kien-truc-phan-mem': ('hoc-software-architect/trang', '📐', '<nav aria-label="Các phần">', ''),
    'design-pattern': ('hoc-design-pattern/trang', '🧩', '<nav aria-label="Chính"><div class="w">', ''),
    'hoc-rattle': ('hoc-rattle/trang', '🔗', '<nav aria-label="Chính"><div class="w">', ''),
    'hoc-lam-game': ('hoc-lam-game/trang', '🎮', '<nav aria-label="Trang"><div class="w">', ''),
    'co-vua': ('web-co-vua/trang', '♞', '<body>\n<header>', 'color:#fff'),
    'so-tinh-lai': ('tro-ly-buon-ban/trang', '🧾', '<header><div class="khung">', 'color:#fff'),
    'vo-tu-hoc-ai': ('web-tu-hoc-ai/trang', '📓', '<nav aria-label="Chính"><div class="w">', ''),
    'luyen-tap-agent': ('cam-nang-ai-agent/trang', '🛠️', '<nav aria-label="Các phần">', ''),
}
SKIP = {'nguon', 'mau.html', 'vet.json'}

# slug: [(file, old, new)]
EDITS = {
    'kien-truc-phan-mem': [
        # #menu is filled by script, so the link sits beside it instead of inside
        ('index.html', '</style>', 'nav:has(.ve-ideas){display:flex}nav:has(.ve-ideas) .w{flex:1;min-width:0}</style>'),
    ],
    'design-pattern': [
        ('bai2.js', '<a href="https://claude.ai/artifact/Ef3qdGgM5t8FSi7s1HzzzF#b8">bài 8 của bộ Zephyr</a>', 'mã nguồn trình điều khiển eMMC của Zephyr'),
    ],
    'luyen-tap-agent': [
        ('index.html', '<p class="soft">Trang luyện tập đi cùng <a href="https://claude.ai/artifact/Ppm8vN8hHykQ26ocF3gkQ6">Cẩm nang tạo AI agent tốt</a>.</p>', ''),
    ],
    'so-tinh-lai': [
        # the tabs already fill a phone's width, so the link goes on the title row
        ('index.html', '</style>', 'header h1{margin-right:auto}</style>'),
    ],
    'co-vua': [('khai-cuoc.js', "'t' = Kien cầm Trắng", "'t' = người học cầm Trắng")],
    'hoc-lam-game': [
        # outside claude.ai there is no downloads runtime: save the zip with a plain link
        ('index.html',
         "let tai=null;window.claude?.use?.('downloads')?.then(d=>{tai=d;document.querySelectorAll('[data-zip]').forEach(b=>b.hidden=!d)},()=>{});",
         "const tai={save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};"),
    ],
    'tieng-han': [
        # grading and role-play need claude.ai: say so and hide the controls that can't work
        ('index.html', "'Phần này cần mở trang trong Claude và đăng nhập. Nếu vừa mở trang, hãy chờ vài giây để kết nối.'",
         "'Trang này không tự chấm bài được. Bạn viết ở đây (bài được lưu trên máy này), rồi chép sang ứng dụng Claude hoặc nhờ giáo viên sửa.'"),
        ('index.html', '</style>', '#chambai,.w:has(>#bv)>h2:nth-of-type(2),.w:has(>#bv)>h2:nth-of-type(2)~*{display:none!important}</style>'),
        ('index.html', '>Luyện với Claude</a></div></nav>', '>Luyện viết</a></div></nav>'),
        ('index.html', '<h1>Luyện với Claude</h1>', '<h1>Luyện viết</h1>'),
        ('index.html', '<h2 style="margin-top:28px">Chấm bài viết</h2>', '<h2 style="margin-top:28px">Bài viết của bạn</h2>'),
        ('index.html', 'rồi nhờ Claude chấm.', 'rồi nhờ người sửa.'),
        ('index.html', '>Nhờ Claude chấm bài này</button>', '>Đưa sang mục Luyện viết</button>'),
        ('index.html', 'Bài 5, 7 đến 14, Luyện với Claude', 'Bài 5, 7 đến 14'),
        ('bai-1-14.js', 'Có thể mở mục Luyện với Claude, chọn cảnh Nhà hàng.', 'Có thể nhờ một người bạn đóng vai nhân viên.'),
        ('bai-15-22.js', 'Dán vào mục Luyện với Claude để được sửa.', 'Dán vào mục Luyện viết để lưu lại, rồi nhờ người sửa.'),
        ('bai-23-32.js', 'rồi dán vào mục Luyện với Claude để chấm.', 'rồi dán vào mục Luyện viết để lưu lại.'),
        ('bai-23-32.js', 'rồi nhờ chấm ở mục Luyện với Claude.', 'rồi dán vào mục Luyện viết để lưu lại.'),
    ],
}


def once(text, old, new, where):
    if text.count(old) != 1:
        sys.exit(f'{where}: expected exactly one match, found {text.count(old)}: {old[:80]}')
    return text.replace(old, new)


def host(src_root, slug):
    folder, emoji, anchor, css = PAGES[slug]
    out = ROOT / slug
    if out.exists():
        shutil.rmtree(out)
    shutil.copytree(src_root / folder, out, ignore=lambda _d, names: SKIP & set(names))
    page = out / 'index.html'
    t = page.read_text()
    t = once(t, anchor, anchor + BACK, slug)
    head = (f'<style>.ve-ideas{{flex:none;align-self:center;display:inline-flex;align-items:center;justify-content:center;'
            f'min-width:40px;min-height:44px;font-size:20px;line-height:1;text-decoration:none;{css}}}</style>')
    if emoji:
        svg = f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>{emoji}</text></svg>"
        head = f'<link rel="icon" href="data:image/svg+xml,{quote(svg)}">' + head
        t = once(t, '<meta name="claude:search"', '<meta name="description"', slug)
    t = t.replace('</head>', head + '</head>', 1)
    page.write_text(t)
    for name, old, new in EDITS.get(slug, []):
        f = out / name
        text = f.read_text()
        if old == '</style>':  # several style blocks: append to the page's own, the first
            f.write_text(text.replace(old, new, 1))
        else:
            f.write_text(once(text, old, new, f'{slug}/{name}'))
    left = [str(p.relative_to(out)) for p in out.rglob('*') if p.suffix in {'.html', '.js'} and 'claude.ai/artifact' in p.read_text(errors='ignore')]
    if left:
        sys.exit(f'{slug}: still links to private artifacts: {left}')
    print('ok', slug)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    for s in sys.argv[2:] or PAGES:
        host(Path(sys.argv[1]), s)

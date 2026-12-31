"""Burn the 'DrVBShinde' watermark into PDFs and lock them against editing.

Every page becomes ONE picture that already contains the watermark, so the mark cannot be taken off
with a PDF editor. Search, copying text and the clickable links still work (invisible text layer),
and anybody can open and print the file; editing is blocked.

usage: python3 tools/burn_pdfs.py CLEAN.pdf OUT.pdf      (CLEAN.pdf must have no watermark yet)
needs: pdftoppm, qpdf, pillow, pdfplumber, pypdf, reportlab
"""
import glob, io, os, secrets, subprocess, sys, tempfile
import pdfplumber
from PIL import Image, ImageDraw, ImageFont
from pypdf import PdfReader
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

TEXT, DPI, QUALITY, ALPHA = 'DrVBShinde', 135, 48, 44
FONT = '/usr/share/fonts/truetype/liberation/LiberationSerif-BoldItalic.ttf'
pdfmetrics.registerFont(TTFont('Txt', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))


def word(size, angle):
    f = ImageFont.truetype(FONT, size); x0, y0, x1, y1 = f.getbbox(TEXT)
    im = Image.new('L', (x1 - x0 + 8, y1 - y0 + 8), 0)
    ImageDraw.Draw(im).text((4 - x0, 4 - y0), TEXT, font=f, fill=ALPHA)
    return im.rotate(angle, expand=True, resample=Image.BICUBIC)


def layer(w, h):
    """one large mark in the middle and small ones all over the page"""
    m = Image.new('L', (w, h), 0); s = word(int(w * .028), 52); dx, dy = int(w * .23), int(h * .155)
    for r in range(-1, 8):
        for c in range(-1, 6): m.paste(ALPHA, (c * dx + (r % 2) * dx // 2, r * dy), s.point(lambda v: 160 * v // ALPHA))
    b = word(int(w * .155), 52); m.paste(ALPHA, ((w - b.width) // 2, (h - b.height) // 2), b.point(lambda v: 255 * v // ALPHA))
    lay = Image.new('RGBA', (w, h), (90, 90, 90, 0)); lay.putalpha(m); return lay


def burn(src, out):
    tmp = tempfile.mkdtemp(); subprocess.run(['pdftoppm', '-r', str(DPI), '-png', src, tmp + '/p'], check=True)
    rd = PdfReader(src); pics = sorted(glob.glob(tmp + '/p*.png')); assert len(pics) == len(rd.pages)
    c = canvas.Canvas(tmp + '/o.pdf', pageCompression=1); lay = None
    c.setTitle(str((rd.metadata or {}).get('/Title') or os.path.basename(out)[:-4])); c.setAuthor('Dr. Vinayak Bhausaheb Shinde')
    with pdfplumber.open(src) as pl:
        for page, pp, png in zip(rd.pages, pl.pages, pics):
            W, H = float(page.mediabox.width), float(page.mediabox.height); c.setPageSize((W, H))
            im = Image.open(png).convert('RGBA')
            if lay is None or lay.size != im.size: lay = layer(*im.size)
            b = io.BytesIO(); Image.alpha_composite(im, lay).convert('RGB').save(b, 'JPEG', quality=QUALITY, optimize=True, progressive=True); b.seek(0)
            c.drawImage(ImageReader(b), 0, 0, W, H)
            t = c.beginText(); t.setTextRenderMode(3)
            for w in pp.extract_words(use_text_flow=True):
                fs = max(2, min(40, (w['bottom'] - w['top']) * .8)); ww = pdfmetrics.stringWidth(w['text'], 'Txt', fs) or 1
                t.setFont('Txt', fs); t.setHorizScale(100 * (w['x1'] - w['x0']) / ww)
                t.setTextOrigin(w['x0'], H - w['bottom'] + fs * .2); t.textOut(w['text'] + ' ')
            c.drawText(t)
            for a in page.get('/Annots') or []:
                a = a.get_object(); act = a.get('/A')
                if a.get('/Subtype') == '/Link' and act and act.get_object().get('/URI'):
                    c.linkURL(str(act.get_object()['/URI']), tuple(map(float, a['/Rect'])), relative=0)
            c.showPage(); pp.flush_cache()
    c.save()
    subprocess.run(['qpdf', '--object-streams=generate', '--linearize', '--encrypt', '', secrets.token_urlsafe(24), '128', '--use-aes=y',
                    '--modify=none', '--extract=y', '--print=full', '--', tmp + '/o.pdf', out], check=True)
    subprocess.run(['rm', '-r', tmp]); return len(pics)


if __name__ == '__main__':
    print(sys.argv[2], burn(*sys.argv[1:3]), 'pages')

"""Turn a lecture PPT (saved as PDF) into a handout PDF in the same format as the course notes:
A4 portrait, cover page, 2 slides per page, header + footer with a clickable website link,
'Dr. Vinayak Shinde' watermark and page numbers.

usage: python3 tools/make_ppt_pdf.py SLIDES.pdf LECTURE_ID "Unit III: Horticulture" "Lecture 19" "Title" "HORTICULTURE" OUT.pdf
"""
import io, sys
from pypdf import PdfReader, PdfWriter, Transformation
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

F = '/usr/share/fonts/truetype/'
for n, f in [('Serif', 'liberation/LiberationSerif-Regular.ttf'), ('SerifB', 'liberation/LiberationSerif-Bold.ttf'),
             ('SerifI', 'liberation/LiberationSerif-Italic.ttf'), ('Sans', 'crosextra/Carlito-Regular.ttf'), ('SansB', 'crosextra/Carlito-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(n, F + f))
GREEN, BROWN, GREY = HexColor('#2d5a3d'), HexColor('#6b3f1d'), HexColor('#555555')
SITE = 'https://drvbshinde73-wq.github.io/26AE021104-Crop-Production-Technologies/'
SITE_TXT = 'drvbshinde73-wq.github.io/26AE021104-Crop-Production-Technologies'
W, H = A4; ML = 17 * 2.8346; MR = W - ML

def frame(c, head, link, page):
    """header, footer, watermark, page number + clickable links"""
    c.setFont('SansB', 8.5); c.setFillColor(GREEN); c.drawString(ML, H - 30, SITE_TXT)
    c.linkURL(link, (ML, H - 33, ML + c.stringWidth(SITE_TXT, 'SansB', 8.5), H - 22), relative=0)
    c.setFont('Sans', 8.5); c.setFillColor(GREY); c.drawRightString(MR, H - 30, '26AE021104 · ' + head)
    c.setStrokeColor(HexColor('#444444')); c.setLineWidth(.6); c.line(ML, H - 35, MR, H - 35)
    c.setStrokeColor(HexColor('#bbbbbb')); c.line(ML, 42, MR, 42)
    c.setFont('Sans', 8.5); c.setFillColor(GREY)
    c.drawString(ML, 31, 'Course teacher: Dr. Vinayak Shinde')
    c.setFont('SansB', 8.5); c.setFillColor(GREEN); c.drawRightString(MR, 31, SITE_TXT)
    c.linkURL(link, (MR - c.stringWidth(SITE_TXT, 'SansB', 8.5), 28, MR, 40), relative=0)
    c.setFont('Sans', 8.5); c.setFillColor(GREY); c.drawCentredString(W / 2, 16, f'Page {page}')
    c.saveState(); c.setFillColor(Color(0, 0, 0, alpha=.07)); c.setFont('SerifI', 64)
    c.translate(W / 2, H / 2); c.rotate(55); c.drawCentredString(0, -20, 'Dr. Vinayak Shinde'); c.restoreState()

def cover(c, big, sub, kind):
    y = H - 110
    c.setFont('SerifB', 13); c.setFillColor(BROWN); c.drawCentredString(W / 2, y, 'B.Tech. AGRICULTURAL ENGINEERING')
    c.setFont('Serif', 11); c.setFillColor(GREY); c.drawCentredString(W / 2, y - 18, '26AE021104 · Crop Production Technologies (Ver 3.0)')
    c.setStrokeColor(GREEN); c.setLineWidth(3); c.line(ML, y - 50, MR, y - 50)
    c.setFont('SerifB', 36); c.setFillColor(GREEN); c.drawCentredString(W / 2, y - 105, big.upper())
    c.setFont('SerifI', 12); c.setFillColor(HexColor('#444444')); c.drawCentredString(W / 2, y - 130, sub)
    c.setLineWidth(3); c.line(ML, y - 150, MR, y - 150)
    c.setFont('Serif', 12); c.setFillColor(HexColor('#111111')); c.drawCentredString(W / 2, y - 190, kind)
    c.setFont('Serif', 11); c.setFillColor(GREY); c.drawCentredString(W / 2, y - 330, 'Prepared by')
    c.setFont('SerifB', 17); c.setFillColor(GREEN); c.drawCentredString(W / 2, y - 352, 'Dr. Vinayak Shinde')
    c.setFont('Serif', 11); c.setFillColor(HexColor('#444444'))
    for i, t in enumerate(['Asst. Professor-Agricultural Sciences', 'PhD Guide & Deputy Controller of Examinations',
                           'D Y Patil Agriculture and Technical University, Talsande, Kolhapur']):
        c.drawCentredString(W / 2, y - 372 - i * 16, t)
    c.setStrokeColor(HexColor('#222222')); c.line(ML, y - 435, MR, y - 435)

def main(src, lid, head, lec, title, big, out):
    link = SITE + '#' + lid
    slides = PdfReader(src).pages
    per = 2; n_pages = 1 + (len(slides) + per - 1) // per
    buf = io.BytesIO(); c = canvas.Canvas(buf, pagesize=A4)
    c.setTitle(f'{lec} – {title} (lecture slides)'); c.setAuthor('Dr. Vinayak Shinde')
    cover(c, big, f'{lec} · {title}', 'Lecture slides (PPT used while teaching)'); frame(c, head, link, 1); c.showPage()
    for p in range(2, n_pages + 1):
        c.setFont('SerifB', 13)
        if p == 2:
            c.setFillColor(GREEN); c.rect(ML, H - 70, MR - ML, 24, stroke=0, fill=1)
            c.setFillColor(HexColor('#ffffff')); c.drawString(ML + 8, H - 63, f'{lec}: {title} – lecture slides')
        frame(c, head, link, p); c.showPage()
    c.save(); buf.seek(0)
    base = PdfReader(buf); wr = PdfWriter()
    box_w = MR - ML; top = H - 80; bottom = 55; gap = 14; box_h = (top - bottom - gap) / 2
    for pi, page in enumerate(base.pages):
        if pi > 0:
            for k in range(per):
                si = (pi - 1) * per + k
                if si >= len(slides): break
                s = slides[si]; sw, sh = float(s.mediabox.width), float(s.mediabox.height)
                sc = min(box_w / sw, box_h / sh); dw, dh = sw * sc, sh * sc
                x = ML + (box_w - dw) / 2; y = top - k * (box_h + gap) - dh
                page.merge_transformed_page(s, Transformation().scale(sc).translate(x, y), over=False)
        wr.add_page(page)
    # draw a thin border around slides + watermark on top: re-stamp overlay so it sits above slides
    over = io.BytesIO(); c = canvas.Canvas(over, pagesize=A4)
    for pi in range(len(wr.pages)):
        if pi > 0:
            c.setStrokeColor(HexColor('#999999')); c.setLineWidth(.6)
            for k in range(per):
                si = (pi - 1) * per + k
                if si >= len(slides): break
                s = slides[si]; sw, sh = float(s.mediabox.width), float(s.mediabox.height)
                sc = min(box_w / sw, box_h / sh); dw, dh = sw * sc, sh * sc
                x = ML + (box_w - dw) / 2; y = top - k * (box_h + gap) - dh
                c.rect(x, y, dw, dh, stroke=1, fill=0)
                c.setFont('SerifI', 9); c.setFillColor(GREY); c.drawRightString(x + dw, y - 10, f'Slide {si + 1}')
        c.saveState(); c.setFillColor(Color(0, 0, 0, alpha=.07)); c.setFont('SerifI', 64)
        c.translate(W / 2, H / 2); c.rotate(55); c.drawCentredString(0, -20, 'Dr. Vinayak Shinde'); c.restoreState()
        c.showPage()
    c.save(); over.seek(0); ov = PdfReader(over)
    for pi, page in enumerate(wr.pages): page.merge_page(ov.pages[pi])
    wr.add_metadata({'/Title': f'{lec} – {title} (lecture slides)', '/Author': 'Dr. Vinayak Shinde'})
    wr.compress_identical_objects() if hasattr(wr, 'compress_identical_objects') else None
    with open(out, 'wb') as f: wr.write(f)

if __name__ == '__main__':
    main(*sys.argv[1:8])

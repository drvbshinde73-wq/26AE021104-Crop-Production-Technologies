"""One-page revision sheet for each unit: read/unit-1.html … (web page) and a clean one-page PDF.
Points come from study.json; the formulas, memory tricks and figures are below.
usage: python3 tools/make_revision.py OUTDIR     then  python3 tools/burn_pdfs.py OUTDIR/unit-1.pdf pdf/notes/Unit_I_Revision_Sheet.pdf  (2 and 3 too)
"""
import html, json, os, re, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.abspath(sys.argv[1])
SITE = 'https://drvbshinde73-wq.github.io/26AE021104-Crop-Production-Technologies/'
S = json.load(open(ROOT + '/study.json', encoding='utf-8'))['l']; E = html.escape
names = {m[0]: m[1] for m in re.findall(r'^\["(u\d-\d\d)","\d+","([^"]+)"', open(ROOT + '/index.html', encoding='utf-8').read(), re.M)}
G, B, O = '#2d5a3d', '#6b3f1d', '#e0a800'
t = lambda x, y, s, a='start', w='400', c='#111', z=9: f'<text x="{x}" y="{y}" text-anchor="{a}" font-weight="{w}" fill="{c}" font-size="{z}">{s}</text>'

def profile():
    H = [('O', 'organic litter', '#3b2a1a', 14), ('A', 'topsoil, humus', '#5b4029', 18), ('E', 'loss (eluviation)', '#d9c7a4', 16), ('B', 'gain (illuviation)', '#a5562d', 22), ('C', 'weathered parent material', '#c9a26b', 18), ('R', 'bedrock', '#8b8f94', 14)]
    y, o = 4, ''
    for k, n, c, h in H:
        o += f'<rect x="4" y="{y}" width="60" height="{h}" fill="{c}"/>' + t(34, y + h / 2 + 3, k, 'middle', '700', '#111' if k in 'ECR' else '#fff') + t(70, y + h / 2 + 3, n); y += h
    o += f'<path d="M196 4h5v70h-5" fill="none" stroke="{G}"/>' + t(206, 42, 'Solum', c=G, w='700') + f'<path d="M244 4h5v88h-5" fill="none" stroke="{B}"/>' + t(254, 51, 'Regolith', c=B, w='700')
    return f'<svg viewBox="0 0 300 110">{o}</svg>', 'Soil profile: master horizons'

def seasons():
    M = 'JFMAMJJASOND'; o = ''.join(t(62 + i * 19.5 + 9, 10, m, 'middle', '700') for i, m in enumerate(M))
    R = [('Kharif', [(6, 7, 's'), (8, 8, 'g'), (9, 10, 'h')]), ('Rabi', [(10, 11, 's'), (12, 12, 'g'), (1, 1, 'g'), (2, 4, 'h')]), ('Summer', [(2, 3, 's'), (4, 4, 'g'), (5, 6, 'h')])]
    C = {'s': '#2e7d32', 'g': '#b9dcb0', 'h': '#e0a800'}
    for r, (n, L) in enumerate(R):
        y = 16 + r * 22; o += t(4, y + 12, n, w='700', c=G) + f'<rect x="62" y="{y}" width="234" height="17" fill="#f3f3f0"/>'
        o += ''.join(f'<rect x="{62 + (a - 1) * 19.5}" y="{y}" width="{(b - a + 1) * 19.5}" height="17" fill="{C[k]}"/>' for a, b, k in L)
    for i, (k, n) in enumerate([('s', 'sowing'), ('g', 'growth'), ('h', 'harvest')]): o += f'<rect x="{62 + i * 78}" y="86" width="10" height="10" fill="{C[k]}"/>' + t(76 + i * 78, 95, n)
    return f'<svg viewBox="0 0 300 100">{o}</svg>', 'Crop calendar of the three seasons'

def layouts():
    o = ''; d = lambda x, y, c=G: f'<circle cx="{x:.1f}" cy="{y:.1f}" r="3.4" fill="{c}"/>'
    sq = lambda x0, dx, dy: ''.join(d(x0 + i * dx, 12 + j * dy) for i in range(3) for j in range(3))
    o += sq(10, 22, 22) + t(32, 72, 'Square', 'middle', '700') + t(32, 83, 'a × a', 'middle')
    o += sq(82, 26, 17) + t(108, 72, 'Rectangular', 'middle', '700') + t(108, 83, 'R × P', 'middle')
    o += sq(162, 22, 22) + ''.join(d(173 + i * 22, 23 + j * 22, O) for i in range(2) for j in range(2)) + t(184, 72, 'Quincunx', 'middle', '700') + t(184, 83, '+ filler tree', 'middle')
    o += ''.join(d(236 + i * 22 + (11 if j % 2 else 0), 12 + j * 19.05) for j in range(3) for i in range(3)) + t(264, 72, 'Hexagonal', 'middle', '700') + t(264, 83, '+15 % trees', 'middle')
    return f'<svg viewBox="0 0 300 88">{o}</svg>', 'Orchard layout systems'

U = {1: ('I', 'Soil Science', profile(), [
        'Organic matter = organic carbon × 1.724', 'Bulk density = oven-dry mass ÷ total volume', 'Porosity (%) = (1 − bulk density ÷ particle density) × 100', 'Plasticity index = liquid limit − plastic limit',
        'Base saturation (%) = (Ca + Mg + K + Na) ÷ CEC × 100', 'ESP = (exchangeable Na ÷ CEC) × 100', 'SAR = Na ÷ √[(Ca + Mg) ÷ 2]', 'RSC = (CO₃ + HCO₃) − (Ca + Mg)'],
        '<b>A VAGAMI HOUSE</b>, the 12 soil orders: Aridisols, Vertisols, Alfisols, Gelisols, Andisols, Mollisols, Inceptisols, Histosols, Oxisols, Ultisols, Spodosols, Entisols',
        r'1\.724|Porosity \(%\)|Plasticity index|Base saturation|^ESP'),
     2: ('II', 'Agronomy', seasons(), [
        'Plants per ha = 10,000 ÷ (row × plant spacing in m)', 'Seed rate (kg/ha) = plants per ha × test weight (g) ÷ (germination % × purity % × 100)', 'GDD = Σ [(Tmax + Tmin) ÷ 2 − base temperature]',
        'LER = Yab ÷ Yaa + Yba ÷ Ybb', 'Cropping intensity (%) = gross cropped area ÷ net sown area × 100', 'Yield gap = potential yield − farmers’ actual yield'],
        '<b>FIR</b>, the order of seed treatment: Fungicide, Insecticide, Rhizobium', r'^GDD|LER = |Cropping intensity|Yield gap|Order of seed'),
     3: ('III', 'Horticulture', layouts(), [
        'Square: trees = area ÷ a²', 'Rectangular: trees = area ÷ (R × P)', 'Quincunx: trees ≈ 2 × (area ÷ a²)', 'Hexagonal: trees = (area ÷ a²) × 1.15', 'Drip (litres/plant/day) = Ep × Kp × Kc × Sr × Sp × Wp', '1 ppm = 1 mg per litre'],
        '<b>AMH</b>, the three bahars in order: Ambe (Jan–Feb), Mrig (Jun–Jul), Hasta (Sep–Oct)', r'^Square system|^Rectangular|^1 ppm|Three bahars')}
CSS = '''@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#fff;color:#111;font:10.3pt/1.2 "Times New Roman",Times,"Liberation Serif",serif}
.pg{width:210mm;min-height:297mm;margin:0 auto;padding:7mm 12mm 6mm;display:flex;flex-direction:column}.h,.f{display:flex;justify-content:space-between;gap:10px;font:8.5pt Calibri,Carlito,Arial,sans-serif;color:#555}.h{border-bottom:1px solid #444;padding-bottom:3px}.f{border-top:1px solid #bbb;padding-top:3px;margin-top:auto}.h a,.f a{color:#1a5d38;font-weight:700;text-decoration:none}
h1{font-size:15pt;line-height:1.2;background:#2d5a3d;color:#fff;margin:6px 0 7px;padding:3px 8px}.c{columns:2;column-gap:7mm}section{break-inside:avoid;margin:0 0 5px}h2{font-size:10.8pt;line-height:1.2;color:#2d5a3d;border-bottom:1px solid #999;margin:0 0 2px}ul{margin:0;padding-left:13px}li{margin:0 0 1px}
.x{background:#eef6ee;border-left:3px solid #2d5a3d;padding:4px 8px}.y{background:#fff8dc;border-left:3px solid #e0a800;padding:4px 8px}.x h2,.y h2{border:0}svg{display:block;width:100%;height:auto;font-family:Carlito,Calibri,Arial,sans-serif}
.n{font:15px/1.5 Arial,sans-serif;max-width:210mm;margin:0 auto;padding:12px 12mm;display:flex;flex-wrap:wrap;gap:10px}.n a{color:#1a5d38;font-weight:700;padding:8px 0}@media print{.n{display:none}}
@media screen and (max-width:800px){body{font-size:16px;line-height:1.45}.pg{width:auto;min-height:0;padding:12px 16px}.c{columns:1}h1{font-size:22px}h2{font-size:18px}.h,.f{font-size:13px;flex-wrap:wrap}.n{padding:12px 16px}}'''
for k, (r, nm, (svg, cap), F, trick, drop) in U.items():
    ids = [i for i in S if i.startswith(f'u{k}-')]; link = f'{SITE}#unit-{k}'; a = f'<a href="{link}">drvbshinde73-wq.github.io/26AE021104-Crop-Production-Technologies</a>'
    svg = svg.replace('<svg ', f'<svg role="img" aria-label="{E(cap)}" ')
    body = f'<section class="x"><h2>Formulas</h2><ul>{"".join(f"<li>{E(x)}</li>" for x in F)}</ul></section><section class="y"><h2>Memory trick</h2>{trick}</section><section><h2>{E(cap)}</h2>{svg}</section>'
    body += ''.join(f'<section><h2>{int(i[3:])}. {E(names[i])}</h2><ul>{"".join(f"<li>{E(p)}</li>" for p in S[i]["r"] if not re.search(drop, p))}</ul></section>' for i in ids)
    pdf = f'../pdf/notes/Unit_{r}_Revision_Sheet.pdf'
    doc = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unit {r}: {nm} – one-page revision sheet</title><meta name="description" content="Key points, formulas, memory trick and figure of Unit {r} ({nm}), Crop Production Technologies 26AE021104. By Dr. Vinayak Bhausaheb Shinde."><link rel="canonical" href="{SITE}read/unit-{k}.html"><link rel="icon" href="../photos/app-192.png"><style>{CSS}</style></head><body><nav class="n"><a href="../#unit-{k}">Open Unit {r} notes</a><a href="{pdf}">Download this sheet (PDF)</a></nav>
<div class="pg"><div class="h">{a}<span>26AE021104 · Unit {r}: {nm}</span></div><h1>Unit {r}: {nm} – one-page revision sheet</h1><div class="c">{body}</div><div class="f"><span>Course teacher: Dr. Vinayak Shinde</span>{a}</div></div></body></html>'''
    open(f'{ROOT}/read/unit-{k}.html', 'w', encoding='utf-8').write(doc)
    subprocess.run(['google-chrome', '--headless=new', '--no-sandbox', '--no-pdf-header-footer', f'--print-to-pdf={OUT}/unit-{k}.pdf', f'file://{ROOT}/read/unit-{k}.html'], check=True, stderr=subprocess.DEVNULL)
    print(k, subprocess.run(f'pdfinfo {OUT}/unit-{k}.pdf | grep Pages', shell=True, capture_output=True, text=True).stdout.strip())

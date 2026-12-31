// Builds ready-made notes PDFs from the website (serve the repo on http://localhost:8765 first): node tools/make_notes_pdfs.js OUTDIR ALL
// The files come out without a watermark: copy them to pdf/notes/ and run python3 tools/burn_pdfs.py
// usage: node gen.js OUTDIR spec1 spec2 ...   (spec like lesson:u3-27, unit:3, ese:1, syllabus, course)
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
const [out, ...specs] = process.argv.slice(2);
const cache = new Map();
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.route(/wikimedia\.org/, async r => {
    const u = r.request().url();
    try { let buf = cache.get(u); if (!buf) { buf = execFileSync('curl', ['-sfL', '--max-time', '40', '-A', 'course-site-builder/1.0', u], { maxBuffer: 64e6 }); cache.set(u, buf); }
      const ct = /\.png/i.test(u) ? 'image/png' : /\.svg/i.test(u) ? 'image/svg+xml' : 'image/jpeg';
      await r.fulfill({ status: 200, body: buf, headers: { 'content-type': ct, 'access-control-allow-origin': '*' } }); } catch (e) { await r.fulfill({ status: 404, body: '' }); }
  });
  await ctx.route(/youtube|ytimg|abacus|keyvalue|googleapis\.com\/youtube/, r => r.abort());
  await ctx.addInitScript(() => { window.CPT_SITE_URL = 'https://drvbshinde73-wq.github.io/26AE021104-Crop-Production-Technologies/'; });
  const p = await ctx.newPage(); p.on('pageerror', e => console.error('ERR', e.message));
  await p.goto('http://localhost:8765/index.html#home'); await p.waitForTimeout(1500);
  await p.addStyleTag({ content: '#cpt-print .pdf-wm{display:none!important}' });   /* burn_pdfs.py adds the watermark */
  await p.evaluate(() => { window.print = () => { window.__printed = (window.__printed || 0) + 1; }; });
  let list = specs;
  if (list[0] == 'ALL') list = await p.evaluate(() => { const C = window.CPT; const ids = [C.L, C.L2, C.L3, C.AS, C.LB].flat().map(l => l[0]).filter(id => !C.isLk(id));
    return ['syllabus', 'course', 'unit:1', 'unit:2', 'unit:3', 'ese:1', 'ese:2', 'ese:3', 'allAssign', 'allBeyond', ...ids.map(i => 'lesson:' + i)]; });
  for (const spec of list) {
    const n0 = await p.evaluate(() => window.__printed || 0);
    await p.evaluate(s => { const b = document.createElement('button'); b.dataset.pdf = s; b.style.display = 'none'; document.body.appendChild(b); b.click(); b.remove(); }, spec);
    await p.waitForFunction(n => (window.__printed || 0) > n, n0, { timeout: 180000 });
    await p.evaluate(async () => {
      for (const im of document.querySelectorAll('#cpt-print img')) {
        try { if (!im.complete) await new Promise(r => { im.onload = im.onerror = r; }); if (!im.naturalWidth) continue;
          const sc = Math.min(1, 760 / im.naturalWidth), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * sc); c.height = Math.round(im.naturalHeight * sc);
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          const d = c.toDataURL('image/jpeg', 0.6); if (d.length > 100) { im.removeAttribute('srcset'); im.src = d; await im.decode().catch(() => {}); } } catch (e) {}
      }
    });
    await p.emulateMedia({ media: 'print' });
    const f = `${out}/${spec.replace(':', '-')}.pdf`;
    await p.pdf({ path: f, preferCSSPageSize: true, printBackground: true });
    await p.emulateMedia({ media: 'screen' });
    await p.evaluate(() => dispatchEvent(new Event('afterprint'))); await p.waitForTimeout(300);
    console.log(spec, fs.statSync(f).size);
  }
  await b.close();
})();

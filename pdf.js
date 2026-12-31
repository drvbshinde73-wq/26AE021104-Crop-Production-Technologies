/* PDF downloads for the course website.
   Every "PDF" button builds a clean, print-ready copy of the notes (with photos, tables, charts and
   answers opened) and opens the browser's "Save as PDF" dialog. Locked lectures are never included. */
(function () {
  const C = () => window.CPT || {};
  const ROMAN = ['I', 'II', 'III'];
  const COURSE = 'Crop Production Technologies (26AE021104)';
  const BY = 'Dr. Vinayak Bhausaheb Shinde · D Y Patil Agriculture & Technical University, Talsande, Kolhapur';
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const units = () => [C().L, C().L2, C().L3];
  const open = id => !C().isLk(id);
  const PPT = id => (window.CPT_PPT || {})[id];
  const today = () => new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  /* ---------- styles: screen buttons + print layout (same format as the Unit I Word notes) ---------- */
  const SITE = window.CPT_SITE_URL || (location.origin + location.pathname);
  const SITE_TXT = SITE.replace(/^https?:\/\//, '').replace(/index\.html$/, '').replace(/\/$/, '');
  const css = document.createElement('style');
  css.textContent = `
#cpt-print{display:none}
.pdf-bar{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.pdf-btn{display:inline-flex;align-items:center;gap:8px;border:1.5px solid currentColor;background:#ffffff14;color:inherit;font:700 15px/1.2 inherit;font-family:inherit;padding:9px 16px;border-radius:999px;cursor:pointer;text-decoration:none}
.pdf-btn:hover{background:#ffffff2a}
.pdf-btn i{font-style:normal}
.dl-grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))}
.dl-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 20px}
.dl-card h3{margin:0 0 10px}
.dl-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.dl-list li{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px dashed var(--line);padding-top:8px}
.dl-list li:first-child{border-top:0;padding-top:0}
.dl-list span{flex:1}
.dl-a{display:inline-flex;gap:6px;align-items:center;white-space:nowrap;border:1.5px solid var(--soil);color:var(--soil);background:none;font:700 14px inherit;font-family:inherit;padding:6px 12px;border-radius:999px;cursor:pointer;text-decoration:none}
.dl-a:hover{background:var(--soil);color:var(--bg)}
.dl-a.ppt{border-color:#c2410c;color:#c2410c}.dl-a.ppt:hover{background:#c2410c;color:#fff}
.dl-a[disabled]{opacity:.45;cursor:not-allowed}
.dl-big{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 18px}
.dl-big .dl-a{font-size:15px;padding:10px 18px}
.bx-dl{margin-top:22px}
.bx-dl .dl-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:8px 22px}
.bx-dl .dl-list li{border-top:1px dashed var(--line);padding-top:8px}
#pdf-wait{position:fixed;inset:0;background:#2a1d13cc;color:#fff;display:none;place-items:center;z-index:9999;font:700 20px inherit;font-family:inherit;text-align:center;padding:20px}
#pdf-wait.on{display:grid}

@media print{
 @page{size:A4;margin:10mm 17mm 12mm 17mm;
  @bottom-center{content:"Page " counter(page);font:8.5pt Calibri,Carlito,Arial,sans-serif;color:#666}}
 html.printing body>*:not(#cpt-print){display:none!important}
 html.printing #cpt-print{display:block!important}
 html.printing,html.printing body{background:#fff!important;margin:0!important;padding:0!important}
}
/* ===== document ===== */
#cpt-print,#cpt-print *{animation:none!important;transition:none!important}
#cpt-print{font-family:"Times New Roman",Times,"Liberation Serif",Tinos,serif;font-size:11pt;line-height:1.45;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#cpt-print .pp{width:100%;table-layout:fixed;border-collapse:collapse;border:0;margin:0}
#cpt-print .doc{overflow-wrap:anywhere}
#cpt-print .doc td,#cpt-print .doc th{overflow-wrap:break-word;word-break:normal;hyphens:none}
#cpt-print .simwrap,#cpt-print .st-bar{display:none!important}
#cpt-print .doc *{max-width:100%;box-sizing:border-box}
#cpt-print .doc svg{max-width:100%}
#cpt-print .pp>thead>tr>td,#cpt-print .pp>tfoot>tr>td,#cpt-print .pp>tbody>tr>td{border:0;padding:0;background:none}
#cpt-print .ph{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;font:8.5pt Calibri,Carlito,Arial,sans-serif;color:#555;border-bottom:1px solid #444;padding:0 0 3px;margin-bottom:12px}
#cpt-print .pf{display:flex;justify-content:space-between;gap:10px;font:8.5pt Calibri,Carlito,Arial,sans-serif;color:#555;border-top:1px solid #bbb;padding-top:3px;margin-top:12px}
#cpt-print .ph a,#cpt-print .pf a{color:#1a5d38;text-decoration:none;font-weight:700}
#cpt-print .pdf-wm{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-55deg);font:italic 64pt "Segoe Script","Brush Script MT","Lucida Handwriting","Dancing Script",cursive;color:#000;opacity:.07;white-space:nowrap;z-index:0;pointer-events:none}
#cpt-print .doc{position:relative;z-index:1}
/* cover */
#cpt-print .cv{text-align:center;break-after:page;padding-top:2mm}
#cpt-print .cv .b1{font:700 13pt "Times New Roman",Times,serif;color:#6b3f1d;letter-spacing:.02em;margin:0 0 4px}
#cpt-print .cv .b2{color:#555;margin:0 0 8mm}
#cpt-print .cv .rule{border:0;border-top:3px solid #2d5a3d;margin:0}
#cpt-print .cv h1{font:700 36pt/1.1 "Times New Roman",Times,serif;color:#2d5a3d;margin:5mm 0 2mm;text-transform:uppercase}
#cpt-print .cv .ttl{font-style:italic;color:#444;margin:0 6mm 5mm;font-size:10pt;line-height:1.35}
#cpt-print .cv .wt{margin:6mm 0 4mm}
#cpt-print .cv .syl{text-align:left}
#cpt-print .cv .syl h2{margin-top:2mm}
#cpt-print .cv .syl table{font-size:9pt}
#cpt-print .cv .cv-co{text-align:left;margin:3mm 0 8mm;font-size:10.5pt;background:none;border:0;padding:0;display:block}
#cpt-print .cv .pb{color:#555;margin:0}
#cpt-print .cv .pn{font:700 17pt "Times New Roman",Times,serif;color:#2d5a3d;margin:2mm 0}
#cpt-print .cv .pr{color:#444;margin:1mm 0}
#cpt-print .cv .last{border-top:3px solid #222;margin-top:5mm}
/* headings */
#cpt-print .chap{background:#2d5a3d;color:#fff;font:700 17pt/1.25 "Times New Roman",Times,serif;padding:3px 8px;margin:0 0 12px;break-after:avoid}
#cpt-print .pdf-sec{break-before:page}
#cpt-print .pdf-sec.first{break-before:auto}
#cpt-print .notes{max-width:none;margin:0;padding:0;font:inherit;color:inherit}
#cpt-print .notes h2,#cpt-print .cv h2{font:700 14pt/1.3 "Times New Roman",Times,serif;color:#2d5a3d;border:0;border-bottom:1px solid #666;padding:0 0 2px;margin:18px 0 9px;background:none;break-after:avoid}
#cpt-print .notes h2::before,#cpt-print .notes h2::after{content:none!important}
#cpt-print .notes h3{font:700 12pt/1.3 "Times New Roman",Times,serif;color:#2d5a3d;margin:14px 0 6px;break-after:avoid}
#cpt-print .notes p,#cpt-print .notes li,#cpt-print .notes dd{text-align:justify;font-size:11pt;line-height:1.45;margin:0 0 7px;color:#111}
#cpt-print .notes ul,#cpt-print .notes ol{padding-left:20px;margin:0 0 8px}
#cpt-print .notes li p{margin:0}
#cpt-print .notes strong,#cpt-print .notes b{color:#000}
#cpt-print .rv,#cpt-print .tl-i,#cpt-print .step,#cpt-print figure,#cpt-print .rv *{opacity:1!important;transform:none!important;clip-path:none!important}
#cpt-print .ptab-p,#cpt-print .ctab-p{display:block!important}
#cpt-print .ptabs,#cpt-print .ctabs,#cpt-print .pager,#cpt-print .toc,#cpt-print button{display:none!important}
/* tables */
#cpt-print .table-wrap,#cpt-print .scroll{overflow:visible;border:0;box-shadow:none;margin:8px 0 12px;background:none;border-radius:0}
#cpt-print table:not(.pp){width:100%;border-collapse:collapse;font-size:9.5pt;line-height:1.3;margin:8px 0 12px;background:#fff}
#cpt-print table:not(.pp) th{background:#2d5a3d!important;color:#fff!important;font-weight:700;text-align:center;border:1px solid #9aa;padding:4px 5px}
#cpt-print table:not(.pp) th *{color:#fff!important}
#cpt-print table.pop{min-width:0!important;width:100%!important;table-layout:fixed}
#cpt-print table.pop tr>:first-child{width:17%!important;min-width:0!important}
#cpt-print table.pop tr>*{position:static!important;min-width:0!important}
#cpt-print table:not(.pp) td{border:1px solid #bbb;padding:3px 5px;vertical-align:top;color:#111;background:#fff}
#cpt-print table:not(.pp) tbody tr:nth-child(even) td{background:#f3f6f3}
#cpt-print tr,#cpt-print figure,#cpt-print .box,#cpt-print .xp,#cpt-print .callout,#cpt-print .hook,#cpt-print .defbox,#cpt-print .fact,#cpt-print details,#cpt-print .an-bars,#cpt-print dl.terms>div{break-inside:avoid}
/* boxes: yellow = simple words, green = key point, red = watch out / exam */
#cpt-print .hook,#cpt-print .xp.ex,#cpt-print .xp.try{background:#fff8dc!important;border:1px solid #e2c15c;border-left:4px solid #e0a800;border-radius:0;color:#111;padding:6px 10px;margin:10px 0;box-shadow:none}
#cpt-print .callout,#cpt-print .defbox,#cpt-print .xp.field,#cpt-print .xp{background:#eef6ee!important;border:1px solid #9cc29c;border-left:4px solid #2d5a3d;border-radius:0;color:#111;padding:6px 10px;margin:10px 0;box-shadow:none}
#cpt-print .xp.mist{background:#fdeeee!important;border:1px solid #e4a5a5;border-left:4px solid #c0392b}
#cpt-print .hook *,#cpt-print .xp *,#cpt-print .callout *,#cpt-print .defbox *{color:#111!important;background:none!important}
#cpt-print .hook h3,#cpt-print .defbox .dterm{font:700 12pt "Times New Roman",Times,serif;color:#6b3f1d!important;margin:2px 0 4px}
#cpt-print .lab,#cpt-print .dk{display:block;font:700 10.5pt "Times New Roman",Times,serif;color:#6b3f1d!important;text-transform:none;letter-spacing:0;margin:0 0 3px}
#cpt-print .hook::before,#cpt-print .hook::after,#cpt-print .xp::before,#cpt-print .xp::after{content:none!important}
#cpt-print .hook p,#cpt-print .xp p,#cpt-print .callout,#cpt-print .defbox li{font-size:10.5pt}
/* figures */
#cpt-print figure{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:10px auto 12px!important;text-align:center;max-width:100%;cursor:default;border-radius:0}
#cpt-print figure svg{max-width:100%;height:auto;max-height:110mm}
#cpt-print figure img{max-width:100%;max-height:105mm;width:auto;height:auto;object-fit:contain;aspect-ratio:auto;border-radius:0;display:inline-block}
#cpt-print figure.vid{background:none!important}
#cpt-print figcaption{font:italic 9.5pt "Times New Roman",Times,serif!important;color:#555!important;text-align:center;padding:3px 0 0!important;background:none!important}
#cpt-print figcaption .credit,#cpt-print figcaption a{display:block;font:normal 8pt Calibri,Carlito,Arial,sans-serif;color:#777!important;text-decoration:none}
#cpt-print .photos,#cpt-print .sgrid,#cpt-print .pgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
#cpt-print .photos figure,#cpt-print .sgrid figure{margin:0!important}
/* lists, chips, facts, charts */
#cpt-print .chips{display:block;margin:4px 0 10px}
#cpt-print .chip{display:inline-block;border:1px solid #9cc29c;background:#eef6ee;color:#111;border-radius:3px;padding:1px 6px;margin:2px 3px 2px 0;font-size:9.5pt}
#cpt-print .facts{display:block;border:1px solid #9cc29c;border-left:4px solid #2d5a3d;background:#eef6ee;padding:6px 10px}
#cpt-print .fact{display:flex;gap:8px;background:none!important;border:0!important;box-shadow:none!important;padding:2px 0!important;margin:0!important}
#cpt-print .fact .fn{flex:0 0 auto;width:auto;height:auto;background:none!important;color:#2d5a3d!important;font-weight:700}
#cpt-print .fact .fn::after{content:"."}
#cpt-print .fact p{margin:0}
#cpt-print .an-bars{background:#fff;border:1px solid #bbb;border-radius:0;padding:6px 10px}
#cpt-print .ab-t{font-weight:700;color:#2d5a3d}
#cpt-print .flow{display:block;text-align:center;margin:8px 0}
#cpt-print .flow .step{display:inline-block;background:#2d5a3d!important;color:#fff!important;border-radius:3px;padding:2px 8px;margin:2px 0;font-size:10pt}
#cpt-print .flow .arrow{margin:0 4px;color:#2d5a3d}
/* ESE questions and key words */
#cpt-print .ese,#cpt-print .esec{background:none;border:0;padding:0;margin:0}
#cpt-print details>summary{list-style:none;font-weight:700;display:block;color:#111}
#cpt-print details>summary::-webkit-details-marker{display:none}
#cpt-print details>summary::after,#cpt-print details>summary::before{content:none!important}
#cpt-print details>summary em{font-weight:400;color:#6b3f1d}
#cpt-print details>p{background:#eef6ee;border-left:3px solid #2d5a3d;padding:3px 8px;margin:3px 0 8px;font-size:10.5pt}
#cpt-print dl.terms{display:block;border:1px solid #bbb;margin:6px 0}
#cpt-print dl.terms>div{display:grid;grid-template-columns:32% 1fr;border-bottom:1px solid #ddd;background:none;padding:0;margin:0;border-radius:0}
#cpt-print dl.terms dt{font-weight:700;color:#2d5a3d;padding:3px 6px;background:#f3f6f3}
#cpt-print dl.terms dd{margin:0;padding:3px 6px}
#cpt-print .lock{border:1px dashed #b5651d;padding:8px 12px;color:#6b3f1d}
#cpt-print .stars{display:none}
`;
  document.head.appendChild(css);

  /* ---------- building blocks ---------- */
  const SYLrow = n => { for (const u of C().SYL) for (const r of u[4]) { const [a, b] = String(r[0]).split(/[–-]/).map(Number); if (+n >= a && +n <= (b || a)) return [u, r]; } return null; };
  const sylTable = rows => `<div class="syl"><h2>Syllabus</h2><table><thead><tr><th style="width:13%">Lecture</th><th>Syllabus topic</th><th style="width:14%">Weightage</th></tr></thead><tbody>${rows.map(r => `<tr><td style="text-align:center">${E(r[0])}</td><td>${E(r[1])}</td><td style="text-align:center">${E(r[2])} %</td></tr>`).join('')}</tbody></table></div>`;
  const coLine = codes => codes.length ? `<p class="cv-co"><b>Course outcome${codes.length > 1 ? 's' : ''} (${codes.map(c => c[0]).join(', ')}):</b> ${codes.map(c => E(c[1].replace(/^To /, '').replace(/^./, m => m.toLowerCase()))).join('; ')}.</p>` : '';
  function cover(o) {
    return `<section class="cv"><p class="b1">B.Tech. AGRICULTURAL ENGINEERING</p><p class="b2">26AE021104 · Crop Production Technologies (Ver 3.0)</p><hr class="rule"><h1>${E(o.big)}</h1><p class="ttl">${E(o.sub || '')}</p><hr class="rule">
 <p class="wt">${E(o.wt || '')}</p>${o.rows && o.rows.length ? sylTable(o.rows) : ''}${o.extra || ''}${coLine(o.co || [])}
 <p class="pb">Prepared by</p><p class="pn">Dr. Vinayak Shinde</p><p class="pr">Asst. Professor-Agricultural Sciences</p><p class="pr">PhD Guide &amp; Deputy Controller of Examinations</p><p class="pr">D Y Patil Agriculture and Technical University, Talsande, Kolhapur</p><hr class="last"></section>`;
  }
  /* number figures like the Word notes: "Figure 19.1:" / "Photo 19.2:" */
  function numberFigs(root, n) {
    let k = 0;
    root.querySelectorAll('figure').forEach(f => {
      const c = f.querySelector('figcaption'); if (!c) return; k++;
      const lab = document.createElement('b'); lab.textContent = `${f.matches('.photo,.slide') ? 'Photo' : 'Figure'} ${n}.${k}: `; lab.style.fontStyle = 'italic'; c.prepend(lab);
    });
  }
  async function lessonBlock(l, label, first) {
    const chap = `<h1 class="chap">${E(label)}: ${E(l[2])}</h1>`;
    if (!open(l[0])) return `<section class="pdf-sec${first ? ' first' : ''}">${chap}<p class="lock">🔒 Notes for this lecture will be released after it is taught.</p></section>`;
    let h = ''; try { h = await C().getLesson(l[0]); } catch (e) { h = '<p>These notes could not be loaded.</p>'; }
    const d = document.createElement('div'); d.className = 'notes'; d.innerHTML = h;
    numberFigs(d, l[0].startsWith('u') ? l[1] : +l[0].slice(3));
    return `<section class="pdf-sec${first ? ' first' : ''}">${chap}${d.outerHTML}</section>`;
  }
  const lecLabel = l => l[0].startsWith('as') ? `Assignment ${+l[0].slice(3)}` : l[0].startsWith('bx') ? `Topic ${+l[0].slice(3)}` : `Lecture ${l[1]}`;
  const find = id => [...C().L, ...C().L2, ...C().L3, ...C().AS, ...C().LB].find(l => l[0] == id);
  const unitOf = id => id.startsWith('u') ? +id[1] : 0;
  const coOf = s => (C().CO || []).filter(c => String(s).includes(c[0]));
  const many = async LL => { const p = []; for (const [i, l] of LL.entries()) p.push(await lessonBlock(l, lecLabel(l), i == 0)); return p.join(''); };
  const unitHead = k => `Unit ${ROMAN[k - 1]}: ${C().SYL[k - 1][1]}`;

  /* ---------- what each PDF contains ---------- */
  const MAKE = {
    async syllabus() {
      const all = C().SYL.flatMap(u => u[4]);
      const body = C().SYL.map((u, k) => `<section class="pdf-sec${k == 0 ? ' first' : ''}"><h1 class="chap">${E(unitHead(k + 1))} · ${u[2]} % weightage</h1><div class="notes">${sylTable(u[4]).replace('<h2>Syllabus</h2>', '')}${coLine(coOf(C().UNITS['u' + (k + 1)].co))}</div></section>`).join('');
      return { file: 'Syllabus – 26AE021104 Crop Production Technologies', head: 'Syllabus', link: SITE + '#syllabus',
        html: cover({ big: 'Syllabus', sub: C().SYL.map(u => u[1]).join(' · '), wt: `Three units · ${all.length} syllabus topics · 100 % weightage`, co: C().CO }) + body };
    },
    async unit(k) {
      k = +k; const LL = units()[k - 1], u = C().SYL[k - 1];
      return { file: `${unitHead(k)} – Notes`, head: unitHead(k), link: SITE + '#unit-' + k,
        html: cover({ big: u[1], sub: LL.map(l => l[2]).join(' · '), wt: `Weightage: ${u[2]} %  |  Lectures ${LL[0][1]}–${LL.at(-1)[1]}`, rows: u[4], co: coOf(C().UNITS['u' + k].co) }) + await many(LL) };
    },
    async course() {
      const parts = []; for (let k = 1; k <= 3; k++) if ((window.CPT_UNIT_PDF || {})[k]) parts.push(await many(units()[k - 1]).then(h => h.replace('pdf-sec first', 'pdf-sec')));
      return { file: 'Complete course notes – 26AE021104 Crop Production Technologies', head: 'Complete course notes', link: SITE,
        html: cover({ big: 'Crop Production Technologies', sub: C().SYL.map(u => `Unit ${u[0]}: ${u[1]}`).join(' · '), wt: 'Complete course notes  |  Units I–III', co: C().CO }) + parts.join('').replace('pdf-sec', 'pdf-sec first') };
    },
    async lesson(id) {
      const l = find(id); if (!l) throw new Error('missing');
      const u = unitOf(id), sr = u ? SYLrow(l[1]) : null;
      const head = u ? unitHead(u) : id.startsWith('as') ? 'Assignments' : 'Beyond the syllabus';
      const big = u ? C().SYL[u - 1][1] : id.startsWith('as') ? `Assignment ${+id.slice(3)}` : 'Beyond the syllabus';
      return { file: `${id} ${l[2]}`, head, link: SITE + '#' + id,
        html: cover({ big, sub: `${lecLabel(l)} · ${l[2]}`, wt: sr ? `Weightage: ${sr[1][2]} %  |  Lecture ${l[1]}` : (l[3] || ''), rows: sr ? [sr[1]] : [], co: u ? coOf(C().UNITS['u' + u].co) : [] }) + await lessonBlock(l, lecLabel(l), true) };
    },
    async allAssign() {
      const AS = C().AS;
      return { file: 'All assignments – 26AE021104 Crop Production Technologies', head: 'Assignments', link: SITE + '#assignments',
        html: cover({ big: 'Assignments', sub: AS.map(a => `Assignment ${+a[0].slice(3)}: ${a[2]}`).join(' · '), wt: `${AS.length} assignments · questions with detailed answers` }) + await many(AS) };
    },
    async ese(only) {
      const parts = [];
      for (const [k, LL] of units().entries()) {
        if (only && +only !== k + 1) continue;
        const rows = [];
        for (const l of LL) {
          if (!open(l[0])) continue;
          let h = ''; try { h = await C().getLesson(l[0]); } catch (e) { continue; }
          const d = document.createElement('div'); d.innerHTML = h;
          const box = d.querySelector('.ese'); if (!box) continue;
          rows.push(`<h2>Lecture ${E(l[1])}: ${E(l[2])}</h2>${box.outerHTML}`);
        }
        if (rows.length) parts.push(`<section class="pdf-sec${parts.length ? '' : ' first'}"><h1 class="chap">${E(unitHead(k + 1))}</h1><div class="notes">${rows.join('')}</div></section>`);
      }
      const k = +only, nm = k ? unitHead(k) : 'All units';
      return { file: `${k ? unitHead(k) + ' – ' : ''}Long-answer questions (ESE)`, head: k ? `${unitHead(k)} · Long-answer questions` : 'Long-answer questions', link: SITE + (k ? '#unit-' + k : '#syllabus'),
        html: cover({ big: 'Long-answer questions', sub: `${nm} · released lectures · marks · Bloom’s level · course outcome · answer points`, wt: 'Question bank for the End-Semester Examination (ESE)', co: k ? coOf(C().UNITS['u' + k].co) : C().CO }) + (parts.join('') || '<p>No released lectures yet.</p>') };
    },
    async allBeyond() {
      const LB = C().LB;
      return { file: 'Beyond the syllabus – all articles', head: 'Beyond the syllabus', link: SITE + '#beyond',
        html: cover({ big: 'Beyond the syllabus', sub: LB.map(l => l[2]).join(' · '), wt: `${LB.length} advanced and hi-tech topics in crop production` }) + await many(LB) };
    }
  };

  /* the side-by-side crop tables (table.pop) are wider than an A4 page: print them as several tables of 2–3 crops each */
  function splitWide(root) {
    root.querySelectorAll('table.pop').forEach(t => {
      const n = t.rows[0].cells.length - 1; if (n < 4) return;
      const parts = Math.ceil(n / 3); let at = 1;
      for (let k = 0; k < parts; k++) {
        const size = Math.ceil((n + 1 - at) / (parts - k)), c = t.cloneNode(true);
        c.querySelectorAll('.ctab-ic').forEach(i => i.remove());
        [...c.rows].forEach(r => [...r.cells].forEach((x, i) => { if (i && (i < at || i >= at + size)) x.remove(); }));
        t.before(c); at += size;
      }
      t.remove();
    });
  }

  /* ---------- print engine ---------- */
  let busy = false;
  async function makePDF(kind, arg) {
    if (busy) return; busy = true;
    let w = document.getElementById('pdf-wait');
    if (!w) { w = document.createElement('div'); w.id = 'pdf-wait'; document.body.appendChild(w); }
    w.innerHTML = '<div>📄 Preparing your PDF…<br><small style="font-weight:400">Photos and charts are being added. In the next window choose “Save as PDF”.</small></div>'; w.classList.add('on');
    const oldTitle = document.title;
    try {
      if ((kind == 'unit' || kind == 'ese') && !(window.CPT_UNIT_PDF || {})[+arg]) throw new Error('unit not released');
      const { file, html, head, link } = await MAKE[kind](arg);
      let root = document.getElementById('cpt-print');
      if (!root) { root = document.createElement('div'); root.id = 'cpt-print'; document.body.appendChild(root); }
      const L = `<a href="${E(link)}">${E(SITE_TXT)}</a>`;
      root.innerHTML = `<div class="pdf-wm" aria-hidden="true">DrVBShinde</div><table class="pp"><thead><tr><td><div class="ph">${L}<span>26AE021104 · ${E(head)}</span></div></td></tr></thead>
<tfoot><tr><td><div class="pf"><span>Course teacher: Dr. Vinayak Shinde</span>${L}</div></td></tr></tfoot>
<tbody><tr><td><div class="doc">${html}</div></td></tr></tbody></table>`;
      root.querySelectorAll('animate,animateTransform').forEach(a => a.remove());
      splitWide(root);
      root.querySelectorAll('details').forEach(d => d.open = true);
      root.querySelectorAll('[hidden]').forEach(x => { if (x.matches('.ptab-p,.ctab-p')) x.hidden = false; });
      root.querySelectorAll('video').forEach(v => { const p = v.getAttribute('poster'); if (p) { const im = new Image(); im.src = p; im.alt = ''; v.replaceWith(im); } else v.remove(); });
      const imgs = [...root.querySelectorAll('img')];
      imgs.forEach(im => { im.loading = 'eager'; im.decoding = 'sync'; });
      await Promise.race([
        Promise.all(imgs.map(im => im.complete ? 0 : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', () => { im.closest('figure')?.remove(); r(); }, { once: true }); }))),
        new Promise(r => setTimeout(r, 15000))
      ]);
      document.title = file.split(/[^A-Za-z0-9]+/).filter(x => x && !/^(and|of|the|its|a|an|in|for|to|on|with)$/i.test(x)).join('_');
      document.documentElement.classList.add('printing');
      w.classList.remove('on');
      await new Promise(r => setTimeout(r, 250));
      const done = () => { document.documentElement.classList.remove('printing'); document.title = oldTitle; root.innerHTML = ''; busy = false; };
      addEventListener('afterprint', done, { once: true });
      addEventListener('hashchange', done, { once: true });
      window.print();
      setTimeout(() => { busy = false; }, 1500);   /* phones return from print() at once: keep the print copy until 'afterprint' */
    } catch (e) {
      w.innerHTML = '<div>Sorry, the PDF could not be prepared. Please check your internet connection and try again.</div>';
      setTimeout(() => w.classList.remove('on'), 3000); document.title = oldTitle; busy = false;
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pdf]'); if (!b) return;
    e.preventDefault(); if (b.disabled) return;
    const [k, a] = b.dataset.pdf.split(':'); makePDF(k, a);
  });

  /* ---------- buttons on pages ---------- */
  /* a ready-made PDF file (pdf/notes/files.js) is a plain download link – works on every phone; otherwise the print engine is used */
  const FILE = spec => (window.CPT_PDF_FILES || {})[spec];
  const V = '?v=202612314';   /* change when the PDF files are replaced, so students always get the new copy */
  const SZ = p => { const s = (window.CPT_PDF_SIZE || {})[p]; return s ? ` <small style="font-weight:400;opacity:.8">${s}</small>` : ''; };
  const btn = (spec, label, cls = 'pdf-btn') => FILE(spec) ? `<a class="${cls}" href="${FILE(spec)}${V}" download="${FILE(spec).split('/').pop()}">⬇ ${label}${SZ(FILE(spec))}</a>` : `<button class="${cls}" data-pdf="${spec}">${label}</button>`;
  const INAPP = /FBAN|FBAV|Instagram|WhatsApp|Snapchat|LinkedInApp|Line\/|; wv\)/i.test(navigator.userAgent);
  const TIP = INAPP ? '<p class="pdf-tip" style="flex-basis:100%;margin:2px 0 0;font-size:14px;opacity:.85">If a PDF does not download here, open this website in Chrome or Safari (menu ⋮ → “Open in browser”).</p>' : '';
  const pptA = (id, cls = 'pdf-btn') => PPT(id) ? `<a class="${cls}${cls == 'dl-a' ? ' ppt' : ''}" href="${PPT(id)}${V}" download="${PPT(id).split('/').pop()}">⬇ PPT${SZ(PPT(id))}</a>` : '';
  /* one-tap list on the unit page: notes + PPT of every released lecture */
  const quick = k => `<details class="dl-card dl-quick" style="margin:0 0 16px"><summary style="cursor:pointer;font-weight:700;font-size:17px">⬇ Quick download: all Unit ${ROMAN[k - 1]} lectures (notes and PPT)</summary><ul class="dl-list" style="margin-top:12px">${units()[k - 1].filter(l => open(l[0])).map(l => `<li style="flex-wrap:wrap"><span style="min-width:200px">${E(l[1])}. ${E(l[2])}</span>${btn('lesson:' + l[0], 'Notes', 'dl-a')}${pptA(l[0], 'dl-a')}</li>`).join('')}</ul>${TIP}</details>`;
  function bar(html) {
    const h = document.querySelector('#app .phead .in'); if (!h || h.querySelector('.pdf-bar')) return;
    h.insertAdjacentHTML('beforeend', `<div class="pdf-bar">${html}${TIP}</div>`);
  }
  function addBars(key) {
    const id = decodeURIComponent(location.hash.slice(1).split('/')[0] || 'home');
    if (key == 'syllabus') bar(btn('syllabus', 'Syllabus (PDF)') + btn('course', 'Complete course notes (PDF)'));
    else if (key == 'assignments' && id == 'assignments') bar(btn('allAssign', 'All assignments in one PDF'));
    else if (key == 'beyond' && id == 'beyond') beyondBtn();
    else if (/^u[123]$/.test(key) && /^unit-/.test(id)) {
      const k = +key[1]; const f = () => { const p = document.querySelector('#upanel'); if (!p || p.querySelector('.pdf-bar')) return; p.insertAdjacentHTML('afterbegin', `<div class="pdf-bar" style="margin:0 0 14px">${(window.CPT_UNIT_PDF || {})[k] ? btn('unit:' + k, `Unit ${ROMAN[k - 1]} notes (PDF)`, 'dl-a') + btn('ese:' + k, `Unit ${ROMAN[k - 1]} long-answer questions (PDF)`, 'dl-a') + btn('rev:' + k, `Unit ${ROMAN[k - 1]} one-page revision sheet (PDF)`, 'dl-a') : `<button class="dl-a" disabled>🔒 Unit ${ROMAN[k - 1]} PDFs – available after the unit is taught</button>`}</div>${quick(k)}`); };
      f(); window.__pdfUF = f; if (!window.__pdfMO) { window.__pdfMO = new MutationObserver(() => window.__pdfUF && window.__pdfUF()); window.__pdfMO.observe(document.getElementById('app'), { childList: true, subtree: true }); }
    }
    else if (find(id) && !C().isLk(id)) {
      if (id.startsWith('u')) bar(btn('lesson:' + id, 'Notes (PDF)') + (PPT(id) ? `<a class="pdf-btn" href="${PPT(id)}${V}" download="${PPT(id).split('/').pop()}">⬇ PPT (PDF)${SZ(PPT(id))}</a>` : `<button class="pdf-btn" disabled style="opacity:.5;cursor:not-allowed">PPT (PDF) – coming soon</button>`));
      else bar(btn('lesson:' + id, 'PDF'));
    }
  }
  /* one button under the row of Beyond cards: all articles in one PDF (each article page has its own PDF button) */
  function beyondBtn() {
    const s = document.querySelector('#app section'); if (!s || document.getElementById('bx-dl')) return;
    (s.querySelector('.in') || s).insertAdjacentHTML('beforeend', `<div class="pdf-bar" id="bx-dl" style="color:#fff;justify-content:center">${btn('allBeyond', 'All Beyond articles in one PDF')}${TIP}</div>`);
  }
  const prev = window.bxAfter;
  window.bxAfter = function (key) { prev && prev(key); try { addBars(key); } catch (e) {} };

  try { const k = location.hash.slice(1).split('/')[0]; addBars(/^unit-(\d)/.test(k) ? 'u' + k.slice(-1) : k.startsWith('as') ? 'assignments' : k.startsWith('bx') ? 'beyond' : k.startsWith('u') ? 'u' + k[1] : k); } catch (e) {}
})();

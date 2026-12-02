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

  /* ---------- styles: print view ---------- */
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
 @page{size:A4;margin:14mm 13mm}
 html.printing body>*:not(#cpt-print){display:none!important}
 html.printing #cpt-print{display:block!important}
 html.printing,html.printing body{background:#fff!important}
}
#cpt-print{font-size:11.5pt;color:#1f1a14}
#cpt-print *{animation:none!important;transition:none!important}
#cpt-print .rv,#cpt-print .tl-i,#cpt-print .step,#cpt-print figure.photo{opacity:1!important;transform:none!important;clip-path:none!important}
#cpt-print .ptab-p,#cpt-print .ctab-p{display:block!important}
#cpt-print .ptabs,#cpt-print .ctabs,#cpt-print .pager,#cpt-print .toc,#cpt-print button{display:none!important}
#cpt-print figure,#cpt-print .fact,#cpt-print .defbox,#cpt-print .callout,#cpt-print .xp,#cpt-print tr,#cpt-print .an-bars,#cpt-print details,#cpt-print .hook,#cpt-print .dl-card{break-inside:avoid}
#cpt-print h1,#cpt-print h2,#cpt-print h3{break-after:avoid}
#cpt-print img{max-width:100%;height:auto}
#cpt-print figure.photo img{max-height:115mm;object-fit:contain;aspect-ratio:auto}
#cpt-print figure.vid{box-shadow:none}
#cpt-print .table-wrap{overflow:visible}
#cpt-print details>summary{list-style:none;font-weight:700}
#cpt-print details>summary::after,#cpt-print details>summary::before{content:none!important}
#cpt-print .pdf-sec{break-before:page}
#cpt-print .pdf-sec:first-of-type{break-before:auto}
#cpt-print .pdf-cover{min-height:240mm;display:flex;flex-direction:column;justify-content:center;border:3px solid #6b4226;border-radius:18px;padding:22mm 16mm;margin-bottom:8mm;break-after:page;background:linear-gradient(160deg,#fff8ee,#eef7ea)}
#cpt-print .pdf-cover .k{letter-spacing:.18em;text-transform:uppercase;color:#2e7d32;font-weight:700}
#cpt-print .pdf-cover h1{font:700 30pt/1.15 "Fraunces",Georgia,serif;color:#3e2716;margin:10px 0 14px}
#cpt-print .pdf-cover p{margin:4px 0;color:#4a3a2c}
#cpt-print .pdf-cover ol{margin-top:16px;columns:2;column-gap:12mm;font-size:10.5pt}
#cpt-print .pdf-h{font:700 20pt/1.2 "Fraunces",Georgia,serif;color:#3e2716;border-bottom:3px solid #e9b949;padding-bottom:6px;margin:0 0 6px}
#cpt-print .pdf-sub{color:#6b4226;margin:0 0 14px;font-weight:600}
#cpt-print .pdf-foot{margin-top:18px;font-size:9pt;color:#7a6a5a;border-top:1px solid #ddd;padding-top:6px}
#cpt-print .pdf-lock{border:1px dashed #b5651d;border-radius:12px;padding:10px 14px;color:#6b4226}
`;
  document.head.appendChild(css);

  /* ---------- building blocks ---------- */
  function cover(title, sub, list) {
    return `<section class="pdf-cover"><p class="k">${E(COURSE)}</p><h1>${E(title)}</h1>${sub ? `<p><b>${E(sub)}</b></p>` : ''}<p>${E(BY)}</p><p>Downloaded on ${E(today())}</p>${list && list.length ? `<ol>${list.map(x => `<li>${E(x)}</li>`).join('')}</ol>` : ''}</section>`;
  }
  async function lessonBlock(l, label) {
    if (!open(l[0])) return `<section class="pdf-sec"><h1 class="pdf-h">${E(label)} – ${E(l[2])}</h1><p class="pdf-lock">🔒 Notes for this lecture will be released after it is taught.</p></section>`;
    let h = ''; try { h = await C().getLesson(l[0]); } catch (e) { h = '<p>These notes could not be loaded.</p>'; }
    return `<section class="pdf-sec"><h1 class="pdf-h">${E(label)} – ${E(l[2])}</h1><p class="pdf-sub">${E(l[3] || '')}</p><article class="notes">${h}</article><p class="pdf-foot">${E(COURSE)} · ${E(BY)}</p></section>`;
  }
  const lecLabel = l => l[0].startsWith('as') ? `Assignment No. ${+l[0].slice(3)}` : l[0].startsWith('bx') ? `Beyond the syllabus – Topic ${+l[0].slice(3)}` : `Lecture ${l[1]}`;
  const find = id => [...C().L, ...C().L2, ...C().L3, ...C().AS, ...C().LB].find(l => l[0] == id);
  const unitOf = id => id.startsWith('u') ? +id[1] : 0;

  /* ---------- what each PDF contains ---------- */
  const MAKE = {
    async syllabus() {
      const h = C().pSyllabus();
      return { file: 'Syllabus – Crop Production Technologies 26AE021104', html: cover('Syllabus', 'Units, lectures, weightage, course outcomes, CO–PO mapping and readings') + `<section class="pdf-sec">${h}</section>` };
    },
    async unit(k) {
      k = +k; const LL = units()[k - 1], name = C().SYL[k - 1][1];
      const parts = []; for (const l of LL) parts.push(await lessonBlock(l, lecLabel(l)));
      return { file: `Unit ${ROMAN[k - 1]} notes – ${name}`, html: cover(`Unit ${ROMAN[k - 1]} – ${name}`, `Detailed notes · ${LL.filter(l => open(l[0])).length} of ${LL.length} lectures released`, LL.map(l => `Lecture ${l[1]}: ${l[2]}${open(l[0]) ? '' : ' (not yet released)'}`)) + parts.join('') };
    },
    async lesson(id) {
      const l = find(id); if (!l) throw new Error('missing');
      const u = unitOf(id), what = lecLabel(l);
      return { file: `${what} – ${l[2]}`, html: cover(`${what}`, l[2] + (u ? ` · Unit ${ROMAN[u - 1]}` : '')) + await lessonBlock(l, what) };
    },
    async allAssign() {
      const AS = C().AS, parts = []; for (const l of AS) parts.push(await lessonBlock(l, lecLabel(l)));
      return { file: 'All assignments – Crop Production Technologies', html: cover('All assignments', `${AS.length} assignments with questions and detailed answers`, AS.map(a => `Assignment ${+a[0].slice(3)}: ${a[2]}`)) + parts.join('') };
    },
    async ese() {
      const parts = [], toc = [];
      for (const [k, LL] of units().entries()) {
        const rows = [];
        for (const l of LL) {
          if (!open(l[0])) continue;
          let h = ''; try { h = await C().getLesson(l[0]); } catch (e) { continue; }
          const d = document.createElement('div'); d.innerHTML = h;
          const box = d.querySelector('.ese'); if (!box) continue;
          rows.push(`<h2>Lecture ${E(l[1])} – ${E(l[2])}</h2>${box.outerHTML}`); toc.push(`Lecture ${l[1]}: ${l[2]}`);
        }
        if (rows.length) parts.push(`<section class="pdf-sec"><h1 class="pdf-h">Unit ${ROMAN[k]} – ${E(C().SYL[k][1])}</h1><article class="notes">${rows.join('')}</article></section>`);
      }
      return { file: 'Long-answer questions (ESE) – Crop Production Technologies', html: cover('Long-answer questions for ESE', 'All released lectures · with marks, Bloom level, CO and answer points', toc) + parts.join('') };
    },
    async allBeyond() {
      const LB = C().LB, parts = []; for (const l of LB) parts.push(await lessonBlock(l, lecLabel(l)));
      return { file: 'Beyond the syllabus – all articles', html: cover('Beyond the syllabus', 'Advanced and hi-tech topics in crop production', LB.map(l => l[2])) + parts.join('') };
    }
  };

  /* ---------- print engine ---------- */
  let busy = false;
  async function makePDF(kind, arg) {
    if (busy) return; busy = true;
    let w = document.getElementById('pdf-wait');
    if (!w) { w = document.createElement('div'); w.id = 'pdf-wait'; document.body.appendChild(w); }
    w.innerHTML = '<div>📄 Preparing your PDF…<br><small style="font-weight:400">Photos and charts are being added. In the next window choose “Save as PDF”.</small></div>'; w.classList.add('on');
    const oldTitle = document.title;
    try {
      const { file, html } = await MAKE[kind](arg);
      let root = document.getElementById('cpt-print');
      if (!root) { root = document.createElement('div'); root.id = 'cpt-print'; document.body.appendChild(root); }
      root.innerHTML = html;
      root.querySelectorAll('animate,animateTransform').forEach(a => a.remove());
      root.querySelectorAll('details').forEach(d => d.open = true);
      root.querySelectorAll('[hidden]').forEach(x => { if (x.matches('.ptab-p,.ctab-p')) x.hidden = false; });
      root.querySelectorAll('video').forEach(v => { const p = v.getAttribute('poster'); if (p) { const im = new Image(); im.src = p; im.alt = ''; v.replaceWith(im); } else v.remove(); });
      const imgs = [...root.querySelectorAll('img')];
      imgs.forEach(im => { im.loading = 'eager'; im.decoding = 'sync'; });
      await Promise.race([
        Promise.all(imgs.map(im => im.complete ? 0 : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', () => { im.closest('figure')?.remove(); r(); }, { once: true }); }))),
        new Promise(r => setTimeout(r, 15000))
      ]);
      document.title = file.replace(/[\\/:*?"<>|]/g, '-');
      document.documentElement.classList.add('printing');
      w.classList.remove('on');
      await new Promise(r => setTimeout(r, 250));
      const done = () => { document.documentElement.classList.remove('printing'); document.title = oldTitle; root.innerHTML = ''; busy = false; };
      addEventListener('hashchange', done, { once: true });
      addEventListener('afterprint', done, { once: true });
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
  const btn = (spec, label, cls = 'pdf-btn') => `<button class="${cls}" data-pdf="${spec}"><i>📄</i>${label}</button>`;
  const pptA = (id, cls = 'pdf-btn') => PPT(id) ? `<a class="${cls}${cls == 'dl-a' ? ' ppt' : ''}" href="${PPT(id)}" download target="_blank" rel="noopener"><i>📊</i>Lecture PPT (PDF)</a>` : '';
  function bar(html) {
    const h = document.querySelector('#app .phead .in'); if (!h || h.querySelector('.pdf-bar')) return;
    h.insertAdjacentHTML('beforeend', `<div class="pdf-bar">${html}</div>`);
  }
  function addBars(key) {
    const id = decodeURIComponent(location.hash.slice(1).split('/')[0] || 'home');
    if (key == 'syllabus') bar(btn('syllabus', 'Download syllabus (PDF)') + `<a class="pdf-btn" href="#downloads"><i>📚</i>All PDFs</a>`);
    else if (key == 'assignments' && id == 'assignments') bar(btn('allAssign', 'All assignments in one PDF') + btn('ese', 'All long-answer questions (PDF)'));
    else if (/^u[123]$/.test(key) && /^unit-/.test(id)) {
      const k = +key[1]; const f = () => { const p = document.querySelector('#upanel'); if (!p || p.querySelector('.pdf-bar')) return; p.insertAdjacentHTML('afterbegin', `<div class="pdf-bar" style="margin:0 0 14px">${btn('unit:' + k, `Unit ${ROMAN[k - 1]} notes (PDF)`, 'dl-a')}${btn('ese', 'Long-answer questions (PDF)', 'dl-a')}<a class="dl-a" href="#downloads">📚 All PDFs</a></div>`); };
      f(); window.__pdfUF = f; if (!window.__pdfMO) { window.__pdfMO = new MutationObserver(() => window.__pdfUF && window.__pdfUF()); window.__pdfMO.observe(document.getElementById('app'), { childList: true, subtree: true }); }
    }
    else if (find(id) && !C().isLk(id)) {
      const t = id.startsWith('as') ? 'Download this assignment (PDF)' : id.startsWith('bx') ? 'Download this article (PDF)' : 'Download these notes (PDF)';
      bar(btn('lesson:' + id, t) + pptA(id));
    }
    if (key == 'beyond') beyondList();
  }
  function beyondList() {
    const s = document.getElementById('s-beyond'); if (!s || document.getElementById('bx-dl')) return;
    const LB = C().LB;
    s.querySelector('.in')?.insertAdjacentHTML('beforeend', `<div class="bx-dl" id="bx-dl"><div class="dl-big">${btn('allBeyond', 'All Beyond-the-syllabus articles (PDF)', 'dl-a')}</div><ul class="dl-list">${LB.map(l => `<li><span>${E(l[2])}</span>${btn('lesson:' + l[0], 'PDF', 'dl-a')}</li>`).join('')}</ul></div>`);
  }
  const prev = window.bxAfter;
  window.bxAfter = function (key) { prev && prev(key); try { addBars(key); } catch (e) {} };

  /* ---------- the PDFs page ---------- */
  window.pDownloads = function () {
    const row = (l, extra = '') => `<li><span>${E(lecLabel(l))}: ${E(l[2])}</span>${open(l[0]) ? btn('lesson:' + l[0], 'Notes', 'dl-a') + (PPT(l[0]) ? pptA(l[0], 'dl-a').replace('Lecture PPT (PDF)', 'PPT') : '') : '<button class="dl-a" disabled>🔒 Not released</button>'}${extra}</li>`;
    return `<section class="phead band"><div class="in"><h1>PDF downloads</h1><p>Syllabus, unit-wise and lecture-wise notes, lecture PPTs, assignments, long-answer questions and Beyond-the-syllabus articles. Tap a button, then choose <b>“Save as PDF”</b>.</p></div></section>
 <section class="band"><div class="in">
  <div class="dl-big">${btn('syllabus', 'Syllabus', 'dl-a')}${[1, 2, 3].map(k => btn('unit:' + k, `Unit ${ROMAN[k - 1]} – all notes`, 'dl-a')).join('')}${btn('allAssign', 'All assignments', 'dl-a')}${btn('ese', 'All long-answer questions (ESE)', 'dl-a')}${btn('allBeyond', 'All Beyond articles', 'dl-a')}</div>
  <div class="dl-grid">
   ${units().map((LL, k) => `<div class="dl-card"><h3>Unit ${ROMAN[k]} – ${E(C().SYL[k][1])}</h3><ul class="dl-list">${LL.map(l => row(l)).join('')}</ul></div>`).join('')}
   <div class="dl-card"><h3>Assignments</h3><ul class="dl-list">${C().AS.map(l => `<li><span>Assignment ${+l[0].slice(3)}: ${E(l[2])}</span>${btn('lesson:' + l[0], 'PDF', 'dl-a')}</li>`).join('')}</ul></div>
   <div class="dl-card"><h3>Beyond the syllabus</h3><ul class="dl-list">${C().LB.map(l => `<li><span>${E(l[2])}</span>${btn('lesson:' + l[0], 'PDF', 'dl-a')}</li>`).join('')}</ul></div>
  </div>
  <p class="muted" style="margin-top:18px">Lectures marked 🔒 are released after they are taught. PPT files appear next to a lecture once the teacher uploads them.</p>
 </div></section>`;
  };
  /* the page may already be open when this file loads */
  if (location.hash == '#downloads') { const a = document.getElementById('app'); if (a) a.innerHTML = `<div class="view">${pDownloads()}</div>`; }
  try { const k = location.hash.slice(1).split('/')[0]; addBars(/^unit-(\d)/.test(k) ? 'u' + k.slice(-1) : k.startsWith('as') ? 'assignments' : k.startsWith('bx') ? 'beyond' : k.startsWith('u') ? 'u' + k[1] : k); } catch (e) {}
})();

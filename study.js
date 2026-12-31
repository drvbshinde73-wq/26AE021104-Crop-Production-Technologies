/* Study tools: quick revision + self-test + "completed" mark on every lecture, the Practice page (#practice),
   the notice strip on the home page (CPT_NOTICES in config.js) and offline reading (sw.js).
   Questions, revision points and Marathi terms are in study.json. Nothing here is graded or sent anywhere. */
(function () {
  const C = () => window.CPT || {}, app = document.getElementById('app');
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('cpt-' + k)) ?? d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem('cpt-' + k, JSON.stringify(v)); } catch (e) {} };
  const all = () => [...C().L, ...C().L2, ...C().L3], openL = () => all().filter(l => !C().isLk(l[0]));
  let P; const data = () => P = P || fetch('study.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { P = null; throw e; });
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const css = document.createElement('style'); css.textContent = `
.st-bar{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 20px}
.st-b{font:700 15px/1.2 inherit;font-family:inherit;padding:10px 16px;border-radius:999px;border:1.5px solid #2e7d32;background:none;color:light-dark(#1b5e20,#a5d6a7);cursor:pointer;text-decoration:none;display:inline-block}
.st-b:hover,.st-b.on{background:#2e7d32;color:#fff}
.st-card{background:var(--card);border:1px solid var(--line);border-left:6px solid #2e7d32;border-radius:16px;padding:18px 20px;margin:14px 0 26px}
.st-card ul{margin:0;padding-left:1.2em}.st-card li{margin:7px 0}
.sq{border-top:1px dashed var(--line);padding:16px 0}.sq:first-of-type{border-top:0}
.sq>p{margin:0 0 10px;font-weight:700}.sq-o{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.sq-o button{text-align:left;font:inherit;padding:11px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:inherit;cursor:pointer;min-height:44px}
.sq-o button:not(:disabled):hover{border-color:#2e7d32}.sq-o button:disabled{cursor:default}
.sq-o .ok{background:#2e7d32;border-color:#2e7d32;color:#fff}.sq-o .no{background:#b3261e;border-color:#b3261e;color:#fff}
.sq-w{margin:10px 0 0!important;font-weight:400!important}.st-score{font-weight:800;margin:12px 0}
.pr-f{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 16px}.pr-f label{display:grid;gap:4px;font-weight:700;font-size:14px}
.pr-f select,.pr-f input{font:inherit;padding:9px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:inherit;min-width:140px;max-width:100%}
.pr-q{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:14px 16px;margin:10px 0}
.pr-q summary{cursor:pointer;font-weight:700}.pr-q small{display:block;font-weight:400;opacity:.8;margin-top:4px}.pr-q p{margin:10px 0 0}
.pr-hub{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr))}.pr-hub a{display:grid;gap:6px;align-content:start;text-decoration:none;color:inherit;background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:20px}.pr-hub a:hover{border-color:#2e7d32}.pr-hub b{font:700 21px/1.2 "Fraunces",Georgia,serif;color:light-dark(#1b5e20,#a5d6a7)}
.gl{width:100%;border-collapse:collapse}.gl th,.gl td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line)}.gl td:nth-child(2){font-family:"Noto Sans Devanagari","Nirmala UI",sans-serif;font-size:1.05em}
.pg-bar{height:12px;border-radius:9px;background:var(--line);overflow:hidden;margin:6px 0 16px}.pg-bar i{display:block;height:100%;background:#2e7d32}
.pg-l{list-style:none;margin:0;padding:0}.pg-l label{display:flex;gap:12px;align-items:center;padding:9px 0;border-bottom:1px dashed var(--line);cursor:pointer}.pg-l input{width:22px;height:22px;accent-color:#2e7d32;flex:none}
.ucard.st-done .sn{background:#2e7d32!important;color:#fff!important}.st-tick{font-style:normal;color:#2e7d32;font-weight:800}
.st-note{background:#fff3cd;color:#4a3200;border-bottom:2px solid #e0a800;padding:10px 18px;font-weight:600}
.st-note ul{list-style:none;margin:0 auto;padding:0;max-width:1200px;display:grid;gap:6px}.st-note a{color:#7a3e00}
.st-tools{display:flex;flex-wrap:wrap;gap:10px;max-width:1200px;margin:0 auto;padding:16px 18px}
@media(min-width:1100px) and (max-width:1560px){header.top nav.main a{padding-left:8px!important;padding-right:8px!important;font-size:13.5px!important}header.top nav.main{gap:2px!important}header.top .search input{width:150px!important}header.top .in{gap:10px!important}}
.st-dg text{font-family:"Nunito Sans",Arial,sans-serif}`;
  document.head.appendChild(css);

  /* ---------- quiz ---------- */
  function quiz(box, items) {
    let n = 0, ok = 0;
    box.innerHTML = items.map((x, i) => `<div class="sq" data-i="${i}"><p>${i + 1}. ${E(x[0])}</p><div class="sq-o">${mix(x[1].map((t, k) => [t, k])).map(([t, k]) => `<button type="button" data-k="${k}">${E(t)}</button>`).join('')}</div></div>`).join('') + '<p class="st-score" aria-live="polite"></p><button type="button" class="st-b" data-again>Try again</button>';
    box.onclick = e => {
      if (e.target.closest('[data-again]')) return quiz(box, items);
      const b = e.target.closest('.sq-o button'); if (!b || b.disabled) return;
      const q = b.closest('.sq'), x = items[+q.dataset.i], good = b.dataset.k == 0; n++; if (good) ok++;
      q.querySelectorAll('button').forEach(z => { z.disabled = true; if (z.dataset.k == 0) z.classList.add('ok'); }); if (!good) b.classList.add('no');
      q.insertAdjacentHTML('beforeend', `<p class="sq-w"><b>${good ? '✓ Correct.' : '✗ Answer: ' + E(x[1][0]) + '.'}</b> ${E(x[2])}</p>`);
      box.querySelector('.st-score').textContent = `Score: ${ok} out of ${n}${n == items.length ? ' – finished' : ''}`;
    };
  }

  /* ---------- lecture page ---------- */
  const isDone = id => get('done', []).includes(id);
  const toggle = (id, on) => { const d = get('done', []).filter(x => x != id); if (on) d.push(id); set('done', d); };
  async function lecture() {
    const id = decodeURIComponent(location.hash.slice(1).split('/')[0]), nt = document.getElementById('notes');
    if (!/^u[123]-\d\d$/.test(id) || !nt || nt.dataset.st || nt.querySelector('.loading') || !nt.querySelector('h2') || C().isLk(id)) return;
    nt.dataset.st = 1; let d; try { d = (await data()).l[id]; } catch (e) { return; }
    if (!d || !nt.isConnected) return;
    const lbl = () => isDone(id) ? '✓ Completed' : 'Mark as completed';
    nt.insertAdjacentHTML('afterbegin', `<div class="st-bar"><button type="button" class="st-b" data-go="quick-revision">Quick revision</button><button type="button" class="st-b" data-go="self-test">Test yourself</button><button type="button" class="st-b${isDone(id) ? ' on' : ''}" data-done aria-pressed="${isDone(id)}">${lbl()}</button></div>`);
    const html = `<h2 id="quick-revision">Quick revision</h2><div class="st-card"><ul>${d.r.map(x => `<li>${E(x)}</li>`).join('')}</ul><p style="margin:14px 0 0"><a href="read/${id}.html" target="_blank" rel="noopener">Open the one-page revision sheet (with key words) →</a></p></div>
<h2 id="self-test">Test yourself</h2><p>Choose an answer to see at once whether it is right, and why. Marks are not recorded.</p><div class="st-card" id="st-quiz"></div>`;
    const pg = nt.querySelector('nav.pager'); pg ? pg.insertAdjacentHTML('beforebegin', html) : nt.insertAdjacentHTML('beforeend', html);
    quiz(document.getElementById('st-quiz'), d.q);
    const toc = document.getElementById('toc'); toc && toc.insertAdjacentHTML('beforeend', `<li><a href="#${id}" data-to="quick-revision">Quick revision</a></li><li><a href="#${id}" data-to="self-test">Test yourself</a></li>`);
    nt.querySelector('.st-bar').onclick = e => {
      const g = e.target.closest('[data-go]'); if (g) { const el = document.getElementById(g.dataset.go), h = document.querySelector('.top')?.offsetHeight || 70; scrollTo({ top: el.getBoundingClientRect().top + scrollY - h - 16 }); }
      const b = e.target.closest('[data-done]'); if (b) { toggle(id, !isDone(id)); b.textContent = lbl(); b.classList.toggle('on', isDone(id)); b.setAttribute('aria-pressed', isDone(id)); }
    };
  }
  function ticks() {
    const d = get('done', []); if (!d.length) return;
    document.querySelectorAll('.ucard:not([data-st])').forEach(a => { a.dataset.st = 1; if (d.includes(a.getAttribute('href').slice(1))) { a.classList.add('st-done'); a.querySelector('.ut small')?.insertAdjacentHTML('beforeend', ' · <i class="st-tick">✓ completed</i>'); } });
  }

  /* ---------- home: notices + study tools ---------- */
  function home() {
    const v = app.querySelector('.view #hero')?.closest('.view'); if (!v || v.querySelector('.st-tools')) return;
    const now = Date.now(), N = (window.CPT_NOTICES || []).filter(n => n.text && !(n.until && now > Date.parse(n.until + 'T23:59:59+05:30')));
    if (N.length) v.insertAdjacentHTML('afterbegin', `<div class="st-note" role="region" aria-label="Notices"><ul>${N.map(n => `<li>📢 ${n.link ? `<a href="${E(n.link)}">${E(n.text)}</a>` : E(n.text)}</li>`).join('')}</ul></div>`);
    v.querySelector('#hero').insertAdjacentHTML('afterend', '<div class="st-tools"><a class="st-b" href="#practice/ese">ESE question practice</a><a class="st-b" href="#practice/test">Self-test</a><a class="st-b" href="#practice/marathi">मराठी अर्थ – Marathi meanings</a><a class="st-b" href="#practice/progress">My progress</a><a class="st-b on" href="#practice/app">Get the app: Android, iPhone, Windows</a></div>');
  }

  /* ---------- practice page ---------- */
  const TABS = [['ese', 'ESE questions'], ['test', 'Self-test'], ['marathi', 'Marathi meanings'], ['progress', 'My progress'], ['app', 'Get the app']];
  let INST = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); INST = e; const b = document.getElementById('ai'); if (b) b.hidden = false; });
  const isaOn = () => !!(window.CPT_ISA || {}).show;
  const prepBar = () => `<div class="st-bar" id="pr-t"><a class="st-b" href="#assignments" data-t="assignments">Assignments</a>${isaOn() ? '<a class="st-b" href="#isa" data-t="isa">ISA</a>' : ''}${TABS.map(t => `<a class="st-b" href="#practice/${t[0]}" data-t="${t[0]}">${t[1]}</a>`).join('')}</div>`;
  /* the same row of tabs on the Assignments and ISA pages (never while an online exam is open, so nobody leaves it by mistake) */
  function prep() {
    const h = location.hash, t = h == '#assignments' ? 'assignments' : h == '#isa' && isaOn() && !window.CPT_ISA.open ? 'isa' : '', v = app.querySelector('.view');
    if (!t || !v || v.querySelector('#pr-t')) return;
    const bar = `<div style="max-width:1200px;margin:0 auto;padding:18px 18px 0" class="pr-top">${prepBar()}</div>`, ph = v.querySelector('.phead');
    t == 'assignments' && ph ? ph.insertAdjacentHTML('afterend', bar) : v.insertAdjacentHTML('afterbegin', bar);
    v.querySelector(`#pr-t [data-t="${t}"]`).classList.add('on');
  }
  const HUB = [['#assignments', 'Assignments', 'Solved questions with detailed answers'], ['#isa', 'ISA', 'In-semester online test: questions, answers and reasons'], ['#practice/ese', 'ESE questions', 'Long-answer questions by unit, marks and Bloom’s level'], ['#practice/test', 'Self-test', 'Quick questions with instant answers'], ['#practice/marathi', 'Marathi meanings', 'मराठी अर्थ of important terms'], ['#practice/progress', 'My progress', 'Tick the lectures you have completed'], ['#practice/app', 'Get the app', 'Read offline on Android, iPhone and Windows']];
  let ESE;
  async function eseAll() {
    if (ESE) return ESE; const o = [];
    await Promise.all(openL().map(async (l, i) => { let h; try { h = await C().getLesson(l[0]); } catch (e) { return; }
      new DOMParser().parseFromString(h, 'text/html').querySelectorAll('.ese details').forEach((d, j) => { const s = d.querySelector('summary'), em = s.querySelector('em'), m = em ? em.textContent : ''; em && em.remove();
        const pt = d.querySelector('p'); pt && pt.querySelectorAll('script').forEach(x => x.remove());
        o.push({ s: i * 100 + j, l, u: +l[0][1], q: s.innerHTML.trim(), m, mk: +(m.match(/(\d+)\s*marks?/i) || [])[1] || 0, b: +(m.match(/BTL-?\s*(\d)/i) || [])[1] || 0, a: pt ? pt.innerHTML : '' }); }); }));
    return ESE = o.sort((a, b) => a.s - b.s);
  }
  const opts = (a, all) => `<option value="">${all}</option>` + a.map(x => `<option value="${x[0]}">${E(x[1])}</option>`).join('');
  const UN = [[1, 'Unit I'], [2, 'Unit II'], [3, 'Unit III']], BT = { 1: 'Remember', 2: 'Understand', 3: 'Apply', 4: 'Analyse', 5: 'Evaluate', 6: 'Create' };
  window.pPractice = () => `<section class="phead band"><div class="in"><h1>Exam Prep</h1><p>Assignments, ISA and practice for the end-semester examination in one place</p></div></section><section class="band"><div class="in">${prepBar()}<div id="pr-b"><p class="loading">Loading…</p></div></div></section>`;
  async function practice() {
    const b = document.getElementById('pr-b'); if (!b || b.dataset.st) return; b.dataset.st = 1;
    const t = (location.hash.split('/')[1] || 'hub'); document.querySelectorAll('#pr-t a').forEach(a => a.classList.toggle('on', a.dataset.t == t));
    try {
      if (t == 'hub') {
        document.getElementById('pr-t').remove(); b.innerHTML = `<div class="pr-hub">${HUB.filter(x => x[0] != '#isa' || isaOn()).map(x => `<a href="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></a>`).join('')}</div>`;
      } else if (t == 'test') {
        const D = (await data()).l, LL = openL().filter(l => D[l[0]]); if (!b.isConnected) return;
        b.innerHTML = `<div class="pr-f"><label>Questions from<select id="tu">${opts([...UN, ...LL.map(l => [l[0], `Lecture ${l[1]}: ${l[2]}`])], 'All units')}</select></label><label>Number<select id="tn"><option>10</option><option>20</option><option>30</option></select></label><label>&nbsp;<button type="button" class="st-b" id="tg">New test</button></label></div><p>Marks are not recorded. Every test is a new random set.</p><div class="st-card" id="tq"></div>`;
        const go = () => { const u = b.querySelector('#tu').value; quiz(b.querySelector('#tq'), mix(LL.filter(l => !u || l[0] == u || l[0][1] == u && u.length == 1).flatMap(l => D[l[0]].q)).slice(0, +b.querySelector('#tn').value)); };
        b.querySelector('#tg').onclick = go; b.querySelector('#tu').onchange = b.querySelector('#tn').onchange = go; go();
      } else if (t == 'marathi') {
        const G = (await data()).g; if (!b.isConnected) return;
        b.innerHTML = '<div class="pr-f"><label>Find a word<input id="gq" type="search" placeholder="English or मराठी" autocomplete="off"></label></div><table class="gl"><thead><tr><th>English term</th><th>मराठी अर्थ</th><th>Lecture</th></tr></thead><tbody></tbody></table>';
        const L = all(), show = () => { const s = b.querySelector('#gq').value.trim().toLowerCase(); b.querySelector('tbody').innerHTML = G.filter(g => !s || (g[0] + ' ' + g[1]).toLowerCase().includes(s)).map(g => { const l = L.find(x => +x[0].slice(3) == +g[2]); return `<tr><td>${E(g[0])}</td><td lang="mr">${E(g[1])}</td><td>${l ? `<a href="#${l[0]}">${E(g[2])}</a>` : E(g[2])}</td></tr>`; }).join('') || '<tr><td colspan="3">No word found.</td></tr>'; };
        b.querySelector('#gq').oninput = show; show();
      } else if (t == 'progress') {
        const LL = openL(), draw = () => { const n = LL.filter(l => isDone(l[0])).length; b.querySelector('#pn').textContent = `${n} of ${LL.length} lectures completed`; b.querySelector('.pg-bar i').style.width = n / LL.length * 100 + '%'; };
        b.innerHTML = `<h2 id="pn"></h2><div class="pg-bar"><i></i></div><p>Tick a lecture after you have studied it. The ticks are saved only on this phone or computer.</p><ul class="pg-l">${LL.map(l => `<li><label><input type="checkbox" value="${l[0]}"${isDone(l[0]) ? ' checked' : ''}><span>${E(l[1])}. ${E(l[2])}</span></label></li>`).join('')}</ul>`;
        b.onchange = e => { if (e.target.type == 'checkbox') { toggle(e.target.value, e.target.checked); draw(); } }; draw();
      } else if (t == 'app') {
        const inst = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
        b.innerHTML = `<h2 style="display:flex;gap:14px;align-items:center"><img src="photos/app-192.png" alt="KrushiSamarpan Foundation logo" width="64" height="64" style="border-radius:14px;border:1px solid var(--line)">Crop Tech app – works without internet</h2>${inst ? '<p><b>✓ The app is installed on this device.</b></p>' : ''}
<div class="st-card"><h3 style="margin-top:0">1. Install</h3><p><button type="button" class="st-b on" id="ai"${INST ? '' : ' hidden'}>Install now</button></p>
<p><b>Android (Chrome):</b> press “Install now” if you see it. If not, open the menu ⋮ and choose “Install app” or “Add to Home screen”.</p>
<p><b>Windows computer or laptop (Chrome or Edge):</b> press “Install now” if you see it. If not, in Edge open the menu … and choose “Apps”, then “Install this site as an app”; in Chrome open the menu ⋮ and choose “Cast, save and share”, then “Install page as app”. The app opens in its own window from the Start menu.</p>
<p><b>iPhone (Safari):</b> open this website in Safari, press the Share button and choose “Add to Home Screen”, then “Add”. Open the app once from its icon while the internet is on.</p></div>
<div class="st-card"><h3 style="margin-top:0">2. Save for offline use</h3><p>All 30 lecture notes, self-tests, ESE questions and Marathi meanings are saved automatically after you open the app once. Press this button to save the photos and figures too.</p><p><button type="button" class="st-b" id="ao">Save photos and figures</button></p><p id="as" aria-live="polite"></p>
<p>These need the internet: videos, some photos from Wikimedia, news and the online exam. Download PDFs separately to keep them on your phone.</p></div>`;
        b.querySelector('#ai').onclick = async () => { if (!INST) return; INST.prompt(); await INST.userChoice; INST = null; b.querySelector('#ai').hidden = true; };
        b.querySelector('#ao').onclick = async e => { const m = b.querySelector('#as'), z = e.target; if (!('caches' in window)) { m.textContent = 'This browser cannot save pages for offline use. Please use Chrome or Safari.'; return; }
          z.disabled = true; let n = 0, bad = 0; try { const f = (await fetch('offline.json').then(r => r.json())).files.slice(), T = f.length, c = await caches.open('cpt-v1');
            await Promise.all([...Array(6)].map(async () => { let u; while (u = f.pop()) { try { await c.add(u); } catch (x) { bad++; } m.textContent = `Saving… ${++n} of ${T}`; } }));
            m.textContent = bad ? `${bad} files could not be saved. Check the internet and press the button again.` : '✓ Saved. You can now read offline.'; } catch (x) { m.textContent = 'Could not save. Check the internet and try again.'; } z.disabled = false; };
      } else {
        const Q = await eseAll(); if (!b.isConnected) return; const u = k => [...new Set(Q.map(q => q[k]).filter(Boolean))].sort((x, y) => x - y);
        b.innerHTML = `<div class="pr-f"><label>Unit<select id="eu">${opts(UN, 'All units')}</select></label><label>Marks<select id="em">${opts(u('mk').map(x => [x, x + ' marks']), 'All marks')}</select></label><label>Bloom's level<select id="eb">${opts(u('b').map(x => [x, `BTL-${x} ${BT[x] || ''}`]), 'All levels')}</select></label></div><p id="ec" aria-live="polite"></p><div id="el"></div>`;
        const show = () => { const [U, M, B] = ['eu', 'em', 'eb'].map(i => b.querySelector('#' + i).value), R = Q.filter(q => (!U || q.u == U) && (!M || q.mk == M) && (!B || q.b == B)); b.querySelector('#ec').textContent = `${R.length} questions. Tap a question to see its answer points.`; b.querySelector('#el').innerHTML = R.map(q => `<details class="pr-q"><summary>${q.q}<small>Lecture ${E(q.l[1])}: ${E(q.l[2])} ${E(q.m)}</small></summary><p>${q.a}</p><p><a href="#${q.l[0]}">Read this lecture →</a></p></details>`).join(''); };
        b.querySelector('.pr-f').onchange = show; show();
      }
    } catch (e) { b.innerHTML = '<p>This could not be loaded. Please check your internet connection and refresh the page.</p>'; }
  }

  /* the page may have been opened directly at #practice, before this file was ready */
  if (/^#practice/.test(location.hash) && !document.getElementById('pr-b')) setTimeout(() => dispatchEvent(new HashChangeEvent('hashchange')), 0);
  const run = () => { if (!C().L) return; home(); ticks(); lecture(); practice(); prep(); };
  let tm; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(run, 40); }).observe(app, { childList: true, subtree: true }); run();

  /* ---------- offline reading / install as an app ---------- */
  if ('serviceWorker' in navigator && location.protocol == 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();

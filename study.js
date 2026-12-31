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
.st-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin:14px 0 26px}
.st-card ul{margin:0;padding-left:1.2em}.st-card li{margin:7px 0}
.sq{border-top:1px dashed var(--line);padding:16px 0}.sq:first-of-type{border-top:0}
.sq>p{margin:0 0 10px;font-weight:700}.sq-o{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.sq-o button{text-align:left;font:inherit;padding:11px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:inherit;cursor:pointer;min-height:44px}
.sq-o button:not(:disabled):hover{border-color:#2e7d32}.sq-o button:disabled{cursor:default}
.sq-o .ok{background:#2e7d32;border-color:#2e7d32;color:#fff}.sq-o .no{background:#b3261e;border-color:#b3261e;color:#fff}
.sq-w{margin:10px 0 0!important;font-weight:400!important}.st-score{font-weight:800;margin:0 0 8px}.sq-h{position:sticky;top:var(--hd,72px);z-index:3;background:var(--card);padding:10px 0 12px}.sq-bar{height:8px;border-radius:8px;background:var(--line);overflow:hidden}.sq-bar i{display:block;height:100%;width:0;background:#2e7d32;transition:width .3s}.sq-n{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding-top:16px;border-top:1px solid var(--line)}.sq-n .st-b:disabled{opacity:.4;cursor:default}.sq-n [data-again]{margin-left:auto}
.pr-f{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 16px}.pr-f label{display:grid;gap:4px;font-weight:700;font-size:14px}
.pr-f select,.pr-f input{font:inherit;padding:9px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:inherit;min-width:140px;max-width:100%}
.pr-q{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:14px 16px;margin:10px 0}
.pr-q summary{cursor:pointer;font-weight:700}.pr-q small{display:block;font-weight:400;opacity:.8;margin-top:4px}.pr-q p{margin:10px 0 0}
#pr-t{gap:6px;padding:6px;border-radius:18px;background:var(--card);border:1px solid var(--line);width:fit-content;max-width:100%;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
#pr-t::-webkit-scrollbar{display:none}#pr-t .st-b{border-color:transparent;border-radius:13px;white-space:nowrap;flex:none;color:var(--ink);padding:11px 16px}#pr-t .st-b:hover:not(.on){background:var(--band);color:var(--ink)}#pr-t .st-b.on{color:#fff}
.xh{position:relative;isolation:isolate;overflow:hidden;color:#fff;background:#14281a}.xh>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}.xh::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#0d1f13f2 0%,#0d1f13cc 48%,#0d1f1366 100%)}
.xh-in>div{flex:1 1 440px;min-width:0}.xh-in{max-width:1200px;margin:0 auto;padding:52px 20px 104px;display:flex;flex-wrap:wrap;gap:32px;align-items:center;justify-content:space-between}
.xh h1{font:700 clamp(40px,6vw,68px)/1 "Fraunces",Georgia,serif;margin:0 0 14px;color:#fff}.xh p{margin:0;font-size:18px;max-width:46ch;color:#e8efe6}
.xh-a{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}.xb{display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:14px;font-weight:800;text-decoration:none;transition:transform .2s}.xb:hover{transform:translateY(-2px)}.xb.p{background:#f2b33d;color:#2b1d0e}.xb.g{border:1.5px solid #ffffff80;color:#fff}
.xp-r{display:flex;gap:20px;align-items:center;background:#0b1a10b8;border:1px solid #ffffff30;border-radius:24px;padding:20px 24px;color:#fff;text-decoration:none;flex:0 1 auto}.xp-r svg{width:112px;height:112px;flex:none}.xp-r circle{fill:none;stroke-width:9}.xp-r b{display:block;font-size:18px}.xp-r span span{display:block;color:#cfe0cc;font-size:15px;margin-top:4px;max-width:22ch}
.xg{max-width:1200px;margin:-64px auto 0;padding:0 20px 56px;display:grid;gap:18px;grid-template-columns:repeat(12,minmax(0,1fr));position:relative}
.xc{grid-column:span 4;border-radius:24px;padding:24px;background:var(--card);border:1px solid var(--line);box-shadow:0 10px 28px #2a1d1314;display:flex;flex-direction:column;gap:10px;min-width:0}
.xc.w7{grid-column:span 7}.xc.w5{grid-column:span 5}.xc h2{font:700 25px/1.15 "Fraunces",Georgia,serif;margin:0;padding:0;border:0;background:none;color:inherit}.xc h2::before,.xc h2::after{content:none!important}.xc p{margin:0;color:var(--muted)}
.xc .hd{display:flex;gap:14px;align-items:center}.xi{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;flex:none;background:var(--c);color:#fff}.xi svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.xl{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:8px}.xl a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 15px;border-radius:12px;font-weight:700;text-decoration:none;color:var(--ink);background:color-mix(in srgb,var(--c) 13%,var(--card));border:1px solid color-mix(in srgb,var(--c) 34%,transparent);transition:background .2s,color .2s}.xl a:hover{background:var(--c);color:#fff}
.xc.solid{background:var(--c);border-color:transparent;color:#fff}.xc.solid p{color:#ffffffe0}.xc.solid .xi{background:#ffffff26}.xc.solid .xl a{background:#ffffff1f;border-color:#ffffff4d;color:#fff}.xc.solid .xl a:hover{background:#fff;color:#1b1b1b}
.xq .sq{border:0;padding:4px 0 0}.xq .sq>p:first-child{font:700 21px/1.3 "Fraunces",Georgia,serif;color:var(--ink);margin-bottom:14px}.xq .sq-h{display:none}.xq .sq-n{margin-top:14px;padding:0;border:0}.xq .sq-w{color:var(--ink)}
.xm{display:grid;gap:8px}.xm div{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px solid var(--line)}.xm div:last-child{border:0}@keyframes xmIn{from{opacity:0;transform:translateY(8px)}}.xm div{animation:xmIn .45s both}.xm div:nth-child(2){animation-delay:.08s}.xm div:nth-child(3){animation-delay:.16s}@media(prefers-reduced-motion:reduce){.xm div{animation:none}}.xm{min-height:186px;align-content:start}.xm-w{display:grid;gap:2px;justify-items:end}.xm-w b:last-child{font-weight:500;color:var(--muted)}
.xm b{font-family:"Noto Sans Devanagari","Nirmala UI",sans-serif;text-align:right}
.xh a:focus-visible,.xc a:focus-visible,.xc button:focus-visible{outline:3px solid #f2b33d;outline-offset:2px}
@media(max-width:900px){.xc,.xc.w7,.xc.w5{grid-column:1/-1}.xh-in{padding:34px 18px 92px}.xg{padding:0 14px 40px;gap:14px}.xc{padding:20px}.xp-r{width:100%}}
@media(min-width:600px) and (max-width:900px){.xc{grid-column:span 6}.xc:nth-child(5){grid-column:1/-1}}
.xc h2.rv{opacity:1!important;transform:none!important;clip-path:none!important}
@media(prefers-reduced-motion:reduce){.xb{transition:none}}
.gl{width:100%;border-collapse:collapse}.gl th,.gl td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line)}.gl td:nth-child(2),.gl td:nth-child(3){font-family:"Noto Sans Devanagari","Nirmala UI",sans-serif;font-size:1.05em}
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
  /* Pick n questions: those this student has not seen yet come first, always in a new order. pool = [[id, question], …] */
  function draw(pool, n) {
    let seen = new Set(get('seen', [])); const fresh = mix(pool.filter(p => !seen.has(p[0]))), old = mix(pool.filter(p => seen.has(p[0])));
    if (!fresh.length) old.forEach(p => seen.delete(p[0]));
    const out = [...fresh, ...old].slice(0, n); out.forEach(p => seen.add(p[0])); set('seen', [...seen]);
    return mix(out).map(p => p[1]);
  }
  const poolOf = (D, L) => L.flatMap(l => ((D[l[0]] || {}).q || []).map((q, k) => [l[0] + '.' + k, q]));
  /* make() gives a new list of questions; they are shown 10 on a page */
  function quiz(box, make, per = 10) {
    const items = make().map(x => ({ x, o: mix(x[1].map((t, k) => [t, k])), a: null })), N = items.length, last = Math.ceil(N / per) - 1; let pg = 0;
    const row = i => { const { x, o, a } = items[i], dn = a !== null; return `<div class="sq" data-i="${i}"><p>${N > 1 ? i + 1 + '. ' : ''}${E(x[0])}</p><div class="sq-o">${o.map(([t, k]) => `<button type="button" data-k="${k}"${dn ? ` disabled class="${k == 0 ? 'ok' : k == a ? 'no' : ''}"` : ''}>${E(t)}</button>`).join('')}</div>${dn ? why(items[i]) : ''}</div>`; };
    const why = ({ x, a }) => `<p class="sq-w"><b>${a == 0 ? '✓ Correct.' : '✗ Answer: ' + E(x[1][0]) + '.'}</b> ${E(x[2])}</p>`;
    const score = () => { const d = items.filter(z => z.a !== null), ok = d.filter(z => z.a === 0).length; box.querySelector('.st-score').textContent = `Score: ${ok} out of ${d.length} answered${d.length == N ? ` – finished (${Math.round(ok / N * 100)} %)` : ` · ${N - d.length} left`}`; box.querySelector('.sq-bar i').style.width = d.length / N * 100 + '%'; };
    const show = top => { const from = pg * per; box.innerHTML = `<div class="sq-h"><p class="st-score" aria-live="polite"></p><div class="sq-bar"><i></i></div></div>` + items.slice(from, from + per).map((_, k) => row(from + k)).join('') + `<div class="sq-n">${last ? `<button type="button" class="st-b" data-pg="-1"${pg ? '' : ' disabled'}>← Back</button><span>Page ${pg + 1} of ${last + 1}</span><button type="button" class="st-b" data-pg="1"${pg < last ? '' : ' disabled'}>Next →</button>` : ''}<button type="button" class="st-b on" data-again>${N > 1 ? 'New questions' : 'Next question'}</button></div>`; score(); if (top) { const h = document.querySelector('.top')?.offsetHeight || 70; scrollTo({ top: box.getBoundingClientRect().top + scrollY - h - 14 }); } };
    box.onclick = e => {
      if (e.target.closest('[data-again]')) { quiz(box, make, per); const h = document.querySelector('.top')?.offsetHeight || 70; if (N > 1) scrollTo({ top: box.getBoundingClientRect().top + scrollY - h - 14 }); return; }
      const p = e.target.closest('[data-pg]'); if (p) { pg += +p.dataset.pg; return show(true); }
      const b = e.target.closest('.sq-o button'); if (!b || b.disabled) return;
      const q = b.closest('.sq'), it = items[+q.dataset.i]; it.a = +b.dataset.k;
      q.querySelectorAll('button').forEach(z => { z.disabled = true; if (z.dataset.k == 0) z.classList.add('ok'); }); if (it.a) b.classList.add('no');
      q.insertAdjacentHTML('beforeend', why(it)); score();
    };
    show();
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
<h2 id="self-test">Test yourself</h2><p>30 questions, in a new order every time. Choose an answer to see at once whether it is right, and why. Marks are not recorded.</p><div class="st-card" id="st-quiz"></div>`;
    const pg = nt.querySelector('nav.pager'); pg ? pg.insertAdjacentHTML('beforebegin', html) : nt.insertAdjacentHTML('beforeend', html);
    const me = all().find(l => l[0] == id), D = (await data()).l; quiz(document.getElementById('st-quiz'), () => draw(poolOf(D, [me]), 30));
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
    v.querySelector('#hero').insertAdjacentHTML('afterend', '<div class="st-tools"><a class="st-b" href="#practice/ese">ESE question practice</a><a class="st-b" href="#practice/test">Self-test</a><a class="st-b" href="#practice/marathi">मराठी and हिंदी meanings</a><a class="st-b" href="#practice/progress">My progress</a><a class="st-b on" href="#practice/app">Get the app: Android, iPhone, Windows</a></div>');
  }

  /* ---------- practice page ---------- */
  const TABS = [['ese', 'ESE questions'], ['test', 'Self-test'], ['marathi', 'Marathi and Hindi meanings'], ['progress', 'My progress'], ['app', 'Get the app']];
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
const IC = { doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>', check: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12 3 3 5-6"/>', pen: '<path d="m4 20 1-5L16 4l4 4L9 19z"/><path d="m13 7 4 4"/>', clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', word: '<path d="M4 5h10M9 5v2c0 5-3 8-5 9M6 10c1 3 4 5 7 6M13 21l4-10 4 10M14.5 18h5"/>', q: '<path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2"/><path d="M12 18h.01"/><circle cx="12" cy="12" r="9"/>' };
  const ico = k => `<span class="xi" aria-hidden="true"><svg viewBox="0 0 24 24">${IC[k]}</svg></span>`;
  function hubPage() {
    const LL = openL(), n = LL.filter(l => isDone(l[0])).length, nx = LL.find(l => !isDone(l[0])), C2 = 2 * Math.PI * 50;
    return `<section class="xh"><img src="photos/oxen.jpg" alt=""><div class="xh-in"><div><h1>Examination Preparations</h1><p>Assignments, ISA and practice for the end-semester examination in one place.</p><div class="xh-a"><a class="xb p" href="#practice/test">Start a self-test</a><a class="xb g" href="#practice/ese">See ESE questions</a></div></div>
<a class="xp-r" href="${nx ? '#' + nx[0] : '#practice/progress'}"><svg viewBox="0 0 120 120" role="img" aria-label="${n} of ${LL.length} lectures completed"><circle cx="60" cy="60" r="50" stroke="#ffffff2e"/><circle cx="60" cy="60" r="50" stroke="#f2b33d" stroke-linecap="round" stroke-dasharray="${n ? C2 * n / LL.length : 0} ${C2}" transform="rotate(-90 60 60)"${n ? '' : ' opacity="0"'}/><text x="60" y="69" text-anchor="middle" fill="#fff" font-size="27" font-weight="800">${n}/${LL.length}</text></svg><span><b>Lectures completed</b><span>${nx ? `Next: ${E(nx[1])}. ${E(nx[2])}` : 'All lectures are done. Revise with a self-test.'}</span></span></a></div></section>
<div class="xg">
<section class="xc w7 xq" style="--c:#2e7d32"><div class="hd">${ico('q')}<h2>Quick question</h2></div><div id="x-q"><p>Loading…</p></div></section>
<section class="xc w5 solid" style="--c:#24593a"><div class="hd">${ico('pen')}<h2>ESE questions</h2></div><p>Long-answer questions with marks, Bloom’s level and answer points.</p><div class="xl"><a href="#practice/ese-1">Unit I</a><a href="#practice/ese-2">Unit II</a><a href="#practice/ese-3">Unit III</a><a href="#practice/ese">All units</a></div></section>
<section class="xc" style="--c:#b5531b"><div class="hd">${ico('doc')}<h2>Assignments</h2></div><p>Solved questions with detailed answers. Choose an assignment:</p><div class="xl">${C().AS.map(a => `<a href="#${a[0]}" aria-label="Assignment ${+a[0].slice(3)}: ${E(a[2])}" title="${E(a[2])}">${+a[0].slice(3)}</a>`).join('')}<a href="#assignments">See all</a></div></section>
${isaOn() ? `<section class="xc" style="--c:#1565a8"><div class="hd">${ico('check')}<h2>ISA</h2></div><p>In-semester online test: every question with the correct answer and the reason.</p><div class="xl"><a href="#isa">Open ISA</a></div></section>` : ''}
<section class="xc" style="--c:#6a3d9a"><div class="hd">${ico('clock')}<h2>Self-test</h2></div><p>30 questions for each lecture, 100 for each unit and 300 for all units. They change every time.</p><div class="xl"><a href="#practice/test-1">Unit I</a><a href="#practice/test-2">Unit II</a><a href="#practice/test-3">Unit III</a><a href="#practice/test">All units</a></div></section>
<section class="xc w5" style="--c:#8a5a12"><div class="hd">${ico('word')}<h2>Marathi and Hindi meanings</h2></div><div class="xm" id="x-m"></div><div class="xl"><a href="#practice/marathi">See all words</a></div></section>
<section class="xc w7 solid" style="--c:#4a2c1a"><div class="hd"><img src="photos/app-192.png" alt="KrushiSamarpan Foundation logo" width="56" height="56" style="border-radius:15px"><h2>Study without internet</h2></div><p>Install the app on Android, iPhone or Windows. Notes, self-tests and ESE questions stay on your device.</p><div class="xl"><a href="#practice/app">Get the app</a><a href="#practice/progress">My progress</a></div></section></div>`;
  }
  async function hub() {
    const q = document.getElementById('x-q'); if (!q || q.dataset.st) return; q.dataset.st = 1;
    try { const D = await data(), pool = poolOf(D.l, openL()), m = document.getElementById('x-m');
      quiz(q, () => draw(pool, 1));   /* a new question on every visit and with the button */
      /* three words, new ones every 6 seconds; stops while the student is reading them (mouse or finger on the card) */
      let bag = [], hold = false; const card = m.closest('.xc');
      const words = () => { if (bag.length < 3) bag = mix(D.g); m.innerHTML = bag.splice(0, 3).map(g => `<div><span>${E(g[0])}</span><span class="xm-w"><b lang="mr">${E(g[1])}</b><b lang="hi">${E(g[3] || '')}</b></span></div>`).join(''); };
      card.onpointerenter = () => hold = true; card.onpointerleave = () => hold = false; words(); const tm = setInterval(() => { if (!m.isConnected) return clearInterval(tm); if (!hold && !document.hidden) words(); }, 6000);
    } catch (e) { q.innerHTML = '<p>The question could not be loaded. Please check your internet connection.</p>'; }
  }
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
  window.pPractice = () => !location.hash.includes('/') ? hubPage() : `<section class="phead band"><div class="in"><h1>Examination Preparations</h1><p>Assignments, ISA and practice for the end-semester examination in one place</p></div></section><section class="band"><div class="in">${prepBar()}<div id="pr-b"><p class="loading">Loading…</p></div></div></section>`;
  async function practice() {
    const b = document.getElementById('pr-b'); if (!b || b.dataset.st) return; b.dataset.st = 1;
    const [t, un] = (location.hash.split('/')[1] || 'ese').split('-'); document.querySelectorAll('#pr-t a').forEach(a => a.classList.toggle('on', a.dataset.t == t)); const on = document.querySelector('#pr-t .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.offsetLeft - 60;
    try {
      if (t == 'test') {
        const D = (await data()).l, LL = openL().filter(l => D[l[0]]); if (!b.isConnected) return;
        b.innerHTML = `<div class="pr-f"><label>Questions from<select id="tu">${opts([...UN.map(u => [u[0], u[1] + ' (100 questions)']), ...LL.map(l => [l[0], `Lecture ${l[1]}: ${l[2]} (30)`])], 'All units (300 questions)')}</select></label><label>Length<select id="tn"><option value="0">Full test</option><option value="10">Short: 10</option><option value="30">Short: 30</option></select></label></div><p>Questions and options change every time. Questions you have not seen come first. Marks are not recorded.</p><div class="st-card" id="tq"></div>`;
        const go = () => { const u = b.querySelector('#tu').value, n = +b.querySelector('#tn').value, un1 = k => LL.filter(l => l[0][1] == k);
          quiz(b.querySelector('#tq'), () => u.length > 1 ? draw(poolOf(D, LL.filter(l => l[0] == u)), n || 30) : u ? draw(poolOf(D, un1(u)), n || 100) : n ? draw(poolOf(D, LL), n) : mix(['1', '2', '3'].flatMap(k => draw(poolOf(D, un1(k)), 100)))); };
        b.querySelector('#tu').onchange = b.querySelector('#tn').onchange = go; if (un) b.querySelector('#tu').value = un; go();
      } else if (t == 'marathi') {
        const G = (await data()).g; if (!b.isConnected) return;
        b.innerHTML = '<div class="pr-f"><label>Find a word<input id="gq" type="search" placeholder="English, मराठी or हिंदी" autocomplete="off"></label></div><table class="gl"><thead><tr><th>English term</th><th>मराठी अर्थ</th><th>हिंदी अर्थ</th><th>Lecture</th></tr></thead><tbody></tbody></table>';
        const L = all(), show = () => { const s = b.querySelector('#gq').value.trim().toLowerCase(); b.querySelector('tbody').innerHTML = G.filter(g => !s || (g[0] + ' ' + g[1] + ' ' + (g[3] || '')).toLowerCase().includes(s)).map(g => { const l = L.find(x => +x[0].slice(3) == +g[2]); return `<tr><td>${E(g[0])}</td><td lang="mr">${E(g[1])}</td><td lang="hi">${E(g[3] || '')}</td><td>${l ? `<a href="#${l[0]}">${E(g[2])}</a>` : E(g[2])}</td></tr>`; }).join('') || '<tr><td colspan="4">No word found.</td></tr>'; };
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
          z.disabled = true; let n = 0, bad = 0; try { const f = (await fetch('offline.json').then(r => r.json())).files.slice(), T = f.length, c = await caches.open('cpt-v2');
            await Promise.all([...Array(6)].map(async () => { let u; while (u = f.pop()) { try { await c.add(u); } catch (x) { bad++; } m.textContent = `Saving… ${++n} of ${T}`; } }));
            m.textContent = bad ? `${bad} files could not be saved. Check the internet and press the button again.` : '✓ Saved. You can now read offline.'; } catch (x) { m.textContent = 'Could not save. Check the internet and try again.'; } z.disabled = false; };
      } else {
        const Q = await eseAll(); if (!b.isConnected) return; const u = k => [...new Set(Q.map(q => q[k]).filter(Boolean))].sort((x, y) => x - y);
        b.innerHTML = `<div class="pr-f"><label>Unit<select id="eu">${opts(UN, 'All units')}</select></label><label>Marks<select id="em">${opts(u('mk').map(x => [x, x + ' marks']), 'All marks')}</select></label><label>Bloom's level<select id="eb">${opts(u('b').map(x => [x, `BTL-${x} ${BT[x] || ''}`]), 'All levels')}</select></label></div><p id="ec" aria-live="polite"></p><div id="el"></div>`;
        const show = () => { const [U, M, B] = ['eu', 'em', 'eb'].map(i => b.querySelector('#' + i).value), R = Q.filter(q => (!U || q.u == U) && (!M || q.mk == M) && (!B || q.b == B)); b.querySelector('#ec').textContent = `${R.length} questions. Tap a question to see its answer points.`; b.querySelector('#el').innerHTML = R.map(q => `<details class="pr-q"><summary>${q.q}<small>Lecture ${E(q.l[1])}: ${E(q.l[2])} ${E(q.m)}</small></summary><p>${q.a}</p><p><a href="#${q.l[0]}">Read this lecture →</a></p></details>`).join(''); };
        b.querySelector('.pr-f').onchange = show; if (un) b.querySelector('#eu').value = un; show();
      }
    } catch (e) { b.innerHTML = '<p>This could not be loaded. Please check your internet connection and refresh the page.</p>'; }
  }

  /* the page may have been opened directly at #practice, before this file was ready */
  if (/^#practice/.test(location.hash) && !document.getElementById('pr-b') && !document.getElementById('x-q')) setTimeout(() => dispatchEvent(new HashChangeEvent('hashchange')), 0);
  const PH = { syllabus: 'canal', 'unit-1': 'soil', u1: 'soil', 'unit-2': 'wheat', u2: 'wheat', 'unit-3': 'mango', u3: 'mango', assignments: 'harvest', as: 'harvest', practice: 'oxen', bx: 'tea' };
  const look = () => { const h = location.hash.slice(1).split('/')[0], p = PH[h] || PH[h.split('-')[0]], d = document.documentElement; p ? d.style.setProperty('--ph', `url("${new URL(`photos/${p}.jpg`, document.baseURI)}")`) : d.style.removeProperty('--ph'); d.style.setProperty('--hd', (document.querySelector('.top')?.offsetHeight || 70) + 'px'); };
  const run = () => { if (!C().L) return; look(); home(); ticks(); lecture(); practice(); prep(); hub(); };
  let tm; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(run, 40); }).observe(app, { childList: true, subtree: true }); run();

  /* ---------- offline reading / install as an app ---------- */
  if ('serviceWorker' in navigator && location.protocol == 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();

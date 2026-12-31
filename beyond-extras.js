/* Beyond page extras: video/post slider, star-rated feedback (approved only), visitor counter,
   and the teacher's private #admin page (day / week / month / year statistics, approvals, media).
   Backend: Google Apps Script (apps-script/Code.gs). The web-app URL is set in config.js. */
(function () {
  const API = String(window.CPT_API || '').trim();
  const CH = 'https://www.youtube.com/c/KrushiSamarpanGroup';
  const FBG = 'https://www.facebook.com/groups/krushisamarpan/';
  const LOGO = 'photos/krushisamarpan-logo.png';
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const N = n => Number(n || 0).toLocaleString('en-IN');
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (_) { return null; } };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtD = d => { const p = String(d).split('-'); return p.length < 3 ? d : `${+p[2]} ${MON[+p[1] - 1]} ${p[0]}`; };
  const ist = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const utc = d => { const p = d.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); };
  const iso = t => t.toISOString().slice(0, 10);
  const weekKey = d => { const t = utc(d); t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7); return iso(t); };
  const ytId = u => (String(u).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/) || [])[1];

  const RK = {}, rk = id => (RK[id] ??= Math.random());

  /* ---------- a different set for every day of the week ----------
     For each week (Monday–Sunday, India time) 7 daily sets of n items are built from the pool so that
     items are used evenly and any two days share as few items as possible (target: at most 30 %, i.e. 3 of 10).
     The sets are the same for everyone on a given day and change every day. */
  function seeded(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function hashStr(t) { let h = 2166136261; for (const c of t) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function istDate() { return new Date(Date.now() + 5.5 * 3600e3); }
  window.cptDaySet = function (pool, n, key, tag) {
    key = key || (x => String(x)); if (pool.length <= n) return pool.slice();
    const d = istDate(), dow = (d.getUTCDay() + 6) % 7, mon = new Date(d - dow * 864e5), wk = mon.toISOString().slice(0, 10);
    const ids = pool.map(key), rnd = seeded(hashStr((tag || '') + wk + ids.join('|')));
    const week = () => {
      const use = new Map(ids.map(i => [i, 0])), sets = [];
      for (let day = 0; day < 7; day++) {
        const pick = new Set();
        while (pick.size < n) {
          let best = null, bs = Infinity;
          for (const i of ids) {
            if (pick.has(i)) continue;
            let worst = 0; for (const s of sets) { let o = s.has(i) ? 1 : 0; for (const j of pick) if (s.has(j)) o++; worst = Math.max(worst, o); }
            const sc = worst * 100 + use.get(i) * 10 + rnd() * 9;
            if (sc < bs) { bs = sc; best = i; }
          }
          pick.add(best); use.set(best, use.get(best) + 1);
        }
        sets.push(pick);
      }
      let mx = 0, sum = 0;
      for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) { let o = 0; for (const x of sets[a]) if (sets[b].has(x)) o++; mx = Math.max(mx, o); sum += o; }
      return { sets, score: mx * 1000 + sum };
    };
    let best = week();
    for (let t = 0; t < 60 && best.score >= 4000; t++) { const w = week(); if (w.score < best.score) best = w; }
    const sets = best.sets.map(x => [...x]);
    /* polish: swap items to lower the largest overlap between any two days */
    const ov = (a, b) => { let o = 0; for (const x of sets[a]) if (sets[b].includes(x)) o++; return o; };
    const cost = () => { let mx = 0, sq = 0; for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) { const o = ov(a, b); mx = Math.max(mx, o); sq += o * o; } return mx * 1e4 + sq; };
    let cur = cost();
    for (let it = 0; it < 400 && cur >= 4e4; it++) {
      let improved = false;
      for (let d = 0; d < 7 && !improved; d++) for (let p = 0; p < n && !improved; p++) {
        const old = sets[d][p];
        for (const c of ids) { if (sets[d].includes(c)) continue; sets[d][p] = c; const k = cost(); if (k < cur) { cur = k; improved = true; break; } sets[d][p] = old; }
      }
      if (!improved) break;
    }
    for (let k = 0; k < 7; k++) sets[k] = new Set(sets[k]);
    const today = sets[dow]; return pool.filter(x => today.has(key(x)));
  };
  window.cptShuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const BAD = new Set();             /* videos that turned out private/deleted */
  let TT = {}; try { TT = JSON.parse(ls('cpt_ytt') || '{}'); } catch (_) {}
  let ST = { loaded: false, failed: false, hits: 0, visitors: 0, comments: [], avg: 0, count: 0, media: [], yt: [] };

  /* ---------- styles ---------- */
  const css = `
.bxm-sec h2,.fb-sec h2{margin-bottom:.2em}
.sl-head{display:flex;align-items:center;gap:12px;margin:22px 0 10px;flex-wrap:wrap}.sl-head h3{margin:0;display:flex;align-items:center;gap:10px}
.sl-head .sl-btn{margin-left:auto}.sl-btn{display:flex;gap:8px}.sl-btn button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:24px;line-height:1;cursor:pointer}
.sl-btn button:hover{border-color:var(--soil)}
.sl{display:flex;gap:16px;overflow-x:auto;padding:4px 2px 14px;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,transparent,#000 3%,#000 97%,transparent);mask:linear-gradient(90deg,transparent,#000 3%,#000 97%,transparent)}
.sl::-webkit-scrollbar{display:none}
.sl>*{flex:0 0 clamp(230px,26vw,300px)}
.mc{display:flex;flex-direction:column;text-decoration:none;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;cursor:pointer;text-align:left;font:inherit;padding:0;transition:transform .25s,border-color .25s}
.mc:hover{transform:translateY(-3px);border-color:var(--c,var(--soil))}
.mc-img{position:relative;aspect-ratio:16/9;background:#111;overflow:hidden}.mc-img img{width:100%;height:100%;object-fit:cover;display:block}
.mc-play{position:absolute;inset:0;display:grid;place-items:center}.mc-play i{width:58px;height:40px;border-radius:12px;background:#ff0000e6;display:grid;place-items:center;box-shadow:0 4px 14px #0006}
.mc-play i::after{content:"";border-left:16px solid #fff;border-top:10px solid transparent;border-bottom:10px solid transparent;margin-left:4px}
.mc-t{padding:12px 14px 14px;display:flex;flex-direction:column;gap:4px}.mc-t b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.35}
.mc-t small{color:var(--muted);font-size:14px}
.mc-fb{aspect-ratio:16/9;display:flex;flex-direction:column;justify-content:space-between;padding:14px;background:linear-gradient(135deg,#1877f2,#0b4fb3);color:#fff}
.mc-fb img{width:44px;height:44px;border-radius:10px;background:#fff;object-fit:contain}.mc-fb p{margin:0;font-weight:700;line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mc-more{justify-content:center;align-items:center;text-align:center;gap:8px;padding:20px;min-height:180px}.mc-more b{font-size:18px}.mc-more span{font-size:40px}
.yt-modal{position:fixed;inset:0;z-index:90;background:#000d;display:none;place-items:center;padding:16px}.yt-modal.show{display:grid}
.yt-modal .box{width:min(960px,100%)}.yt-modal .fr{position:relative;aspect-ratio:16/9;background:#000;border-radius:12px;overflow:hidden}.yt-modal iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.yt-modal .bar{display:flex;justify-content:space-between;align-items:center;gap:12px;color:#fff;margin-top:10px}.yt-modal .bar a{color:#e9b949}
.yt-modal button{min-height:44px;padding:8px 18px;border-radius:999px;border:0;background:#fff;color:#2a1d13;font:inherit;font-weight:700;cursor:pointer}
.st{color:#e9a91e;letter-spacing:2px;white-space:nowrap}.st .off{color:var(--line)}
.fbk-top{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:24px;align-items:start;margin-top:16px}
@media(max-width:760px){.fbk-top{grid-template-columns:1fr}}
.fbk-sum{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;text-align:center}
.fbk-sum .fbk-big{display:block;font:700 54px/1 "Fraunces",Georgia,serif;color:var(--soil)}.fbk-sum .st{font-size:24px}
.fbk-dist{margin-top:14px;display:grid;gap:6px;text-align:left}.fbk-dist div{display:grid;grid-template-columns:28px 1fr 34px;gap:8px;align-items:center;font-size:14px}
.fbk-dist i{display:block;height:10px;border-radius:6px;background:var(--band);overflow:hidden}.fbk-dist i b{display:block;height:100%;background:#e9a91e}
.fbk-list{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.fbk{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}.fbk p{margin:8px 0 0;white-space:pre-line}
.fbk header{display:flex;justify-content:space-between;gap:10px;align-items:baseline;flex-wrap:wrap}.fbk header small{color:var(--muted);font-size:14px}
.fbk-form{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px;margin-top:22px;max-width:760px}
.fbk-form label{display:block;font-weight:700;margin:10px 0 4px}
.fbk-form input[type=text],.fbk-form textarea,.adm input[type=text],.adm input[type=password],.adm input[type=url],.adm select{width:100%;font:inherit;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);min-height:44px}
.fbk-form textarea{min-height:110px;resize:vertical}
.stars-in{display:flex;gap:4px}.stars-in button{font-size:34px;line-height:1;background:none;border:0;cursor:pointer;color:var(--line);padding:2px 4px;min-width:44px;min-height:44px}
.stars-in button.on{color:#e9a91e}
.hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.fbk-msg{margin:12px 0 0;font-weight:700}.fbk-msg.ok{color:var(--leaf)}.fbk-msg.err{color:#c62828}
.nw-sec .sl-head h3{display:flex;align-items:center;gap:10px}
.nw{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:inherit;background:var(--card);border:1px solid var(--line);border-top:5px solid var(--c);border-radius:16px;padding:14px 16px 16px;min-height:230px}
.sl>.nw{flex:0 0 clamp(250px,28vw,320px)}
.nw-cat{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent);padding:3px 10px;border-radius:999px}
.nw b{font:700 18px/1.3 "Fraunces",Georgia,serif;color:var(--ink,inherit)}
.nw p{margin:0;color:var(--muted);flex:1}
.nw small{color:var(--muted);font-weight:600}
.nw:hover{border-color:var(--c)}
#cpt-vc{padding:22px max(5vw,16px) 30px;background:var(--band);border-top:1px solid var(--line)}
.vc-in{max-width:1240px;margin:0 auto;text-align:center}.vc-in>p{margin:0 0 12px;font-weight:700;color:var(--muted)}
.vc{display:grid;gap:10px;grid-template-columns:repeat(5,minmax(0,1fr));max-width:900px;margin:0 auto}
@media(max-width:640px){.vc{grid-template-columns:repeat(2,minmax(0,1fr))}.vc>div:last-child{grid-column:1/-1}}
.vc>div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 8px}
.vc small{display:block;color:var(--muted);font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.05em}
.vc b{display:block;font:700 26px/1.2 "Fraunces",Georgia,serif;color:var(--soil);font-variant-numeric:tabular-nums}
.vc>div:last-child{background:var(--soil);border-color:var(--soil)}.vc>div:last-child small,.vc>div:last-child b{color:var(--bg)}
.adm .adm-tiles{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,170px),1fr));margin:14px 0}
.adm .adm-tile{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px}.adm .adm-tile small{color:var(--muted);font-weight:700;text-transform:uppercase;font-size:12px;letter-spacing:.06em}
.adm .adm-tile b{display:block;font:700 28px "Fraunces",Georgia,serif;color:var(--soil)}.adm .adm-tile span{color:var(--muted);font-size:14px}
.adm table{width:100%;border-collapse:collapse;font-size:15px}.adm th,.adm td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left}.adm td.n,.adm th.n{text-align:right;white-space:nowrap}
.adm .barc{width:40%}.adm .barc i{display:block;height:12px;border-radius:6px;background:var(--leaf)}
.adm .cm{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:10px 0}.adm .cm p{margin:6px 0 10px;white-space:pre-line}
.adm .acts{display:flex;gap:8px;flex-wrap:wrap}.adm .acts button,.adm .sbtn{min-height:40px;padding:6px 16px;border-radius:999px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}
.adm .acts .ap{background:var(--leaf);color:var(--bg);border-color:var(--leaf)}.adm .acts .dl{color:#c62828}
.adm .tag{font-size:12px;font-weight:800;padding:2px 10px;border-radius:999px;background:var(--band)}.adm .tag.Pending{background:#e9b949;color:#2a1d13}.adm .tag.Approved{background:var(--leaf);color:var(--bg)}
.adm .row2{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}
.adm .scroll{overflow-x:auto}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- backend calls ---------- */
  async function get(p) { const r = await fetch(API + '?' + new URLSearchParams(p)); return r.json(); }
  async function post(b) { const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b) }); return r.json(); }

  function hitFlags() {
    const d = ist(), now = { d, w: weekKey(d), m: d.slice(0, 7), y: d.slice(0, 4) }, f = { a: 'page', hit: '1' };
    for (const k of ['d', 'w', 'm', 'y']) { f[k] = ls('cpt_' + k) === now[k] ? '0' : '1'; ls('cpt_' + k, now[k]); }
    f.n = ls('cpt_vid') ? '0' : '1'; if (!ls('cpt_vid')) ls('cpt_vid', Math.random().toString(36).slice(2));
    return f;
  }

  async function load(noHit) {
    if (!API) { await loadLite(); fill(); return; }
    try {
      const p = noHit || ls('cpt_nocount') ? { a: 'page' } : hitFlags();
      const d = await get(p);
      if (d.error) throw new Error(d.error);
      Object.assign(ST, d, { loaded: true });
    } catch (e) { ST.loaded = true; ST.failed = true; }
    fill();
  }

  /* ---------- feedback without the Google backend ----------
     Star ratings: free Abacus counter (keys rate-1 … rate-5, one rating per browser).
     Comments: shown at once. Each comment gets a number from the Abacus counter "cmt-n" and is stored
     (as base64 JSON) on the free keyvalue.immanuel.co store under key c<number>. comments.json can add more. */
  const KV = 'https://keyvalue.immanuel.co/api/KeyVal', KVK = '8qckutt8';
  const b64e = o => { const b = new TextEncoder().encode(JSON.stringify(o)); let s = ''; b.forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const b64d = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0)))); };
  const abGet = async k => { const r = await fetch(`${CNT}/get/${NS}/${k}`); if (r.status === 404) return 0; const j = await r.json(); return Number(j.value) || 0; };
  const mine = () => { try { return JSON.parse(ls('cpt_mycm') || '[]'); } catch (e) { return []; } };
  /* the store accepts at most ~250 characters per value, so longer comments are split into parts c<n>p0, c<n>p1 … and c<n> holds "P<count>" */
  const kvGet = async k => { const r = await fetch(`${KV}/GetValue/${KVK}/${k}`); return (await r.json()) || ''; };
  const kvSet = async (k, v) => { const r = await fetch(`${KV}/UpdateValue/${KVK}/${k}/${v}`, { method: 'POST' }); if (!r.ok) throw new Error('store'); };
  async function kvRead(n) {
    const v = await kvGet('c' + n); if (!v) return null;
    if (/^P\d+$/.test(v)) { const parts = await Promise.all([...Array(+v.slice(1)).keys()].map(i => kvGet(`c${n}p${i}`))); if (parts.some(x => !x)) return null; return b64d(parts.join('')); }
    return b64d(v);
  }
  async function kvWrite(n, obj) {
    const v = b64e(obj), parts = v.match(/.{1,200}/g);
    if (parts.length == 1) return kvSet('c' + n, v);
    for (const [i, p] of parts.entries()) await kvSet(`c${n}p${i}`, p);
    await kvSet('c' + n, 'P' + parts.length);
  }
  async function storeComment(me) {
    const r = await fetch(`${CNT}/hit/${NS}/cmt-n`); const n = Number((await r.json()).value); if (!n) throw new Error('count');
    await kvWrite(n, { n: me.name, r: me.rating, t: me.text, d: me.time });
  }
  async function loadLite() {
    try { ST.rc = await Promise.all([1, 2, 3, 4, 5].map(k => abGet('rate-' + k))); } catch (e) { ST.rc = ST.rc || null; }
    let list = [], stored = [], ok = false;
    try {
      const N = await abGet('cmt-n'), ids = []; for (let i = N; i >= 1; i--) ids.push(i);
      const got = await Promise.all(ids.map(async i => { try { const x = await kvRead(i); return x ? { name: x.n, rating: +x.r, text: x.t, time: x.d, id: 'c' + i } : null; } catch (e) { return null; } }));
      stored = got.filter(Boolean); ok = true;
    } catch (e) {}
    list = stored.slice();
    try { const r = await fetch('comments.json?v=' + Date.now()); const j = await r.json(); list = list.concat(j.approved || []); } catch (e) {}
    /* comments written on this phone that never reached the shared list (earlier storage problem): show them and upload them again */
    const my = mine(); let changed = false;
    for (const m of my) {
      const there = list.some(x => x.name == m.name && x.text == m.text);
      if (!there) list.push(m);
      if (ok && !there && !m.up) { try { await storeComment(m); m.up = 1; changed = true; } catch (e) {} }
      else if (there && !m.up) { m.up = 1; changed = true; }
    }
    if (changed) ls('cpt_mycm', JSON.stringify(my));
    const HC = window.CPT_HIDE_COMMENTS || [], norm = v => String(v || '').trim().toLowerCase();
    const hidden = new Set(HC.filter(h => typeof h == 'string'));
    const hideObj = HC.filter(h => h && typeof h == 'object');
    const isHidden = x => hidden.has(x.id) || hideObj.some(h => (!h.name || norm(h.name) == norm(x.name)) && (!h.text || norm(h.text) == norm(x.text)) && (h.name || h.text));
    /* one comment per name and per text: the first one written is kept, later repeats are dropped */
    const key = v => norm(v).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(), cid = x => +String(x.id || '').replace(/\D/g, '') || 1e9;
    const seenN = new Set(), seenT = new Set();
    list = list.filter(x => x && x.text && !isHidden(x)).sort((a, b) => cid(a) - cid(b) || String(a.time).localeCompare(String(b.time))).filter(x => {
      const n = key(x.name), t = key(x.text); if ((n && seenN.has(n)) || seenT.has(t)) return false; if (n) seenN.add(n); seenT.add(t); return true; });
    ST.comments = list.sort((a, b) => String(b.time).localeCompare(String(a.time)) || String(b.id || '').localeCompare(String(a.id || ''), undefined, { numeric: true }));
    ST.loaded = true;
  }
  async function sendLite(name, text, rating, quick) {
    const d = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
    const me = { name, rating, text, time: d };
    if (!ls('cpt_rated')) { try { await fetch(`${CNT}/hit/${NS}/rate-${rating}`); ls('cpt_rated', String(rating)); } catch (e) {} }
    try { await storeComment(me); me.up = 1; } catch (e) {}
    const arr = mine(); arr.push(me); ls('cpt_mycm', JSON.stringify(arr.slice(-10)));
    if (!quick) { await loadLite(); fillReviews(); }
  }

  /* ---------- Beyond page ---------- */
  window.bxHtml = function () {
    return `
 <section class="band alt bxm-sec" id="s-media"><div class="in"><div class="sl-head"><h3><svg viewBox="0 0 28 20" width="30" height="21" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000"/><path d="M11 5.5v9l8-4.5z" fill="#fff"/></svg>YouTube videos</h3>
   <div class="sl-btn"><button data-sl="sl-yt" data-dir="-1" aria-label="Previous videos">‹</button><button data-sl="sl-yt" data-dir="1" aria-label="Next videos">›</button></div></div>
  <div class="sl" id="sl-yt" tabindex="0" aria-label="YouTube videos"></div>
 </div></section>
 <section class="band nw-sec" id="s-news" hidden><div class="in"><div class="sl-head"><h3><span aria-hidden="true">📰</span> Agri news &amp; amazing facts</h3>
   <div class="sl-btn"><button data-sl="sl-news" data-dir="-1" aria-label="Previous news">‹</button><button data-sl="sl-news" data-dir="1" aria-label="Next news">›</button></div></div>
  <div class="sl" id="sl-news" tabindex="0" aria-label="Agriculture news"></div>
 </div></section>
 <section class="band fb-sec" id="s-feedback"><div class="in"><h2>Feedbacks</h2>
  <div class="fbk-top"><div class="fbk-sum" id="fbk-sum"></div><div id="fbk-list"></div></div>
  <form class="fbk-form" id="fbk-form" autocomplete="off"></form>
 </div></section>
 <div class="yt-modal" id="ytm" role="dialog" aria-modal="true" aria-label="YouTube video"><div class="box"><div class="fr" id="ytf"></div><div class="bar"><a id="ytl" href="${CH}" target="_blank" rel="noopener">Open on YouTube ↗</a><button data-ytclose>Close</button></div></div></div>`;
  };

  function stars(n, size) {
    const r = Math.round(n);
    return `<span class="st" aria-label="${n} out of 5 stars"${size ? ` style="font-size:${size}px"` : ''}>${'★'.repeat(r)}<span class="off">${'★'.repeat(5 - r)}</span></span>`;
  }

  function mediaItems() {
    const all = (window.CPT_MEDIA || []).concat(ST.media || []);
    const seen = new Set(), yt = [], fb = [];
    for (const m of all) {
      if (m.type === 'facebook') { if (!seen.has(m.url)) { seen.add(m.url); fb.push(m); } continue; }
      const id = ytId(m.url); if (id && !seen.has(id)) { seen.add(id); yt.push({ id, title: m.title || 'KrushiSamarpan video', date: m.added || '' }); }
    }
    for (const v of ST.yt || []) if (v.id && !seen.has(v.id)) { seen.add(v.id); yt.push(v); }
    for (const id of window.CPT_YT || []) if (!seen.has(id) && !BAD.has(id)) { seen.add(id); yt.push({ id, title: TT[id] || '', date: '' }); }
    return { yt, fb };
  }

  function fillMedia() {
    const a = document.getElementById('sl-yt'), b = document.getElementById('sl-fb') || document.createElement('div'); if (!a) return;
    const m = mediaItems(), fb = m.fb;
    const yt = cptDaySet(m.yt, 10, v => v.id, 'yt');   /* today's 10 videos */
    yt.sort((x, y) => rk(x.id) - rk(y.id));   /* random order, new on every visit */
    a.innerHTML = yt.map(v => `<button class="mc" style="--c:#e53935" data-yt="${E(v.id)}" data-ytt="${E(v.title || 'KrushiSamarpan video')}"><div class="mc-img"><img src="https://i.ytimg.com/vi/${E(v.id)}/hqdefault.jpg" alt="Video: ${E(v.title || 'KrushiSamarpan')}" data-ytimg="${E(v.id)}"><span class="mc-play"><i></i></span></div><div class="mc-t"><b>${E(v.title || 'KrushiSamarpan video')}</b><small>${v.date ? fmtD(v.date) : 'KrushiSamarpan Group'}</small></div></button>`).join('')
      + `<a class="mc mc-more" style="--c:#e53935" href="${CH}" target="_blank" rel="noopener"><span>▶️</span><b>${yt.length ? 'See all videos' : 'Watch videos on the channel'}</b><small class="muted">KrushiSamarpan Group on YouTube ↗</small></a>`;
    b.innerHTML = fb.map(p => `<a class="mc" style="--c:#1877f2" href="${E(p.url)}" target="_blank" rel="noopener">${p.image ? `<div class="mc-img"><img loading="lazy" src="${E(p.image)}" alt="${E(p.title || 'KrushiSamarpan group post')}" referrerpolicy="no-referrer"></div>` : `<div class="mc-fb"><img src="${LOGO}" alt="KrushiSamarpan logo"><p>${E(p.title || 'KrushiSamarpan group post')}</p></div>`}<div class="mc-t"><b>${E(p.title || 'KrushiSamarpan group post')}</b><small>${p.added ? fmtD(p.added) + ' · ' : ''}Facebook group ↗</small></div></a>`).join('')
      + `<a class="mc mc-more" style="--c:#1877f2" href="${FBG}" target="_blank" rel="noopener"><span>👥</span><b>${fb.length ? 'See all posts' : 'Join the farmers’ group'}</b><small class="muted">KrushiSamarpan group on Facebook ↗</small></a>`;
    loopify(a); loopify(b);
    a.querySelectorAll('img[data-ytimg]').forEach(im => { const chk = () => { if (im.naturalWidth && im.naturalWidth <= 120) dropVideo(im.dataset.ytimg); }; im.complete ? chk() : im.addEventListener('load', chk); });
    titles(m.yt);
  }

  /* ---------- Agri news row (news.json, updated daily: 3 new in, 3 oldest out) ---------- */
  const NCAT = { 'Agriculture': ['🌾', '#7cc47f'], 'Horticulture': ['🍎', '#ef6c57'], 'Sugarcane': ['🎋', '#c9a227'], 'Weather & climate': ['🌦️', '#4fa3e0'], 'Import & export': ['🚢', '#8e7cc3'], 'Trends': ['📈', '#e08a3c'], 'Amazing facts': ['✨', '#d4559b'], 'Expensive fruits': ['💎', '#b5179e'], 'Technology': ['🤖', '#26a69a'], 'Schemes': ['🏛️', '#6d8b3a'], 'Markets & prices': ['💰', '#c0862f'] };
  let NEWS = null;
  async function loadNews() {
    try { const r = await fetch('news.json?v=' + istDate().toISOString().slice(0, 10)); NEWS = (await r.json()).items || []; } catch (_) { NEWS = []; }
    fillNews();
  }
  function fillNews() {
    const a = document.getElementById('sl-news'), sec = document.getElementById('s-news'); if (!a || !NEWS) return;
    sec.hidden = !NEWS.length; if (!NEWS.length) return;
    const list = cptShuffle(NEWS.slice(0, 10));
    a.innerHTML = list.map(x => { const [ic, col] = NCAT[x.cat] || ['📰', '#7cc47f'];
      return `<a class="nw" style="--c:${col}" href="${E(x.url)}" target="_blank" rel="noopener"><span class="nw-cat"><i>${ic}</i>${E(x.cat)}</span><b>${E(x.title)}</b><p>${E(x.text)}</p><small>${E(fmtD(x.date))} · ${E(x.src)} ↗</small></a>`; }).join('');
    loopify(a);
  }

  /* remove a video that is private or deleted (YouTube sends a tiny grey picture) */
  let dropT = 0;
  function dropVideo(id) { if (BAD.has(id)) return; BAD.add(id); clearTimeout(dropT); dropT = setTimeout(fillMedia, 300); }

  /* fetch real titles for videos that came without one */
  let titling = false;
  async function titles(yt) {
    const need = yt.filter(v => !v.title && !TT[v.id]).slice(0, 20); if (!need.length || titling) return;
    titling = true; let got = 0;
    await Promise.all(need.map(async v => {
      try {
        const r = await fetch('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + v.id));
        const j = await r.json();
        if (j.title) { TT[v.id] = j.title; got++; } else if (j.error) BAD.add(v.id);
      } catch (_) {}
    }));
    ls('cpt_ytt', JSON.stringify(TT)); titling = false;
    if (got || BAD.size) fillMedia();
  }

  /* ---------- continuous sliding ---------- */
  const LOOP = new Map();
  function loopify(s) {
    s.querySelectorAll('[data-clone]').forEach(x => x.remove());
    const orig = [...s.children]; if (orig.length < 2) { LOOP.delete(s); return; }
    const gap = parseFloat(getComputedStyle(s).columnGap) || 16;
    const w = orig.reduce((a, x) => a + x.offsetWidth + gap, 0);
    if (!w) { LOOP.delete(s); return; }
    let n = 0;
    while (s.scrollWidth < s.clientWidth + w + 10 && n++ < 12) for (const x of orig) { const c = x.cloneNode(true); c.dataset.clone = 1; c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; s.appendChild(c); }
    const st = LOOP.get(s) || { pos: s.scrollLeft };
    st.w = w; st.pos = st.pos % w; LOOP.set(s, st);
  }
  addEventListener('resize', () => { for (const s of LOOP.keys()) if (s.isConnected) loopify(s); });
  const SPEED = matchMedia('(prefers-reduced-motion: reduce)').matches ? 12 : 38;  /* pixels per second */
  let lastT = 0;
  function tick(t) {
    const dt = Math.min(64, t - (lastT || t)); lastT = t;
    for (const [s, st] of LOOP) {
      if (!s.isConnected) { LOOP.delete(s); continue; }
      if (document.hidden || s.matches(':hover,:focus-within') || (s.dataset.hold || 0) > Date.now()) { st.pos = s.scrollLeft; continue; }
      if (Math.abs(s.scrollLeft - Math.round(st.pos)) > 2) st.pos = s.scrollLeft;   /* user moved it */
      st.pos += SPEED * dt / 1000;
      if (st.pos >= st.w) st.pos -= st.w;
      s.scrollLeft = st.pos;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  let rvShow = 6, rvStar = 0;
  function fillReviews() {
    const s = document.getElementById('fbk-sum'), l = document.getElementById('fbk-list'), f = document.getElementById('fbk-form'); if (!s) return;
    const c = ST.comments || [];
    let n = c.length, dist = [5, 4, 3, 2, 1].map(k => [k, c.filter(x => x.rating === k).length]);
    if (!API && ST.rc) { dist = [5, 4, 3, 2, 1].map(k => [k, ST.rc[k - 1]]); n = ST.rc.reduce((a, b) => a + b, 0); ST.avg = n ? ST.rc.reduce((a, m, i) => a + m * (i + 1), 0) / n : 0; }
    s.innerHTML = n ? `<span class="fbk-big">${ST.avg.toFixed(1)}</span>${stars(ST.avg, 24)}<div class="muted">${n} rating${n > 1 ? 's' : ''}</div><div class="fbk-dist">${dist.map(([k, m]) => `<div><span>${k}★</span><i><b style="width:${m / n * 100}%"></b></i><span>${m}</span></div>`).join('')}</div>`
      : `<span class="fbk-big">–</span>${stars(0, 24)}<div class="muted">${ST.loaded ? 'No ratings yet – be the first!' : 'Loading…'}</div>`;
    l.innerHTML = c.length ? `<div class="fbk-list">${c.map(x => `<article class="fbk"><header><b>${E(x.name)}</b><small>${fmtD(x.time)}</small></header>${stars(x.rating)}<p>${E(x.text)}</p></article>`).join('')}</div>` : '';
    if (!f.dataset.ready) {
      f.dataset.ready = 1;
      f.innerHTML = true ? `<h3>Write your feedback</h3>
   <label for="fbk-name">Your name</label><input type="text" id="fbk-name" maxlength="60" required placeholder="e.g. Rohan Patil, B.Tech Agril. Engg.">
   <label id="fbk-sl">Your rating</label><div class="stars-in" role="radiogroup" aria-labelledby="fbk-sl">${[1, 2, 3, 4, 5].map(k => `<button type="button" role="radio" aria-checked="false" data-star="${k}" aria-label="${k} star${k > 1 ? 's' : ''}">★</button>`).join('')}</div>
   <label for="fbk-text">Your comment</label><textarea id="fbk-text" maxlength="500" required placeholder="What did you find useful? What should be improved?"></textarea>
   <div class="hp" aria-hidden="true"><input type="text" id="fbk-hp" tabindex="-1"></div>
   <p style="margin:14px 0 0"><button class="btn" type="submit" id="fbk-go">Submit</button></p><p class="fbk-msg" id="fbk-msg" role="status"></p>`
        : `<h3>Write your feedback</h3><p class="muted" style="margin:0">Feedback will open here soon.</p>`;
    }
  }

  /* ---------- visitor counter (every page): today, this week, month, year, total ----------
     Counts one visit per browser session. Stored on the free Abacus counter service
     (abacus.jasoncameron.dev), so it works without any setup. Starting figures are in OFF. */
  const CNT = 'https://abacus.jasoncameron.dev', NS = 'cpt-26ae021104';
  /* starting figures set by the teacher on 2 Dec 2026 (today 30, week/month/year/total 1,080) */
  const OFF = { 'd-2026-12-02': 29, 'w-2026-11-30': 1079, 'm-2026-12': 1079, 'y-2026': 1079, total: 1079 };
  let VC = null;
  async function counter() {
    const d = ist(), keys = ['d-' + d, 'w-' + weekKey(d), 'm-' + d.slice(0, 7), 'y-' + d.slice(0, 4), 'total'];
    let ss = null; try { ss = sessionStorage.getItem('cpt_cnt'); } catch (_) {}
    const hit = !ss && !ls('cpt_nocount');
    try {
      VC = await Promise.all(keys.map(async k => {
        const r = await fetch(`${CNT}/${hit ? 'hit' : 'get'}/${NS}/${k}`);
        if (r.status === 404) return OFF[k] || 0;
        const j = await r.json(); return (Number(j.value) || 0) + (OFF[k] || 0);
      }));
      /* the five counters are separate, and one can miss a visit on a weak network:
         a longer period can never have fewer visits than a shorter one inside it (a week may start in the last month) */
      VC[2] = Math.max(VC[2], VC[0]); VC[3] = Math.max(VC[3], VC[2]); VC[1] = Math.max(VC[1], VC[0]); VC[4] = Math.max(VC[4], VC[3], VC[1]);
      if (hit) try { sessionStorage.setItem('cpt_cnt', '1'); } catch (_) {}
    } catch (e) { VC = null; }
    fillCount();
  }
  function fillCount() {
    const app = document.getElementById('app'); if (!app) return;
    let b = document.getElementById('cpt-vc');
    if (!b) { b = document.createElement('section'); b.id = 'cpt-vc'; b.setAttribute('aria-label', 'Website visits'); app.after(b); }
    if (!VC) { b.hidden = true; return; }
    b.hidden = false;
    const L = ['Today', 'This week', 'This month', 'This year', 'Total visits'];
    b.innerHTML = `<div class="vc-in"><p>👁 Website visits</p><div class="vc">${L.map((l, i) => `<div><small>${l}</small><b>${N(VC[i])}</b></div>`).join('')}</div></div>`;
  }

  function fill() { fillMedia(); fillReviews(); fillCount(); }

  document.addEventListener('touchstart', e => { const s = e.target.closest('.sl'); if (s) s.dataset.hold = Date.now() + 6000; }, { passive: true });

  function openYt(id, title) {
    document.getElementById('ytf').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${E(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    document.getElementById('ytl').href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
    document.getElementById('ytm').classList.add('show');
  }
  function closeYt() { const m = document.getElementById('ytm'); if (m) { m.classList.remove('show'); document.getElementById('ytf').innerHTML = ''; } }

  document.addEventListener('click', e => {
    const sb = e.target.closest('[data-sl]'); if (sb) { const s = document.getElementById(sb.dataset.sl); s.dataset.hold = Date.now() + 6000; const st = LOOP.get(s); let to = s.scrollLeft + +sb.dataset.dir * s.clientWidth * .8; if (st) { if (to < 0) { s.scrollLeft += st.w; to += st.w; } } s.scrollTo({ left: to, behavior: 'smooth' }); return; }
    const y = e.target.closest('[data-yt]'); if (y) { openYt(y.dataset.yt, y.dataset.ytt); return; }
    if (e.target.closest('[data-ytclose]') || e.target.id === 'ytm') { closeYt(); return; }
    const k = e.target.closest('[data-star]'); if (k) { rvStar = +k.dataset.star; document.querySelectorAll('[data-star]').forEach(b => { const on = +b.dataset.star <= rvStar; b.classList.toggle('on', on); b.setAttribute('aria-checked', +b.dataset.star === rvStar); }); return; }
    if (e.target.closest('[data-rvmore]')) { rvShow += 6; fillReviews(); return; }
    const a = e.target.closest('[data-adm]'); if (a) { adminAct(a); return; }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeYt(); });

  document.addEventListener('submit', async e => {
    if (e.target.id === 'fbk-form') {
      e.preventDefault();
      const msg = document.getElementById('fbk-msg'), go = document.getElementById('fbk-go');
      const name = document.getElementById('fbk-name').value.trim(), text = document.getElementById('fbk-text').value.trim();
      const say = (t, ok) => { msg.textContent = t; msg.className = 'fbk-msg ' + (ok ? 'ok' : 'err'); };
      if (!rvStar) return say('Please choose a star rating.');
      if (name.length < 2) return say('Please write your name.');
      if (text.length < 5) return say('Please write a comment.');
      const last = +ls('cpt_lastc') || 0; if (Date.now() - last < 60000) return say('Please wait a minute before sending another comment.');
      go.disabled = true; say('Sending…', true);
      try {
        if (document.getElementById('fbk-hp').value) throw new Error('Could not send.');
        if (API) { const r = await post({ a: 'comment', name, text, rating: rvStar, hp: '' }); if (r.error) throw new Error(r.error); }
        else { try { await sendLite(name, text, rvStar); } catch (e2) { await loadLite().catch(() => {}); fillReviews(); } }
        ls('cpt_lastc', String(Date.now())); ls('cpt_fb_done', '1');
        e.target.reset(); rvStar = 0; document.querySelectorAll('[data-star]').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); });
        say('Thank you! Your rating and comment are now on the page.', true);
      } catch (err) { say(err.message && err.message.length < 80 ? err.message : 'Could not send. Please check your internet and try again.'); }
      go.disabled = false;
      return;
    }
    if (e.target.id === 'adm-login') { e.preventDefault(); ls('cpt_key', document.getElementById('adm-key').value.trim()); ls('cpt_nocount', '1'); adminLoad(); return; }
    if (e.target.id === 'adm-media') {
      e.preventDefault(); const v = id => document.getElementById(id).value.trim();
      adminCall({ op: 'addMedia', type: v('am-type'), url: v('am-url'), title: v('am-title'), image: v('am-img') });
    }
  });

  /* ---------- teacher's admin page (#admin) ---------- */
  let AD = null, admTab = 'day';
  window.pAdmin = function () {
    return `<section class="phead band"><div class="in"><h1>Teacher’s dashboard</h1><p>Visits, feedback approval and the video/post slider · private page</p></div></section>
 <section class="band adm"><div class="in" id="adm"></div></section>`;
  };

  function adminLogin(err) {
    document.getElementById('adm').innerHTML = API ? `<form id="adm-login" class="fbk-form" style="margin-top:0"><h3>Sign in</h3><label for="adm-key">Admin key</label><input type="password" id="adm-key" required autocomplete="current-password"><p class="fbk-msg err">${E(err || '')}</p><p><button class="btn" type="submit">Open dashboard</button></p></form>`
      : `<div class="fbk-form" style="margin-top:0"><h3>Backend not connected yet</h3><p>Follow <b>apps-script/SETUP.md</b> in the GitHub repository, then paste the web-app link into <b>config.js</b>.</p></div>`;
  }

  async function adminCall(body) {
    const box = document.getElementById('adm'); if (!box) return;
    try {
      const r = await post(Object.assign({ a: 'admin', key: ls('cpt_key') || '', op: 'list' }, body));
      if (r.error) { if (/admin key/i.test(r.error)) { ls('cpt_key', null); return adminLogin(r.error); } alert(r.error); return; }
      AD = r; adminRender();
      if (body && /approve|reject|delete|Media|YT/.test(body.op || '')) { load(true); }
    } catch (e) { box.innerHTML = '<p class="fbk-msg err">Could not reach the backend. Check the link in config.js and your internet.</p>'; }
  }
  function adminLoad() { const box = document.getElementById('adm'); if (!box) return; if (!API || !ls('cpt_key')) return adminLogin(); box.innerHTML = '<p class="muted">Loading…</p>'; adminCall({ op: 'list' }); }

  function agg(rows, keyFn, col) { const m = new Map(); for (const r of rows) { const k = keyFn(r[0]); const o = m.get(k) || [0, 0]; o[0] += r[1]; o[1] += r[col]; m.set(k, o); } return m; }
  function series(kind) {
    const rows = AD.daily, t = AD.today, out = [];
    if (kind === 'day') { const m = agg(rows, d => d, 2); const d0 = utc(t); for (let i = 0; i < 31; i++) { const d = new Date(d0); d.setUTCDate(d.getUTCDate() - i); const k = iso(d); out.push([fmtD(k), ...(m.get(k) || [0, 0])]); } }
    if (kind === 'week') { const m = agg(rows, weekKey, 3); const w0 = utc(weekKey(t)); for (let i = 0; i < 16; i++) { const d = new Date(w0); d.setUTCDate(d.getUTCDate() - 7 * i); const e = new Date(d); e.setUTCDate(e.getUTCDate() + 6); const k = iso(d); out.push([`${fmtD(k)} – ${fmtD(iso(e))}`, ...(m.get(k) || [0, 0])]); } }
    if (kind === 'month') { const m = agg(rows, d => d.slice(0, 7), 4); let [y, mo] = t.split('-').map(Number); for (let i = 0; i < 12; i++) { const k = `${y}-${String(mo).padStart(2, '0')}`; out.push([`${MON[mo - 1]} ${y}`, ...(m.get(k) || [0, 0])]); if (--mo < 1) { mo = 12; y--; } } }
    if (kind === 'year') { const m = agg(rows, d => d.slice(0, 4), 5); const ys = [...m.keys()].sort().reverse(); if (!ys.length) ys.push(t.slice(0, 4)); for (const k of ys) out.push([k, ...(m.get(k) || [0, 0])]); }
    return out;
  }

  function adminRender() {
    const box = document.getElementById('adm'); if (!box || !AD) return;
    const rows = AD.daily, t = AD.today, sum = (f, c) => rows.filter(r => f(r[0])).reduce((a, r) => a + r[c], 0);
    const th = sum(() => 1, 1), tv = sum(() => 1, 6);
    const tiles = [['Today', sum(d => d === t, 1), sum(d => d === t, 2)], ['This week', sum(d => weekKey(d) === weekKey(t), 1), sum(d => weekKey(d) === weekKey(t), 3)],
      ['This month', sum(d => d.slice(0, 7) === t.slice(0, 7), 1), sum(d => d.slice(0, 7) === t.slice(0, 7), 4)], ['This year', sum(d => d.slice(0, 4) === t.slice(0, 4), 1), sum(d => d.slice(0, 4) === t.slice(0, 4), 5)],
      ['Total (shown to students)', th + AD.base.hits, tv + AD.base.visitors]];
    const s = series(admTab), mx = Math.max(1, ...s.map(r => r[1]));
    const cm = AD.comments || [], pend = cm.filter(c => /pending/i.test(c.status)), appr = cm.filter(c => /approved/i.test(c.status)), rej = cm.filter(c => /rejected/i.test(c.status));
    const cmHtml = (c, acts) => `<div class="cm"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b>${E(c.name)}</b><span><span class="tag ${E(c.status)}">${E(c.status)}</span> <small class="muted">${E(c.time)}</small></span></div>${stars(c.rating)}<p>${E(c.text)}</p><div class="acts">${acts.map(a => `<button class="${a[2] || ''}" data-adm="${a[0]}" data-id="${E(c.id)}">${a[1]}</button>`).join('')}</div></div>`;
    const md = AD.media || [];
    box.innerHTML = `
 <div class="adm-tiles">${tiles.map(x => `<div class="adm-tile"><small>${x[0]}</small><b>${N(x[1])}</b><span>visits · ${N(x[2])} visitors</span></div>`).join('')}</div>
 <p class="muted" style="font-size:14px">Total includes the starting ${N(AD.base.hits)} visits and ${N(AD.base.visitors)} visitors. Counting since ${rows.length ? fmtD(rows[0][0]) : 'today'}. “Visitors” = different devices/browsers in that period. Your own visits from this browser are ${ls('cpt_nocount') ? '<b>not counted</b>' : '<b>counted</b>'} <button class="sbtn" data-adm="nocount">${ls('cpt_nocount') ? 'Count them' : 'Stop counting them'}</button></p>
 <div class="tabs">${[['day', 'Daywise'], ['week', 'Weekwise'], ['month', 'Monthwise'], ['year', 'Yearwise']].map(x => `<button class="${admTab === x[0] ? 'on' : ''}" data-adm="tab" data-id="${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="scroll"><table><thead><tr><th>${{ day: 'Day', week: 'Week (Mon–Sun)', month: 'Month', year: 'Year' }[admTab]}</th><th class="n">Visits</th><th class="n">Visitors</th><th class="barc"></th></tr></thead><tbody>${s.map(r => `<tr><td>${r[0]}</td><td class="n">${N(r[1])}</td><td class="n">${N(r[2])}</td><td class="barc"><i style="width:${r[1] / mx * 100}%"></i></td></tr>`).join('')}</tbody></table></div>
 <h2 style="margin-top:36px">Comments waiting for approval (${pend.length})</h2>
 ${pend.length ? pend.map(c => cmHtml(c, [['approve', 'Approve ✓', 'ap'], ['reject', 'Reject'], ['delete', 'Delete', 'dl']])).join('') : '<p class="muted">Nothing waiting.</p>'}
 <details style="margin-top:18px"><summary><b>Approved comments – visible to students (${appr.length})</b></summary>${appr.map(c => cmHtml(c, [['reject', 'Hide'], ['delete', 'Delete', 'dl']])).join('') || '<p class="muted">None yet.</p>'}</details>
 <details style="margin-top:12px"><summary><b>Rejected comments (${rej.length})</b></summary>${rej.map(c => cmHtml(c, [['approve', 'Approve ✓', 'ap'], ['delete', 'Delete', 'dl']])).join('') || '<p class="muted">None.</p>'}</details>
 <h2 style="margin-top:36px">Slider: videos and Facebook posts</h2>
 <p class="muted">New videos on the KrushiSamarpan YouTube channel appear automatically (checked every 3 hours). Add Facebook group posts, or any other YouTube video, here.</p>
 <form id="adm-media" class="fbk-form" style="margin-top:8px;max-width:none"><div class="row2">
  <div><label for="am-type">Type</label><select id="am-type" name="type"><option value="facebook">Facebook post</option><option value="youtube">YouTube video</option></select></div>
  <div><label for="am-url">Link</label><input type="url" id="am-url" name="url" required placeholder="https://www.facebook.com/groups/krushisamarpan/posts/…"></div>
  <div><label for="am-title">Title / caption</label><input type="text" id="am-title" name="title" maxlength="200" placeholder="e.g. Dragon fruit field visit, Sangola"></div>
  <div><label for="am-img">Picture link (optional, Facebook)</label><input type="url" id="am-img" name="image" placeholder="https://…jpg"></div>
 </div><p style="margin:14px 0 0;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="submit">Add to slider</button><button class="sbtn" type="button" data-adm="refreshYT">Check YouTube now</button></p></form>
 ${md.length ? `<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Type</th><th>Title</th><th>Added</th><th></th></tr></thead><tbody>${md.map(m => `<tr><td>${m.type === 'facebook' ? 'Facebook' : 'YouTube'}</td><td><a href="${E(m.url)}" target="_blank" rel="noopener">${E(m.title || m.url)}</a></td><td>${fmtD(m.added)}</td><td class="acts"><button class="dl" data-adm="delMedia" data-id="${E(m.id)}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : ''}
 <p style="margin-top:36px"><button class="sbtn" data-adm="logout">Sign out</button> <a class="sbtn" style="text-decoration:none;display:inline-flex;align-items:center" href="#beyond">View Beyond page →</a></p>`;
  }

  function adminAct(b) {
    const op = b.dataset.adm, id = b.dataset.id;
    if (op === 'tab') { admTab = id; return adminRender(); }
    if (op === 'nocount') { ls('cpt_nocount', ls('cpt_nocount') ? null : '1'); return adminRender(); }
    if (op === 'logout') { ls('cpt_key', null); AD = null; return adminLogin(); }
    if (op === 'delete' && !confirm('Delete this comment permanently?')) return;
    b.disabled = true;
    adminCall({ op, id });
  }

  /* called by the main router after each page render */
  /* QR code / link "#feedback" opens the Beyond page at the feedback form */
  if (location.hash == '#feedback') { try { sessionStorage.setItem('cpt_fb', '1'); } catch (_) {} history.replaceState(null, '', '#beyond'); }
  addEventListener('hashchange', () => { if (location.hash == '#feedback') { try { sessionStorage.setItem('cpt_fb', '1'); } catch (_) {} location.replace('#beyond'); } });
  window.bxAfter = function (key) {
    fillCount();
    if (key === 'beyond') { let fb = null; try { fb = sessionStorage.getItem('cpt_fb'); sessionStorage.removeItem('cpt_fb'); } catch (_) {}
      if (fb) setTimeout(() => document.getElementById('s-feedback')?.scrollIntoView({ behavior: 'smooth' }), 400);
      fill(); NEWS ? fillNews() : loadNews(); const bx = document.getElementById('sl-bx'); if (bx) { loopify(bx); setTimeout(() => bx.isConnected && loopify(bx), 1500); } }
    if (key === 'admin') adminLoad();
  };

  /* ---------- feedback pop-up: asks each visitor for a rating and comment until they send one ---------- */
  (function () {
    const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (_) { return null; } };
    const done = () => ls('cpt_fb_done') || ls('cpt_rated') || ls('cpt_mycm');
    const skip = () => { const h = location.hash.slice(1).split('/')[0]; return /^(isa|beyond|admin)$/i.test(h); };
    const st = document.createElement('style');
    st.textContent = `#fbp{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;background:#0008;padding:16px}
#fbp.on{display:flex}#fbp .fbk-form{position:relative;margin:0;width:100%;max-width:480px;max-height:92vh;overflow:auto;box-shadow:0 20px 60px #0006}
#fbp .x{position:absolute;top:8px;right:10px;background:none;border:0;font-size:28px;line-height:1;cursor:pointer;color:var(--ink);min-width:44px;min-height:44px}
#fbp h3{margin:0 40px 4px 0}#fbp .muted{margin:0 0 6px}#fbp .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
#fbp .later{background:none;border:1.5px solid var(--line);color:var(--ink);font:inherit;font-weight:700;padding:10px 18px;border-radius:999px;cursor:pointer}`;
    document.head.appendChild(st);
    let star = 0;
    function show() {
      if (done() || ss('cpt_fb_later') || skip() || document.getElementById('fbp')) return;
      const d = document.createElement('div'); d.id = 'fbp'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'fbp-h');
      d.innerHTML = `<form class="fbk-form" id="fbp-form" autocomplete="off"><button type="button" class="x" data-fbp-close aria-label="Close">×</button>
<h3 id="fbp-h">Rate this course website</h3><p class="muted">Tell us what helped you and what should be improved.</p>
<label for="fbp-name">Your name</label><input type="text" id="fbp-name" maxlength="60" required placeholder="e.g. Rohan Patil, B.Tech Agril. Engg.">
<label id="fbp-sl">Your rating</label><div class="stars-in" role="radiogroup" aria-labelledby="fbp-sl">${[1, 2, 3, 4, 5].map(k => `<button type="button" role="radio" aria-checked="false" data-pstar="${k}" aria-label="${k} star${k > 1 ? 's' : ''}">★</button>`).join('')}</div>
<label for="fbp-text">Your comment</label><textarea id="fbp-text" maxlength="500" required placeholder="What did you find useful? What should be improved?"></textarea>
<div class="hp" aria-hidden="true"><input type="text" id="fbp-hp" tabindex="-1"></div>
<div class="row"><button class="btn" type="submit" id="fbp-go">Submit</button><button type="button" class="later" data-fbp-close>Later</button></div><p class="fbk-msg" id="fbp-msg" role="status"></p></form>`;
      document.body.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
    }
    const close = () => { const d = document.getElementById('fbp'); if (d) d.remove(); ss('cpt_fb_later', '1'); };
    document.addEventListener('click', e => {
      const k = e.target.closest('[data-pstar]');
      if (k) { star = +k.dataset.pstar; document.querySelectorAll('[data-pstar]').forEach(b => { b.classList.toggle('on', +b.dataset.pstar <= star); b.setAttribute('aria-checked', +b.dataset.pstar === star); }); return; }
      if (e.target.closest('[data-fbp-close]') || e.target.id === 'fbp') close();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('fbp')) close(); });
    addEventListener('hashchange', () => { if (skip() && document.getElementById('fbp')) document.getElementById('fbp').remove(); });
    document.addEventListener('submit', async e => {
      if (e.target.id !== 'fbp-form') return;
      e.preventDefault();
      const msg = document.getElementById('fbp-msg'), go = document.getElementById('fbp-go');
      const name = document.getElementById('fbp-name').value.trim(), text = document.getElementById('fbp-text').value.trim();
      const say = (t, ok) => { msg.textContent = t; msg.className = 'fbk-msg ' + (ok ? 'ok' : 'err'); };
      if (!star) return say('Please choose a star rating.');
      if (name.length < 2) return say('Please write your name.');
      if (text.length < 5) return say('Please write a comment.');
      if (document.getElementById('fbp-hp').value) return say('Could not send.');
      go.disabled = true; say('Sending…', true);
      try {
        if (API) { const r = await post({ a: 'comment', name, text, rating: star, hp: '' }); if (r.error) throw new Error(r.error); }
        else await sendLite(name, text, star, true);
        ls('cpt_lastc', String(Date.now())); ls('cpt_fb_done', '1');
        say('Thank you! Your rating and comment have been sent.', true);
        setTimeout(() => { const d = document.getElementById('fbp'); if (d) d.remove(); }, 1800);
      } catch (err) { say('Could not send. Please check your internet and try again.'); go.disabled = false; }
    });
    const start = () => setTimeout(show, 6000);
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  })();

  load();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', counter); else counter();
})();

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

  let ST = { loaded: false, failed: false, hits: 0, visitors: 0, comments: [], avg: 0, count: 0, media: [], yt: [] };

  /* ---------- styles ---------- */
  const css = `
.bxm-sec h2,.fb-sec h2{margin-bottom:.2em}
.sl-head{display:flex;align-items:center;gap:12px;margin:22px 0 10px;flex-wrap:wrap}.sl-head h3{margin:0;display:flex;align-items:center;gap:10px}
.sl-head .sl-btn{margin-left:auto}.sl-btn{display:flex;gap:8px}.sl-btn button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:24px;line-height:1;cursor:pointer}
.sl-btn button:hover{border-color:var(--soil)}
.sl{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-behavior:smooth;padding:4px 2px 14px;scrollbar-width:thin}
.sl>*{flex:0 0 clamp(230px,26vw,300px);scroll-snap-align:start}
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
.vc-band{text-align:center}.vc{display:inline-flex;gap:22px;flex-wrap:wrap;justify-content:center;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:12px 26px}
.vc span{display:flex;align-items:center;gap:8px;color:var(--muted)}.vc b{font:700 24px "Fraunces",Georgia,serif;color:var(--soil)}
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
    if (!API) { ST.loaded = true; fill(); return; }
    try {
      const p = noHit || ls('cpt_nocount') ? { a: 'page' } : hitFlags();
      const d = await get(p);
      if (d.error) throw new Error(d.error);
      Object.assign(ST, d, { loaded: true });
    } catch (e) { ST.loaded = true; ST.failed = true; }
    fill();
  }

  /* ---------- Beyond page ---------- */
  window.bxHtml = function () {
    return `
 <section class="band alt bxm-sec" id="s-media"><div class="in"><p class="jr-kick">Watch &amp; read</p><h2>Videos and farmer-group posts</h2>
  <p class="muted">Latest field videos from the KrushiSamarpan YouTube channel and posts from the KrushiSamarpan farmers’ Facebook group.</p>
  <div class="sl-head"><h3><svg viewBox="0 0 28 20" width="30" height="21" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#FF0000"/><path d="M11 5.5v9l8-4.5z" fill="#fff"/></svg>YouTube videos</h3>
   <div class="sl-btn"><button data-sl="sl-yt" data-dir="-1" aria-label="Previous videos">‹</button><button data-sl="sl-yt" data-dir="1" aria-label="Next videos">›</button></div></div>
  <div class="sl" id="sl-yt" tabindex="0" aria-label="YouTube videos"></div>
  <div class="sl-head"><h3><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path d="M13.4 19v-6h2l.3-2.4h-2.3V9.2c0-.7.2-1.1 1.2-1.1h1.2V6c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.7h-2V13h2v6z" fill="#fff"/></svg>Facebook group posts</h3>
   <div class="sl-btn"><button data-sl="sl-fb" data-dir="-1" aria-label="Previous posts">‹</button><button data-sl="sl-fb" data-dir="1" aria-label="Next posts">›</button></div></div>
  <div class="sl" id="sl-fb" tabindex="0" aria-label="Facebook group posts"></div>
 </div></section>
 <section class="band fb-sec" id="s-feedback"><div class="in"><p class="jr-kick">Student feedback</p><h2>Ratings and comments</h2>
  <p class="muted">Rate this course website and share what helped you. Every comment is read by the teacher and appears here after approval.</p>
  <div class="fbk-top"><div class="fbk-sum" id="fbk-sum"></div><div id="fbk-list"></div></div>
  <form class="fbk-form" id="fbk-form" autocomplete="off"></form>
 </div></section>
 <section class="band alt vc-band" id="s-visits" hidden><div class="in"><div class="vc" id="vc"></div></div></section>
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
    return { yt, fb };
  }

  function fillMedia() {
    const a = document.getElementById('sl-yt'), b = document.getElementById('sl-fb'); if (!a || !b) return;
    const { yt, fb } = mediaItems();
    a.innerHTML = yt.map(v => `<button class="mc" style="--c:#e53935" data-yt="${E(v.id)}" data-ytt="${E(v.title)}"><div class="mc-img"><img loading="lazy" src="https://i.ytimg.com/vi/${E(v.id)}/hqdefault.jpg" alt=""><span class="mc-play"><i></i></span></div><div class="mc-t"><b>${E(v.title)}</b><small>${v.date ? fmtD(v.date) : 'KrushiSamarpan Group'}</small></div></button>`).join('')
      + `<a class="mc mc-more" style="--c:#e53935" href="${CH}" target="_blank" rel="noopener"><span>▶️</span><b>${yt.length ? 'See all videos' : 'Watch videos on the channel'}</b><small class="muted">KrushiSamarpan Group on YouTube ↗</small></a>`;
    b.innerHTML = fb.map(p => `<a class="mc" style="--c:#1877f2" href="${E(p.url)}" target="_blank" rel="noopener">${p.image ? `<div class="mc-img"><img loading="lazy" src="${E(p.image)}" alt="" referrerpolicy="no-referrer"></div>` : `<div class="mc-fb"><img src="${LOGO}" alt=""><p>${E(p.title || 'KrushiSamarpan group post')}</p></div>`}<div class="mc-t"><b>${E(p.title || 'KrushiSamarpan group post')}</b><small>${p.added ? fmtD(p.added) + ' · ' : ''}Facebook group ↗</small></div></a>`).join('')
      + `<a class="mc mc-more" style="--c:#1877f2" href="${FBG}" target="_blank" rel="noopener"><span>👥</span><b>${fb.length ? 'See all posts' : 'Join the farmers’ group'}</b><small class="muted">KrushiSamarpan group on Facebook ↗</small></a>`;
  }

  let rvShow = 6, rvStar = 0;
  function fillReviews() {
    const s = document.getElementById('fbk-sum'), l = document.getElementById('fbk-list'), f = document.getElementById('fbk-form'); if (!s) return;
    const c = ST.comments || [], n = c.length;
    const dist = [5, 4, 3, 2, 1].map(k => [k, c.filter(x => x.rating === k).length]);
    s.innerHTML = n ? `<span class="fbk-big">${ST.avg.toFixed(1)}</span>${stars(ST.avg, 24)}<div class="muted">${n} rating${n > 1 ? 's' : ''}</div><div class="fbk-dist">${dist.map(([k, m]) => `<div><span>${k}★</span><i><b style="width:${m / n * 100}%"></b></i><span>${m}</span></div>`).join('')}</div>`
      : `<span class="fbk-big">–</span>${stars(0, 24)}<div class="muted">${ST.loaded ? 'No ratings yet – be the first!' : 'Loading…'}</div>`;
    l.innerHTML = n ? `<div class="fbk-list">${c.slice(0, rvShow).map(x => `<article class="fbk"><header><b>${E(x.name)}</b><small>${fmtD(x.time)}</small></header>${stars(x.rating)}<p>${E(x.text)}</p></article>`).join('')}</div>${n > rvShow ? `<p><button class="btn ghost" data-rvmore>Show more comments (${n - rvShow})</button></p>` : ''}` : '';
    if (!f.dataset.ready) {
      f.dataset.ready = 1;
      f.innerHTML = API ? `<h3>Write your feedback</h3>
   <label for="fbk-name">Your name</label><input type="text" id="fbk-name" maxlength="60" required placeholder="e.g. Rohan Patil, B.Tech Agril. Engg.">
   <label id="fbk-sl">Your rating</label><div class="stars-in" role="radiogroup" aria-labelledby="fbk-sl">${[1, 2, 3, 4, 5].map(k => `<button type="button" role="radio" aria-checked="false" data-star="${k}" aria-label="${k} star${k > 1 ? 's' : ''}">★</button>`).join('')}</div>
   <label for="fbk-text">Your comment</label><textarea id="fbk-text" maxlength="1000" required placeholder="What did you find useful? What should be improved?"></textarea>
   <div class="hp" aria-hidden="true"><input type="text" id="fbk-hp" tabindex="-1"></div>
   <p style="margin:14px 0 0"><button class="btn" type="submit" id="fbk-go">Submit for approval</button></p><p class="fbk-msg" id="fbk-msg" role="status"></p>`
        : `<h3>Write your feedback</h3><p class="muted" style="margin:0">Feedback will open here soon.</p>`;
    }
  }

  function fillCount() {
    const b = document.getElementById('s-visits'), v = document.getElementById('vc'); if (!b) return;
    if (!API || ST.failed || !ST.hits) { b.hidden = true; return; }
    b.hidden = false;
    v.innerHTML = `<span>👁 Total visits <b>${N(ST.hits)}</b></span><span>👥 Visitors <b>${N(ST.visitors)}</b></span>`;
  }

  function fill() { fillMedia(); fillReviews(); fillCount(); }

  /* auto-slide */
  setInterval(() => {
    for (const id of ['sl-yt', 'sl-fb']) {
      const s = document.getElementById(id); if (!s || s.matches(':hover,:focus-within') || s.dataset.hold > Date.now()) continue;
      const end = s.scrollLeft + s.clientWidth >= s.scrollWidth - 4;
      s.scrollTo({ left: end ? 0 : s.scrollLeft + (s.firstElementChild?.offsetWidth || 260) + 16, behavior: 'smooth' });
    }
  }, 4000);
  document.addEventListener('touchstart', e => { const s = e.target.closest('.sl'); if (s) s.dataset.hold = Date.now() + 8000; }, { passive: true });

  function openYt(id, title) {
    document.getElementById('ytf').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${E(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    document.getElementById('ytl').href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
    document.getElementById('ytm').classList.add('show');
  }
  function closeYt() { const m = document.getElementById('ytm'); if (m) { m.classList.remove('show'); document.getElementById('ytf').innerHTML = ''; } }

  document.addEventListener('click', e => {
    const sb = e.target.closest('[data-sl]'); if (sb) { const s = document.getElementById(sb.dataset.sl); s.dataset.hold = Date.now() + 8000; s.scrollBy({ left: +sb.dataset.dir * s.clientWidth * .9, behavior: 'smooth' }); return; }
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
        const r = await post({ a: 'comment', name, text, rating: rvStar, hp: document.getElementById('fbk-hp').value });
        if (r.error) throw new Error(r.error);
        ls('cpt_lastc', String(Date.now()));
        e.target.reset(); rvStar = 0; document.querySelectorAll('[data-star]').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-checked', 'false'); });
        say('Thank you! Your feedback has been sent and will appear here after the teacher approves it.', true);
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
  window.bxAfter = function (key) {
    if (key === 'beyond') fill();
    if (key === 'admin') adminLoad();
  };

  load();
})();

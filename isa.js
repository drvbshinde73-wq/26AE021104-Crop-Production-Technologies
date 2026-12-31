/* ISA-II online MCQ exam (route #isa).
   - Questions are stored encrypted in isa/isa1.json; they open only with the exam code given in class.
   - Each student gets one of two versions of every question; question order and options are shuffled per PRN.
   - Every student has their own timer (CPT_ISA.minutes from the moment they start) and is auto-submitted when it ends.
   - Answers are saved while writing and on submit, encrypted for the teacher (only the teacher password can read them).
   Routes: #isa (exam) · #isa/test or #isa/test/3 (teacher test, nothing saved, optional minutes) · #isa/results (teacher) · #isa/result (class result, no password:
   roll numbers and marks only, shown after the teacher presses Publish on the teacher page). */
(function () {
  const CFG = () => Object.assign({ show: false, open: true, from: '', to: '', minutes: 25, review: '', showScore: true }, window.CPT_ISA || {});
  const BK = '2BSQWZ';   // paper key (students no longer type an exam code)
  const EX = (window.CPT_ISA || {}).ex || 'isa1', FILE = (window.CPT_ISA || {}).file || 'isa/isa1.json?v=202612157';   // a re-test uses its own store keys and paper
  /* Class list (B.Tech Agril Engg Sem I, Div-1): roll number → name. Student types the roll number; the name fills in. */
  const ROSTER = {"1":"Shree Vikas Adake","2":"Pranav Govind Alankar","3":"Maithili Ramesh Arbole","4":"Arun Balu Kore","5":"Nilesh Sachin Ayare","6":"Ayush Sachin Daphale","7":"Hema Pradeep Barage","8":"Mahadev Kedari Biradar","10":"Aditya Dattatray Deshmane","11":"Shreya Pravin Gaikwad","12":"Yash Sushant Harge","13":"Aditya Yashovijay Kage","14":"Shivraj Anandrao Kalase Patil","15":"Shivam Shashikant Kamble","16":"Mansi Nivas Karande","17":"Sneha Prashant Khobare","18":"Rutuja Dilip Koravi","19":"Tejas Vishwas Kore","20":"Krushnat Prakash Kondekar","22":"Sayali Pandurang Kumbhar","23":"Siddhesh Gurubasappa Kumbhar","24":"Sourabh Ravindra Malkar","25":"Siddhesh Satish Mohite","26":"Avdhut Prakash Naik","27":"Prathamesh Ashok Nalavade","28":"Nalavade Vedant Mahadev","29":"Himmat Nisar Nandgave","30":"Atharva Rohan Nimbalkar","31":"Nisha Nitin Vanakudre","32":"Omkar Ananda Ghadge","33":"Aishwarya Dhananjay Patil","34":"Durvank Sandip Patil","35":"Parshw Rajgonda Patil","36":"Piyush Prakash Patil","37":"Pranav Shahaji Patil","38":"Sachin Pramod Patil","39":"Satyajit Pintu Patil","40":"Yash Kallappa Patil","41":"Varad Rahul Pawale","42":"Athin Somnath Pujari","43":"Sandesh Sakharam Rane","44":"Mahesh Maruti Sagar","45":"Pruthviraj Vishnu Salunkhe","46":"Shreya Rajagouda Patil","47":"Ayush Suresh Sutar","48":"Pragati Dhanajirao Thorat","49":"Samruddhi Mahendra Vatharakar","50":"Aaryan Pandurang Yadav","51":"Ganesh Iragounda Patil","52":"Neel Mahesh Mulik","53":"Priyanka Pravin Kharat","54":"Samruddhi Govind Jadhav","55":"Suyog Samir Patil","56":"Tanishka Amarsinh Patil","57":"Shivtej Santosh Deshmukh","58":"Sairaj Shamrao Patil","59":"Pranav Mahesh Kanase","60":"Om Subhash Talap"};
  const KV = 'https://keyvalue.immanuel.co/api/KeyVal', KVK = '8qckutt8';
  const CNT = 'https://abacus.jasoncameron.dev', NS = 'cpt-26ae021104';
  const S = crypto.subtle, te = new TextEncoder(), td = new TextDecoder();
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);
  const LS = { get: k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del: k => { try { localStorage.removeItem(k); } catch (e) {} } };
  const ub = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const bu = u => { let s = ''; new Uint8Array(u).forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const fmtT = ms => new Date(ms).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const fmtHM = ms => new Date(ms).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
  const fmtD = ms => new Date(ms).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
.isa{max-width:1180px;margin:0 auto;padding:18px 16px 60px}
.isa h2{margin:.2em 0 .4em}
.isa .card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 20px;margin:14px 0}
.isa label.f{display:block;margin:10px 0}.isa label.f span{display:block;font-weight:700;margin-bottom:4px}
.isa input[type=text],.isa input[type=password],.isa input[type=email]{width:100%;max-width:420px;box-sizing:border-box;font:inherit;font-size:17px;padding:10px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--bg);color:inherit}
.isa .btn{display:inline-flex;align-items:center;gap:6px;font:700 15px inherit;font-family:inherit;padding:10px 18px;border-radius:999px;border:1.5px solid var(--soil);background:var(--soil);color:var(--bg);cursor:pointer}
.isa .btn.ghost{background:none;color:var(--soil)}.isa .btn.warn{background:#c62828;border-color:#c62828;color:#fff}
.isa .btn[disabled]{opacity:.45;cursor:not-allowed}
.isa .err{color:#c62828;font-weight:700;margin:8px 0}.isa .ok{color:#2e7d32;font-weight:700}
.isa ul.rules{margin:.4em 0;padding-left:1.2em}.isa ul.rules li{margin:.25em 0}
.isa-test{background:#fff3cd;color:#5c4400;border:1px solid #e0c36a;border-radius:12px;padding:8px 14px;font-weight:700;margin-bottom:10px}
.isa-hero{background:linear-gradient(135deg,#2d5a3d,#3f7a52);color:#fff;border-radius:20px;padding:20px 22px;margin:6px 0 14px}
.isa-hero h2{margin:0 0 4px;color:#fff}.isa-hero p{margin:0;opacity:.9}
.isa-hero .chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.isa-hero .chips span{background:#ffffff26;border-radius:999px;padding:5px 12px;font-weight:700;font-size:14px}
.isa-top{position:sticky;top:0;z-index:30;background:var(--bg);border-bottom:1px solid var(--line);padding:8px 0 0;margin-bottom:12px}
.isa-top .row{display:flex;align-items:center;gap:10px;justify-content:space-between}
.isa-top .who{font-size:13px;line-height:1.3;min-width:0;overflow:hidden}.isa-top .who b{font-size:15px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.isa-top .right{display:flex;gap:8px;align-items:center;flex:none}
.isa-clock{font:800 22px/1 ui-monospace,Consolas,monospace;padding:8px 12px;border-radius:12px;background:#2d5a3d;color:#fff;letter-spacing:1px;display:flex;align-items:center;gap:6px}
.isa-clock.low{background:#c62828;animation:isaBlink 1s steps(2) infinite}@keyframes isaBlink{50%{opacity:.6}}
.isa-bar{height:6px;background:var(--line);border-radius:6px;margin:8px 0 0;overflow:hidden}.isa-bar i{display:block;height:100%;background:#2e7d32;width:0;transition:width .3s}
.isa-net{font-size:12.5px;font-weight:700;margin:5px 0 6px;display:flex;gap:6px;align-items:center;color:var(--muted,#777)}
.isa-net i{width:9px;height:9px;border-radius:50%;background:#2e7d32;display:inline-block}.isa-net.off i{background:#e53935}.isa-net.off{color:#c62828}
.isa-wrap{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:18px;align-items:start}
.isa-q{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px 20px;user-select:none;-webkit-user-select:none}
.isa-q .qn{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:14px}
.isa-q .qn .no{background:#2d5a3d;color:#fff;border-radius:999px;padding:4px 12px;font-weight:800}
.isa-q .qn .mkd{color:#6a1b9a;font-weight:700}
.isa-q .qt{font-size:19px;line-height:1.5;margin:12px 0 14px;font-weight:600}
.isa-opt{display:flex;gap:12px;align-items:center;width:100%;min-height:54px;text-align:left;font:inherit;font-size:17px;line-height:1.35;margin:9px 0;padding:11px 14px;border:2px solid var(--line);border-radius:14px;background:var(--bg);color:inherit;cursor:pointer;transition:border-color .15s,background .15s;-webkit-tap-highlight-color:transparent}
.isa-opt:hover{border-color:#7aa886}
.isa-opt .k{flex:none;width:32px;height:32px;border-radius:50%;border:2px solid #9aa59c;display:grid;place-items:center;font-weight:800;font-size:15px}
.isa-opt .t{flex:1}.isa-opt .ck{flex:none;font-weight:900;color:#2e7d32;opacity:0;font-size:20px}
.isa-opt.sel{border-color:#2e7d32;background:#2e7d321a}.isa-opt.sel .k{background:#2e7d32;border-color:#2e7d32;color:#fff}.isa-opt.sel .ck{opacity:1}
.isa-clr{background:none;border:0;color:#c62828;font:inherit;font-size:14px;font-weight:700;cursor:pointer;padding:4px 0;text-decoration:underline}
.isa-clr[disabled]{visibility:hidden}
.isa-nav{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:8px;margin-top:14px}
.isa-nav .btn{justify-content:center;padding:12px 10px}
.isa .btn.mk{background:none;border-color:#6a1b9a;color:#6a1b9a}.isa .btn.mk.on{background:#6a1b9a;color:#fff}
.isa-side{position:sticky;top:110px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px}
.isa-side summary{font-weight:800;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px}
.isa-side summary::-webkit-details-marker{display:none}.isa-side summary .arr{transition:transform .2s}.isa-side details[open] summary .arr{transform:rotate(180deg)}
.isa-pal{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-top:12px}
.isa-pal button{font:700 15px inherit;font-family:inherit;aspect-ratio:1;border-radius:10px;border:2px solid transparent;cursor:pointer;position:relative;padding:0}
.st-nv{background:#e7e3dc;color:#444}.st-na{background:#e53935;color:#fff}.st-an{background:#2e7d32;color:#fff}.st-mk{background:#6a1b9a;color:#fff}
.st-am{background:#6a1b9a;color:#fff}.st-am::after{content:'';position:absolute;right:3px;bottom:3px;width:9px;height:9px;border-radius:50%;background:#7cd67f;border:1.5px solid #fff}
.isa-pal button.cur{outline:3px solid #f59f00;outline-offset:1px}
.isa-leg{display:grid;grid-template-columns:auto 1fr auto;gap:6px 8px;align-items:center;font-size:13.5px;margin:12px 0}
.isa-leg i{width:18px;height:18px;border-radius:5px;display:inline-block;position:relative}
.isa-leg b{text-align:right}
.isa-modal{position:fixed;inset:0;background:#0008;display:grid;place-items:center;z-index:9999;padding:16px}
.isa-modal>div{background:var(--bg);color:inherit;border-radius:18px;padding:20px 22px;max-width:440px;width:100%}
.isa-toast{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:9998;font-weight:700;max-width:92vw;text-align:center}
body.isa-focus header.top,body.isa-focus footer,body.isa-focus #cpt-vc,body.isa-focus .bk-top{display:none!important}
.isa-cd{text-align:center;background:linear-gradient(135deg,#2d5a3d,#3f7a52);color:#fff;border-radius:20px;padding:20px 14px;margin:10px 0 14px}
.isa-cd .cdl{font-weight:700;opacity:.9}.isa-cd .cd{display:flex;justify-content:center;gap:10px;margin:12px 0;flex-wrap:wrap}
.isa-cd .cd span{background:#ffffff22;border-radius:14px;padding:10px 4px;min-width:72px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
.isa-cd .cd b{display:block;font:900 38px/1.1 ui-monospace,Consolas,monospace;letter-spacing:0;text-transform:none}
.isa-nm{margin:10px 0;padding:10px 12px;border:1.5px dashed var(--line);border-radius:10px;max-width:420px;box-sizing:border-box}
.isa-nm span{display:block;font-weight:700;margin-bottom:2px}.isa-nm b{font-weight:600;color:var(--muted,#777)}
.isa-nm.ok{border:1.5px solid #2e7d32;background:#2e7d3214}.isa-nm.ok b{color:#2e7d32;font-weight:800;font-size:17px}.isa-nm.ok b::before{content:'✓ '}
.isa-nm.bad{border-color:#c62828}.isa-nm.bad b{color:#c62828}
.isa-otp{margin:6px 0 4px}.isa-otpm{font-size:14.5px;margin:8px 0;max-width:460px}.isa-otpm.ok{color:#2e7d32;font-weight:700}.isa-otpm.err{color:#c62828;font-weight:700}
.isa-pc{display:block;margin-top:4px;font-size:14px;font-weight:700}.isa-pc.ok{color:#2e7d32}.isa-pc.bad{color:#c62828}
.isa-cl{margin:12px 0 0;font-size:14.5px}
.isa-kp .kuh{margin:22px 0 6px;color:#2d5a3d}
.isa-kp .kq{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin:12px 0}
.isa-kp .kh{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.isa-kp .kh .no{background:#2d5a3d;color:#fff;border-radius:999px;padding:3px 11px;font-weight:800;font-size:14px}
.isa-kp .kh .tg{font-size:13px;color:var(--muted,#777);font-weight:700}
.isa-kp .qt{font-size:18px;font-weight:700;line-height:1.45;margin:8px 0 10px}
.isa-kp .ko{display:flex;gap:10px;align-items:flex-start;padding:9px 12px;border:1.5px solid var(--line);border-radius:12px;margin:7px 0;background:var(--bg)}
.isa-kp .ko .k{flex:none;width:28px;height:28px;border-radius:50%;border:2px solid #9aa59c;display:grid;place-items:center;font-weight:800;font-size:14px}
.isa-kp .ko small{display:block;color:var(--muted,#666);font-size:14px;line-height:1.4;margin-top:2px}
.isa-kp .ko.ok{border-color:#2e7d32;background:#2e7d3214}.isa-kp .ko.ok .k{background:#2e7d32;border-color:#2e7d32;color:#fff}.isa-kp .ko.ok small{color:#1f5e24}
.isa-kp .ans{color:#2e7d32;font-weight:800;font-size:14px;margin-left:4px}.isa-kp .no2{color:#c62828;font-weight:800;margin-left:4px}
.isa-done{text-align:center;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:26px 20px;margin:10px auto;max-width:560px}
.isa-done .tick{width:74px;height:74px;border-radius:50%;background:#2e7d32;color:#fff;font-size:42px;display:grid;place-items:center;margin:0 auto 10px}
.isa-done h2{color:#2e7d32}
.isa-done .score{font-size:44px;font-weight:900;color:#2d5a3d;margin:8px 0 0}.isa-done .score small{font-size:20px;color:var(--muted,#777)}
.isa-done .meta{display:grid;grid-template-columns:auto auto;gap:4px 14px;justify-content:center;text-align:left;font-size:15px;margin:14px 0}
.isa-tab{width:100%;border-collapse:collapse;font-size:14px}.isa-tab th,.isa-tab td{border:1px solid var(--line);padding:6px 8px;text-align:left;vertical-align:top}
.isa-tab th{background:#2d5a3d;color:#fff;position:sticky;top:0}
.isa-key{counter-reset:k}.isa-key .kq{border-top:1px dashed var(--line);padding:10px 0}
.isa-key .kq ol{margin:.3em 0 .3em 1.2em;padding:0}.isa-key .kq li.c{color:#2e7d32;font-weight:800}
.isa-key small{color:var(--muted,#777)}
@media (max-width:820px){.isa{padding:10px 12px 96px}.isa-wrap{grid-template-columns:1fr;gap:10px}.isa-side{position:static;order:-1;padding:10px 12px;border-radius:14px}
 .isa-pal{grid-template-columns:repeat(10,1fr);gap:5px}.isa-pal button{font-size:13px;border-radius:8px}.isa-leg{grid-template-columns:auto 1fr auto auto 1fr auto;font-size:12.5px;margin:10px 0 0}
 #isaSub2{display:none}.isa-q{padding:14px}.isa-q .qt{font-size:17.5px}.isa-opt{font-size:16px}.isa-clock{font-size:19px;padding:7px 10px}
 .isa-top .btn{padding:8px 13px;font-size:14px}
 .isa-nav{position:fixed;left:0;right:0;bottom:0;z-index:40;background:var(--bg);border-top:1px solid var(--line);padding:10px 12px calc(10px + env(safe-area-inset-bottom));margin:0;box-shadow:0 -4px 14px #0002}}
`;
  document.head.appendChild(css);

  /* ---------- crypto ---------- */
  async function kdf(pw, salt) {
    const base = await S.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
    return S.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  }
  async function unseal(pw, box) {
    const pt = await S.decrypt({ name: 'AES-GCM', iv: ub(box.i) }, await kdf(pw, ub(box.s)), ub(box.c));
    return JSON.parse(td.decode(pt));
  }
  async function encFor(pubJwk, obj) {          // ECDH (P-256) + AES-GCM → only the teacher's private key can read it
    const pub = await S.importKey('jwk', pubJwk, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const eph = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveKey']);
    const key = await S.deriveKey({ name: 'ECDH', public: pub }, eph.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj))));
    const raw = new Uint8Array(await S.exportKey('raw', eph.publicKey));
    const all = new Uint8Array(raw.length + 12 + ct.length); all.set(raw); all.set(iv, raw.length); all.set(ct, raw.length + 12);
    return bu(all);
  }
  async function decFrom(privKey, s) {
    const all = ub(s), raw = all.slice(0, 65), iv = all.slice(65, 77), ct = all.slice(77);
    const pub = await S.importKey('raw', raw, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const key = await S.deriveKey({ name: 'ECDH', public: pub }, privKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    return JSON.parse(td.decode(await S.decrypt({ name: 'AES-GCM', iv }, key, ct)));
  }
  const sha = async s => [...new Uint8Array(await S.digest('SHA-256', te.encode(s)))].map(x => x.toString(16).padStart(2, '0')).join('');

  /* ---------- shared store (same free services as the feedback comments) ---------- */
  /* fetch with a time limit (slow mobile networks): a stuck request fails after `ms` and is retried by the caller */
  async function tfetch(url, opt = {}, ms = 20000) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
    try { return await fetch(url, Object.assign({ signal: ac.signal, cache: 'no-store' }, opt)); } finally { clearTimeout(t); }
  }
  const kvGet = async k => { const r = await tfetch(`${KV}/GetValue/${KVK}/${k}`); if (!r.ok) throw new Error('store'); return (await r.json()) || ''; };
  const kvSet = async (k, v) => { const r = await tfetch(`${KV}/UpdateValue/${KVK}/${k}/${v}`, { method: 'POST' }); if (!r.ok) throw new Error('store'); };
  async function kvWriteBig(k, v) {
    const parts = v.match(/.{1,200}/g);
    await Promise.all(parts.map((p, i) => kvSet(`${k}p${i}`, p)));   // parts in parallel: fewer round trips on slow networks
    await kvSet(k, 'P' + parts.length);
  }
  async function kvReadBig(k) {
    const v = await kvGet(k); if (!v) return '';
    if (!/^P\d+$/.test(v)) return v;
    const parts = await Promise.all([...Array(+v.slice(1)).keys()].map(i => kvGet(`${k}p${i}`)));
    return parts.some(x => !x) ? '' : parts.join('');
  }
  const counterHit = async () => { const r = await tfetch(`${CNT}/hit/${NS}/${EX}-n`); const n = Number((await r.json()).value); if (!n) throw new Error('count'); return n; };
  const counterGet = async () => { const r = await tfetch(`${CNT}/get/${NS}/${EX}-n`); if (r.status === 404) return 0; return Number((await r.json()).value) || 0; };

  /* ---------- paper ---------- */
  let DATA = null;
  async function loadData() {            // small file (~15 KB); retried up to 4 times on a weak network
    if (DATA) return DATA;
    for (let k = 0; ; k++) {
      try { const r = await tfetch(FILE, { cache: 'default' }, 25000); if (!r.ok) throw 0; return DATA = await r.json(); }
      catch (e) { if (k >= 3) throw e; await new Promise(r => setTimeout(r, 2000 * (k + 1))); }
    }
  }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Version pattern: 256 twenty-bit code words, any two of which differ in at least 8 positions.
     Student number n (from registration) picks a different word, so any two of the first 256 students
     differ in at least 8 of the 20 questions (40 %). Question order and option order are shuffled per student. */
  const CODE = [0,255,3855,4080,13107,13260,15420,15555,21845,21930,23130,23205,26214,26265,26985,27030,38505,38550,39270,39321,42330,42405,43605,43690,49980,50115,52275,52428,61455,61680,65280,65535,197462,197545,199769,199846,208997,209050,212842,212885,218627,218876,219404,219635,222512,222671,223807,223936,234815,234944,236080,236239,239116,239347,239875,240124,245866,245909,249701,249754,258905,258982,261206,261289,329059,329116,330348,330387,341584,341679,342367,342432,348214,348361,352057,352198,353029,353274,355338,355573,365322,365557,367621,367866,368697,368838,372534,372681,378463,378528,379216,379311,390508,390547,391779,391836,394805,394954,395578,395717,406790,407033,408073,408310,414560,414623,416879,416912,417875,417964,421724,421795,430172,430243,434003,434092,435055,435088,437344,437407,443657,443894,444934,445177,456250,456389,457013,457162,591418,591557,592181,592330,603401,603638,604678,604921,611183,611216,613472,613535,614492,614563,618323,618412,626771,626860,630620,630691,631648,631711,633967,634000,640262,640505,641545,641782,652853,653002,653626,653765,656748,656787,658019,658076,669279,669344,670032,670127,675897,676038,679734,679881,680714,680949,683013,683258,692997,693242,695306,695541,696374,696521,700217,700358,706128,706223,706911,706976,718179,718236,719468,719507,787289,787366,789590,789673,798826,798869,802661,802714,808460,808691,809219,809468,812351,812480,813616,813775,824624,824783,825919,826048,828931,829180,829708,829939,835685,835738,839530,839573,848726,848809,851033,851110,983055,983280,986880,987135,996156,996291,998451,998604,1004890,1004965,1006165,1006250,1009257,1009302,1010022,1010073,1021542,1021593,1022313,1022358,1025365,1025450,1026650,1026725,1033011,1033164,1035324,1035459,1044480,1044735,1048335,1048560];
  function makePaper(hash, nSlots, n) {
    const r = rng((parseInt(hash.slice(0, 8), 16) ^ Math.imul(n || 0, 2654435761)) >>> 0);
    const w = n ? CODE[((n - 1) * 167 + 31) % 256] ^ 0x5A3C9 : null;
    const order = shuffle([...Array(nSlots).keys()], r);
    return order.map(s => ({ s, v: w == null ? (r() < 0.5 ? 0 : 1) : (w >> s) & 1, p: shuffle([0, 1, 2, 3], r) }));   // p[displayed] = original option index
  }
  const scoreOf = (bank, paper, ans) => paper.reduce((t, x) => t + (ans[x.s] != null && ans[x.s] === bank[x.s][x.v].a ? 1 : 0), 0);

  /* ---------- state ---------- */
  let ST = null, BANK = null, timer = null, saveT = null, mode = 'exam', toastT = null;
  const key = () => mode == 'test' ? EX + '_test' : EX + '_st';
  const persist = () => ST && LS.set(key(), ST);
  const minutes = () => ST && ST.min || CFG().minutes;
  const deadline = () => ST.start + minutes() * 60000;
  function toast(t, ms = 3500) { let d = $('.isa-toast'); if (!d) { d = document.createElement('div'); d.className = 'isa-toast'; document.body.appendChild(d); } d.textContent = t; d.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => d.hidden = true, ms); }
  const root = () => document.getElementById('isa-root');

  function windowState() {
    const c = CFG(), now = Date.now();
    if (!c.open) return 'closed';
    if (c.from && now < Date.parse(c.from)) return 'early';
    if (c.to && now > Date.parse(c.to)) return 'closed';
    return 'open';
  }

  /* ---------- countdown (before the exam opens / until starting closes) ---------- */
  function cdRun(at, done, sel = '#isaCd') {
    const step = () => {
      const el = $(sel); if (!el) return clearInterval(timer);
      const s = Math.max(0, Math.ceil((at - Date.now()) / 1000));
      const d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60, P = n => String(n).padStart(2, '0');
      el.innerHTML = sel == '#isaCd'
        ? (d ? `<span><b>${d}</b>day${d > 1 ? 's' : ''}</span>` : '') + `<span><b>${P(h)}</b>hours</span><span><b>${P(m)}</b>min</span><span><b>${P(x)}</b>sec</span>`
        : (d ? d + ' d ' : '') + `${P(h)}:${P(m)}:${P(x)}`;
      if (!s) { clearInterval(timer); done(); }
    };
    clearInterval(timer); step(); timer = setInterval(step, 1000);
  }

  /* ---------- pages ---------- */
  async function pISA() {
    clearInterval(timer); document.body.classList.remove('isa-focus');
    const parts = location.hash.slice(1).split('/');
    mode = parts[1] == 'test' ? 'test' : parts[1] == 'results' ? 'results' : parts[1] == 'result' ? 'public' : 'exam';
    const R = root(); if (!R) return;
    if (mode == 'results') return results(R);
    if (mode == 'exam' && CFG().review) return keyPage(R);
    if (mode == 'public') return publicResult(R);
    ST = LS.get(key());
    if (ST && ST.done) { if (mode == 'test') { LS.del(key()); ST = null; } else return finished(R); }
    if (ST && ST.paper) { try { await loadData(); BANK = await unseal(ST.code, DATA.bank); return exam(R); } catch (e) { LS.del(key()); ST = null; } }
    if (mode == 'exam' && windowState() != 'open') {
      const w = windowState(), c = CFG();
      R.innerHTML = `<div class="isa"><h2>Internal Assessment (ISA-II)</h2>${CFG().label ? `<p><b>${E(CFG().label)}</b></p>` : ''}${w == 'early' ? `<div class="isa-cd"><div class="cdl">The ISA-II starts in</div><div class="cd" id="isaCd"></div><div class="cdl">${E(fmtD(Date.parse(c.from)))} (IST)</div></div>` : ''}<div class="card">${w == 'early' ? `<p>You can <b>keep this page open</b> – the Start form appears here automatically when the countdown ends.</p>${c.to ? `<p>You can start it until <b>${E(fmtD(Date.parse(c.to)))}</b>; you get <b>${c.minutes} minutes</b> from your start.</p>` : ''}` : `<p>${c.to && Date.now() > Date.parse(c.to) ? `The time to start the ISA-II ended at <b>${E(fmtD(Date.parse(c.to)))}</b>.` : 'The ISA-II is <b>not open</b> at present.'}</p><p class="muted">Your teacher will tell you when to start.</p>`}</div></div>`;
      if (w == 'early') cdRun(Date.parse(c.from), () => pISA());
      else publicResult(R, true);
      return;
    }
    startForm(R);
  }

  function startForm(R) {
    const test = mode == 'test', tm = test && +location.hash.split('/')[2] || CFG().minutes;
    R.innerHTML = `<div class="isa">${test ? `<div class="isa-test">TEST MODE – for the teacher. Nothing is saved; timer ${tm} min.${tm == CFG().minutes ? ' (Add /2 to the link for a 2-minute test.)' : ''}</div>` : ''}
<div class="isa-hero"><h2>Internal Assessment (ISA-II)</h2><p>26AE021104 Crop Production Technologies · Unit II and Unit III (Lectures 11–24)</p>${CFG().label ? `<p style="margin-top:6px"><b>${E(CFG().label)}</b></p>` : ''}
<div class="chips"><span>📝 20 MCQs</span><span>✅ 20 marks</span><span>⏱ ${tm} minutes</span><span>🚫 No negative marking</span></div></div>
<div class="card"><b>Instructions</b><ul class="rules">
<li><b>20 multiple-choice questions, 1 mark each.</b> No negative marking.</li>
<li>Time: <b>${tm} minutes</b>, counted from the moment <b>you</b> press Start. The paper is <b>submitted automatically</b> when your time ends.</li>
<li>You may submit earlier with the <b>Submit</b> button.</li>
<li>Every student gets a <b>different paper</b> (different versions, order and options).</li>
<li>Use the question panel to move between questions. <b>Green</b> = answered, <b>red</b> = not answered, <b>purple</b> = marked for review, <b>grey</b> = not visited.</li>
<li><b>Do not leave this page</b> (no other app, tab, call or screen lock). The 1st and 2nd time you leave, you get a warning. <b>The 3rd time, your paper is submitted automatically.</b></li>
<li>If the page closes by mistake, open it again on the <b>same phone</b> and enter the same Roll No and PRN – your time keeps running (this also counts as leaving the page).</li>
<li>Enter your <b>Roll No</b> (your name appears), and your <b>13-digit PRN</b>. You can attempt the ISA-II only <b>once</b>.</li>
<li><b>Weak internet?</b> Once the paper opens, it works even if the network drops. Your answers stay on the phone and are sent when the network returns – just keep the page open.</li></ul></div>
<div class="card"><label class="f"><span>1. Roll No</span><input type="text" id="isaRoll" autocomplete="off" maxlength="2" inputmode="numeric" pattern="[0-9]*" placeholder="e.g. 7" style="max-width:140px"></label>
<div class="isa-nm" id="isaNmBox"><span>2. Name</span><b id="isaName">Enter your Roll No – your name appears here</b></div>
<label class="f"><span>3. PRN (13 digits)</span><input type="text" id="isaPrn" autocomplete="off" maxlength="13" inputmode="numeric" pattern="[0-9]*" placeholder="13-digit PRN"><small class="isa-pc" id="isaPrnC"></small></label>
${CFG().otp ? `<label class="f"><span>4. Email ID</span><input type="email" id="isaMail" autocomplete="email" maxlength="80" inputmode="email" placeholder="e.g. yourname@gmail.com"></label><div class="isa-otp"><button class="btn ghost" id="isaSend" type="button">✉ Send code to my email</button><div id="isaOtpMsg" class="isa-otpm"></div>
<label class="f" id="isaCodeL" hidden><span>5. Code from your email (6 digits)</span><input type="text" id="isaCode" autocomplete="one-time-code" maxlength="6" inputmode="numeric" pattern="[0-9]*" placeholder="6-digit code" style="max-width:200px;letter-spacing:4px;font-weight:800"></label></div>` : ''}
<label style="display:flex;gap:8px;align-items:flex-start;margin:12px 0"><input type="checkbox" id="isaAgree"> <span>I have read the instructions and will not use any unfair means.</span></label>
<div class="err" id="isaErr"></div><button class="btn" id="isaStart">Start the ISA-II</button>${!test && CFG().to ? `<p class="isa-cl">⏳ Start closes in <b id="isaCd2"></b> (at ${E(fmtHM(Date.parse(CFG().to)))})</p>` : ''}</div></div>`;
    $('#isaStart').onclick = () => begin(tm);
    if (CFG().otp) $('#isaSend').onclick = sendCode;
    $('#isaPrn').oninput = e => {
      const v = e.target.value = e.target.value.replace(/\D/g, ''), c = $('#isaPrnC');
      c.className = 'isa-pc' + (v.length == 13 ? ' ok' : v ? ' bad' : '');
      c.textContent = v.length == 13 ? '✓ PRN has 13 digits' : v ? `${v.length} of 13 digits` : '';
    };
    $('#isaRoll').oninput = e => {
      const v = e.target.value = e.target.value.replace(/\D/g, ''), nm = ROSTER[+v], box = $('#isaNmBox');
      box.className = 'isa-nm' + (nm ? ' ok' : v ? ' bad' : '');
      $('#isaName').textContent = nm || (v ? 'Roll No ' + v + ' is not in the class list – check it' : 'Enter your Roll No – your name appears here');
    };
    if (!test && CFG().to) cdRun(Date.parse(CFG().to), () => { if (!ST) pISA(); }, '#isaCd2');
  }

  /* ---------- email code (CPT_ISA.otp = Google Apps Script web-app URL, run from the teacher's Google account) ---------- */
  const mailOk = m => /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(m);
  const otpCall = async q => (await tfetch(CFG().otp + '?' + new URLSearchParams(q), {}, 30000)).json();
  async function sendCode() {
    const roll = +$('#isaRoll').value, mail = $('#isaMail').value.trim().toLowerCase(), b = $('#isaSend'), msg = $('#isaOtpMsg');
    const say = (t, ok) => { msg.className = 'isa-otpm ' + (ok ? 'ok' : 'err'); msg.textContent = t; };
    if (!ROSTER[roll]) return say('First enter a correct Roll No.');
    if (!mailOk(mail)) return say('First enter a valid email ID.');
    b.disabled = true; b.textContent = 'Sending…'; say('', 1);
    try {
      const r = await otpCall({ a: 'send', roll, email: mail, name: ROSTER[roll] });
      if (!r.ok) throw new Error(r.msg || '');
      say(`✓ Code sent to ${mail}. Open your email (check Spam too), then type the 6-digit code below. It is valid for 15 minutes.`, 1);
      $('#isaCodeL').hidden = false; $('#isaCode').focus();
      let w = 60; const t = setInterval(() => { if (!document.body.contains(b)) return clearInterval(t); b.textContent = `Send again (${--w} s)`; if (w <= 0) { clearInterval(t); b.disabled = false; b.textContent = '✉ Send the code again'; } }, 1000);
    } catch (e) {
      b.disabled = false; b.textContent = '✉ Send code to my email';
      say(e.message == 'wait' ? 'A code was just sent. Wait one minute before asking again.' : e.message == 'roll' ? 'This Roll No has already received a code on another email. Contact the teacher.' : 'Could not send the code. Check your internet and try again.');
    }
  }

  async function begin(tm) {
    const roll = +$('#isaRoll').value, name = ROSTER[roll] || '', mail = ($('#isaMail')?.value || '').trim().toLowerCase(), prn = $('#isaPrn').value.trim().toUpperCase().replace(/\s+/g, ''), code = BK;
    const err = t => { $('#isaErr').textContent = t; b.disabled = false; b.textContent = 'Start the ISA-II'; }, b = $('#isaStart');
    if (!name) return err('Please enter a correct Roll No – your name must appear.');
    const allow = CFG().allow;
    if (mode == 'exam' && Array.isArray(allow) && allow.length && !allow.includes(roll)) return err(`This ISA-II is open only for Roll No ${allow.join(' and ')}.`);
    if (!/^\d{13}$/.test(prn)) return err('PRN must be exactly 13 digits (numbers only).');
    if (CFG().otp && !mailOk(mail)) return err('Please enter a valid email ID (e.g. yourname@gmail.com).');
    const otp = CFG().otp ? ($('#isaCode')?.value || '').trim() : '';
    if (CFG().otp && !/^\d{6}$/.test(otp)) return err('Press “Send code to my email” and type the 6-digit code from your email.');
    if (!$('#isaAgree').checked) return err('Please tick the declaration.');
    b.disabled = true;
    if (CFG().otp) {
      b.textContent = 'Checking code…';
      try { const r = await otpCall({ a: 'check', roll, email: mail, code: otp }); if (!r.ok) return err(r.msg == 'tries' ? 'Too many wrong codes. Press “Send the code again” for a new code.' : 'Wrong or expired code. Check the latest email, or send the code again.'); }
      catch (e) { return err('Could not check the code. Check your internet and try again.'); }
    }
    b.textContent = 'Opening…';
    try { await loadData(); } catch (e) { return err('Could not load the paper. Check your internet and try again.'); }
    try { BANK = await unseal(code, DATA.bank); } catch (e) { return err('Could not open the paper. Please refresh the page and try again.'); }
    const h = (await sha(EX + ':' + prn)).slice(0, 16);
    ST = { name, roll, mail, ev: !!CFG().otp, prn, h, code, min: tm, start: Date.now(), n: null, ans: {}, mk: {}, seen: {}, cur: 0, sw: 0, done: false, saved: false, test: mode == 'test' };
    if (mode == 'exam') {
      b.textContent = 'Registering…';
      try {
        const rv = await kvGet(EX + 'L' + roll);     // one Roll No = one PRN (key letter L: the store ignores letter case, so 'R' clashed with the 'r' answer records)
        if (rv && rv !== h) { ST = null; return err(`Roll No ${roll} has already been used with another PRN. Contact the teacher.`); }
        const v = await kvGet(EX + 't' + h);
        if (!rv) await kvSet(EX + 'L' + roll, h);
        if (/^D/.test(v)) { ST = null; return err('This PRN has already submitted the ISA-II. Contact the teacher if this is a mistake.'); }
        const m = /^(\d+)-(\d+)$/.exec(v || '');
        if (m) { ST.start = +m[1]; ST.n = +m[2]; toast('Resuming your attempt – the timer started at ' + fmtT(ST.start)); }
        else { ST.n = await counterHit(); await kvSet(EX + 't' + h, `${ST.start}-${ST.n}`); }
      } catch (e) { ST.n = null; }   // offline: start anyway, register while saving
      if (Date.now() >= deadline()) { ST.paper = makePaper(h, BANK.length, ST.n); persist(); return submit(true); }
    }
    ST.paper = makePaper(h, BANK.length, mode == 'test' ? 1 + Math.floor(Math.random() * 256) : ST.n);
    persist(); save(false); exam(root());
  }

  /* ---------- exam screen ---------- */
  function exam(R) {
    const wide = matchMedia('(min-width:821px)').matches; document.body.classList.add('isa-focus'); scrollTo(0, 0);
    R.innerHTML = `<div class="isa">${ST.test ? '<div class="isa-test">TEST MODE – nothing is saved</div>' : ''}
<div class="isa-top"><div class="row"><div class="who"><b>${E(ST.name)}</b>PRN ${E(ST.prn)} · ends ${fmtHM(deadline())}</div>
<div class="right"><div class="isa-clock" id="isaClock" title="Time left">⏱ --:--</div><button class="btn warn" id="isaSub">Submit</button></div></div>
<div class="isa-bar"><i id="isaBar"></i></div><div class="isa-net" id="isaNet"></div></div>
<div class="isa-wrap"><div class="isa-q" id="isaQ"></div>
<aside class="isa-side"><details id="isaDet" ${wide ? 'open' : ''}><summary><span id="isaSum">Questions</span><span class="arr">▾</span></summary>
<div class="isa-pal" id="isaPal"></div><div class="isa-leg" id="isaLeg"></div>
<button class="btn warn" style="width:100%;justify-content:center" id="isaSub2">Submit ISA-II</button></details></aside></div></div>`;
    $('#isaSub').onclick = $('#isaSub2').onclick = confirmSubmit;
    $('#isaPal').onclick = e => { const b = e.target.closest('button[data-i]'); if (b) go(+b.dataset.i); };
    $('#isaQ').addEventListener('contextmenu', e => e.preventDefault());
    $('#isaQ').addEventListener('copy', e => e.preventDefault());
    go(ST.cur || 0); tick(); net(); clearInterval(timer); timer = setInterval(tick, 500);
  }
  function net() {                       // connection + save status line
    const d = $('#isaNet'); if (!d || !ST) return;
    const on = navigator.onLine !== false;
    d.className = 'isa-net' + (on ? '' : ' off');
    d.innerHTML = on ? ST.test ? '<i></i> Online · test mode, answers are not sent' : `<i></i> Online${ST.lastSave ? ' · answers saved at ' + fmtHM(ST.lastSave) : ''}`
      : '<i></i> No internet – keep writing. Answers are kept on this phone and sent when the network returns.';
  }
  function status(i) {
    const s = ST.paper[i].s, a = ST.ans[s] != null, m = ST.mk[s];
    return m && a ? 'am' : m ? 'mk' : a ? 'an' : ST.seen[s] ? 'na' : 'nv';
  }
  function palette() {
    const P = $('#isaPal'); if (!P) return;
    P.innerHTML = ST.paper.map((x, i) => `<button data-i="${i}" class="st-${status(i)}${i == ST.cur ? ' cur' : ''}" title="Question ${i + 1}">${i + 1}</button>`).join('');
    const c = { an: 0, na: 0, nv: 0, mk: 0, am: 0 }; ST.paper.forEach((x, i) => c[status(i)]++);
    const done = c.an + c.am, n = ST.paper.length;
    $('#isaSum').innerHTML = `Questions · attempted <b>${done}/${n}</b>`; $('#isaBar').style.width = (100 * done / n) + '%';
    $('#isaLeg').innerHTML = [['an', 'Answered', c.an], ['na', 'Not answered', c.na], ['nv', 'Not visited', c.nv], ['mk', 'Marked for review', c.mk], ['am', 'Answered + marked', c.am]]
      .map(([k, t, n]) => `<i class="st-${k}"></i><span>${t}</span><b>${n}</b>`).join('') + `<span></span><span><b>Attempted</b></span><b>${c.an + c.am} / ${ST.paper.length}</b>`;
  }
  function go(i) {
    i = Math.max(0, Math.min(ST.paper.length - 1, i)); if (i != ST.cur) scrollTo(0, 0); ST.cur = i;
    const x = ST.paper[i], q = BANK[x.s][x.v]; ST.seen[x.s] = 1; persist();
    const sel = ST.ans[x.s];
    $('#isaQ').innerHTML = `<div class="qn"><span class="no">Question ${i + 1} / ${ST.paper.length}</span><span class="mkd">${ST.mk[x.s] ? '★ Marked for review' : ''}</span><span class="muted">1 mark</span></div>
<div class="qt">${E(q.q)}</div>
${x.p.map((o, d) => `<button class="isa-opt${sel === o ? ' sel' : ''}" data-o="${o}"><span class="k">${'ABCD'[d]}</span><span class="t">${E(q.o[o])}</span><span class="ck">✓</span></button>`).join('')}
<button class="isa-clr" id="isaClr" ${sel == null ? 'disabled' : ''}>✕ Clear my answer</button>
<div class="isa-nav"><button class="btn ghost" id="isaPrev" ${i == 0 ? 'disabled' : ''}>‹ Prev</button>
<button class="btn mk${ST.mk[x.s] ? ' on' : ''}" id="isaMk">★ ${ST.mk[x.s] ? 'Marked' : 'Review'}</button>
<button class="btn" id="isaNext">${i == ST.paper.length - 1 ? 'Save &amp; Finish ✓' : 'Save &amp; Next ›'}</button></div>`;
    $('#isaQ').querySelectorAll('.isa-opt').forEach(b => b.onclick = () => { ST.ans[x.s] = +b.dataset.o; persist(); queueSave(); go(i); });
    $('#isaPrev').onclick = () => go(i - 1);
    $('#isaNext').onclick = () => i == ST.paper.length - 1 ? confirmSubmit() : go(i + 1);
    $('#isaClr').onclick = () => { delete ST.ans[x.s]; persist(); queueSave(); go(i); };
    $('#isaMk').onclick = () => { ST.mk[x.s] = ST.mk[x.s] ? 0 : 1; persist(); go(i); };
    palette();
  }
  let warned5 = false, warned1 = false;
  function tick() {
    if (!ST || ST.done) return clearInterval(timer);
    const left = deadline() - Date.now(), c = $('#isaClock');
    if (left <= 0) { clearInterval(timer); return submit(true); }
    if (!c) return;
    const s = Math.ceil(left / 1000); c.textContent = `⏱ ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    c.classList.toggle('low', left < 120000);
    if (left < 300000 && !warned5) { warned5 = true; toast('5 minutes left'); }
    if (left < 60000 && !warned1) { warned1 = true; toast('1 minute left – the paper will be submitted automatically'); }
  }
  function confirmSubmit() {
    const n = ST.paper.length, a = ST.paper.filter(x => ST.ans[x.s] != null).length, m = ST.paper.filter(x => ST.mk[x.s]).length;
    const d = document.createElement('div'); d.className = 'isa-modal';
    d.innerHTML = `<div><h3 style="margin-top:0">Submit the ISA-II?</h3><p>Answered: <b>${a}</b> / ${n}<br>Not answered: <b>${n - a}</b><br>Marked for review: <b>${m}</b></p>
<p class="muted">After submitting you cannot change your answers.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn warn" data-y>Yes, submit</button><button class="btn ghost" data-n>Back to questions</button></div></div>`;
    document.body.appendChild(d);
    d.onclick = e => { if (e.target.closest('[data-y]')) { d.remove(); submit(false); } else if (e.target.closest('[data-n]') || e.target == d) d.remove(); };
  }

  /* ---------- saving ---------- */
  function record(final, auto) {
    return { e: EX, nm: ST.name, r: ST.roll, m: ST.mail, v: ST.ev ? 1 : 0, p: ST.prn, st: ST.start, en: final ? ST.end : 0, f: final ? (auto == 'switch' ? 3 : auto ? 2 : 1) : 0, sw: ST.sw, t: Date.now(),
      a: ST.paper.map(x => [x.s, x.v, ST.ans[x.s] ?? -1]) };
  }
  function queueSave() { clearTimeout(saveT); saveT = setTimeout(() => save(false), 20000); }   // batched: one save per 20 s of changes (light on slow networks)
  let saving = false;
  async function save(final) {
    if (!ST || ST.test || saving) return final ? false : undefined;
    saving = true;
    try {
      if (ST.n == null) { ST.n = await counterHit(); await kvSet(EX + 't' + ST.h, `${ST.start}-${ST.n}`); persist(); }
      await kvWriteBig(EX + 'r' + ST.n, await encFor(DATA.pub, record(final || ST.done, ST.auto)));
      if (final || ST.done) { await kvSet(EX + 't' + ST.h, 'D' + ST.n); ST.saved = true; }
      ST.lastSave = Date.now(); persist(); saving = false; net(); return true;
    } catch (e) { saving = false; if (!final) { clearTimeout(saveT); saveT = setTimeout(() => save(false), 30000); } return false; }
  }
  async function submit(auto) {
    if (!ST || ST.done) return;
    clearInterval(timer); clearTimeout(saveT);
    ST.done = true; ST.auto = auto || false; ST.end = Math.min(Date.now(), deadline()); ST.score = scoreOf(BANK, ST.paper, ST.ans);
    persist();
    document.body.classList.remove('isa-focus'); finished(root(), auto);
  }
  async function finished(R, auto) {
    if (!R) return;
    if (!BANK && ST.code) { try { await loadData(); BANK = await unseal(ST.code, DATA.bank); } catch (e) {} }
    const show = CFG().showScore || ST.test;
    const draw = () => {
      R.innerHTML = `<div class="isa">${ST.test ? '<div class="isa-test">TEST MODE – nothing was saved</div>' : ''}<div class="isa-done"><div class="tick">✓</div>
<h2>🎉 Congratulations!<br>Your ISA-II paper is submitted.</h2>
${ST.auto == 'switch' ? '<p class="err">You left the exam page 3 times, so your paper was submitted automatically.</p>' : ST.auto ? '<p><b>Your time was over, so the paper was submitted automatically.</b></p>' : ''}
${show ? `<div class="muted">Marks scored</div><div class="score">${ST.score} <small>/ ${ST.paper.length}</small></div>` : ''}
<div class="meta"><span>Roll No</span><b>${E(ST.roll ?? '')}</b><span>Name</span><b>${E(ST.name)}</b><span>PRN</span><b>${E(ST.prn)}</b>${ST.mail ? `<span>Email</span><b style="word-break:break-all">${E(ST.mail)}</b>` : ''}<span>Attempted</span><b>${ST.paper.filter(x => ST.ans[x.s] != null).length} / ${ST.paper.length}</b>
<span>Time</span><b>${fmtHM(ST.start)} – ${fmtHM(ST.end)} (${Math.max(1, Math.round((ST.end - ST.start) / 60000))} min)</b></div>
<p id="isaSaved">${ST.test ? 'Test mode – not saved.' : ST.saved ? '<span class="ok">✓ Saved for the teacher. You may close this page.</span>' : `<span class="err">⏳ Sending to the teacher… ${navigator.onLine === false ? 'No internet now – it will be sent automatically when the network returns.' : ''} Keep this page open until it says “Saved”.</span>`}</p>
${ST.test ? '' : '<p><a class="btn ghost" href="#isa/result">Class result</a></p>'}
</div></div>`;
    };
    draw();
    if (!ST.test && !ST.saved) {
      for (let k = 0; k < 120 && ST && !ST.saved; k++) {          // keep trying for ~30 min; wakes early when the network returns
        if (await save(true)) break; if (root() && ST) draw();
        await new Promise(r => { const t = setTimeout(r, Math.min(5000 * (k + 1), 20000)); addEventListener('online', () => { clearTimeout(t); r(); }, { once: true }); });
      }
      if (root() && ST) draw();
    }
  }

  /* ---------- answer key / review ---------- */
  function keyHtml(bank, paper, ans) {
    const items = paper ? paper.map(x => ({ q: bank[x.s][x.v], my: ans[x.s] })) : bank.flatMap((sl, s) => sl.map((q, v) => ({ q, tag: `Q${s + 1}${'ab'[v]}` })));
    return `<div class="isa-key">${items.map((it, i) => `<div class="kq"><small>${it.tag || 'Q' + (i + 1)} · ${E(it.q.t)}</small><div><b>${E(it.q.q)}</b></div>
<ol type="A">${it.q.o.map((o, k) => `<li class="${k == it.q.a ? 'c' : ''}">${E(o)}${k == it.q.a ? ' ✔' : ''}${it.my === k && k != it.q.a ? ' ✘ (your answer)' : ''}</li>`).join('')}</ol>
${paper ? `<div>${it.my == null ? '<b style="color:#c62828">Not answered</b>' : it.my == it.q.a ? '<b class="ok">Correct</b>' : '<b style="color:#c62828">Wrong</b>'}</div>` : ''}<small>${E(it.q.e)}</small></div>`).join('')}</div>`;
  }
  async function review(R) {
    R.innerHTML = '<div class="isa"><p>Loading…</p></div>';
    try { await loadData(); const bank = await unseal(String(CFG().review).toUpperCase(), DATA.bank);
      R.innerHTML = `<div class="isa"><h2>ISA-II – questions with answers</h2><p class="muted">Unit II and Unit III (Lectures 11–24). Every question had two versions (a and b); each student received one of them.</p><div class="card">${keyHtml(bank)}</div></div>`;
    } catch (e) { R.innerHTML = '<div class="isa"><p>The answers are not available yet.</p></div>'; }
  }

  /* ---------- class result without password (signed by the teacher's key, so nobody else can publish or change it) ---------- */
  const PUB = EX + 'pub', SIG = { name: 'ECDSA', hash: 'SHA-256' }, CRV = { name: 'ECDSA', namedCurve: 'P-256' };
  async function publish(jwk, obj) {
    const { kty, crv, x, y, d } = jwk, k = await S.importKey('jwk', { kty, crv, x, y, d }, CRV, false, ['sign']);
    const body = bu(te.encode(JSON.stringify(obj)));
    await kvWriteBig(PUB, body + '_-_' + bu(await S.sign(SIG, k, te.encode(body))));
    const back = await published(); if (!back || back.t !== obj.t) throw new Error('store');
  }
  async function published() {           // → {t, of, rows:[[roll, marks], …]} or null when nothing is published
    const v = await kvReadBig(PUB); if (!v) return null;
    await loadData();
    const c = v.length - 89, body = v.slice(0, c); if (c < 1 || v.slice(c, c + 3) != '_-_') return null;   // signature = 64 bytes = 86 letters
    const { kty, crv, x, y } = DATA.pub, k = await S.importKey('jwk', { kty, crv, x, y }, CRV, false, ['verify']);
    if (!await S.verify(SIG, k, ub(v.slice(c + 3)), te.encode(body))) return null;
    return JSON.parse(td.decode(ub(body)));
  }
  async function publicResult(R, quiet) {  // quiet: keep the page as it is when no result is published
    const box = t => `<div class="isa"><h2>ISA-II result</h2><div class="card">${t}</div></div>`, at = location.hash;
    if (!quiet) R.innerHTML = box('<p>Loading the result…</p>');
    let d = null, bad = false; try { d = await published(); } catch (e) { bad = true; }
    if (location.hash != at || root() !== R) return;
    if (!d || d.off) { if (!quiet) R.innerHTML = box(bad ? '<p class="err">Could not load the result. Check your internet and refresh the page.</p>' : '<p>The result is not published yet.</p>'); return; }
    R.innerHTML = box(`<p>Crop Production Technologies (26AE021104) · <b>${d.rows.length}</b> students · marks out of <b>${d.of}</b><br><span class="muted">Published ${E(fmtD(d.t))}</span></p>
<table class="isa-tab" style="max-width:420px;font-size:17px"><thead><tr><th style="top:auto;position:static">Roll No</th><th style="top:auto;position:static">Marks / ${d.of}</th></tr></thead><tbody>
${d.rows.map(([r, m]) => `<tr><td>${E(r)}</td><td><b>${E(m)}</b></td></tr>`).join('')}</tbody></table>`);
  }
  async function pubPanel(T, rows, nS, N, got) {      // on the teacher page
    const P = $('#isaPub'); if (!P) return;
    const ok = rows.filter(r => r.r), busy = rows.filter(r => r.stat == 'Writing now…').length;
    let cur = null, unk = false; try { cur = await published(); } catch (e) { unk = true; }
    const live = cur && !cur.off;
    P.innerHTML = `<h3 style="margin-top:0">Result for students (no password)</h3>
<p>${unk ? 'Could not check whether a result is published.' : live ? `<span class="ok">✓ Published ${E(fmtD(cur.t))}</span> · ${cur.rows.length} students · <a href="#isa/result">open the result page</a>` : 'Not published yet.'}</p>
<p class="muted">Students see only Roll No and marks. Names, PRN, email and answers stay private.</p>
${busy ? `<p class="err">${busy} student(s) are still writing. Press Refresh after they finish.</p>` : ''}${got < N ? `<p class="err">${N - got} of ${N} registered attempts could not be read. Press Refresh, and check the table for missing students before publishing.</p>` : ''}
<p><button class="btn" id="isaPubY" ${busy || !ok.length ? 'disabled' : ''}>${live ? 'Publish again with the latest marks' : `Publish result of ${ok.length} students`}</button>${live ? ' <button class="btn ghost" id="isaPubN">Remove the published result</button>' : ''}</p><div class="err" id="isaPubE"></div>`;
    const run = (b, obj) => async () => { b.disabled = true; b.textContent = 'Saving…';
      try { await publish(T.priv, obj()); await pubPanel(T, rows, nS, N, got); }
      catch (e) { b.disabled = false; b.textContent = 'Try again'; $('#isaPubE').textContent = 'Could not save. Check the internet and try again.'; } };
    const y = $('#isaPubY'), n = $('#isaPubN');
    y.onclick = run(y, () => ({ t: Date.now(), of: nS, rows: ok.map(r => [r.r, r.score]) }));
    if (n) n.onclick = run(n, () => ({ t: Date.now(), off: 1 }));
  }

  /* ---------- teacher: results ---------- */
  function results(R) {
    R.innerHTML = `<div class="isa"><h2>ISA-II results (teacher)</h2><div class="card"><label class="f"><span>Teacher password</span><input type="password" id="isaTp" autocomplete="off"></label>
<div class="err" id="isaTe"></div><button class="btn" id="isaTg">Open results</button></div><div id="isaRes"></div></div>`;
    $('#isaTg').onclick = async () => {
      const b = $('#isaTg'); b.disabled = true; b.textContent = 'Opening…'; $('#isaTe').textContent = '';
      let T, bank, priv;
      try { await loadData(); T = await unseal($('#isaTp').value.trim(), DATA.teacher); bank = await unseal(T.code, DATA.bank);
        priv = await S.importKey('jwk', T.priv, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']); }
      catch (e) { $('#isaTe').textContent = 'Wrong password.'; b.disabled = false; b.textContent = 'Open results'; return; }
      b.textContent = 'Loading answers…';
      let N = 0; try { N = await counterGet(); } catch (e) { $('#isaTe').textContent = 'Could not reach the result store. Check the internet and try again.'; }
      const recs = (await Promise.all([...Array(N).keys()].map(async i => { try { const v = await kvReadBig(EX + 'r' + (i + 1)); return v ? Object.assign(await decFrom(priv, v), { n: i + 1 }) : null; } catch (e) { return null; } }))).filter(Boolean);
      const now = Date.now(), lim = CFG().minutes * 60000, byP = {};
      for (const r of recs) {
        r.score = r.a.reduce((t, [s, v, c]) => t + (c >= 0 && c === bank[s][v].a ? 1 : 0), 0);
        r.att = r.a.filter(x => x[2] >= 0).length;
        r.stat = r.f == 1 ? 'Submitted' : r.f == 2 ? 'Auto-submitted (time over)' : r.f == 3 ? 'Auto-submitted (left page 3 times)' : now > r.st + lim ? 'Not submitted – last saved answers' : 'Writing now…';
        const o = byP[r.p]; if (!o || (r.f && !o.f) || (!!r.f == !!o.f && r.t > o.t)) byP[r.p] = r;
      }
      const rows = Object.values(byP).sort((a, b) => (a.r || 999) - (b.r || 999) || String(a.p).localeCompare(String(b.p), undefined, { numeric: true }));
      const nS = bank.length, mins = r => r.en ? ((r.en - r.st) / 60000).toFixed(1) : '';
      window.__isaRows = { rows, bank, nS, mins };
      b.disabled = false; b.textContent = 'Refresh';
      $('#isaRes').innerHTML = `<div class="card"><p><b>${rows.length}</b> student(s) · average <b>${rows.length ? (rows.reduce((t, r) => t + r.score, 0) / rows.length).toFixed(1) : 0}</b> / ${nS}
 · exam code: <b>${E(T.code)}</b></p><p><button class="btn" id="isaCsv">Download Excel (CSV)</button> <button class="btn ghost" id="isaKey">Question paper with answers</button></p>
<div class="card" id="isaPub"></div>
<div class="table-wrap" style="max-height:70vh;overflow:auto"><table class="isa-tab"><thead><tr><th>#</th><th>Roll</th><th>PRN</th><th>Name</th><th>Email</th><th>Marks /${nS}</th><th>Attempted</th><th>Status</th><th>Started</th><th>Submitted</th><th>Minutes</th><th>Left page</th><th></th></tr></thead><tbody>
${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${E(r.r ?? '')}</td><td>${E(r.p)}</td><td>${E(r.nm)}</td><td>${E(r.m ?? '')}</td><td><b>${r.score}</b></td><td>${r.att}</td><td>${E(r.stat)}</td><td>${fmtD(r.st)}</td><td>${r.en ? fmtT(r.en) : '–'}</td><td>${mins(r)}</td><td>${r.sw || 0}</td><td><button class="btn ghost" style="padding:4px 10px;font-size:13px" data-sv="${i}">Answers</button></td></tr>`).join('')}
</tbody></table></div><div id="isaOne"></div></div>`;
      $('#isaCsv').onclick = csv; pubPanel(T, rows, nS, N, recs.length);
      $('#isaKey').onclick = () => { $('#isaOne').innerHTML = `<h3>Question bank (Q1a/Q1b … = the two versions of each question)</h3>${keyHtml(bank)}`; $('#isaOne').scrollIntoView(); };
      $('#isaRes').onclick = e => { const x = e.target.closest('[data-sv]'); if (!x) return; const r = rows[+x.dataset.sv];
        const paper = r.a.map(([s, v]) => ({ s, v })), ans = {}; r.a.forEach(([s, v, c]) => { if (c >= 0) ans[s] = c; });
        $('#isaOne').innerHTML = `<h3>${E(r.nm)} · ${E(r.p)} · ${r.score}/${nS}</h3>${keyHtml(bank, paper, ans)}`; $('#isaOne').scrollIntoView(); };
    };
  }
  function csv() {
    const { rows, bank, nS, mins } = window.__isaRows, q = s => `"${String(s ?? '').replace(/"/g, '""')}"`;
    const head = ['Roll No', 'PRN', 'Name', 'Email', 'Marks (/' + nS + ')', 'Attempted', 'Status', 'Started', 'Submitted', 'Minutes', 'Times left page', ...[...Array(nS).keys()].map(i => 'Q' + (i + 1))];
    const lines = [head.map(q).join(',')].concat(rows.map(r => {
      const per = Array(nS).fill(''); r.a.forEach(([s, v, c]) => per[s] = c < 0 ? 'NA' : c === bank[s][v].a ? 1 : 0);
      return [r.r ?? '', r.p, r.nm, r.m ?? '', r.score, r.att, r.stat, fmtD(r.st), r.en ? fmtT(r.en) : '', mins(r), r.sw || 0, ...per].map(q).join(',');
    }));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }));
    a.download = 'ISA-II_Units_II_III_results.csv'; a.click();
  }

  /* ---------- page-leave tracking, nav tab ---------- */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ST && !ST.done && ST.paper && root() && $('#isaQ')) {
      ST.sw = (ST.sw || 0) + 1; persist();
      if (ST.sw >= 3) submit('switch'); else queueSave();
    }
    else if (!document.hidden && ST && !ST.done && $('#isaQ') && ST.sw) {
      tick(); if (ST.done) return;
      document.querySelector('.isa-modal.lw')?.remove();
      const d = document.createElement('div'); d.className = 'isa-modal lw';
      d.innerHTML = `<div style="border:3px solid #c62828"><h3 style="margin-top:0;color:#c62828">⚠ Warning ${ST.sw} of 2</h3><p>You left the exam page (${ST.sw} time${ST.sw == 1 ? '' : 's'}).</p><p><b>${ST.sw == 1 ? 'If you leave 2 more times' : 'If you leave once more'}, your paper will be submitted automatically.</b></p><button class="btn" data-ok>Continue the exam</button></div>`;
      document.body.appendChild(d); d.querySelector('[data-ok]').onclick = () => d.remove();
    }
  });
  addEventListener('online', () => { net(); if (ST && !ST.done && !ST.test && ST.paper) save(false); });
  addEventListener('offline', net);
  addEventListener('hashchange', () => { if (!/^#isa/.test(location.hash)) document.body.classList.remove('isa-focus'); });
  window.addEventListener('beforeunload', e => { if (ST && !ST.done && ST.paper && !ST.test && $('#isaQ')) { e.preventDefault(); e.returnValue = ''; } });
  function navTab() {
    const c = CFG(), n = document.getElementById('nav'); if (!n || n.querySelector('[data-v="isa"]')) return;
    if (!c.show || n.querySelector('[data-v="prep"]')) return;   /* ISA is inside the Exam Prep tab */
    const a = n.querySelector('[data-v="assignments"]'), tab = `<a href="#isa" data-v="isa">ISA</a>`;
    a ? a.insertAdjacentHTML('afterend', tab) : n.insertAdjacentHTML('beforeend', tab);   // right after the Assignments tab
  }

  /* ---------- published paper: all questions with answers and a reason for every option (CPT_ISA.review) ---------- */
  async function keyPage(R) {
    R.innerHTML = '<div class="isa"><p class="muted">Loading the questions…</p></div>';
    let K; try { const r = await tfetch('isa/isa2-key.json?v=' + (CFG().keyv || 1), { cache: 'default' }, 25000); K = await r.json(); }
    catch (e) { R.innerHTML = '<div class="isa"><p class="err">Could not load the questions. Check your internet and refresh.</p></div>'; return; }
    let no = 0;
    const card = q => `<div class="kq"><div class="kh"><span class="no">Q${++no}</span><span class="tg">${E(q.t)}</span></div><div class="qt">${E(q.q)}</div>
${q.o.map((o, i) => `<div class="ko${o.c ? ' ok' : ''}"><span class="k">${'ABCD'[i]}</span><div><b>${E(o.t)}</b> ${o.c ? '<span class="ans">✓ Correct answer</span>' : '<span class="no2">✗</span>'}<small>${E(o.x.replace(/^Correct\. /, ''))}</small></div></div>`).join('')}</div>`;
    const u2 = K.q2 || K.q.slice(0, 12).flat(), u3 = K.q3 || K.q.slice(12).flat(), total = u2.length + u3.length;
    R.innerHTML = `<div class="isa isa-kp"><div class="isa-hero"><h2>ISA-II – questions with answers</h2><p>26AE021104 Crop Production Technologies · held on ${E(K.date)} · Unit II and Unit III (Lectures 11–24)</p>
<div class="chips"><span>📝 ${total} questions</span><span>✓ correct answer marked</span><span>💡 reason for every option</span></div></div>
<div class="card"><p style="margin:0">Every student got 20 of these questions${K.q2 ? ' (the ISA-II and its re-test used different sets)' : ' (one of the two versions of each)'}. For every question, the <b style="color:#2e7d32">correct answer is in green</b> and each option has a one-line reason – read why the other three options are wrong too.</p></div>
<h3 class="kuh">Unit II · Agronomy (Lectures 11–18)</h3>${u2.map(card).join('')}
<h3 class="kuh">Unit III · Horticulture (Lectures 19–24)</h3>${u3.map(card).join('')}</div>`;
  }
  navTab(); document.addEventListener('DOMContentLoaded', navTab);
  window.pISA = pISA;
  if (/^#isa/.test(location.hash) && typeof window.route == 'function') window.route();   // first routing ran before this file loaded
})();

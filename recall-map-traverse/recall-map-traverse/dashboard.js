/* ---------- canvas helpers ---------- */
function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()}
function hexRgb(h){h=h.replace("#","");return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
let PAL=null;
function readPal(){const cs=getComputedStyle(document.documentElement),g=n=>hexRgb(cs.getPropertyValue(n).trim());
  const de=document.documentElement.dataset.theme;
  PAL={lo:g("--lo"),mid:g("--mid"),hi:g("--hi"),nw:g("--new"),ink:g("--ink"),ink2:g("--ink2"),accent:g("--accent"),panel:g("--panel"),line:g("--line"),bg:g("--bg"),
    dark:de==="dark"||(de!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)};return PAL}
function rgba(c,a){return "rgba("+c[0]+","+c[1]+","+c[2]+","+a+")"}
function mix(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
function rampRgb(r){const P=PAL||readPal();const x=Math.max(0,Math.min(1,(r-0.5)/0.5));return x<0.5?mix(P.lo,P.mid,x*2):mix(P.mid,P.hi,(x-0.5)*2)}
function rampColor(r){return "rgb("+rampRgb(r).join(",")+")"}
function prep(cv){const d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const ctx=cv.getContext("2d");ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);return {ctx,w,h}}
function rr(ctx,x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h)}
const FONT="Manrope, system-ui, sans-serif";
function axes(cv,o){
  const P=readPal(),{ctx,w,h}=prep(cv),L=o.L||54,R=18,T=26,B=42,pw=Math.max(10,w-L-R),ph=Math.max(10,h-T-B);
  const X=v=>L+(v-o.x0)/(o.x1-o.x0)*pw,Y=v=>T+ph-(v-o.y0)/(o.y1-o.y0)*ph;
  ctx.font="12px "+FONT;ctx.lineWidth=1;
  for(const v of o.yt){ctx.strokeStyle=rgba(P.ink,P.dark?0.09:0.07);ctx.beginPath();ctx.moveTo(L,Math.round(Y(v))+0.5);ctx.lineTo(L+pw,Math.round(Y(v))+0.5);ctx.stroke();
    ctx.fillStyle=rgba(P.ink2,1);ctx.textAlign="right";ctx.textBaseline="middle";ctx.fillText(o.yf?o.yf(v):v,L-8,Y(v))}
  ctx.strokeStyle=rgba(P.ink,0.35);ctx.beginPath();ctx.moveTo(L,T+ph+0.5);ctx.lineTo(L+pw,T+ph+0.5);ctx.stroke();
  for(const v of o.xt){ctx.strokeStyle=rgba(P.ink,0.35);ctx.beginPath();ctx.moveTo(X(v),T+ph);ctx.lineTo(X(v),T+ph+4);ctx.stroke();
    ctx.fillStyle=rgba(P.ink2,1);ctx.textAlign="center";ctx.textBaseline="top";ctx.fillText(o.xf?o.xf(v):v,X(v),T+ph+8)}
  ctx.textAlign="center";ctx.textBaseline="bottom";ctx.fillText(o.xl,L+pw/2,h-2);
  if(o.yl){ctx.save();ctx.translate(12,T+ph/2);ctx.rotate(-Math.PI/2);ctx.textBaseline="middle";ctx.fillText(o.yl,0,0);ctx.restore()}
  return {ctx,X,Y,L,T,pw,ph,w,h,P,inv:x=>o.x0+(x-L)/pw*(o.x1-o.x0)};
}
function ticks(a,b,n){const span=b-a,raw=span/n,mag=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,5,10].map(m=>m*mag).find(s=>span/s<=n)||raw;const out=[];for(let v=Math.ceil(a/st)*st;v<=b+1e-9;v+=st)out.push(+v.toFixed(6));return out}
function vgrad(ctx,top,bot,c,a0,a1){const g=ctx.createLinearGradient(0,top,0,bot);g.addColorStop(0,rgba(c,a0));g.addColorStop(1,rgba(c,a1));return g}
function showTip(tip,x,y,html){const wrap=tip.parentElement;tip.innerHTML=html;tip.hidden=false;const tw=tip.offsetWidth,th=tip.offsetHeight,W=wrap.clientWidth;
  let lx=x+16;if(lx+tw>W-4)lx=x-16-tw;if(lx<4)lx=4;let ty=y-th-12;if(ty<4)ty=y+16;tip.style.left=lx+"px";tip.style.top=ty+"px"}
function hideTip(tip){tip.hidden=true}
/* ---------- utilities ---------- */
const DAY = 864e5, MATURE = 21, LN09 = Math.log(0.9);
let TARGET = 0.9;
function pct(x) { return Math.round(x * 100) + "%"; }
function fmtDur(d) { if (d < 1 / 24) return Math.max(1, Math.round(d * 1440)) + " min"; if (d < 1) return Math.round(d * 24) + " h"; if (d < 45) return Math.round(d) + " d"; if (d < 365) return (d / 30.4).toFixed(1).replace(/\.0$/, "") + " mo"; return (d / 365).toFixed(1).replace(/\.0$/, "") + " y"; }
function esc(x) { return String(x == null ? "" : x).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])); }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function median(a) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
const fmtN = (n) => Number(n).toLocaleString();

/* ---------- memory model (exponential forgetting, FSRS-style stability updates) ---------- */
const PNAMES = ["Initial stability after Again (log days)", "Initial stability after Hard (log days)", "Initial stability after Good (log days)", "Initial stability after Easy (log days)", "Initial difficulty", "Initial difficulty change per grade", "Difficulty change per review", "Stability growth rate (log)", "Stability saturation exponent", "Spacing gain", "Hard multiplier", "Easy multiplier", "Post-lapse stability scale (log)", "Post-lapse difficulty exponent", "Post-lapse stability exponent"];
const DEF = [-0.9, 0.2, 1.1, 2.4, 5.0, 0.95, 0.85, 0.6, 0.15, 1.1, 0.75, 1.6, -0.6, 0.3, 0.35];
const LO = [-3, -3, -2, -1, 1, 0, 0, -2, 0, 0.2, 0.1, 1, -3, 0, 0.05];
const HI = [3, 3, 4, 5, 10, 3, 3, 2, 1, 3, 1, 4, 2, 1, 1];
let W = DEF.slice();
function clampD(d) { return Math.min(10, Math.max(1, d)); }
function initState(w, g) { return { S: Math.max(0.01, Math.exp(w[g - 1])), D: clampD(w[4] - (g - 3) * w[5]) }; }
function Rof(t, S) { return Math.exp(LN09 * Math.max(0, t) / S); }
function step(w, s, t, g) {
  const R = Rof(t, s.S); let S;
  if (g > 1) { const f = Math.exp(w[7]) * (11 - s.D) * Math.pow(s.S, -w[8]) * (Math.exp(w[9] * (1 - R)) - 1) * (g === 2 ? w[10] : 1) * (g === 4 ? w[11] : 1); S = s.S * (1 + f); }
  else S = Math.min(s.S, Math.max(Math.exp(w[0]), Math.exp(w[12]) * Math.pow(s.D, -w[13]) * (Math.pow(s.S + 1, w[14]) - 1)));
  return { S: Math.max(0.01, Math.min(36500, S)), D: clampD(s.D - w[6] * (g - 3)), R };
}
function ivlDays(S) { return Math.max(5 / 1440, S * Math.log(TARGET) / LN09); }
const gradeOf = (e) => Math.min(4, Math.max(1, Math.round(e) || 1));

function lossOf(w, seqs, collect) {
  let L = 0, n = 0;
  for (const q of seqs) {
    let s = initState(w, q.g[0]);
    for (let i = 1; i < q.g.length; i++) {
      const p = Math.min(0.999, Math.max(0.001, Rof(q.dt[i], s.S))), y = q.g[i] > 1 ? 1 : 0;
      L -= y ? Math.log(p) : Math.log(1 - p); n++;
      if (collect) collect.push([p, y, q.dt[i]]);
      s = step(w, s, q.dt[i], q.g[i]);
    }
  }
  let reg = 0; for (let k = 0; k < w.length; k++) reg += (w[k] - DEF[k]) * (w[k] - DEF[k]);
  return n ? L / n + 0.02 * reg * 50 / (n + 50) : 0;
}
function replayS(w, q) { let s = initState(w, q.g[0]); for (let i = 1; i < q.g.length; i++) s = step(w, s, q.dt[i], q.g[i]); return s.S; }

/* ---------- build everything from synced data ---------- */
let RAW = null, DATA = null, lossHist = [], calib = [], fitInfo = null, fitting = false;
function groupMaker(cards) {
  const cnt = new Map(); for (const c of cards) cnt.set(c.topic, (cnt.get(c.topic) || 0) + 1);
  if (cnt.size <= 10) { const names = [...cnt.keys()].sort((a, b) => cnt.get(b) - cnt.get(a)); return { names, of: (t) => Math.max(0, names.indexOf(t)) }; }
  const band = (t) => { const m = /(\d{1,3})/.exec(t); if (!m || /^(TPV|Pronunciation|Minimal|Tone|HSK)/i.test(t)) return "Other topics"; const n = +m[1]; if (n < 1) return "Other topics"; const lo = Math.floor((n - 1) / 10) * 10 + 1; return "Levels " + lo + "–" + (lo + 9); };
  const bc = new Map(); for (const [t, k] of cnt) { const b = band(t); bc.set(b, (bc.get(b) || 0) + k); }
  let names = [...bc.keys()].sort((a, b) => { const na = /\d+/.exec(a), nb = /\d+/.exec(b); if (!na) return 1; if (!nb) return -1; return na[0] - nb[0]; });
  if (names.length > 12) { const keep = names.filter((n) => n !== "Other topics").sort((a, b) => bc.get(b) - bc.get(a)).slice(0, 11); names = names.filter((n) => keep.includes(n)).concat("Other topics"); }
  return { names, of: (t) => { let i = names.indexOf(band(t)); if (i < 0) i = names.indexOf("Other topics"); return Math.max(0, i); } };
}
function build(raw) {
  const now = Date.now(), topics = raw.topics || {}, txt = raw.cards || {};
  const sched = new Map(); for (const s of raw.schedules || []) sched.set(s[0], s);
  const byS = new Map();
  for (const r of raw.reviews || []) { if (!sched.has(r[0])) continue; let a = byS.get(r[0]); if (!a) byS.set(r[0], a = []); a.push(r); }
  const seqs = new Map(); let nComplete = 0, nTrans = 0, nOk = 0, nAll = 0;
  for (const [id, a] of byS) {
    a.sort((x, y) => x[1] - y[1]);
    const clean = []; for (const r of a) { const p = clean[clean.length - 1]; if (p && r[1] - p[1] < 2000) continue; clean.push(r); }
    const s = sched.get(id), created = s[12] || 0;
    const complete = !!created && clean[0][1] - created < 2 * DAY && clean[0][1] - created > -DAY;
    const g = clean.map((r) => gradeOf(r[2])), dt = [0];
    for (let i = 1; i < clean.length; i++) { dt.push((clean[i][1] - clean[i - 1][1]) / DAY); nAll++; if (g[i] > 1) nOk++; }
    seqs.set(id, { id, g, dt, complete, last: clean[clean.length - 1][1] });
    if (complete) { nComplete++; nTrans += clean.length - 1; }
  }
  const allSeq = [...seqs.values()];
  const fitSeqs = nTrans >= 300 ? allSeq.filter((q) => q.complete && q.g.length > 1) : allSeq.filter((q) => q.g.length > 1);
  const cards = [];
  for (const s of raw.schedules || []) {
    if (s[11]) continue;
    const [id, cardId, side, tid, author, I, ef, reps, lapses, due, q, , created, updated] = s;
    const t = txt[author + "/" + cardId];
    const label = (t && (t[1] || t[0])) || (/[\u3400-\u9fff]/.test(cardId) ? cardId : "Card " + String(cardId).slice(0, 6));
    const seq = seqs.get(id);
    const last = Math.max(seq ? seq.last : 0, updated || 0, due && I ? due - I * DAY : 0);
    cards.push({ id, n: hashStr(id), cardId, side, topic: (topics[tid] || "").trim() || "Unknown topic", I, ef, reps, L: lapses, due, q, last, label, kw: t ? t[2] : "", py: t ? t[3] : "", seq, neu: q === "new" || reps === 0 });
  }
  const groups = groupMaker(cards);
  for (const c of cards) c.gi = groups.of(c.topic);
  DATA = { cards, groups, seqs: allSeq, fitSeqs, nComplete, nAll, nOk, at: raw.at, nReviews: (raw.reviews || []).length, days: new Set((raw.reviews || []).map((r) => Math.floor(r[1] / DAY))).size, nUnique: new Set(cards.map((c) => c.cardId)).size };
  refreshRecall(now);
}
function refreshRecall(now) {
  for (const c of DATA.cards) {
    const S = c.seq && c.seq.complete ? replayS(W, c.seq) : Math.max(0.02, c.I || 0.02);
    c.S = S; c.r = c.neu ? null : Rof((now - c.last) / DAY, S); c.isDue = !c.neu && c.due && c.due <= now;
  }
}

/* ---------- gradient descent ---------- */
function sampleSeqs(seqs, maxTrans) {
  let tot = 0; for (const q of seqs) tot += q.g.length - 1;
  if (tot <= maxTrans) return seqs;
  const out = [], keep = maxTrans / tot; let r = 12345;
  for (const q of seqs) { r = (r * 1103515245 + 12345) & 0x7fffffff; if (r / 0x7fffffff < keep) out.push(q); }
  return out;
}
function runFit() {
  if (fitting || !DATA) return Promise.resolve();
  const seqs = sampleSeqs(DATA.fitSeqs, 10000);
  let n = 0; for (const q of seqs) n += q.g.length - 1;
  if (n < 30) { setOpt("Not enough review history yet to calibrate (" + n + " repeat reviews). Using default parameters."); return Promise.resolve(); }
  fitting = true; document.getElementById("fitBtn").disabled = true;
  return new Promise((res) => {
    let w = DEF.slice(); const m = new Array(w.length).fill(0), v = new Array(w.length).fill(0);
    const ITER = 100, lr = 0.05; let it = 0; const start = lossOf(w, seqs); let best = w.slice(), bestL = start; lossHist = [start];
    function chunk() {
      const t0 = performance.now();
      while (it < ITER && performance.now() - t0 < 40) {
        const gr = w.map((_, k) => { const a = w.slice(), b = w.slice(); a[k] += 1e-3; b[k] -= 1e-3; return (lossOf(a, seqs) - lossOf(b, seqs)) / 2e-3; });
        for (let k = 0; k < w.length; k++) { m[k] = 0.9 * m[k] + 0.1 * gr[k]; v[k] = 0.999 * v[k] + 0.001 * gr[k] * gr[k]; const mh = m[k] / (1 - Math.pow(0.9, it + 1)), vh = v[k] / (1 - Math.pow(0.999, it + 1)); w[k] = Math.min(HI[k], Math.max(LO[k], w[k] - lr * mh / (Math.sqrt(vh) + 1e-8))); }
        const L = lossOf(w, seqs); lossHist.push(L); if (L < bestL) { bestL = L; best = w.slice(); } it++;
      }
      setOpt("Calibrating on " + fmtN(n) + " of your reviews… iteration " + it + " of " + ITER + ", log loss " + lossHist[lossHist.length - 1].toFixed(4));
      drawLoss();
      if (it < ITER) setTimeout(chunk, 0);
      else {
        W = best; fitInfo = { w: W, before: start, after: bestL, n, at: Date.now(), dataAt: DATA.at, hist: lossHist.filter((_, i) => i % 2 === 0) };
        chrome.storage.local.set({ rmFit: fitInfo }).catch(() => {});
        fitting = false; document.getElementById("fitBtn").disabled = false;
        refreshRecall(Date.now()); renderAll(); res();
      }
    }
    setTimeout(chunk, 0);
  });
}
function setOpt(t) { document.getElementById("optLine").textContent = t; }
/* ---------- 3D orbit map ---------- */
const mapCv = document.getElementById("map"), mapTip = document.getElementById("mapTip");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let yaw = 0.6, pitch = 0.5, zoom = 1, drag = null, mouse = null, auto = !reduceMotion, pinch = null, mapPts = [];
const RINGS = [1, 7, 21, 90, 365], CORE_R = 18;
const TOPIC_COLS = ["#5B6CF0", "#1FA39C", "#F07A5A", "#E3A23A", "#9B6BE0", "#3B9EDB", "#E06A9E", "#7DB548", "#D9644A", "#4C8C9E", "#B58A3A", "#6E7BD9"];
const TEXTURES = ["bands", "spots", "plain", "swirl"];
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function ringR(d) { return 44 + Math.log(Math.max(0, d) + 1) * 40; }
function cam(x, y, z) { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); const X = x * cy - z * sy, Z0 = x * sy + z * cy; return { X, Y: y * cp + Z0 * sp, Z: -y * sp + Z0 * cp }; }
function proj(x, y, z) { const q = cam(x, y, z), s = Math.min(mapCv.clientWidth / 620, mapCv.clientHeight / 470), f = 700 / (700 + q.Z) * zoom * s; return { sx: mapCv.clientWidth / 2 + q.X * f, sy: mapCv.clientHeight / 2 - q.Y * f - 10 * s, f, Z: q.Z }; }
function pill(ctx, P, text, x, y, dot) { ctx.font = "600 12px " + FONT; const tw = ctx.measureText(text).width, w = tw + (dot ? 32 : 18); rr(ctx, x - w / 2, y - 12, w, 24, 12);
  ctx.fillStyle = rgba(P.panel, 0.94); ctx.fill(); ctx.strokeStyle = rgba(P.line, 1); ctx.lineWidth = 1; ctx.stroke();
  if (dot) { ctx.fillStyle = dot; ctx.beginPath(); ctx.arc(x - w / 2 + 13, y, 4, 0, 7); ctx.fill(); }
  ctx.fillStyle = rgba(P.ink, 1); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(text, x - w / 2 + (dot ? 23 : 9), y + 0.5); }
function drawCore(ctx, P, p, due) { const r = CORE_R * p.f;
  let g = ctx.createRadialGradient(p.sx, p.sy, r * 0.6, p.sx, p.sy, r * 2.6); g.addColorStop(0, rgba(P.accent, P.dark ? 0.35 : 0.22)); g.addColorStop(1, rgba(P.accent, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.sx, p.sy, r * 2.6, 0, 7); ctx.fill();
  g = ctx.createRadialGradient(p.sx - r * 0.35, p.sy - r * 0.4, r * 0.1, p.sx, p.sy, r); g.addColorStop(0, "rgb(" + mix(P.accent, [255, 255, 255], 0.45).join(",") + ")"); g.addColorStop(0.6, "rgb(" + P.accent.join(",") + ")"); g.addColorStop(1, "rgb(" + mix(P.accent, [0, 0, 0], 0.25).join(",") + ")");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 7); ctx.fill();
  const fs = Math.max(11, Math.round(r * 0.8)); ctx.fillStyle = P.dark ? "#0F1722" : "#FFFFFF"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "700 " + fs + "px " + FONT; ctx.fillText(fmtN(due), p.sx, p.sy - fs * 0.18);
  ctx.font = "600 " + Math.max(9, Math.round(fs * 0.42)) + "px " + FONT; ctx.fillText("due", p.sx, p.sy + fs * 0.52); }
const MONO="ui-monospace, \"SF Mono\", Menlo, Consolas, monospace",SERIF="\"Source Serif 4\", Georgia, serif";
let mapStyle="planets";
function pathPts(ctx,pts,close){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.sx,p.sy):ctx.moveTo(p.sx,p.sy));if(close)ctx.closePath()}
function arcRecall(ctx,p,rr2,r){ctx.beginPath();ctx.arc(p.sx,p.sy,rr2,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0.02,r));ctx.stroke()}
const NEON=["#FF3CAC","#00E5FF","#FFE600","#7CFF4F","#B26BFF","#FF8A00","#00FFA3","#FF5E7A","#4D7CFF","#F9F871","#FF00E5","#3DFFD8"];
const NEON_RAMP=r=>{const x=Math.max(0,Math.min(1,(r-0.5)/0.5)),a=[255,59,92],b=[255,230,0],c=[57,255,136];return x<0.5?mix(a,b,x*2):mix(b,c,(x-0.5)*2)};
const RISO=["#FF48B0","#0078BF","#F2B600","#00A95C","#FF6C2F","#765BA7","#00838A","#E45D50","#3255A4","#BB8B41","#D5418A","#509EC0"];
const RISO_BLUE="#0078BF",RISO_PINK="#FF48B0",RISO_YEL="#FFE800";
const HATCH=["d45","d135","cross","h","dots","v","grid","d45w"];
let patCache={};
function pattern(ctx,kind){if(patCache[kind])return patCache[kind];const c=document.createElement("canvas"),x=c.getContext("2d");
  if(kind==="riso-dots"){c.width=c.height=5;x.fillStyle=RISO_BLUE;x.beginPath();x.arc(2.5,2.5,1.05,0,7);x.fill()}
  else if(kind==="riso-dots-pink"){c.width=c.height=5;x.fillStyle=RISO_PINK;x.beginPath();x.arc(2.5,2.5,1.1,0,7);x.fill()}
  else if(kind==="grain"){c.width=c.height=160;const R=rng(7);for(let i=0;i<2600;i++){x.fillStyle="rgba(60,40,20,"+(0.04+R()*0.08)+")";x.fillRect(R()*160,R()*160,1,1)}for(let i=0;i<60;i++){x.fillStyle="rgba(255,255,255,"+(0.2+R()*0.3)+")";x.fillRect(R()*160,R()*160,1.5,1.5)}}
  return patCache[kind]=ctx.createPattern(c,"repeat")}
function hatchIn(ctx,p,rad,kind,col,lw){ctx.save();ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.clip();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=lw;const g=Math.max(2.6,rad/4.2),x0=p.sx-rad,y0=p.sy-rad,d=rad*2;ctx.beginPath();
  const line=(ax,ay,bx,by)=>{ctx.moveTo(ax,ay);ctx.lineTo(bx,by)};
  if(kind==="dots"){ctx.restore();ctx.save();ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.clip();for(let y=y0;y<y0+d;y+=g)for(let x=x0;x<x0+d;x+=g){ctx.moveTo(x+0.8,y);ctx.arc(x,y,0.8,0,7)}ctx.fill();ctx.restore();return}
  if(kind==="h"||kind==="grid")for(let y=y0;y<y0+d;y+=g)line(x0,y,x0+d,y);
  if(kind==="v"||kind==="grid")for(let x=x0;x<x0+d;x+=g)line(x,y0,x,y0+d);
  if(kind==="d45"||kind==="cross"||kind==="d45w"){const gg=kind==="d45w"?g*1.8:g;for(let k=-d;k<d;k+=gg)line(x0+k,y0+d,x0+k+d,y0)}
  if(kind==="d135"||kind==="cross")for(let k=-d;k<d;k+=g)line(x0+k,y0,x0+k+d,y0+d);
  ctx.stroke();ctx.restore()}
function wobble(pts,amp,seed){return pts.map((p,i)=>({sx:p.sx+Math.sin(i*0.55+seed)*amp,sy:p.sy+Math.cos(i*0.43+seed*1.7)*amp}))}
function swatchFor(ti){return mapStyle==="neon"?NEON[ti%NEON.length]:mapStyle==="riso"?RISO[ti%RISO.length]:TOPIC_COLS[ti%TOPIC_COLS.length]}

const STY={
planets:{
  bg(E){const {ctx,w,h,P}=E;const g=ctx.createRadialGradient(w/2,h/2,10,w/2,h/2,Math.max(w,h)*0.65);g.addColorStop(0,rgba(P.accent,P.dark?0.12:0.06));g.addColorStop(1,rgba(P.accent,0));ctx.fillStyle=g;ctx.fillRect(0,0,w,h)},
  plane(E,disc,spokes,rings){const {ctx,P}=E;pathPts(ctx,disc,true);ctx.fillStyle=rgba(P.ink,P.dark?0.035:0.025);ctx.fill();
    ctx.strokeStyle=rgba(P.ink,P.dark?0.08:0.06);ctx.lineWidth=1;for(const [a,b] of spokes){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
    for(const r of rings){pathPts(ctx,r.pts);ctx.strokeStyle=r.mat?rgba(P.hi,0.7):rgba(P.ink,P.dark?0.16:0.13);ctx.lineWidth=r.mat?1.6:1;ctx.setLineDash(r.mat?[6,5]:[]);ctx.stroke();ctx.setLineDash([]);
      ctx.font="500 11px "+FONT;ctx.fillStyle=r.mat?rgba(P.hi,1):rgba(P.ink2,1);ctx.textAlign="center";ctx.textBaseline="top";ctx.fillText(r.text,r.lab.sx,r.lab.sy+4)}},
  shadow(E,o,s,rad){const {ctx,P}=E;ctx.beginPath();ctx.ellipse(s.sx,s.sy,rad*1.1,rad*0.4,0,0,7);ctx.fillStyle=rgba(P.ink,P.dark?0.22:0.09);ctx.fill()},
  core(E,p,due){drawCore(E.ctx,E.P,p,due)},
  planet(E,o,p,rad){drawPlanet(E.ctx,E.P,o,p,rad,E.now)},
  label(E,t,x,y,ti){pill(E.ctx,E.P,t,x,y,TOPIC_COLS[ti%TOPIC_COLS.length])},
  hover(E,p,rad){const {ctx,P}=E;ctx.beginPath();ctx.arc(p.sx,p.sy,rad+Math.max(6,rad*0.55),0,7);ctx.strokeStyle=rgba(P.ink,0.85);ctx.lineWidth=1.5;ctx.stroke()},
  empty:E=>rgba(E.P.ink2,1)},

neon:{
  bg(E){const {ctx,w,h,time}=E;let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,"#07030F");g.addColorStop(0.55,"#14072A");g.addColorStop(1,"#22083A");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    g=ctx.createRadialGradient(w/2,h*0.5,0,w/2,h*0.5,Math.max(w,h)*0.55);g.addColorStop(0,"rgba(255,60,172,.16)");g.addColorStop(1,"rgba(255,60,172,0)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const R=rng(3);ctx.fillStyle="rgba(255,255,255,.55)";for(let i=0;i<90;i++){const x=R()*w,y=R()*h*0.6,a=reduceMotion?0.5:0.3+0.7*Math.abs(Math.sin(time/900+i));ctx.globalAlpha=a*0.6;ctx.fillRect(x,y,1.2,1.2)}ctx.globalAlpha=1},
  plane(E,disc,spokes,rings,rmax){const {ctx}=E;ctx.save();ctx.globalCompositeOperation="lighter";ctx.lineWidth=1;
    for(let v=-rmax;v<=rmax;v+=28){const L=Math.sqrt(Math.max(0,rmax*rmax-v*v));const a=proj(v,0,-L),b=proj(v,0,L),c=proj(-L,0,v),d=proj(L,0,v);ctx.strokeStyle="rgba(255,60,172,.13)";ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.moveTo(c.sx,c.sy);ctx.lineTo(d.sx,d.sy);ctx.stroke()}
    pathPts(ctx,disc,true);ctx.strokeStyle="rgba(255,60,172,.5)";ctx.lineWidth=1.2;ctx.stroke();
    for(const r of rings){const col=r.mat?"255,60,172":"0,229,255";pathPts(ctx,r.pts);ctx.setLineDash(r.mat?[8,6]:[]);ctx.strokeStyle="rgba("+col+",.14)";ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle="rgba("+col+",.85)";ctx.lineWidth=1.3;ctx.stroke();ctx.setLineDash([]);
      ctx.font="600 11px "+FONT;ctx.fillStyle="rgba("+col+",.95)";ctx.textAlign="center";ctx.textBaseline="top";ctx.fillText(r.text,r.lab.sx,r.lab.sy+5)}
    ctx.restore()},
  shadow(E,o,s,rad){const {ctx}=E;const c=o.neu?[180,160,220]:hexRgb(NEON[o.ti%NEON.length]);ctx.save();ctx.globalCompositeOperation="lighter";const g=ctx.createRadialGradient(s.sx,s.sy,0,s.sx,s.sy,rad*1.6);g.addColorStop(0,rgba(c,0.35));g.addColorStop(1,rgba(c,0));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(s.sx,s.sy,rad*1.6,rad*0.55,0,0,7);ctx.fill();ctx.restore()},
  core(E,p,due){const {ctx,time}=E,r=CORE_R*p.f*(reduceMotion?1:1+0.04*Math.sin(time/500));ctx.save();ctx.globalCompositeOperation="lighter";
    let g=ctx.createRadialGradient(p.sx,p.sy,r*0.4,p.sx,p.sy,r*4);g.addColorStop(0,"rgba(255,60,172,.55)");g.addColorStop(0.4,"rgba(140,40,255,.18)");g.addColorStop(1,"rgba(140,40,255,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.sx,p.sy,r*4,0,7);ctx.fill();ctx.restore();
    g=ctx.createRadialGradient(p.sx,p.sy-r*0.2,r*0.1,p.sx,p.sy,r);g.addColorStop(0,"#FFFFFF");g.addColorStop(0.35,"#FF8AD8");g.addColorStop(1,"#B0189A");ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.sx,p.sy,r,0,7);ctx.fill();
    for(let i=1;i<=3;i++){const y=p.sy+r*(0.42+i*0.15);const hw=Math.sqrt(Math.max(0,r*r-(y-p.sy)**2));ctx.fillStyle="#2A0A3A";ctx.fillRect(p.sx-hw,y,hw*2,Math.max(1,r*0.03*i))}
    const fs=Math.max(11,Math.round(r*0.72));ctx.fillStyle="#FFFFFF";ctx.shadowColor="#FF3CAC";ctx.shadowBlur=10;ctx.font="800 "+fs+"px "+FONT;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(fmtN(due),p.sx,p.sy-fs*0.3);ctx.shadowBlur=0},
  planet(E,o,p,rad){const {ctx,now,time}=E,c=o.neu?[150,135,190]:hexRgb(NEON[o.ti%NEON.length]);
    ctx.save();ctx.globalCompositeOperation="lighter";let g=ctx.createRadialGradient(p.sx,p.sy,rad*0.5,p.sx,p.sy,rad*2.6);g.addColorStop(0,rgba(c,o.neu?0.2:0.45));g.addColorStop(1,rgba(c,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.sx,p.sy,rad*2.6,0,7);ctx.fill();ctx.restore();
    const ringed=!o.neu&&o.s.S>=90,tilt=-0.3+((o.c.id*13)%10)/50;
    if(ringed){ctx.save();ctx.translate(p.sx,p.sy);ctx.rotate(tilt);ctx.beginPath();ctx.ellipse(0,0,rad*2,rad*0.5,0,Math.PI,2*Math.PI);ctx.strokeStyle=rgba(c,0.7);ctx.lineWidth=1.4;ctx.stroke();ctx.restore()}
    g=ctx.createRadialGradient(p.sx-rad*0.3,p.sy-rad*0.35,rad*0.05,p.sx,p.sy,rad);g.addColorStop(0,"#FFFFFF");g.addColorStop(0.4,rgba(c,1));g.addColorStop(1,rgba(mix(c,[20,0,40],0.55),1));ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.fill();
    ctx.strokeStyle=rgba(mix(c,[255,255,255],0.4),0.9);ctx.lineWidth=1;ctx.stroke();
    if(ringed){ctx.save();ctx.translate(p.sx,p.sy);ctx.rotate(tilt);ctx.beginPath();ctx.ellipse(0,0,rad*2,rad*0.5,0,0,Math.PI);ctx.strokeStyle=rgba(mix(c,[255,255,255],0.3),0.95);ctx.lineWidth=1.4;ctx.stroke();ctx.restore()}
    if(!o.neu&&o.r!==null&&rad>3){ctx.lineCap="round";ctx.lineWidth=1.2;ctx.strokeStyle=rgba(NEON_RAMP(o.r),0.75);arcRecall(ctx,p,rad+Math.max(3,rad*0.35),o.r);ctx.lineCap="butt"}
    if(!o.neu&&o.s.due<=now){const on=reduceMotion||Math.sin(time/260+o.c.id)>-0.3;if(on){const bx=p.sx+rad*0.8,by=p.sy-rad*0.8,br=Math.max(2.2,rad*0.28);ctx.save();ctx.globalCompositeOperation="lighter";const gg=ctx.createRadialGradient(bx,by,0,bx,by,br*3);gg.addColorStop(0,"rgba(255,46,99,.9)");gg.addColorStop(1,"rgba(255,46,99,0)");ctx.fillStyle=gg;ctx.beginPath();ctx.arc(bx,by,br*3,0,7);ctx.fill();ctx.restore();ctx.fillStyle="#FF2E63";ctx.beginPath();ctx.arc(bx,by,br,0,7);ctx.fill()}}},
  label(E,t,x,y,ti){const {ctx}=E,c=NEON[ti%NEON.length];ctx.font="700 12px "+FONT;const w=ctx.measureText(t).width+20;rr(ctx,x-w/2,y-12,w,24,4);ctx.fillStyle="rgba(10,4,24,.7)";ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=1;ctx.shadowColor=c;ctx.shadowBlur=8;ctx.stroke();ctx.fillStyle=c;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t,x,y+0.5);ctx.shadowBlur=0},
  hover(E,p,rad){const {ctx}=E;ctx.beginPath();ctx.arc(p.sx,p.sy,rad+Math.max(7,rad*0.6),0,7);ctx.strokeStyle="#FFFFFF";ctx.lineWidth=1.5;ctx.shadowColor="#00E5FF";ctx.shadowBlur=10;ctx.stroke();ctx.shadowBlur=0},
  empty:()=>"rgba(230,210,255,.85)"},

blueprint:{
  bg(E){const {ctx,w,h}=E;ctx.fillStyle="#174A86";ctx.fillRect(0,0,w,h);ctx.lineWidth=1;
    for(let x=0.5;x<w;x+=16){ctx.strokeStyle=(Math.round(x-0.5)%80===0)?"rgba(255,255,255,.13)":"rgba(255,255,255,.05)";ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
    for(let y=0.5;y<h;y+=16){ctx.strokeStyle=(Math.round(y-0.5)%80===0)?"rgba(255,255,255,.13)":"rgba(255,255,255,.05)";ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
    const g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*0.3,w/2,h/2,Math.max(w,h)*0.75);g.addColorStop(0,"rgba(8,30,70,0)");g.addColorStop(1,"rgba(8,30,70,.45)");ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle="rgba(255,255,255,.6)";ctx.lineWidth=1;ctx.strokeRect(10.5,10.5,w-21,h-21);
    const bw=Math.min(230,w*0.42),bx=w-bw-10.5,by=10.5;ctx.strokeRect(bx,by,bw,52);ctx.beginPath();ctx.moveTo(bx,by+26);ctx.lineTo(bx+bw,by+26);ctx.stroke();
    ctx.fillStyle="rgba(255,255,255,.9)";ctx.font="600 11px "+MONO;ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillText("Recall orbit chart",bx+10,by+13);ctx.font="11px "+MONO;ctx.fillStyle="rgba(255,255,255,.7)";ctx.fillText("Radius: stability, log days",bx+10,by+39)},
  plane(E,disc,spokes,rings,rmax){const {ctx}=E;ctx.lineWidth=1;
    ctx.setLineDash([2,4]);ctx.strokeStyle="rgba(255,255,255,.28)";for(const [a,b] of spokes){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
    ctx.setLineDash([10,4,2,4]);ctx.strokeStyle="rgba(255,255,255,.45)";[[proj(-rmax-20,0,0),proj(rmax+20,0,0)],[proj(0,0,-rmax-20),proj(0,0,rmax+20)]].forEach(([a,b])=>{ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()});ctx.setLineDash([]);
    for(const r of rings){pathPts(ctx,r.pts);ctx.strokeStyle=r.mat?"#FFC857":"rgba(255,255,255,.7)";ctx.lineWidth=r.mat?1.4:1;ctx.setLineDash(r.mat?[6,4]:[]);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.moveTo(r.lab.sx,r.lab.sy-4);ctx.lineTo(r.lab.sx,r.lab.sy+4);ctx.stroke();
      ctx.font="11px "+MONO;ctx.fillStyle=r.mat?"#FFC857":"rgba(255,255,255,.85)";ctx.textAlign="left";ctx.textBaseline="top";ctx.fillText("R "+r.text,r.lab.sx+4,r.lab.sy+5)}},
  shadow(E,o,s,rad,p){const {ctx}=E;ctx.setLineDash([2,3]);ctx.strokeStyle="rgba(255,255,255,.3)";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(s.sx,s.sy);ctx.lineTo(p.sx,p.sy);ctx.stroke();ctx.setLineDash([]);const k=Math.max(2,rad*0.35);ctx.beginPath();ctx.moveTo(s.sx-k,s.sy-k*0.4);ctx.lineTo(s.sx+k,s.sy+k*0.4);ctx.moveTo(s.sx+k,s.sy-k*0.4);ctx.lineTo(s.sx-k,s.sy+k*0.4);ctx.stroke()},
  core(E,p,due){const {ctx}=E,r=CORE_R*p.f;ctx.fillStyle="rgba(255,255,255,.08)";ctx.strokeStyle="#FFFFFF";ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.sx,p.sy,r,0,7);ctx.fill();ctx.stroke();
    ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.sx,p.sy,r*1.35,0,7);ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(p.sx-r*1.7,p.sy);ctx.lineTo(p.sx-r*1.05,p.sy);ctx.moveTo(p.sx+r*1.05,p.sy);ctx.lineTo(p.sx+r*1.7,p.sy);ctx.moveTo(p.sx,p.sy-r*1.7);ctx.lineTo(p.sx,p.sy-r*1.05);ctx.moveTo(p.sx,p.sy+r*1.05);ctx.lineTo(p.sx,p.sy+r*1.7);ctx.stroke();
    const fs=Math.max(11,Math.round(r*0.75));ctx.fillStyle="#FFFFFF";ctx.font="700 "+fs+"px "+MONO;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(fmtN(due),p.sx,p.sy-fs*0.15);ctx.font=Math.max(9,Math.round(fs*0.45))+"px "+MONO;ctx.fillText("due",p.sx,p.sy+fs*0.55)},
  planet(E,o,p,rad){const {ctx,now}=E;const ringed=!o.neu&&o.s.S>=90,tilt=-0.3+((o.c.id*13)%10)/50;
    if(ringed){ctx.save();ctx.translate(p.sx,p.sy);ctx.rotate(tilt);ctx.beginPath();ctx.ellipse(0,0,rad*1.9,rad*0.5,0,Math.PI,2*Math.PI);ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=1;ctx.stroke();ctx.restore()}
    ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.fillStyle="#1A4F8E";ctx.fill();
    if(!o.neu)hatchIn(ctx,p,rad,HATCH[o.ti%HATCH.length],"rgba(255,255,255,.55)",0.8);
    ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.strokeStyle="#FFFFFF";ctx.lineWidth=o.neu?1:1.3;ctx.setLineDash(o.neu?[2,2]:[]);ctx.stroke();ctx.setLineDash([]);
    if(ringed){ctx.save();ctx.translate(p.sx,p.sy);ctx.rotate(tilt);ctx.beginPath();ctx.ellipse(0,0,rad*1.9,rad*0.5,0,0,Math.PI);ctx.strokeStyle="#FFFFFF";ctx.lineWidth=1;ctx.stroke();ctx.restore()}
    if(!o.neu&&o.r!==null&&rad>3){ctx.lineWidth=1;ctx.strokeStyle=o.r<S0.target?"#FFC857":"rgba(255,255,255,.6)";arcRecall(ctx,p,rad+Math.max(3,rad*0.3),o.r)}
    if(!o.neu&&o.s.due<=now){const k=Math.max(3,rad*0.4),bx=p.sx+rad*0.85,by=p.sy-rad*0.95;ctx.beginPath();ctx.moveTo(bx,by-k);ctx.lineTo(bx+k*0.9,by+k*0.6);ctx.lineTo(bx-k*0.9,by+k*0.6);ctx.closePath();ctx.fillStyle="#FFC857";ctx.fill();ctx.strokeStyle="#174A86";ctx.lineWidth=1;ctx.stroke()}},
  label(E,t,x,y,ti){const {ctx}=E;ctx.font="600 11px "+MONO;const w=ctx.measureText(t).width+34;ctx.fillStyle="rgba(23,74,134,.92)";ctx.fillRect(x-w/2,y-12,w,24);ctx.strokeStyle="#FFFFFF";ctx.lineWidth=1;ctx.strokeRect(x-w/2+0.5,y-11.5,w-1,23);
    hatchIn(ctx,{sx:x-w/2+12,sy:y},6,HATCH[ti%HATCH.length],"rgba(255,255,255,.85)",0.8);ctx.beginPath();ctx.arc(x-w/2+12,y,6,0,7);ctx.strokeStyle="#FFFFFF";ctx.stroke();
    ctx.fillStyle="#FFFFFF";ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillText(t,x-w/2+24,y+0.5)},
  hover(E,p,rad){const {ctx}=E,k=rad+8,l=Math.max(4,rad*0.5);ctx.strokeStyle="#FFFFFF";ctx.lineWidth=1.5;ctx.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{ctx.moveTo(p.sx+a*k,p.sy+b*k-b*l);ctx.lineTo(p.sx+a*k,p.sy+b*k);ctx.lineTo(p.sx+a*k-a*l,p.sy+b*k)});ctx.stroke()},
  empty:()=>"rgba(255,255,255,.85)"},

riso:{
  bg(E){const {ctx,w,h}=E;ctx.fillStyle="#F3EEE3";ctx.fillRect(0,0,w,h);ctx.fillStyle=pattern(ctx,"grain");ctx.fillRect(0,0,w,h)},
  plane(E,disc,spokes,rings){const {ctx}=E;ctx.save();ctx.globalCompositeOperation="multiply";
    ctx.save();ctx.translate(3,2);pathPts(ctx,disc,true);ctx.fillStyle="rgba(255,232,0,.16)";ctx.fill();ctx.restore();
    pathPts(ctx,disc,true);ctx.fillStyle=pattern(ctx,"riso-dots");ctx.globalAlpha=0.07;ctx.fill();ctx.globalAlpha=1;
    ctx.strokeStyle="rgba(0,120,191,.35)";ctx.lineWidth=1;for(const [a,b] of spokes){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
    rings.forEach((r,i)=>{const pts=wobble(r.pts,0.9,i*2.3);pathPts(ctx,pts);ctx.strokeStyle=r.mat?RISO_PINK:"rgba(0,120,191,.8)";ctx.lineWidth=r.mat?2.2:1.3;ctx.setLineDash(r.mat?[7,5]:[]);ctx.stroke();ctx.setLineDash([]);
      ctx.font="italic 600 12px "+SERIF;ctx.fillStyle=r.mat?RISO_PINK:RISO_BLUE;ctx.textAlign="center";ctx.textBaseline="top";ctx.fillText(r.text,r.lab.sx,r.lab.sy+4)});
    ctx.restore()},
  shadow(E,o,s,rad){const {ctx}=E;ctx.save();ctx.globalCompositeOperation="multiply";ctx.beginPath();ctx.ellipse(s.sx+1,s.sy,rad*1.15,rad*0.42,0,0,7);ctx.fillStyle=pattern(ctx,"riso-dots");ctx.globalAlpha=0.7;ctx.fill();ctx.restore()},
  core(E,p,due){const {ctx}=E,r=CORE_R*p.f;ctx.save();ctx.globalCompositeOperation="multiply";
    ctx.fillStyle=RISO_YEL;ctx.beginPath();ctx.arc(p.sx+3,p.sy+2,r*1.08,0,7);ctx.fill();ctx.fillStyle=RISO_PINK;ctx.beginPath();ctx.arc(p.sx,p.sy,r,0,7);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(p.sx,p.sy,r,0,7);ctx.clip();ctx.beginPath();ctx.rect(p.sx-r,p.sy-r,r*2,r*2);ctx.arc(p.sx-r*0.3,p.sy-r*0.35,r*1.05,0,7,true);ctx.fillStyle=pattern(ctx,"riso-dots");ctx.fill();ctx.restore();
    const fs=Math.max(12,Math.round(r*0.9));ctx.fillStyle=RISO_BLUE;ctx.font="600 "+fs+"px "+SERIF;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(fmtN(due),p.sx-1,p.sy-fs*0.12);ctx.font="italic "+Math.max(9,Math.round(fs*0.45))+"px "+SERIF;ctx.fillText("due",p.sx,p.sy+fs*0.55);ctx.restore()},
  planet(E,o,p,rad){const {ctx,now}=E,ink=o.neu?"#A7A39A":RISO[o.ti%RISO.length],ringed=!o.neu&&o.s.S>=90,tilt=-0.3+((o.c.id*13)%10)/50,off=Math.max(0.8,rad*0.12);
    ctx.save();ctx.globalCompositeOperation="multiply";
    if(ringed){ctx.save();ctx.translate(p.sx,p.sy);ctx.rotate(tilt);ctx.beginPath();ctx.ellipse(0,0,rad*1.95,rad*0.5,0,Math.PI,2*Math.PI);ctx.strokeStyle=RISO_BLUE;ctx.lineWidth=Math.max(1.2,rad*0.16);ctx.stroke();ctx.restore()}
    ctx.globalCompositeOperation="source-over";ctx.fillStyle="#F3EEE3";ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.fill();ctx.globalCompositeOperation="multiply";
    ctx.fillStyle=ink;ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(p.sx,p.sy,rad,0,7);ctx.clip();ctx.beginPath();ctx.rect(p.sx-rad,p.sy-rad,rad*2,rad*2);ctx.arc(p.sx-rad*0.32,p.sy-rad*0.38,rad*1.02,0,7,true);ctx.fillStyle=pattern(ctx,"riso-dots");ctx.fill();ctx.restore();
    ctx.globalCompositeOperation="source-over";ctx.fillStyle="rgba(243,238,227,.55)";ctx.beginPath();ctx.ellipse(p.sx-rad*0.38,p.sy-rad*0.42,rad*0.28,rad*0.2,-0.6,0,7);ctx.fill();ctx.globalCompositeOperation="multiply";
    ctx.strokeStyle="rgba(0,120,191,.7)";ctx.lineWidth=0.9;ctx.beginPath();ctx.arc(p.sx+off,p.sy+off*0.6,rad,0,7);ctx.stroke();
    if(ringed){ctx.save();ctx.translate(p.sx,p.sy);ctx.rotate(tilt);ctx.beginPath();ctx.ellipse(0,0,rad*1.95,rad*0.5,0,0,Math.PI);ctx.strokeStyle=RISO_BLUE;ctx.lineWidth=Math.max(1.2,rad*0.16);ctx.stroke();ctx.restore()}
    if(!o.neu&&o.r!==null&&rad>3){ctx.lineWidth=1.3;ctx.lineCap="round";ctx.strokeStyle=o.r<S0.target?RISO_PINK:"rgba(0,169,92,.75)";arcRecall(ctx,p,rad+Math.max(3,rad*0.3),o.r);ctx.lineCap="butt"}
    if(!o.neu&&o.s.due<=now){const bx=p.sx+rad*0.8,by=p.sy-rad*0.8,br=Math.max(2.4,rad*0.3);ctx.fillStyle=RISO_YEL;ctx.beginPath();ctx.arc(bx+1.5,by+1,br,0,7);ctx.fill();ctx.fillStyle=RISO_PINK;ctx.beginPath();ctx.arc(bx,by,br,0,7);ctx.fill()}
    ctx.restore()},
  label(E,t,x,y,ti){const {ctx}=E;ctx.font="700 13px "+SERIF;const w=ctx.measureText(t).width+16;ctx.save();ctx.globalCompositeOperation="multiply";ctx.translate(x,y);ctx.rotate(-0.025+((ti*7)%5)*0.012);
    ctx.fillStyle="rgba(255,232,0,.85)";ctx.fillRect(-w/2,-10,w,20);ctx.fillStyle=RISO[ti%RISO.length];ctx.beginPath();ctx.arc(-w/2-8,0,4.5,0,7);ctx.fill();
    ctx.fillStyle=RISO_BLUE;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(t,0,1);ctx.restore()},
  hover(E,p,rad){const {ctx}=E;ctx.save();ctx.globalCompositeOperation="multiply";ctx.strokeStyle=RISO_PINK;ctx.lineWidth=2;ctx.beginPath();const k=rad+Math.max(6,rad*0.5);for(let i=0;i<=40;i++){const a=i/40*Math.PI*2.15,rr2=k+Math.sin(i*1.3)*1.2;const x=p.sx+Math.cos(a)*rr2,y=p.sy+Math.sin(a)*rr2;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.restore()},
  empty:()=>RISO_BLUE}
};
/* sprite-based planets so thousands of cards stay smooth */
const SPR = new Map();
function sprite(st, gi, v, neu) {
  const key = st + "|" + gi + "|" + v + "|" + (neu ? 1 : 0);
  let s = SPR.get(key); if (s) return s;
  const R = rng(gi * 7919 + v * 104729 + (neu ? 31 : 0) + st.length * 17);
  const cv = document.createElement("canvas"), c = cv.getContext("2d");
  if (st === "neon") {
    const N = 128; cv.width = cv.height = N; const col = neu ? [150, 135, 190] : hexRgb(NEON[gi % NEON.length]);
    let g = c.createRadialGradient(64, 64, 18, 64, 64, 64); g.addColorStop(0, rgba(col, neu ? 0.2 : 0.5)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(0, 0, N, N);
    g = c.createRadialGradient(55, 53, 2, 64, 64, 30); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.4, rgba(col, 1)); g.addColorStop(1, rgba(mix(col, [20, 0, 40], 0.55), 1));
    c.fillStyle = g; c.beginPath(); c.arc(64, 64, 30, 0, 7); c.fill(); c.strokeStyle = rgba(mix(col, [255, 255, 255], 0.4), 0.9); c.lineWidth = 2; c.stroke();
    s = { cv, k: 64 / 30 };
  } else if (st === "blueprint") {
    const N = 96; cv.width = cv.height = N;
    c.fillStyle = "#1A4F8E"; c.beginPath(); c.arc(48, 48, 44, 0, 7); c.fill();
    if (!neu) hatchIn(c, { sx: 48, sy: 48 }, 44, HATCH[gi % HATCH.length], "rgba(255,255,255,.55)", 2.2);
    c.beginPath(); c.arc(48, 48, 44, 0, 7); c.strokeStyle = "#FFFFFF"; c.lineWidth = neu ? 2.5 : 3.5; c.setLineDash(neu ? [6, 6] : []); c.stroke();
    s = { cv, k: 48 / 44 };
  } else if (st === "riso") {
    const N = 96; cv.width = cv.height = N; const ink = neu ? "#A7A39A" : RISO[gi % RISO.length];
    c.fillStyle = "#F3EEE3"; c.beginPath(); c.arc(46, 46, 40, 0, 7); c.fill();
    c.globalCompositeOperation = "multiply"; c.fillStyle = ink; c.beginPath(); c.arc(46, 46, 40, 0, 7); c.fill();
    const pc = document.createElement("canvas"); pc.width = pc.height = 9; const px = pc.getContext("2d"); px.fillStyle = RISO_BLUE; px.beginPath(); px.arc(4.5, 4.5, 1.3, 0, 7); px.fill();
    c.save(); c.beginPath(); c.arc(46, 46, 40, 0, 7); c.clip(); c.beginPath(); c.rect(0, 0, N, N); c.arc(33, 31, 41, 0, 7, true); c.fillStyle = c.createPattern(pc, "repeat"); c.fill("evenodd"); c.restore();
    c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(243,238,227,.55)"; c.beginPath(); c.ellipse(31, 29, 11, 8, -0.6, 0, 7); c.fill();
    c.globalCompositeOperation = "multiply"; c.strokeStyle = "rgba(0,120,191,.45)"; c.lineWidth = 1.2; c.beginPath(); c.arc(50, 49, 40, 0, 7); c.stroke();
    s = { cv, k: 48 / 40 };
  } else {
    const N = 96; cv.width = cv.height = N;
    const base = neu ? [150, 158, 170] : hexRgb(TOPIC_COLS[gi % TOPIC_COLS.length]), hi = mix(base, [255, 255, 255], 0.35), lo = mix(base, [0, 0, 0], 0.18);
    c.save(); c.beginPath(); c.arc(48, 48, 48, 0, 7); c.clip(); c.fillStyle = "rgb(" + base.join(",") + ")"; c.fillRect(0, 0, N, N);
    const tex = neu ? "plain" : TEXTURES[(gi + v) % TEXTURES.length];
    if (tex === "bands") { const tilt = (R() - 0.5) * 0.4; c.translate(48, 48); c.rotate(tilt); c.translate(-48, -48);
      for (let i = 0; i < 6; i++) { const y = R() * N, hh = 4 + R() * 10; c.fillStyle = rgba(R() < 0.5 ? hi : lo, 0.45); c.beginPath(); c.moveTo(-10, y); for (let x = 0; x <= N + 10; x += 8) c.lineTo(x, y + Math.sin(x * 0.07 + i) * 2); c.lineTo(N + 10, y + hh); c.lineTo(-10, y + hh); c.fill(); } }
    else if (tex === "spots") { for (let i = 0; i < 9; i++) { c.fillStyle = rgba(R() < 0.6 ? lo : hi, 0.4); c.beginPath(); c.arc(R() * N, R() * N, 4 + R() * 11, 0, 7); c.fill(); } }
    else if (tex === "swirl") { c.strokeStyle = rgba(hi, 0.45); c.lineCap = "round"; for (let i = 0; i < 7; i++) { c.lineWidth = 3 + R() * 5; const x = R() * N, y = R() * N, l = 20 + R() * 34; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 8 + R() * 16, x + l, y + (R() - 0.5) * 10); c.stroke(); } }
    c.restore();
    const g = c.createRadialGradient(N * 0.34, N * 0.3, N * 0.04, N * 0.5, N * 0.5, N * 0.56); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(0.75, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.32)");
    c.fillStyle = g; c.beginPath(); c.arc(48, 48, 48, 0, 7); c.fill();
    s = { cv, k: 1 };
  }
  SPR.set(key, s); return s;
}
function ringCol(st, gi, front) {
  if (st === "neon") return rgba(hexRgb(NEON[gi % NEON.length]), front ? 0.95 : 0.7);
  if (st === "blueprint") return front ? "#FFFFFF" : "rgba(255,255,255,.75)";
  if (st === "riso") return RISO_BLUE;
  return rgba(mix(hexRgb(TOPIC_COLS[gi % TOPIC_COLS.length]), [255, 255, 255], 0.45), front ? 0.9 : 0.75);
}
function drawPlanetS(E, o, p, rad) {
  const st = mapStyle, ctx = E.ctx, spr = sprite(st, o.gi, o.v, o.neu), s = rad * spr.k, P = E.P;
  const ringed = !o.neu && o.c.I >= 90 && rad > 2.5, tilt = -0.35 + o.v * 0.12;
  if (st === "riso" && mapPts.length < 800) ctx.globalCompositeOperation = "multiply";
  if (ringed) { ctx.save(); ctx.translate(p.sx, p.sy); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, rad * 1.9, rad * 0.5, 0, Math.PI, 2 * Math.PI); ctx.strokeStyle = ringCol(st, o.gi, 0); ctx.lineWidth = Math.max(1, rad * 0.18); ctx.stroke(); ctx.restore(); }
  ctx.drawImage(spr.cv, p.sx - s, p.sy - s, 2 * s, 2 * s);
  if (ringed) { ctx.save(); ctx.translate(p.sx, p.sy); ctx.rotate(tilt); ctx.beginPath(); ctx.ellipse(0, 0, rad * 1.9, rad * 0.5, 0, 0, Math.PI); ctx.strokeStyle = ringCol(st, o.gi, 1); ctx.lineWidth = Math.max(1, rad * 0.18); ctx.stroke(); ctx.restore(); }
  if (!o.neu && o.c.r != null && rad > (mapPts.length > 2000 ? 4.5 : 3.5)) {
    const rr2 = rad + Math.max(2, rad * 0.24); ctx.lineCap = "round";
    if (st === "planets") { ctx.lineWidth = Math.max(1, rad * 0.1); ctx.strokeStyle = rgba(P.ink, P.dark ? 0.1 : 0.07); ctx.beginPath(); ctx.arc(p.sx, p.sy, rr2, 0, 7); ctx.stroke(); ctx.strokeStyle = rgba(rampRgb(o.c.r), 0.55); }
    else if (st === "neon") { ctx.lineWidth = 1.2; ctx.strokeStyle = rgba(NEON_RAMP(o.c.r), 0.75); }
    else if (st === "blueprint") { ctx.lineWidth = 1; ctx.strokeStyle = o.c.r < TARGET ? "#FFC857" : "rgba(255,255,255,.6)"; }
    else { ctx.lineWidth = 1.3; ctx.strokeStyle = o.c.r < TARGET ? RISO_PINK : "rgba(0,169,92,.75)"; }
    arcRecall(ctx, p, rr2, o.c.r); ctx.lineCap = "butt";
  }
  if (o.c.isDue && rad > 1.8) {
    const bx = p.sx + rad * 0.8, by = p.sy - rad * 0.8, br = Math.max(1.6, rad * 0.3);
    if (st === "blueprint") { const k = br * 1.3; ctx.beginPath(); ctx.moveTo(bx, by - k); ctx.lineTo(bx + k * 0.9, by + k * 0.6); ctx.lineTo(bx - k * 0.9, by + k * 0.6); ctx.closePath(); ctx.fillStyle = "#FFC857"; ctx.fill(); }
    else if (st === "riso") { ctx.fillStyle = RISO_YEL; ctx.beginPath(); ctx.arc(bx + 1.2, by + 0.8, br, 0, 7); ctx.fill(); ctx.fillStyle = RISO_PINK; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); }
    else if (st === "neon") { if (reduceMotion || Math.sin(E.time / 260 + o.c.n % 7) > -0.3) { ctx.fillStyle = "#FF2E63"; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); } }
    else { if (rad > 3) { ctx.beginPath(); ctx.arc(bx, by, br + 1.2, 0, 7); ctx.fillStyle = rgba(P.panel, 1); ctx.fill(); } ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fillStyle = rgba(P.lo, 1); ctx.fill(); }
  }
  ctx.globalCompositeOperation = "source-over";
}
STY.neon.shadow = function (E, o, s, rad) { const ctx = E.ctx; ctx.fillStyle = rgba(o.neu ? [180, 160, 220] : hexRgb(NEON[o.gi % NEON.length]), 0.18); ctx.beginPath(); ctx.ellipse(s.sx, s.sy, rad * 1.4, rad * 0.5, 0, 0, 7); ctx.fill(); };

function layoutMap() {
  if (!DATA) { mapPts = []; return; }
  const T = Math.max(1, DATA.groups.names.length), old = new Map(mapPts.map((o) => [o.c.id, o]));
  const n = DATA.cards.length, sz = Math.min(1, Math.max(0.32, Math.sqrt(300 / Math.max(1, n))));
  mapPts = DATA.cards.map((c) => {
    const h = (c.n % 10007) / 10007, h2 = ((c.n >>> 9) % 997) / 997, R = c.neu ? 26 + h2 * 10 : ringR(c.I);
    const a = c.neu ? h * Math.PI * 2 : (c.gi + 0.08 + h * 0.84) / T * Math.PI * 2;
    const o = { c, gi: c.gi, v: c.n % 3, neu: c.neu, m: Math.min(1, Math.log((c.I || 0) + 1) / Math.log(366)), sz, x: Math.cos(a) * R, z: Math.sin(a) * R, y: (h2 - 0.5) * 20 };
    const p = old.get(c.id); if (p) { o.cx = p.cx; o.cy = p.cy; o.cz = p.cz; } else { o.cx = o.x; o.cy = o.y; o.cz = o.z; }
    return o;
  });
}
const radOf = (o) => (o.neu ? 2.2 : 2.6 + 5 * o.m) * o.sz;
function drawMap(time) {
  if (mapCv.clientWidth && !document.hidden) {
    if (auto && !drag) yaw += 0.0016;
    const P = readPal(), { ctx, w, h } = prep(mapCv), now = Date.now(), SX = STY[mapStyle] || STY.planets, E = { ctx, w, h, P, now, time };
    ctx.save(); SX.bg(E); ctx.restore();
    for (const o of mapPts) { const k = reduceMotion ? 1 : 0.1; o.cx += (o.x - o.cx) * k; o.cy += (o.y - o.cy) * k; o.cz += (o.z - o.cz) * k; }
    const names = DATA ? DATA.groups.names : [], T = Math.max(1, names.length);
    const rmax = ringR(365) + 24, disc = []; for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; disc.push(proj(Math.cos(a) * rmax, 0, Math.sin(a) * rmax)); }
    const spokes = []; for (let ti = 0; ti < T; ti++) { const a = ti / T * Math.PI * 2; spokes.push([proj(Math.cos(a) * ringR(0.5), 0, Math.sin(a) * ringR(0.5)), proj(Math.cos(a) * rmax, 0, Math.sin(a) * rmax)]); }
    const rings = RINGS.map((d) => { const R = ringR(d), pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2; pts.push(proj(Math.cos(a) * R, 0, Math.sin(a) * R)); } return { d, mat: d === MATURE, pts, lab: proj(0, 0, R), text: d === MATURE ? "21 d, mature" : fmtDur(d) }; });
    ctx.save(); SX.plane(E, disc, spokes, rings, rmax); ctx.restore();
    const items = mapPts.map((o) => ({ o, p: proj(o.cx, o.cy, o.cz) }));
    if (mapPts.length <= 1800) for (const q of items) { const s = proj(q.o.cx, 0, q.o.cz); ctx.save(); SX.shadow(E, q.o, s, Math.max(1.5, radOf(q.o) * s.f), q.p); ctx.restore(); }
    let due = 0; for (const o of mapPts) if (o.c.isDue) due++;
    items.push({ core: true, p: proj(0, 0, 0) }); items.sort((a, b) => b.p.Z - a.p.Z);
    let hv = null, best = 1e9;
    for (const q of items) {
      if (q.core) { ctx.save(); SX.core(E, q.p, due); ctx.restore(); continue; }
      const r = Math.max(1.4, radOf(q.o) * q.p.f); drawPlanetS(E, q.o, q.p, r);
      if (mouse) { const d = Math.hypot(mouse.x - q.p.sx, mouse.y - q.p.sy); if (d < r + 5 && d < best) { best = d; hv = { q, rad: r }; } }
    }
    names.forEach((n, ti) => { const a = (ti + 0.5) / T * Math.PI * 2, R = rmax + 22, p = proj(Math.cos(a) * R, 0, Math.sin(a) * R); ctx.save(); SX.label(E, n, Math.max(80, Math.min(w - 80, p.sx)), Math.max(22, Math.min(h - 60, p.sy)), ti); ctx.restore(); });
    if (hv) {
      const c = hv.q.o.c; ctx.save(); SX.hover(E, hv.q.p, hv.rad); ctx.restore();
      const sub = [c.py, c.kw].filter(Boolean).join(", ");
      const detail = c.neu ? "<br>Not studied yet" : "<br>Interval " + fmtDur(c.I) + ", ease " + (c.ef || 0).toFixed(2) + "<br>Recall now about " + pct(c.r) + "<br>" + (c.isDue ? "Due now" : "Due in " + fmtDur((c.due - now) / DAY)) + "<br>" + c.reps + " review" + (c.reps === 1 ? "" : "s") + ", " + c.L + " lapse" + (c.L === 1 ? "" : "s");
      showTip(mapTip, hv.q.p.sx, hv.q.p.sy - hv.rad, "<b>" + esc(c.label) + "</b>" + (sub ? " " + esc(sub) : "") + "<br><span class=\"tipsub\">" + esc(c.topic) + ", side " + (Number(c.side) + 1) + "</span>" + detail);
      mapCv.style.cursor = drag ? "grabbing" : "pointer";
    } else { hideTip(mapTip); if (!drag) mapCv.style.cursor = "grab"; }
  }
  requestAnimationFrame(drawMap);
}
mapCv.addEventListener("pointerdown", (e) => { const r = mapCv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; drag = { x: e.clientX, y: e.clientY }; setAuto(false); mapCv.setPointerCapture(e.pointerId); });
mapCv.addEventListener("pointermove", (e) => { const r = mapCv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; if (drag && !pinch) { yaw += (e.clientX - drag.x) * 0.008; pitch = Math.max(0.05, Math.min(1.45, pitch + (e.clientY - drag.y) * 0.008)); drag = { x: e.clientX, y: e.clientY }; } });
mapCv.addEventListener("pointerup", () => { drag = null; });
mapCv.addEventListener("pointerleave", () => { if (!drag) mouse = null; });
mapCv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = Math.max(0.4, Math.min(5, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); }, { passive: false });
mapCv.addEventListener("touchmove", (e) => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) zoom = Math.max(0.4, Math.min(5, zoom * d / pinch)); pinch = d; } }, { passive: true });
mapCv.addEventListener("touchend", () => { pinch = null; });
function setAuto(v) { auto = v; document.getElementById("spinBtn").textContent = v ? "Pause rotation" : "Resume rotation"; }
document.getElementById("spinBtn").onclick = () => setAuto(!auto);
document.getElementById("resetBtn").onclick = () => { yaw = 0.6; pitch = 0.5; zoom = 1; };
const LEGENDS = {
  planets: '<span>Recall ring</span><span>0%</span><span class="ramp"></span><span>100%</span><span><span class="dot" style="background:var(--lo)"></span>Due now</span><span><span class="dot" style="background:var(--new)"></span>Not studied</span>',
  neon: '<span>Recall arc</span><span>0%</span><span class="ramp" style="background:linear-gradient(90deg,#FF3B5C,#FFE600,#39FF88)"></span><span>100%</span><span><span class="dot" style="background:#FF2E63"></span>Due now</span><span><span class="dot" style="background:#9687BE"></span>Not studied</span>',
  blueprint: '<span>Arc = recall now</span><span><span class="dot" style="background:#FFC857;border-radius:0"></span>Below target</span><span>&#9650; Due now</span><span><span class="dot" style="border:1px dashed #fff;background:none"></span>Not studied</span>',
  riso: '<span>Recall arc</span><span><span class="dot" style="background:#00A95C"></span>On target</span><span><span class="dot" style="background:#FF48B0"></span>Below target</span><span><span class="dot" style="background:#FF48B0;box-shadow:2px 1px 0 #FFE800"></span>Due now</span><span><span class="dot" style="background:#A7A39A"></span>Not studied</span>'
};
function setMapStyle(sty, save) {
  if (!STY[sty]) sty = "planets"; mapStyle = sty; const wrap = mapCv.parentElement; wrap.dataset.style = sty; wrap.querySelector(".maplegend").innerHTML = LEGENDS[sty];
  document.querySelectorAll("#styleSeg button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sty === sty)));
  if (save) chrome.storage.local.set({ rmStyle: sty }).catch(() => {});
}
document.getElementById("styleSeg").addEventListener("click", (e) => { const b = e.target.closest("button[data-sty]"); if (b) setMapStyle(b.dataset.sty, true); });
/* ---------- charts ---------- */
const hov = { curve: null, obs: null, cal: null, loss: null };
let calBins = [], obsBins = [];
function dotRing(ctx, x, y, r, fill, ring) { ctx.beginPath(); ctx.arc(x, y, r + 2, 0, 7); ctx.fillStyle = ring; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); }
function modelPath() { let s = initState(W, 3), t = 0; const pts = [{ t: 0, S: s.S }]; while (pts.length < 10) { const iv = ivlDays(s.S); t += iv; if (t > 500) break; s = step(W, s, iv, 3); pts.push({ t, S: s.S }); } return pts; }
function expectedToLearn() { let tot = 0, days = 0; const N = 1500; let r = 777;
  const rnd = () => { r = (r * 1103515245 + 12345) & 0x7fffffff; return r / 0x7fffffff; };
  for (let k = 0; k < N; k++) { let s = initState(W, 3), reps = 1, t = 0; while (s.S < MATURE && reps < 60) { const iv = ivlDays(s.S); t += iv; s = step(W, s, iv, rnd() < TARGET ? 3 : 1); reps++; } tot += reps; days += t; }
  return { reps: tot / N, days: days / N }; }

function drawCurve() {
  const cv = document.getElementById("curve"); if (!cv.clientWidth) return;
  const pts = modelPath(), tmax = Math.max(30, Math.min(500, pts[Math.min(pts.length - 1, 6)].t * 1.08)), tg = TARGET;
  const a = axes(cv, { x0: 0, x1: tmax, y0: 0, y1: 1.04, xt: ticks(0, tmax, 6), yt: [0, 0.25, 0.5, 0.75, 1], yf: (v) => pct(v), xl: "Days since first study", yl: "Chance of recall" });
  const { ctx, X, Y, L, T, pw, ph, P } = a;
  ctx.fillStyle = rgba(P.lo, P.dark ? 0.09 : 0.06); ctx.fillRect(L, Y(tg), pw, Y(0) - Y(tg));
  ctx.fillStyle = rgba(P.lo, 0.85); ctx.font = "12px " + FONT; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText("Below target: likely to forget", L + pw - 8, Y(tg * 0.55));
  const single = []; for (let i = 0; i <= 240; i++) { const t = tmax * i / 240; single.push([X(t), Y(Rof(t, pts[0].S))]); }
  ctx.beginPath(); ctx.moveTo(X(0), Y(0)); single.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(X(tmax), Y(0)); ctx.closePath(); ctx.fillStyle = vgrad(ctx, Y(1), Y(0), P.lo, 0.16, 0); ctx.fill();
  ctx.beginPath(); single.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.strokeStyle = rgba(P.lo, 1); ctx.lineWidth = 2; ctx.stroke();
  const saw = [];
  for (let k = 0; k < pts.length; k++) { const t0 = pts[k].t; if (t0 > tmax) break; const t1 = Math.min(tmax, k + 1 < pts.length ? pts[k + 1].t : tmax), S = pts[k].S; for (let i = 0; i <= 60; i++) { const t = t0 + (t1 - t0) * i / 60; saw.push([X(t), Y(Rof(t - t0, S))]); } }
  ctx.beginPath(); ctx.moveTo(X(0), Y(tg)); saw.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(saw[saw.length - 1][0], Y(tg)); ctx.closePath(); ctx.fillStyle = rgba(P.accent, P.dark ? 0.3 : 0.18); ctx.fill();
  ctx.setLineDash([5, 5]); ctx.strokeStyle = rgba(P.ink2, 0.9); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(L, Y(tg)); ctx.lineTo(L + pw, Y(tg)); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); saw.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.strokeStyle = rgba(P.accent, 1); ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();
  let lastX = -99; ctx.font = "600 12px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
  pts.forEach((p, k) => { if (p.t > tmax) return; const x = X(p.t); dotRing(ctx, x, Y(1), 4.5, rgba(P.accent, 1), rgba(P.panel, 1)); if (x - lastX > 26) { ctx.fillStyle = rgba(P.accent, 1); ctx.fillText("R" + (k + 1), x, Y(1) - 8); lastX = x; } });
  ctx.fillStyle = rgba(P.ink2, 1); ctx.font = "12px " + FONT; ctx.textAlign = "right"; ctx.textBaseline = "top"; ctx.fillText("Target " + pct(tg), L + pw - 4, Y(tg) + 5);
  const tip = document.getElementById("curveTip");
  if (hov.curve !== null && hov.curve >= L && hov.curve <= L + pw) {
    const t = Math.max(0, a.inv(hov.curve)); let k = 0; while (k + 1 < pts.length && pts[k + 1].t <= t) k++;
    const rw = Rof(t - pts[k].t, pts[k].S), rs = Rof(t, pts[0].S), x = X(t);
    ctx.strokeStyle = rgba(P.ink, 0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.stroke();
    dotRing(ctx, x, Y(rw), 5, rgba(P.accent, 1), rgba(P.panel, 1)); dotRing(ctx, x, Y(rs), 5, rgba(P.lo, 1), rgba(P.panel, 1));
    showTip(tip, x, Math.min(Y(rw), Y(rs)), "<b>Day " + Math.round(t) + "</b><br>With reviews: " + pct(rw) + " (" + (k + 1) + " review" + (k ? "s" : "") + " so far)<br>No reviews: " + pct(rs));
  } else hideTip(tip);
}
const OBS_EDGES = [0, 0.5, 1, 2, 4, 8, 16, 32, 64, 128, 256, 1e9];
const lx = (d) => Math.log2(1 + d);
function drawObs() {
  const cv = document.getElementById("obsCh"), tip = document.getElementById("obsTip"); if (!cv.clientWidth) return;
  obsBins = [];
  for (let b = 0; b < OBS_EDGES.length - 1; b++) { const inb = calib.filter((c) => c[2] >= OBS_EDGES[b] && c[2] < OBS_EDGES[b + 1]); if (inb.length < 8) continue;
    obsBins.push({ d: inb.reduce((s, c) => s + c[2], 0) / inb.length, y: inb.reduce((s, c) => s + c[1], 0) / inb.length, p: inb.reduce((s, c) => s + c[0], 0) / inb.length, n: inb.length }); }
  const dmax = Math.max(8, ...obsBins.map((b) => b.d * 1.3)), tk = [0, 1, 3, 7, 15, 31, 63, 127, 255, 511].filter((d) => d <= dmax);
  const a = axes(cv, { x0: 0, x1: lx(dmax), y0: 0.3, y1: 1, xt: tk.map(lx), xf: (v) => String(Math.round(Math.pow(2, v) - 1)), yt: [0.3, 0.5, 0.7, 0.9, 1], yf: (v) => pct(v), xl: "Days since previous review (log scale)", yl: "Recall" });
  const { ctx, X, Y, P, L, pw } = a, cl = (v) => Math.max(0.3, Math.min(1, v));
  if (!obsBins.length) { ctx.fillStyle = rgba(P.ink2, 1); ctx.font = "14px " + FONT; ctx.textAlign = "center"; ctx.fillText("Not enough review history yet.", L + pw / 2, Y(0.65)); hideTip(tip); return; }
  ctx.beginPath(); obsBins.forEach((b, i) => (i ? ctx.lineTo(X(lx(b.d)), Y(cl(b.p))) : ctx.moveTo(X(lx(b.d)), Y(cl(b.p))))); ctx.strokeStyle = rgba(P.accent, 1); ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
  let hb = null;
  for (const b of obsBins) { const x = X(lx(b.d)), y = Y(cl(b.y)), r = Math.min(14, 4 + Math.sqrt(b.n) * 0.25); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = rgba(rampRgb(b.y), 0.85); ctx.fill(); ctx.strokeStyle = rgba(P.panel, 1); ctx.lineWidth = 2; ctx.stroke(); if (hov.obs && Math.hypot(hov.obs.x - x, hov.obs.y - y) < r + 6) hb = { b, x, y, r }; }
  ctx.font = "12px " + FONT; ctx.fillStyle = rgba(P.ink2, 1); ctx.textAlign = "right"; ctx.textBaseline = "top"; ctx.fillText("Dots: your reviews. Dashed: model", L + pw - 4, Y(1) + 4);
  if (hb) showTip(tip, hb.x, hb.y - hb.r, "<b>About " + fmtDur(hb.b.d) + " after the previous review</b><br>You recalled " + pct(hb.b.y) + " of " + fmtN(hb.b.n) + " reviews<br>Model expected " + pct(hb.b.p)); else hideTip(tip);
}
function drawCal() {
  const cv = document.getElementById("calCh"), tip = document.getElementById("calTip"); if (!cv.clientWidth) return;
  const a = axes(cv, { x0: 0.3, x1: 1, y0: 0.3, y1: 1, xt: [0.3, 0.5, 0.7, 0.9, 1], yt: [0.3, 0.5, 0.7, 0.9, 1], xf: (v) => pct(v), yf: (v) => pct(v), xl: "Predicted recall", yl: "Actual recall" });
  const { ctx, X, Y, P } = a, cl = (v) => Math.max(0.3, Math.min(1, v));
  ctx.beginPath(); ctx.moveTo(X(0.3), Y(0.35)); ctx.lineTo(X(0.95), Y(1)); ctx.lineTo(X(1), Y(1)); ctx.lineTo(X(1), Y(0.95)); ctx.lineTo(X(0.35), Y(0.3)); ctx.lineTo(X(0.3), Y(0.3)); ctx.closePath(); ctx.fillStyle = rgba(P.accent, P.dark ? 0.12 : 0.08); ctx.fill();
  ctx.setLineDash([5, 5]); ctx.strokeStyle = rgba(P.ink2, 0.8); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(0.3), Y(0.3)); ctx.lineTo(X(1), Y(1)); ctx.stroke(); ctx.setLineDash([]);
  calBins = [];
  const edges = [0, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9, 0.95, 1.01];
  for (let b = 0; b < edges.length - 1; b++) { const inb = calib.filter((c) => c[0] >= edges[b] && c[0] < edges[b + 1]); if (inb.length < 8) continue;
    const px = inb.reduce((s, c) => s + c[0], 0) / inb.length, py = inb.reduce((s, c) => s + c[1], 0) / inb.length, se = 1.96 * Math.sqrt(Math.max(py * (1 - py), 0.0025) / inb.length);
    calBins.push({ px, py, n: inb.length, lo: py - se, hi: py + se, x: X(cl(px)), y: Y(cl(py)), r: Math.min(15, 4 + Math.sqrt(inb.length) * 0.2) }); }
  for (const b of calBins) { const c = rampRgb(b.py); ctx.strokeStyle = rgba(c, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, Y(cl(b.lo))); ctx.lineTo(b.x, Y(cl(b.hi))); ctx.stroke(); }
  let hb = null;
  for (const b of calBins) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fillStyle = rgba(rampRgb(b.py), 0.85); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = rgba(P.panel, 1); ctx.stroke(); if (hov.cal && Math.hypot(hov.cal.x - b.x, hov.cal.y - b.y) < b.r + 6) hb = b; }
  if (hb) showTip(tip, hb.x, hb.y - hb.r, "<b>" + fmtN(hb.n) + " reviews</b><br>Predicted " + pct(hb.px) + ", actual " + pct(hb.py)); else hideTip(tip);
}
function drawLoss() {
  const cv = document.getElementById("lossCh"), tip = document.getElementById("lossTip"); if (!cv.clientWidth) return;
  if (lossHist.length < 2) { const P = readPal(), { ctx, w, h } = prep(cv); ctx.fillStyle = rgba(P.ink2, 1); ctx.font = "14px " + FONT; ctx.textAlign = "center"; ctx.fillText("Calibration runs after your first sync.", w / 2, h / 2); hideTip(tip); return; }
  let y0 = Math.min(...lossHist), y1 = Math.max(...lossHist); const pad = (y1 - y0) * 0.15 || 0.01; y0 -= pad; y1 += pad;
  const n = lossHist.length - 1, a = axes(cv, { x0: 0, x1: n, y0, y1, xt: ticks(0, n, 5), yt: ticks(y0, y1, 4), yf: (v) => v.toFixed(3), xl: "Iteration", yl: "Log loss", L: 60 });
  const { ctx, X, Y, L, T, pw, ph, P } = a;
  ctx.beginPath(); ctx.moveTo(X(0), Y(y0)); lossHist.forEach((v, i) => ctx.lineTo(X(i), Y(v))); ctx.lineTo(X(n), Y(y0)); ctx.closePath(); ctx.fillStyle = vgrad(ctx, T, T + ph, P.accent, P.dark ? 0.28 : 0.18, 0.01); ctx.fill();
  ctx.beginPath(); lossHist.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v)))); ctx.strokeStyle = rgba(P.accent, 1); ctx.lineWidth = 2.2; ctx.stroke();
  let bi = 0; lossHist.forEach((v, i) => { if (v < lossHist[bi]) bi = i; });
  ctx.font = "12px " + FONT; dotRing(ctx, X(0), Y(lossHist[0]), 4.5, rgba(P.lo, 1), rgba(P.panel, 1)); ctx.fillStyle = rgba(P.ink2, 1); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("Start " + lossHist[0].toFixed(4), X(0) + 10, Y(lossHist[0]));
  dotRing(ctx, X(bi), Y(lossHist[bi]), 4.5, rgba(P.hi, 1), rgba(P.panel, 1)); ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText("Best " + lossHist[bi].toFixed(4) + " (" + Math.round((1 - lossHist[bi] / lossHist[0]) * 1000) / 10 + "% lower)", Math.min(L + pw, X(bi) + 4), Y(lossHist[bi]) - 10);
  if (hov.loss !== null && hov.loss >= L && hov.loss <= L + pw) { const i = Math.max(0, Math.min(n, Math.round(a.inv(hov.loss)))), x = X(i); ctx.strokeStyle = rgba(P.ink, 0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, T + ph); ctx.stroke(); dotRing(ctx, x, Y(lossHist[i]), 5, rgba(P.accent, 1), rgba(P.panel, 1)); showTip(tip, x, Y(lossHist[i]), "<b>Iteration " + i + "</b><br>Log loss " + lossHist[i].toFixed(4)); } else hideTip(tip);
}
function hook(id, key, fn, xy) { const cv = document.getElementById(id); cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); hov[key] = xy ? { x: e.clientX - r.left, y: e.clientY - r.top } : e.clientX - r.left; fn(); }); cv.addEventListener("pointerleave", () => { hov[key] = null; fn(); }); }
hook("curve", "curve", drawCurve); hook("obsCh", "obs", drawObs, true); hook("calCh", "cal", drawCal, true); hook("lossCh", "loss", drawLoss);

/* ---------- page ---------- */
function renderAll() {
  const cover = document.getElementById("coverage"), content = document.getElementById("content");
  if (!DATA || !DATA.cards.length) {
    content.hidden = true;
    cover.innerHTML = '<div class="empty"><h2>No cards synced yet</h2><p>Open <strong>traverse.link</strong> and log in, then click the <strong>Memory map</strong> button at the bottom left of the page and choose <strong>Sync all my cards</strong>. This dashboard fills in as soon as the sync finishes.</p></div>';
    document.getElementById("status").textContent = "Not synced yet"; return;
  }
  content.hidden = false;
  const D = DATA, now = Date.now();
  document.getElementById("status").textContent = "Synced " + new Date(D.at).toLocaleString();
  cover.innerHTML = "<p><strong>" + fmtN(D.nUnique) + " cards</strong> (" + fmtN(D.cards.length) + " card sides) across " + fmtN(new Set(D.cards.map((c) => c.topic)).size) + " levels and topics, with " + fmtN(D.nReviews) + " reviews over " + fmtN(D.days) + " study days.</p><p class=\"hint\">To refresh, open Traverse and click <strong>Memory map → Sync all my cards</strong> again. All data stays in this browser.</p>";
  const studied = D.cards.filter((c) => !c.neu), due = studied.filter((c) => c.isDue).length, mature = studied.filter((c) => c.I >= MATURE);
  const meanR = studied.length ? studied.reduce((s, c) => s + c.r, 0) / studied.length : 0;
  const repsM = mature.map((c) => c.reps), exp = expectedToLearn();
  const items = [
    [fmtN(D.nUnique), "Cards (" + fmtN(D.cards.length) + " sides)"], [fmtN(due), "Due now"], [fmtN(mature.length), "Mature (interval ≥ 21 d)"], [fmtDur(median(studied.map((c) => c.I)) || 0), "Median interval"],
    [pct(meanR), "Estimated recall right now"], [D.nAll ? pct(D.nOk / D.nAll) : "–", "Your actual recall on reviews"],
    [repsM.length ? (repsM.reduce((a, b) => a + b, 0) / repsM.length).toFixed(1) : "–", "Your reviews to reach 21 d (avg, incl. relearning)"], [exp.reps.toFixed(1), "Model: reviews to reach 21 d"]
  ];
  document.getElementById("statGrid").innerHTML = items.map((i) => '<div class="stat"><b>' + i[0] + "</b><span>" + i[1] + "</span></div>").join("");
  document.getElementById("targetOut").textContent = pct(TARGET);
  document.getElementById("curveNote").textContent = "Using the model fitted to your reviews: if you review each time recall falls to " + pct(TARGET) + ", an average card needs about " + exp.reps.toFixed(1) + " reviews over " + Math.round(exp.days) + " days to reach a 21-day stability. " + (repsM.length ? "Your " + fmtN(repsM.length) + " mature card sides actually took " + (repsM.reduce((a, b) => a + b, 0) / repsM.length).toFixed(1) + " reviews on average (median " + median(repsM) + "), including relearning after lapses." : "");
  calib = []; if (D.fitSeqs.length) lossOf(W, sampleSeqs(D.fitSeqs, 30000), calib);
  document.getElementById("obsNote").textContent = D.fitSeqs.length ? "Based on " + fmtN(calib.length) + " reviews where the full history of the card is in your Traverse log." : "";
  if (!fitting) setOpt(fitInfo ? "Calibrated on " + fmtN(fitInfo.n) + " reviews (" + new Date(fitInfo.at).toLocaleString() + "): log loss " + fitInfo.before.toFixed(4) + " → " + fitInfo.after.toFixed(4) + "." : "Using default parameters until calibration runs.");
  layoutMap(); drawCurve(); drawObs(); drawCal(); drawLoss();
}
document.getElementById("target").oninput = (e) => { TARGET = +e.target.value; renderAll(); };
document.getElementById("fitBtn").onclick = () => runFit();
document.getElementById("exportBtn").onclick = () => {
  if (!DATA) return; const out = { exported: new Date().toISOString(), model: { w: W, names: PNAMES }, cards: DATA.cards.map((c) => ({ card: c.label, keyword: c.kw, pinyin: c.py, topic: c.topic, side: c.side, intervalDays: +c.I.toFixed(2), ease: c.ef, reviews: c.reps, lapses: c.L, due: c.due ? new Date(c.due).toISOString() : null, recallNow: c.r == null ? null : +c.r.toFixed(3) })) };
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: "application/json" })); a.download = "recall-map-traverse.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
let clearArm = 0;
document.getElementById("clearBtn").onclick = async (e) => {
  if (Date.now() - clearArm > 4000) { clearArm = Date.now(); e.target.textContent = "Click again to delete"; return; }
  await chrome.storage.local.remove(["rmData", "rmFit"]); e.target.textContent = "Delete synced data"; RAW = null; DATA = null; fitInfo = null; lossHist = []; W = DEF.slice(); mapPts = []; renderAll();
};
addEventListener("resize", () => { if (DATA) { drawCurve(); drawObs(); drawCal(); drawLoss(); } });
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => renderAll());
setInterval(() => { if (DATA) { refreshRecall(Date.now()); } }, 60000);

async function load() {
  const st = await chrome.storage.local.get(["rmData", "rmFit", "rmStyle"]);
  setMapStyle(st.rmStyle || "planets", false);
  RAW = st.rmData || null;
  if (!RAW) { DATA = null; renderAll(); return; }
  build(RAW);
  if (st.rmFit && st.rmFit.dataAt === RAW.at && Array.isArray(st.rmFit.w)) { fitInfo = st.rmFit; W = fitInfo.w.slice(); lossHist = fitInfo.hist || []; refreshRecall(Date.now()); renderAll(); }
  else { if (st.rmFit && Array.isArray(st.rmFit.w)) { W = st.rmFit.w.slice(); fitInfo = st.rmFit; lossHist = st.rmFit.hist || []; } refreshRecall(Date.now()); renderAll(); runFit(); }
}
chrome.storage.onChanged.addListener((ch, area) => { if (area === "local" && ch.rmData) load(); });
load();
requestAnimationFrame(drawMap);

/* Recall Map for Traverse: sync script (runs on traverse.link, extension world).
   When you click "Sync all my cards", it reads your own Traverse data with the
   login session already in this browser, using read-only requests to Traverse's
   database (the same Google Firestore service the Traverse app talks to).
   It keeps only scheduling fields, review outcomes, level titles and card
   labels, and stores them in this extension's local storage. Your login token
   is used for these requests only and is never saved or sent anywhere else. */
(() => {
  if (window.__recallMapSync) return;
  window.__recallMapSync = true;

  const FS = "https://firestore.googleapis.com/v1/";
  const DEFAULT_PROJECT = "alley-d0944";
  const SCHED_FIELDS = ["cardId", "promptNr", "topicId", "authorUserName", "interval", "easeFactor", "repetitions", "lapses", "dueTime", "queue", "suspended"];
  const CARD_FIELDS = ["title", "fields.HANZI", "fields.KEYWORD", "fields.PINYIN"];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const enc = encodeURIComponent;

  function ts(v) {
    if (v == null) return null;
    if (typeof v === "string") { const t = Date.parse(v); return isNaN(t) ? null : t; }
    if (typeof v === "object" && "seconds" in v) return Number(v.seconds) * 1000;
    return null;
  }
  function val(v) {
    if (!v || typeof v !== "object") return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return Number(v.doubleValue);
    if ("booleanValue" in v) return !!v.booleanValue;
    if ("timestampValue" in v) return ts(v.timestampValue);
    if ("mapValue" in v) { const o = {}, f = (v.mapValue && v.mapValue.fields) || {}; for (const k in f) o[k] = val(f[k]); return o; }
    if ("arrayValue" in v) return ((v.arrayValue && v.arrayValue.values) || []).map(val);
    return null;
  }
  const F = (d, k) => (d.fields && d.fields[k] ? val(d.fields[k]) : undefined);
  const lastSeg = (name) => name.slice(name.lastIndexOf("/") + 1);
  const short = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");

  /* ---- your existing Traverse session (read in memory only) ---- */
  async function readAuthUser() {
    try {
      const dbs = indexedDB.databases ? await indexedDB.databases() : [];
      if (dbs.some((d) => d.name === "firebaseLocalStorageDb")) {
        const u = await new Promise((res) => {
          const rq = indexedDB.open("firebaseLocalStorageDb");
          rq.onerror = () => res(null);
          rq.onsuccess = () => {
            const db = rq.result;
            if (!db.objectStoreNames.contains("firebaseLocalStorage")) { db.close(); return res(null); }
            const g = db.transaction("firebaseLocalStorage", "readonly").objectStore("firebaseLocalStorage").getAll();
            g.onsuccess = () => { db.close(); const row = (g.result || []).find((r) => r && String(r.fbase_key || "").startsWith("firebase:authUser:")); res(row ? row.value : null); };
            g.onerror = () => { db.close(); res(null); };
          };
        });
        if (u) return u;
      }
    } catch (e) {}
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("firebase:authUser:")) return JSON.parse(localStorage.getItem(k));
      }
    } catch (e) {}
    return null;
  }
  function detectProject() {
    try {
      for (const e of performance.getEntriesByType("resource")) {
        const m = /projects(?:%2F|\/)([a-z0-9-]+)(?:%2F|\/)databases/i.exec(e.name);
        if (m) return m[1];
      }
    } catch (e) {}
    return DEFAULT_PROJECT;
  }

  /* ---- read-only Firestore requests ---- */
  let TOKEN = null;
  async function api(path, opt) {
    const r = await fetch(FS + path, Object.assign({}, opt || {}, { headers: Object.assign({ Authorization: "Bearer " + TOKEN }, (opt && opt.headers) || {}) }));
    if (r.status === 401) throw new Error("auth");
    if (r.status === 403) throw new Error("denied");
    if (!r.ok) throw new Error("Traverse returned an error (" + r.status + ")");
    return r.json();
  }
  async function listAll(base, coll, fields, onPage) {
    const out = []; let tok = "", guard = 0;
    do {
      const q = base + "/" + coll + "?pageSize=300" + fields.map((f) => "&mask.fieldPaths=" + enc(f)).join("") + (tok ? "&pageToken=" + enc(tok) : "");
      const j = await api(q);
      for (const d of j.documents || []) out.push(d);
      onPage && onPage(out.length);
      tok = j.nextPageToken || "";
      await sleep(60);
    } while (tok && ++guard < 500);
    return out;
  }

  async function runSync(withText, status) {
    const u = await readAuthUser();
    if (!u || !u.uid || !u.stsTokenManager) throw new Error("Couldn’t find your Traverse login in this browser. Log in to Traverse, reload the page and try again.");
    if (u.stsTokenManager.expirationTime && u.stsTokenManager.expirationTime < Date.now() + 60e3) throw new Error("Your Traverse session needs refreshing. Reload this Traverse page, wait a few seconds, then sync again.");
    TOKEN = u.stsTokenManager.accessToken;
    const uid = u.uid, project = detectProject();
    const db = "projects/" + project + "/databases/(default)", base = db + "/documents";
    const me = "userNames/" + enc(uid);
    try {
      status("Reading your card schedules…");
      const sdocs = await listAll(base, me + "/schedules", SCHED_FIELDS, (n) => status("Reading your card schedules… " + n.toLocaleString()));
      const schedules = sdocs.map((d) => [
        lastSeg(d.name), short(F(d, "cardId"), 120), F(d, "promptNr") || 0, short(F(d, "topicId"), 60), short(F(d, "authorUserName"), 60),
        Number(F(d, "interval")) || 0, Number(F(d, "easeFactor")) || 2.5, F(d, "repetitions") || 0, F(d, "lapses") || 0,
        F(d, "dueTime") || 0, short(F(d, "queue"), 12), F(d, "suspended") ? 1 : 0, ts(d.createTime) || 0, ts(d.updateTime) || 0
      ]);

      status("Reading your review history…");
      const edocs = await listAll(base, me + "/events", ["review"], (n) => status("Reading your review history… " + n + " days"));
      const reviews = [];
      for (const d of edocs) for (const e of F(d, "review") || []) if (e && e.schedule && e.time) reviews.push([String(e.schedule).slice(0, 200), e.time, Number(e.ease) || 0, Number(e.answerTimeMillis) || 0]);

      status("Reading level names…");
      const prof = await api(base + "/" + me + "?mask.fieldPaths=courseDetails");
      const topics = {}, cd = F(prof, "courseDetails") || {};
      for (const a in cd) { const m = cd[a]; if (m && typeof m === "object") for (const tid in m) { const t = m[tid] && m[tid].title; if (t) topics[tid] = String(t).trim().slice(0, 80); } }

      const cards = {};
      if (withText) {
        const keys = [...new Set(schedules.filter((s) => s[1] && s[4]).map((s) => s[4] + "/" + s[1]))];
        for (let i = 0; i < keys.length; i += 100) {
          status("Reading card text… " + Math.min(i + 100, keys.length).toLocaleString() + " of " + keys.length.toLocaleString());
          const names = keys.slice(i, i + 100).map((k) => { const j = k.indexOf("/"); return base + "/userNames/" + k.slice(0, j) + "/cards/" + k.slice(j + 1); });
          try {
            const res = await api(db + "/documents:batchGet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ documents: names, mask: { fieldPaths: CARD_FIELDS } }) });
            for (const r of res || []) if (r.found) {
              const n = r.found.name, parts = n.split("/documents/userNames/")[1].split("/cards/");
              const fl = F(r.found, "fields") || {};
              cards[parts[0] + "/" + parts[1]] = [short(F(r.found, "title"), 60), short(fl.HANZI, 40), short(fl.KEYWORD, 60), short(fl.PINYIN, 40)];
            }
          } catch (e) { if (e.message === "auth" || e.message === "denied") throw e; }
          await sleep(80);
        }
      }
      status("Saving…");
      const data = { v: 2, at: Date.now(), schedules, reviews, topics, cards };
      await chrome.storage.local.set({ rmData: data });
      return data;
    } catch (e) {
      if (e.message === "auth") throw new Error("Your Traverse session has expired. Reload this Traverse page, wait a few seconds, then sync again.");
      if (e.message === "denied") throw new Error("Traverse’s database didn’t allow this read (permission denied), so a full sync isn’t possible this way. Nothing was changed.");
      throw e;
    } finally { TOKEN = null; }
  }

  /* ---- small panel on the Traverse page ---- */
  function addUI() {
    if (document.getElementById("recallmap-host")) return;
    const host = document.createElement("div");
    host.id = "recallmap-host";
    host.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:2147483646";
    const root = host.attachShadow({ mode: "closed" });
    root.innerHTML = '<style>' +
      '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}' +
      '.pill{font-weight:600;font-size:13px;color:#fff;background:#2F4A8A;border:0;border-radius:999px;padding:9px 14px 9px 12px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);display:flex;gap:8px;align-items:center}' +
      '.pill:hover{background:#243b70}i{width:10px;height:10px;border-radius:50%;border:2px solid #fff;display:inline-block}' +
      '.panel{position:absolute;left:0;bottom:48px;width:300px;background:#fff;color:#14243A;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:16px;font-size:14px;line-height:1.45}' +
      '.panel[hidden]{display:none}.panel h3{margin:0 0 6px;font-size:15px}.panel p{margin:0 0 10px;color:#4F5F75;font-size:13px}' +
      '.btn{width:100%;font-weight:600;font-size:14px;border-radius:10px;padding:9px 12px;cursor:pointer;margin-top:8px;border:1px solid #D3DBE3;background:#fff;color:#14243A}' +
      '.btn.primary{background:#2F4A8A;border-color:#2F4A8A;color:#fff}.btn:disabled{opacity:.6;cursor:default}' +
      'label{display:flex;gap:8px;align-items:center;font-size:13px;color:#4F5F75}.st{margin-top:10px;font-size:13px;color:#2F4A8A;min-height:18px}.err{color:#C2412D}' +
      'button:focus-visible{outline:2px solid #2F4A8A;outline-offset:2px}</style>' +
      '<div class="panel" hidden><h3>Recall Map</h3><p>Reads all your card schedules and review history from Traverse (read-only) and opens your memory map.</p>' +
      '<label><input type="checkbox" checked> Include card text (keyword and pinyin)</label>' +
      '<button class="btn primary" data-a="sync">Sync all my cards</button><button class="btn" data-a="open">Open memory map</button><div class="st" role="status"></div></div>' +
      '<button class="pill" type="button" aria-expanded="false"><i></i><span>Memory map</span></button>';
    const panel = root.querySelector(".panel"), pill = root.querySelector(".pill"), st = root.querySelector(".st"), syncBtn = root.querySelector('[data-a="sync"]'), cb = root.querySelector("input");
    const status = (t, err) => { st.textContent = t; st.className = "st" + (err ? " err" : ""); };
    pill.addEventListener("click", () => { panel.hidden = !panel.hidden; pill.setAttribute("aria-expanded", String(!panel.hidden)); });
    root.querySelector('[data-a="open"]').addEventListener("click", () => { try { chrome.runtime.sendMessage({ type: "open-dashboard" }); } catch (e) { status("Reload this page, then try again.", true); } });
    syncBtn.addEventListener("click", async () => {
      syncBtn.disabled = true;
      try {
        const d = await runSync(cb.checked, (t) => status(t));
        status("Done: " + d.schedules.length.toLocaleString() + " card sides and " + d.reviews.length.toLocaleString() + " reviews.");
        try { chrome.runtime.sendMessage({ type: "open-dashboard" }); } catch (e) {}
      } catch (e) { status(e.message || "Sync failed.", true); }
      syncBtn.disabled = false;
    });
    chrome.storage.local.get("rmData").then((r) => { if (r.rmData) status("Last synced " + new Date(r.rmData.at).toLocaleString() + "."); }).catch(() => {});
    document.documentElement.appendChild(host);
  }
  addUI();
})();

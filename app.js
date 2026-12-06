/* 上伊那牡丹 巡礼手册 — offline single-page guide. Data: data.json (built by scripts/build_site.py) */
"use strict";

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
  split: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 3v18"/></svg>',
  stamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6l-1 7h3a2 2 0 0 1 2 2v3H5v-3a2 2 0 0 1 2-2h3z"/><path d="M5 20h14"/></svg>',
  ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
  nav: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-8-8 18-2-8-8-2z"/></svg>',
};

/* ---------------- storage (per-device conveniences; every access guarded) ---------------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem("seichi." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("seichi." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};
let visited = new Set(store.get("visited", []));
const saveVisited = () => store.set("visited", [...visited]);

let D = null; // data.json
const app = $("#app");

function toast(msg, ms = 1800) {
  const t = $("#toast");
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms);
}

/* ---------------- helpers ---------------- */
const region = (id) => D.regions.find((r) => r.id === +id);
const regionDone = (r) => r.spots.filter((n) => visited.has(n)).length;
const cover = (r) => r.cover || D.spots[r.spots[0]].thumb;
function spotRow(s, hl) {
  const r = region(s.region);
  const name = hl ? highlight(s.name, hl) : esc(s.name);
  return `<a class="row" href="#/s/${s.no}">
    <div class="th"><img src="${s.thumb}" alt="" loading="lazy" decoding="async"><span class="cnt">${s.shots.length} 张</span></div>
    <div class="bd"><div class="no" style="color:${r.color}">${s.no}</div><div class="nm">${name}</div><div class="jp">${esc(s.jp)} · ${esc(s.eps)}</div></div>
    <button class="ck ${visited.has(s.no) ? "on" : ""}" data-ck="${s.no}" aria-label="打卡">${visited.has(s.no) ? ICON.check : ""}</button>
  </a>`;
}
function highlight(text, q) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return esc(text);
  return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
}
function bindChecks(root) {
  root.querySelectorAll("[data-ck]").forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault(); e.stopPropagation();
    const no = b.dataset.ck;
    visited.has(no) ? visited.delete(no) : visited.add(no);
    saveVisited();
    b.classList.toggle("on", visited.has(no));
    b.innerHTML = visited.has(no) ? ICON.check : "";
    if (visited.has(no)) toast(`已打卡 ${no}`);
  }));
}

/* ---------------- pages ---------------- */
function renderHome() {
  const total = D.order.length, done = D.order.filter((n) => visited.has(n)).length;
  const shots = D.order.reduce((a, n) => a + D.spots[n].shots.length, 0);
  const last = store.get("last", null);
  const ls = last && D.spots[last];
  app.innerHTML = `<div class="page">
    <header class="hero">
      <div class="kicker">上伊那ぼたん、酔へる姿は百合の花</div>
      <h1>圣地巡礼手册</h1>
      <div class="sub">${D.regions.length} 个区域 · ${total} 个地点 · ${shots} 张截图 · 已打卡 ${done}</div>
    </header>
    <div class="status" id="status"><span class="dot"></span><span class="txt">检查离线状态…</span></div>
    ${ls ? `<a class="resume" href="#/s/${ls.no}"><img src="${ls.thumb}" alt=""><div><div class="l">继续上次</div><div class="n">${ls.no} ${esc(ls.name)}</div><div class="jp" style="font-size:12px;color:var(--muted)">${esc(region(ls.region).name)}</div></div></a>` : ""}
    <label class="search">${ICON.search}<input id="q" type="search" placeholder="搜索地点、编号或日文名" autocomplete="off"></label>
    <div id="results"></div>
    <div id="regions">
      <div class="section-h"><h2>区域</h2><span>编号 = 区域.序号，与地图一致</span></div>
      <div class="regions">${D.regions.map((r) => {
        const d = regionDone(r), n = r.spots.reduce((a, x) => a + D.spots[x].shots.length, 0);
        return `<a class="rcard" href="#/r/${r.id}"><img src="${cover(r)}" alt="" loading="lazy" decoding="async">
          ${d ? `<span class="prog">✓ ${d}/${r.spots.length}</span>` : ""}
          <div class="meta"><div><span class="num" style="background:${r.color}">${r.id}</span><span class="name">${esc(r.name)}</span></div>
          <div class="info">${r.spots.length} 个地点 · ${n} 张截图 · 起点 ${esc(r.start)}</div></div></a>`;
      }).join("")}</div>
    </div>
    <div class="help">
      <details><summary>怎么离线使用 / 添加到主屏幕</summary>
        <p><b>安卓 Chrome：</b>右上角 ⋮ → 「添加到主屏幕」或「安装应用」。</p>
        <p><b>iPhone Safari：</b>底部分享按钮 → 「添加到主屏幕」。<b>注意</b>：主屏幕上的 App 和 Safari 是分开存储的，添加后要<b>从主屏幕图标联网打开一次</b>，等它自己显示「已可离线使用」。</p>
        <p>联网打开时会自动下载全部截图（约 20MB，上方显示进度），显示「已可离线使用」后断网也能看。出发前在酒店 Wi-Fi 下打开一次即可；攻略有更新时，联网打开会自动更新。</p>
      </details>
      <details><summary>使用说明</summary>
        <p>地点页最上方的「在 Google 地图中打开」用于导航（需要联网）。</p>
        <p>点<b>截图</b>进入对比页：可以实时取景（动画画面半透明叠在取景框上，方便对准角度），也可以拍照或从相册选图；拖动、双指缩放对齐，再用「动画调色」把照片调成动画的色调（默认只需调强度；「细节调整」里可换参考截图、天空单独调色、影调、柔光、鲜艳、亮度、对比、色温），「调色前后」划片看效果，「拼接动画」看左动画右实景的自然拼接；最后生成上下 / 左右 / 拼接 / 三联 / 单张对比图（默认只有图片和边框，边框颜色、宽度可调；右上角「水印」加上点位信息和署名），分享或存到相册。这些都能离线用。对比页下方还有两个在线工具作备用。</p>
        <p>截图右上角按钮可全屏放大，双指缩放、左右滑动切换。</p>
        <p>右侧圆圈 / 地点页的「打卡」按钮可以记录去过的地方，只保存在本机。</p>
        <p>地点按步行路线编号，与 Google My Map 和 PDF 攻略一致。</p>
      </details>
    </div>
    <div class="foot">数据来源 anitabi.cn · 截图取自动画本篇 · 个人巡礼用</div>
  </div>`;
  const q = $("#q");
  q.value = store.get("q", "");
  const run = () => {
    const v = q.value.trim(); store.set("q", v);
    $("#regions").hidden = !!v;
    if (!v) { $("#results").innerHTML = ""; return; }
    const lv = v.toLowerCase();
    const hits = D.order.map((n) => D.spots[n]).filter((s) =>
      (s.no + " " + s.name + " " + s.jp + " " + s.eps + " " + region(s.region).name).toLowerCase().includes(lv));
    $("#results").innerHTML = `<div class="section-h"><h2>搜索结果</h2><span>${hits.length} 个</span></div>` +
      (hits.length ? `<div class="list">${hits.map((s) => spotRow(s, v)).join("")}</div>` : `<div class="empty">没有找到「${esc(v)}」</div>`);
    bindChecks($("#results"));
  };
  q.addEventListener("input", run);
  run();
  offlineStatus();
}

function renderRegion(id) {
  const r = region(id);
  if (!r) return go("#/");
  const n = r.spots.reduce((a, x) => a + D.spots[x].shots.length, 0);
  app.innerHTML = `<div class="page">
    <div class="topbar"><a class="icon-btn" href="#/" aria-label="返回">${ICON.back}</a><div class="t">${r.id}. ${esc(r.name)}</div></div>
    <div class="rhead"><h1><span class="num" style="background:${r.color};color:#fff;border-radius:9px;padding:0 9px;font-size:18px">${r.id}</span>${esc(r.name)}</h1>
      <div class="sub">${r.spots.length} 个地点 · ${n} 张截图 · 已打卡 ${regionDone(r)} · 起点 ${esc(r.start)}</div></div>
    <div class="maps">${r.maps.map((m, i) => `<button class="mapbox" data-map="${i}"><img src="${m}" alt="区域地图" loading="lazy"><span class="zoom-hint">${i ? "起点周边" : "全图"} · 点击放大</span></button>`).join("")}</div>
    ${r.tips.length ? `<details class="tips"><summary>交通 · 路线 · 提示</summary><dl>${r.tips.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></details>` : ""}
    <div class="section-h"><h2>地点</h2><span>按步行路线排序</span></div>
    <div class="list">${r.spots.map((x) => spotRow(D.spots[x])).join("")}</div>
  </div>`;
  app.querySelectorAll("[data-map]").forEach((b) => b.addEventListener("click", () =>
    viewer.open(r.maps.map((m, i) => ({ src: m, cap: `${r.id}. ${r.name} · ${i ? "起点周边" : "全图"}` })), +b.dataset.map)));
  bindChecks(app);
}

function renderSpot(no) {
  const s = D.spots[no];
  if (!s) return go("#/");
  store.set("last", no);
  const r = region(s.region);
  const i = D.order.indexOf(no);
  const prev = D.spots[D.order[i - 1]], next = D.spots[D.order[i + 1]];
  const pl = (x, cls, label) => x
    ? `<a class="${cls}" href="#/s/${x.no}"><div class="d">${label}${x.region !== s.region ? " · " + esc(region(x.region).name) : ""}</div><div class="n">${x.no} ${esc(x.name)}</div></a>`
    : `<a class="${cls} dis"></a>`;
  const done = visited.has(no);
  app.innerHTML = `<div class="page">
    <div class="topbar"><a class="icon-btn" href="#/r/${r.id}" aria-label="返回">${ICON.back}</a>
      <div class="t">${esc(r.name)}</div><a class="icon-btn" href="#/" aria-label="首页">${ICON.home}</a></div>
    <div class="shead">
      <span class="no" style="background:${r.color}">${s.no}</span>
      <h1>${esc(s.name)}</h1><div class="jp">${esc(s.jp)}</div>
      <div class="chips"><span class="chip">${esc(s.eps)}</span><span class="chip">${s.shots.length} 张截图</span><span class="chip">${s.lat.toFixed(5)}, ${s.lng.toFixed(5)}</span></div>
      <div class="actions">
        <a class="btn primary" href="${s.gmap}" target="_blank" rel="noopener">${ICON.nav}在 Google 地图中打开</a>
        <button class="btn ${done ? "done" : ""}" id="ck">${done ? ICON.check + "已打卡" : "打卡"}</button>
      </div>
      ${s.notes.length ? `<div class="notes">${s.notes.map((n) => `<p>⚠ ${esc(n)}</p>`).join("")}</div>` : ""}
    </div>
    <div class="hint">${ICON.camera.replace("<svg", '<svg width="14" height="14"')} 点截图 → 拍照对比、生成对比图；右上角按钮放大</div>
    <div class="shots">${s.shots.map((sh, k) => {
      const [ep, ...rest] = sh.cap.split(" · ");
      return `<figure class="shot">
        <a class="im" href="#/c/${s.no}/${k + 1}"><img src="${sh.src}" alt="${esc(sh.cap)}" loading="${k < 2 ? "eager" : "lazy"}" decoding="async">
          <span class="pin ${PHOTO_KEYS.has(slotKey(s.no, k + 1)) ? "done" : ""}">${PHOTO_KEYS.has(slotKey(s.no, k + 1)) ? ICON.check + "已拍 · 对比" : ICON.camera + "对比"}</span>
          <button class="zoom" data-z="${k}" aria-label="放大">${ICON.zoom}</button></a>
        <figcaption><span class="k">${k + 1}/${s.shots.length}</span>${esc(ep)}${rest.length ? " · " + esc(rest.join(" · ")) : ""}</figcaption>
      </figure>`;
    }).join("")}</div>
  </div>
  <nav class="pager"><div class="in">${pl(prev, "prev", "‹ 上一个")}${pl(next, "next", "下一个 ›")}</div></nav>`;
  app.querySelectorAll("[data-z]").forEach((b) => b.addEventListener("click", (e) => {
    e.preventDefault(); e.stopPropagation();
    viewer.open(s.shots.map((x) => ({ src: x.src, cap: `${s.no} ${s.name} · ${x.cap}` })), +b.dataset.z);
  }));
  $("#ck").addEventListener("click", () => {
    visited.has(no) ? visited.delete(no) : visited.add(no);
    saveVisited();
    const on = visited.has(no);
    $("#ck").className = "btn" + (on ? " done" : "");
    $("#ck").innerHTML = on ? ICON.check + "已打卡" : "打卡";
    if (on) toast(`已打卡 ${no} · 本区 ${regionDone(r)}/${r.spots.length}`);
  });
}


/* ---------------- compare: anime frame vs. a real photo, fully offline ---------------- */
const TITLE = document.title.replace(/\s*巡礼手册\s*$/, "");
const CMP = { no: null, k: 0, refK: null, photo: null, date: null, s: 1, ox: 0, oy: 0, alpha: 0,
  view: "", div: 0.5, seam: 0.5, // preview: "" | "ba" (before/after slider) | "seam" (anime left, photo right)
  layout: store.get("cmpLayout", "v").replace("d", "s"), g: Object.assign({ on: true }, Grade.DEFAULTS, store.get("grade2", {})) };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const fmtDate = (d) => `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;

// draw img to cover (x,y,w,h); s >= 1 zooms, ox/oy shift by a fraction of the box
function drawCover(ctx, img, x, y, w, h, s = 1, ox = 0, oy = 0) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const k = Math.max(w / iw, h / ih) * s, dw = iw * k, dh = ih * k;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(img, x + (w - dw) / 2 + ox * w, y + (h - dh) / 2 + oy * h, dw, dh);
  ctx.restore();
}
function clampView() {
  const p = CMP.photo; if (!p) return;
  const iw = p.img.naturalWidth, ih = p.img.naturalHeight, bh = 9 / 16;
  const k = Math.max(1 / iw, bh / ih) * CMP.s;
  const ex = (iw * k - 1) / 2, ey = (ih * k / bh - 1) / 2;
  CMP.ox = clamp(CMP.ox, -ex, ex); CMP.oy = clamp(CMP.oy, -ey, ey);
}
/* ---- per-frame photos ("<spot>/<k>"): decoded slots in memory + IndexedDB, so they survive reloads.
   Photos taken in the page's viewfinder or via "拍照" are NOT in the phone's album, so losing them hurts. ---- */
const idb = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((ok, no) => {
    try {
      const r = indexedDB.open("seichi", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("photos");
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    } catch (e) { no(e); }
  }));
  const run = (mode, fn) => open().then((db) => new Promise((ok, no) => {
    const tx = db.transaction("photos", mode), req = fn(tx.objectStore("photos"));
    tx.oncomplete = () => ok(req && req.result); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error);
  }));
  return {
    put: (k, v) => run("readwrite", (s) => s.put(v, k)).then(() => true, () => false),
    del: (k) => run("readwrite", (s) => s.delete(k)).catch(() => {}),
    get: (k) => run("readonly", (s) => s.get(k)).catch(() => null),
    keys: () => run("readonly", (s) => s.getAllKeys()).catch(() => []),
  };
})();
const SLOTS = new Map();     // key -> { img, url, blob, date, s, ox, oy, saved }
let PHOTO_KEYS = new Set();  // every frame that has a photo (IndexedDB + this session)
const slotKey = (no, k) => `${no}/${k}`;
const record = (sl) => ({ buf: sl.buf, type: sl.blob.type || "image/jpeg", date: +sl.date, s: sl.s, ox: sl.ox, oy: sl.oy });

function useSlot(key) { // make `key` the working photo (CMP.photo / s / ox / oy / date)
  saveView(false);
  CMP.key = key;
  const sl = SLOTS.get(key) || null;
  CMP.photo = sl; CMP.date = sl ? sl.date : null;
  CMP.s = sl ? sl.s : 1; CMP.ox = sl ? sl.ox : 0; CMP.oy = sl ? sl.oy : 0;
}
let saveT = 0;
function saveView(persist = true) {
  const sl = CMP.photo;
  if (!sl || SLOTS.get(CMP.key) !== sl) return;
  sl.s = CMP.s; sl.ox = CMP.ox; sl.oy = CMP.oy;
  if (persist) { clearTimeout(saveT); const k = CMP.key; saveT = setTimeout(() => idb.put(k, record(sl)), 400); }
}
function evict() { // keep at most 5 decoded photos; the rest reload from IndexedDB on demand
  for (const [k, sl] of SLOTS) {
    if (SLOTS.size <= 5) break;
    if (k !== CMP.key && sl.saved) { URL.revokeObjectURL(sl.url); SLOTS.delete(k); }
  }
}
async function loadSlot(key) {
  if (SLOTS.has(key)) return SLOTS.get(key);
  if (!PHOTO_KEYS.has(key)) return null;
  const rec = await idb.get(key);
  if (!rec || !(rec.buf || rec.blob) || SLOTS.has(key)) return SLOTS.get(key) || null;
  const blob = rec.blob || new Blob([rec.buf], { type: rec.type || "image/jpeg" });
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImg(url);
    const sl = { img, url, blob, buf: rec.buf || await blob.arrayBuffer(), date: new Date(rec.date || Date.now()), s: rec.s || 1, ox: rec.ox || 0, oy: rec.oy || 0, saved: true };
    SLOTS.set(key, sl); evict(); return sl;
  } catch (e) { URL.revokeObjectURL(url); return null; }
}
// decode, shrink to <= 2048px (the comparison panels are 1280 wide; full 12MP photos would exhaust phone memory)
async function setPhoto(blob, date) {
  let url = URL.createObjectURL(blob), img;
  try { img = await loadImg(url); } catch (e) {
    URL.revokeObjectURL(url);
    toast("读不了这张图片（HEIC 等格式请先转成 JPG，或直接用「拍照」）", 3500); return false;
  }
  const iw = img.naturalWidth, ih = img.naturalHeight, sc = Math.min(1, 2048 / Math.max(iw, ih));
  if (sc < 1 || blob.type !== "image/jpeg") {
    const c = document.createElement("canvas"); c.width = Math.round(iw * sc); c.height = Math.round(ih * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const small = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    if (small) {
      const u2 = URL.createObjectURL(small);
      try { img = await loadImg(u2); URL.revokeObjectURL(url); url = u2; blob = small; } catch (e) { URL.revokeObjectURL(u2); }
    }
  }
  const key = CMP.key, old = SLOTS.get(key);
  if (old) URL.revokeObjectURL(old.url);
  let buf = null;
  try { buf = await blob.arrayBuffer(); } catch (e) { /* very old browser: memory only */ }
  const sl = { img, url, blob, buf, date: date || new Date(), s: 1, ox: 0, oy: 0, saved: false };
  SLOTS.set(key, sl); PHOTO_KEYS.add(key); CMP.lastKey = key;
  CMP.photo = null; useSlot(key);
  sl.saved = !!buf && await idb.put(key, record(sl));
  evict();
  return true;
}
function removePhoto() {
  const key = CMP.key, sl = SLOTS.get(key);
  if (sl) URL.revokeObjectURL(sl.url);
  SLOTS.delete(key); PHOTO_KEYS.delete(key); idb.del(key);
  CMP.photo = null; useSlot(key);
}

// a full-screen layer that the phone's back button / gesture closes
let modalOpen = null;
function modal(el, onClose) {
  document.body.appendChild(el); document.body.style.overflow = "hidden";
  let pushed = false, closed = false;
  try { history.pushState({ modal: 1 }, "", location.hash || "#/"); pushed = true; } catch (e) { /* ignore */ }
  const done = () => {
    if (closed) return; closed = true;
    window.removeEventListener("popstate", pop);
    el.remove(); document.body.style.overflow = ""; modalOpen = null;
    if (onClose) onClose();
  };
  const pop = () => { pushed = false; done(); };
  window.addEventListener("popstate", pop);
  modalOpen = { close() { if (pushed) { pushed = false; history.back(); } else done(); }, drop: done };
  return modalOpen;
}

function onlineLinks(s, sh) {
  const q = (o) => Object.entries(o).filter(([, v]) => v != null && v !== "").map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
  const p = sh.pid && D.pts && D.pts[sh.pid];
  const g = p && p[2] != null ? `${p[2]},${p[3]}` : `${s.lat},${s.lng}`;
  const own = new URL(sh.src, location.href).href;
  return {
    // compose.anitabi.cn only loads images hosted by anitabi -> the community screenshot of this point
    compose: p ? `https://compose.anitabi.cn/?${q({ url: "https://image-anitabi.magiconch.com/" + p[1], bid: D.bid, name: p[0], pid: sh.pid, g })}` : null,
    // image-merge loads any CORS image -> our own frame
    merge: `https://lab.magiconch.com/image-merge/?${q({ url: own, bid: D.bid, name: s.name, pid: sh.pid, g })}`,
  };
}

/* photo pipeline: aligned 16:9 crop -> (optional) anime grading. Caches keep slider drags cheap. */
const REF = { src: null, stats: null, wait: null };
function ensureRef(src, then) {
  if (REF.src === src && (REF.stats || REF.wait)) { if (REF.stats) then(); return; }
  REF.src = src; REF.stats = null;
  REF.wait = loadImg(src).then((img) => {
    if (REF.src !== src) return;
    const c = document.createElement("canvas"); c.width = 480; c.height = 270;
    drawCover(c.getContext("2d"), img, 0, 0, 480, 270);
    REF.stats = Grade.analyze(c); REF.wait = null; then();
  }).catch(() => { REF.wait = null; });
}
function cropPhoto(w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  drawCover(c.getContext("2d"), CMP.photo.img, 0, 0, w, h, CMP.s, CMP.ox, CMP.oy);
  return c;
}
// cache: {key, crop, plan, planRef, out}; raw=true skips grading
function photoView(w, h, cache, raw) {
  const key = [w, h, CMP.s, CMP.ox, CMP.oy, CMP.photo.url].join("|");
  if (cache.key !== key) { cache.key = key; cache.crop = cropPhoto(w, h); cache.plan = null; }
  if (raw || !CMP.g.on || !REF.stats) return cache.crop;
  if (!cache.plan || cache.planRef !== REF.src) { cache.plan = Grade.prepare(cache.crop, REF.stats); cache.planRef = REF.src; }
  cache.out = cache.out || document.createElement("canvas");
  return Grade.render(cache.plan, CMP.g, cache.out);
}

const GSLIDERS = [ // key, label, min, max, scale (slider units -> param); strength is shown outside the details
  ["strength", "强度", 0, 100, 100], ["tone", "影调", 0, 100, 100], ["bloom", "柔光", 0, 100, 100],
  ["sat", "鲜艳", -50, 50, 100], ["bright", "亮度", -25, 25, 1], ["contrast", "对比", -30, 30, 100], ["temp", "色温", -20, 20, 1],
];
const LAYOUTS = [["v", "上下"], ["h", "左右"], ["s", "拼接"], ["t", "三联"], ["p", "单张"]];

// anime on the left, photo on the right, blended across a soft vertical seam at pos (0..1)
function drawSeam(ctx, anime, photo, x, y, w, h, pos) {
  drawCover(ctx, photo, x, y, w, h);
  const L = document.createElement("canvas"); L.width = Math.round(w); L.height = Math.round(h);
  const lx = L.getContext("2d"), f = 0.1 * L.width, sx = pos * L.width;
  drawCover(lx, anime, 0, 0, L.width, L.height);
  const gr = lx.createLinearGradient(sx - f / 2, 0, sx + f / 2, 0);
  gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  lx.globalCompositeOperation = "destination-in"; lx.fillStyle = gr; lx.fillRect(0, 0, L.width, L.height);
  ctx.drawImage(L, x, y, w, h);
}

function renderCompare(no, k) {
  const s = D.spots[no];
  if (!s || !s.shots.length) return go("#/");
  k = clamp(parseInt(k, 10) || 1, 1, s.shots.length);
  const sh = s.shots[k - 1];
  if (CMP.no !== no) CMP.refK = null;
  CMP.no = no; CMP.k = k;
  const key = slotKey(no, k);
  useSlot(key);
  const refK = () => clamp(CMP.refK || k, 1, s.shots.length);
  const L = onlineLinks(s, sh), g = CMP.g;
  const gval = (key, sc) => Math.round(g[key] * sc);
  const gslider = ([key, label, mn, mx, sc], cls = "") => `<label class="gs ${cls}"><span>${label}</span><input type="range" data-g="${key}" min="${mn}" max="${mx}" value="${gval(key, sc)}"><b>${gval(key, sc)}</b></label>`;
  app.innerHTML = `<div class="page">
    <div class="topbar"><a class="icon-btn" href="#/s/${s.no}" aria-label="返回">${ICON.back}</a>
      <div class="t">对比 · ${s.no} ${esc(s.name)}</div><a class="icon-btn" href="#/" aria-label="首页">${ICON.home}</a></div>
    ${s.shots.length > 1 ? `<div class="strip">${s.shots.map((x, i) =>
      `<a href="#/c/${s.no}/${i + 1}" class="${i + 1 === k ? "on" : ""} ${PHOTO_KEYS.has(slotKey(s.no, i + 1)) ? "has" : ""}" data-rep data-k="${i + 1}"><img src="${x.src}" alt="" decoding="async"><span>${i + 1}</span></a>`).join("")}</div>` : ""}
    <div class="cmp">
      <div class="cbox"><img src="${sh.src}" alt="${esc(sh.cap)}"><span class="tag">动画 · ${esc(sh.cap)}</span></div>
      <div class="cbox photo" id="pbox"><canvas id="pc"></canvas>
        <div class="pempty" id="pempty">${ICON.camera}<div>到现场后拍一张同角度的照片</div><button class="reuse" id="reuse" hidden></button></div>
        <span class="tag" id="ptag" hidden>实景</span>
        <button class="pdel" id="pdel" aria-label="移除这张实景照片" hidden>✕</button></div>
    </div>
    <div class="adj" id="adj" hidden>
      <div class="views" id="views"><button data-v="ba">${ICON.split}调色前后</button><button data-v="seam">${ICON.split}拼接动画</button></div>
      <label class="field"><span>叠加动画</span><input type="range" id="al" min="0" max="100" value="${Math.round(CMP.alpha * 100)}"><b id="alv">${Math.round(CMP.alpha * 100)}%</b></label>
      <div class="sub2">拖动 / 双指缩放实景照片，和动画对齐（叠加只用于对齐，不会出现在对比图里）<button id="reset">复位</button></div>
      <div class="grade ${g.on ? "on" : ""}" id="grade">
        <div class="gh"><label class="switch"><input type="checkbox" id="gon" ${g.on ? "checked" : ""}><i></i><span>动画调色</span></label></div>
        ${gslider(GSLIDERS[0], "gmain")}
        <details class="gmore" id="gmore" ${store.get("gmore", false) ? "open" : ""}><summary>细节调整</summary>
          <div class="grow"><span>参考截图</span><select id="gref" aria-label="调色参考">${s.shots.map((x, i) => `<option value="${i + 1}" ${i + 1 === refK() ? "selected" : ""}>第 ${i + 1} 张${i + 1 === k ? "（本张）" : ""} · ${esc(x.cap)}</option>`).join("")}</select></div>
          <div class="seg gmode" id="gmode"><button data-m="0">自然<small>保留原有色相，适合大多数照片</small></button><button data-m="1">精准<small>同角度同季节时更像动画</small></button></div>
          <label class="switch sm"><input type="checkbox" id="gsky" ${g.sky !== false ? "checked" : ""}><i></i><span>天空单独调色 <em id="gskyst"></em></span></label>
          ${GSLIDERS.slice(1).map((x) => gslider(x)).join("")}
          <button class="btn gdef" id="gdef">恢复默认</button>
        </details>
      </div>
      <div class="seg seg5" id="seg">${LAYOUTS.map(([v, t]) => `<button data-l="${v}">${t}</button>`).join("")}</div>
      <button class="btn primary" id="make">${ICON.image}生成对比图</button>
    </div>
    <div class="cta">
      <button class="btn primary" id="live">${ICON.camera}实时取景，对准动画画面拍</button>
      <div class="two">
        <label class="btn">${ICON.camera}拍照<input type="file" accept="image/*" capture="environment" hidden></label>
        <label class="btn">${ICON.image}从相册选<input type="file" accept="image/*" hidden></label>
      </div>
    </div>
    <section class="online">
      <div class="section-h"><h2>在线工具</h2><span>需要联网 · 备用</span></div>
      <div class="olinks">
        ${L.compose ? `<a class="olink" href="${L.compose}" target="_blank" rel="noopener"><b>调色对比 · anitabi</b><span>compose.anitabi.cn · 多一个 AI 抠角色合成</span>${ICON.ext}</a>` : ""}
        <a class="olink" href="${L.merge}" target="_blank" rel="noopener"><b>拼图对比 · magiconch</b><span>lab.magiconch.com · 经典上下拼图</span>${ICON.ext}</a>
      </div>
      ${L.compose ? `<p class="small">anitabi 调色工具只能载入 anitabi 上的截图，可能和本页这张不同；本页自带的调色可以用任意一张截图做参考。</p>` : ""}
    </section>
  </div>`;

  app.querySelectorAll("[data-rep]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); location.replace(a.getAttribute("href")); }));
  const on = app.querySelector(".strip .on");
  if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
  app.querySelectorAll(".olink").forEach((a) => a.addEventListener("click", (e) => {
    if (navigator.onLine === false) { e.preventDefault(); toast("现在没有网络，在线工具打不开；本页的对比和调色都可以离线用", 3000); }
  }));

  const pc = $("#pc"), pbox = $("#pbox"), PV = {};
  let anime = null, dragging = false, reuseKey = null;
  if (!CMP.photo && PHOTO_KEYS.has(key)) loadSlot(key).then((sl) => { if (sl && CMP.key === key) { CMP.photo = null; useSlot(key); paint(); } });
  loadImg(sh.src).then((i) => { anime = i; paint(); }).catch(() => {});
  ensureRef(s.shots[refK() - 1].src, () => repaint());
  function paint() {
    const has = !!CMP.photo;
    $("#pempty").hidden = has; $("#ptag").hidden = !has; $("#adj").hidden = !has; $("#pdel").hidden = !has;
    // another frame of this spot already has a photo -> offer to reuse it here
    const others = s.shots.map((_, i) => slotKey(s.no, i + 1)).filter((x) => x !== key && PHOTO_KEYS.has(x));
    reuseKey = others.includes(CMP.lastKey) ? CMP.lastKey : others[0] || null;
    $("#reuse").hidden = has || !reuseKey;
    if (reuseKey) $("#reuse").textContent = `沿用第 ${reuseKey.split("/").pop()} 张的照片`;
    app.querySelectorAll(".strip [data-k]").forEach((a) => a.classList.toggle("has", PHOTO_KEYS.has(slotKey(s.no, +a.dataset.k))));
    pbox.classList.toggle("has", has);
    $("#live").innerHTML = ICON.camera + (has ? "重新取景" : "实时取景，对准动画画面拍");
    $("#live").classList.toggle("primary", !has);
    app.querySelectorAll("#seg [data-l]").forEach((b) => b.classList.toggle("on", b.dataset.l === CMP.layout));
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = pbox.clientWidth, h = Math.round(w * 9 / 16);
    if (pc.width !== Math.round(w * dpr)) { pc.width = Math.round(w * dpr); pc.height = Math.round(h * dpr); }
    const ctx = pc.getContext("2d");
    ctx.clearRect(0, 0, pc.width, pc.height);
    if (!has) return;
    const graded = CMP.g.on && !!REF.stats, W = pc.width, H = pc.height;
    if (CMP.view === "ba" && !graded) CMP.view = "";
    app.querySelectorAll("#views [data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === CMP.view));
    $("#ptag").hidden = !!CMP.view;
    $("#ptag").textContent = graded ? "实景 · 调色" : "实景";
    // while dragging the photo show the plain crop (re-grading every move is too slow on phones)
    const view = photoView(W, H, PV, dragging);
    if (CMP.view === "seam" && anime) drawSeam(ctx, anime, view, 0, 0, W, H, CMP.seam);
    else ctx.drawImage(view, 0, 0);
    if (CMP.view === "ba") {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, CMP.div * W, H); ctx.clip(); ctx.drawImage(PV.crop, 0, 0); ctx.restore();
    }
    if (anime && CMP.alpha > 0) { ctx.globalAlpha = CMP.alpha; drawCover(ctx, anime, 0, 0, W, H); ctx.globalAlpha = 1; }
    if (CMP.view) handle(ctx, W, H, CMP.view === "ba" ? CMP.div : CMP.seam, CMP.view === "ba" ? ["原片", "调色后"] : ["动画", "实景"]);
    const sk = $("#gskyst");
    if (sk) sk.textContent = !graded ? "" : !REF.stats.sky ? "· 参考截图里没找到天空" : PV.plan && !Grade.hasSky(PV.plan) ? "· 照片里没找到天空" : PV.plan ? "· 已识别" : "";
  }
  function handle(ctx, W, H, pos, [l, r]) {
    const x = Math.round(pos * W), u = W / pc.clientWidth;
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fillRect(x - u, 0, 2 * u, H);
    ctx.beginPath(); ctx.arc(x, H / 2, 15 * u, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#333"; ctx.font = `700 ${16 * u}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("‹ ›", x, H / 2 + u);
    ctx.font = `600 ${12 * u}px ${getComputedStyle(document.body).fontFamily}`; ctx.textBaseline = "top";
    const lab = (t, tx, al) => {
      const w = ctx.measureText(t).width + 14 * u, lx = al === "left" ? tx : tx - w;
      ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lx, 8 * u, w, 22 * u, 7 * u); else ctx.rect(lx, 8 * u, w, 22 * u); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(t, lx + 7 * u, 12.5 * u);
    };
    lab(l, 8 * u, "left"); lab(r, W - 8 * u, "right");
    ctx.restore();
  }
  let raf = 0;
  const repaint = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  window.addEventListener("resize", repaint);

  // pan / pinch the photo inside its 16:9 box
  const pts = new Map(); let st = null;
  const snap = () => {
    const v = [...pts.values()], b = pc.getBoundingClientRect();
    const cx = v.reduce((a, p) => a + p.x, 0) / v.length, cy = v.reduce((a, p) => a + p.y, 0) / v.length;
    return { b, s: CMP.s, ox: CMP.ox, oy: CMP.oy, cx, cy, d: v.length > 1 ? Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) : 0 };
  };
  let divDrag = null; // pointer id dragging the before/after or seam divider
  const divKey = () => (CMP.view === "ba" ? "div" : "seam");
  pc.addEventListener("pointerdown", (e) => {
    if (!CMP.photo) return;
    pc.setPointerCapture(e.pointerId);
    const b = pc.getBoundingClientRect();
    if (CMP.view && !pts.size && Math.abs(e.clientX - (b.left + CMP[divKey()] * b.width)) < 30) { divDrag = e.pointerId; return; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); st = snap();
  });
  pc.addEventListener("pointermove", (e) => {
    if (e.pointerId === divDrag) {
      const b = pc.getBoundingClientRect();
      CMP[divKey()] = clamp((e.clientX - b.left) / b.width, 0.04, 0.96); repaint(); return;
    }
    if (!pts.has(e.pointerId) || !st) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const n = snap(), { b } = st;
    if (!dragging && Math.hypot(n.cx - st.cx, n.cy - st.cy) < 3 && n.d === st.d) return;
    dragging = true;
    const ns = pts.size > 1 && st.d ? clamp(st.s * n.d / st.d, 1, 8) : st.s;
    // keep the photo point under the fingers fixed (coordinates relative to the box centre, in box units)
    const px0 = (st.cx - b.left) / b.width - 0.5, py0 = (st.cy - b.top) / b.height - 0.5;
    const px = (n.cx - b.left) / b.width - 0.5, py = (n.cy - b.top) / b.height - 0.5;
    CMP.s = ns; CMP.ox = px - (px0 - st.ox) * ns / st.s; CMP.oy = py - (py0 - st.oy) * ns / st.s;
    clampView(); repaint();
  });
  const up = (e) => { if (e.pointerId === divDrag) { divDrag = null; return; } pts.delete(e.pointerId); st = pts.size ? snap() : null; if (!pts.size && dragging) { dragging = false; saveView(); repaint(); } };
  pc.addEventListener("pointerup", up); pc.addEventListener("pointercancel", up);

  $("#al").addEventListener("input", (e) => { CMP.alpha = e.target.value / 100; $("#alv").textContent = e.target.value + "%"; repaint(); });
  $("#reset").addEventListener("click", () => { CMP.s = 1; CMP.ox = 0; CMP.oy = 0; saveView(); repaint(); });
  $("#pdel").addEventListener("click", () => {
    removePhoto(); CMP.view = ""; paint();
  });
  $("#reuse").addEventListener("click", async () => {
    const sl = reuseKey && await loadSlot(reuseKey);
    if (sl && CMP.key === key && await setPhoto(sl.blob, sl.date)) paint();
  });
  app.querySelectorAll("#seg [data-l]").forEach((b) => b.addEventListener("click", () => { CMP.layout = b.dataset.l; store.set("cmpLayout", CMP.layout); paint(); }));

  // grading controls
  const saveG = () => store.set("grade2", CMP.g);
  app.querySelectorAll("#views [data-v]").forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.v;
    if (v === "ba" && !CMP.g.on) { toast("先打开「动画调色」"); return; }
    CMP.view = CMP.view === v ? "" : v; repaint();
  }));
  $("#gmore").addEventListener("toggle", (e) => store.set("gmore", e.target.open));
  $("#gsky").addEventListener("change", (e) => { g.sky = e.target.checked; saveG(); repaint(); });
  $("#gon").addEventListener("change", (e) => { g.on = e.target.checked; $("#grade").classList.toggle("on", g.on); saveG(); repaint(); });
  $("#gref").addEventListener("change", (e) => { CMP.refK = +e.target.value; ensureRef(s.shots[refK() - 1].src, repaint); });
  app.querySelectorAll("[data-g]").forEach((inp) => {
    const sc = GSLIDERS.find((x) => x[0] === inp.dataset.g)[4];
    inp.addEventListener("input", () => { g[inp.dataset.g] = inp.value / sc; inp.nextElementSibling.textContent = inp.value; repaint(); });
    inp.addEventListener("change", saveG);
  });
  const modeUI = () => app.querySelectorAll("#gmode [data-m]").forEach((b) => b.classList.toggle("on", +b.dataset.m === (g.mode ? 1 : 0)));
  modeUI();
  app.querySelectorAll("#gmode [data-m]").forEach((b) => b.addEventListener("click", () => { g.mode = +b.dataset.m; saveG(); modeUI(); repaint(); }));
  $("#gdef").addEventListener("click", () => {
    Object.assign(g, Grade.DEFAULTS); saveG(); modeUI(); $("#gsky").checked = true;
    app.querySelectorAll("[data-g]").forEach((inp) => {
      const sc = GSLIDERS.find((x) => x[0] === inp.dataset.g)[4];
      inp.value = Math.round(g[inp.dataset.g] * sc); inp.nextElementSibling.textContent = inp.value;
    });
    repaint();
  });

  app.querySelectorAll('.cta input[type="file"]').forEach((inp) => inp.addEventListener("change", async () => {
    const f = inp.files && inp.files[0]; inp.value = "";
    if (f && await setPhoto(f, new Date(f.lastModified || Date.now()))) { paint(); pbox.scrollIntoView({ block: "center", behavior: "smooth" }); }
  }));
  $("#live").addEventListener("click", () => openCamera(sh, async (blob) => { if (CMP.key === key && await setPhoto(blob, new Date())) paint(); }));
  $("#make").addEventListener("click", () => {
    if (!anime || !CMP.photo) return;
    if (CMP.g.on && !REF.stats) { toast("调色参考还在加载，请稍等"); return; }
    openResult(s, sh, anime, `${TITLE}_${s.no}-${k}.jpg`);
  });
  paint();
  cleanup = () => { saveView(); window.removeEventListener("resize", repaint); if (modalOpen) modalOpen.drop(); };
}

// the shareable image. Plain by default (images + border only); the watermark adds frame tags, a caption strip and the signature.
const SIGN = "一只真白(@mskmei)"; // bottom-right of the watermark; "" = none
function compositePanels(s, sh, anime) { // expensive part (grading at export size), once per result sheet
  const W = 1280, H = 720, graded = CMP.g.on && !!REF.stats;
  const photo = photoView(W, H, {}, false), raw = graded ? cropPhoto(W, H) : photo;
  const date = fmtDate(CMP.date || new Date()), tA = `动画 · ${sh.cap}`, tP = `实景 · ${date}`;
  let panels, row = false;
  switch (CMP.layout) {
    case "h": panels = [[anime, tA], [photo, tP]]; row = true; break;
    case "t": panels = graded ? [[anime, tA], [raw, `实景原片 · ${date}`], [photo, "调色后"]] : [[anime, tA], [photo, tP]]; break;
    case "p": panels = [[photo, tP]]; break;
    case "s": panels = [["seam", ""]]; break;
    default: panels = [[anime, tA], [photo, tP]];
  }
  return { s, W, H, panels, row, anime, photo, tA, tP };
}
function composite(P, o) { // o: { wm, border, color }
  const { s, W, H, panels, row, anime, photo, tA, tP } = P, r = region(s.region);
  const m = o.border, n = panels.length, foot = o.wm ? 104 : 0, pad = Math.max(m, 22);
  const cw = row ? n * W + (n + 1) * m : W + 2 * m;
  const ch = (row ? H + 2 * m : n * H + (n + 1) * m) + (o.wm ? foot - m : 0);
  const c = document.createElement("canvas"); c.width = cw; c.height = ch;
  const x = c.getContext("2d");
  const font = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  x.fillStyle = o.color; x.fillRect(0, 0, cw, ch);
  const rr = (px, py, w, h, rad) => { x.beginPath(); if (x.roundRect) x.roundRect(px, py, w, h, rad); else x.rect(px, py, w, h); };
  const tag = (t, tx, ty, alignRight) => {
    x.font = `600 26px ${font}`; x.textBaseline = "middle";
    const w = x.measureText(t).width + 28, lx = alignRight ? tx - w : tx;
    x.fillStyle = "rgba(0,0,0,.55)"; rr(lx, ty, w, 44, 12); x.fill();
    x.fillStyle = "#fff"; x.fillText(t, lx + 14, ty + 23);
  };
  panels.forEach(([img, t], i) => {
    const px = row ? m + i * (W + m) : m, py = row ? m : m + i * (H + m);
    if (img === "seam") drawSeam(x, anime, photo, px, py, W, H, CMP.seam);
    else drawCover(x, img, px, py, W, H);
    if (!o.wm) return;
    if (img === "seam") { tag(tA, px + 16, py + 16); tag(tP, px + W - 16, py + 16, true); } else tag(t, px + 16, py + 16);
  });
  if (!o.wm) return c;
  // caption strip; text colour follows the border colour
  const hex = o.color.replace("#", ""), lum = (0.299 * parseInt(hex.slice(0, 2), 16) + 0.587 * parseInt(hex.slice(2, 4), 16) + 0.114 * parseInt(hex.slice(4, 6), 16)) / 255;
  const dark = lum < 0.5, ink = dark ? "#ffffff" : "#1f1a1d", mute = dark ? "rgba(255,255,255,.7)" : "#7a6f74", brandC = dark ? "#ff9cc0" : "#c2185b";
  const fy = ch - foot + 6, right = cw - pad;
  x.textBaseline = "alphabetic";
  x.font = `700 26px ${font}`;
  const nw = x.measureText(s.no).width + 22;
  x.fillStyle = r.color; rr(pad, fy + 12, nw, 40, 10); x.fill();
  x.fillStyle = "#fff"; x.fillText(s.no, pad + 11, fy + 42);
  x.font = `600 22px ${font}`;
  const brand = `${TITLE} · 圣地巡礼`, bw = x.measureText(brand).width;
  x.fillStyle = brandC; x.fillText(brand, right - bw, fy + 40);
  const fit = (t, maxw) => { if (x.measureText(t).width <= maxw) return t; while (t && x.measureText(t + "…").width > maxw) t = t.slice(0, -1); return t + "…"; };
  x.font = `700 32px ${font}`; x.fillStyle = ink;
  x.fillText(fit(s.name, right - bw - 40 - (pad + nw + 14)), pad + nw + 14, fy + 43);
  x.font = `500 21px ${font}`;
  const sw = SIGN ? x.measureText(SIGN).width : 0;
  if (SIGN) { x.fillStyle = mute; x.fillText(SIGN, right - sw, fy + 80); }
  x.font = `400 21px ${font}`; x.fillStyle = mute;
  x.fillText(fit(`${s.jp} · ${r.name}`, cw - 2 * pad - sw - 30), pad, fy + 80);
  return c;
}

const BORDER_COLORS = ["#ffffff", "#eeeeee", "#faf7f5", "#f8bbd0", "#333333", "#000000"];
function openResult(s, sh, anime, name) {
  const P = compositePanels(s, sh, anime);
  const o = { wm: !!store.get("wm", false), border: +store.get("bd", 0) || 0, color: store.get("bc", "#ffffff") };
  const el = document.createElement("div");
  el.className = "sheet";
  el.innerHTML = `<div class="sheet-in">
    <div class="sheet-top"><button class="st-btn" data-a="close">完成</button><b>对比图</b>
      <button class="st-btn wm ${o.wm ? "on" : ""}" data-a="wm" aria-pressed="${o.wm}">${ICON.stamp}水印</button></div>
    <div class="sheet-img"><img alt="对比图"></div>
    <div class="sheet-opts">
      <div class="swatches">${BORDER_COLORS.map((c) => `<button data-c="${c}" style="background:${c}" aria-label="边框颜色 ${c}"></button>`).join("")}
        <label class="cpick" aria-label="自定义颜色"><input type="color" value="${o.color}"></label></div>
      <label class="gs"><span>边框</span><input type="range" id="bd" min="0" max="60" step="2" value="${o.border}"><b>${o.border}</b></label>
    </div>
    <div class="sheet-btns">
      <button class="btn primary" data-a="share" hidden>分享 / 存到相册</button>
      <a class="btn" data-a="dl" download="${esc(name)}">下载图片</a>
    </div>
    <p class="sheet-tip">也可以长按图片保存</p></div>`;
  let url = null, file = null, raf = 0;
  const img = $(".sheet-img img", el), dl = $('[data-a="dl"]', el), sb = $('[data-a="share"]', el);
  const m = modal(el, () => { if (url) URL.revokeObjectURL(url); });
  const sync = () => {
    el.querySelectorAll("[data-c]").forEach((b) => b.classList.toggle("on", b.dataset.c === o.color));
    $(".cpick", el).classList.toggle("on", !BORDER_COLORS.includes(o.color));
    $(".cpick", el).style.background = BORDER_COLORS.includes(o.color) ? "" : o.color;
    $('[data-a="wm"]', el).classList.toggle("on", o.wm);
    $("#bd", el).nextElementSibling.textContent = o.border;
  };
  const render = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      composite(P, o).toBlob((blob) => {
        if (!blob) { toast("生成失败，请重试"); return; }
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob); img.src = url; dl.href = url;
        try { file = new File([blob], name, { type: "image/jpeg" }); } catch (e) { file = null; }
        const can = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
        sb.hidden = !can; dl.classList.toggle("primary", !can);
        $(".sheet-tip", el).textContent = (can ? "iPhone：「分享 / 存到相册」→「存储图像」；" : "") + "也可以长按图片保存";
      }, "image/jpeg", 0.92);
    });
  };
  const save = () => { store.set("wm", o.wm); store.set("bd", o.border); store.set("bc", o.color); };
  el.addEventListener("click", (e) => { if (e.target === el) m.close(); });
  $('[data-a="close"]', el).addEventListener("click", () => m.close());
  $('[data-a="wm"]', el).addEventListener("click", () => { o.wm = !o.wm; save(); sync(); render(); });
  el.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => { o.color = b.dataset.c; save(); sync(); render(); }));
  $(".cpick input", el).addEventListener("input", (e) => { o.color = e.target.value; sync(); render(); });
  $(".cpick input", el).addEventListener("change", save);
  $("#bd", el).addEventListener("input", (e) => { o.border = +e.target.value; sync(); render(); });
  $("#bd", el).addEventListener("change", save);
  sb.addEventListener("click", async () => { try { await navigator.share({ files: [file], title: name }); } catch (e) { /* cancelled */ } });
  sync(); render();
}

// live viewfinder with the anime frame as a translucent guide
async function openCamera(sh, onShot) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast("这个浏览器不能实时取景，请用「拍照」", 3000); return; }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: false,
      video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } });
  } catch (e) { toast("没有拿到相机权限：请在浏览器设置里允许相机，或改用「拍照」", 3500); return; }
  const el = document.createElement("div");
  el.className = "cam";
  el.innerHTML = `<div class="cam-frame"><video playsinline muted autoplay></video><img class="ghost" src="${sh.src}" alt=""><i class="flash"></i></div>
    <div class="cam-bar">
      <button class="cam-x" aria-label="关闭">✕</button>
      <label class="cam-al"><span>叠加</span><input type="range" min="0" max="100" value="${Math.round(Math.max(CMP.alpha, 0.35) * 100)}"></label>
      <button class="shutter" aria-label="拍摄"></button>
    </div>
    <div class="cam-tip">把动画画面和实景对齐后按快门 · 横过来拍更清楚</div>`;
  const video = $("video", el), ghost = $(".ghost", el), frame = $(".cam-frame", el), al = $("input", el);
  const stop = () => stream.getTracks().forEach((t) => t.stop());
  const m = modal(el, stop);
  video.srcObject = stream;
  video.play().catch(() => {});
  ghost.style.opacity = al.value / 100;
  al.addEventListener("input", () => { ghost.style.opacity = al.value / 100; });
  $(".cam-x", el).addEventListener("click", () => m.close());
  $(".shutter", el).addEventListener("click", () => {
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!vw) return;
    // crop exactly what the 16:9 frame shows (video is object-fit: cover)
    const bw = frame.clientWidth, bh = frame.clientHeight, sc = Math.max(bw / vw, bh / vh);
    const cw = bw / sc, chh = bh / sc, c = document.createElement("canvas");
    c.width = Math.round(cw); c.height = Math.round(chh);
    c.getContext("2d").drawImage(video, (vw - cw) / 2, (vh - chh) / 2, cw, chh, 0, 0, c.width, c.height);
    frame.classList.add("flashing");
    c.toBlob((b) => { m.close(); if (b) onShot(b); }, "image/jpeg", 0.92);
  });
}

/* ---------------- router with scroll memory ---------------- */
const scrolls = {};
let cleanup = null; // page teardown (camera, modals) run before the next route
let cur = null;
function go(h) { location.hash = h; }
function route() {
  if (cur != null) scrolls[cur] = window.scrollY;
  if (cleanup) { const f = cleanup; cleanup = null; f(); }
  const h = location.hash || "#/", prev = cur;
  cur = h;
  const m = h.match(/^#\/(r|s|c)\/(.+)$/);
  let y = scrolls[h] || 0;
  if (!m) renderHome();
  else if (m[1] === "r") renderRegion(m[2]);
  else if (m[1] === "s") { renderSpot(decodeURIComponent(m[2])); y = 0; }
  else {
    const c = decodeURIComponent(m[2]).match(/^(.+)\/(\d+)$/);
    renderCompare(c ? c[1] : decodeURIComponent(m[2]), c ? c[2] : 1);
    // switching frames inside the same spot keeps the scroll position
    y = prev && c && prev.startsWith(`#/c/${c[1]}/`) ? window.scrollY : 0;
  }
  window.scrollTo(0, y);
}
window.addEventListener("hashchange", () => { if (viewer.isOpen) viewer.close(true); route(); });

/* ---------------- full-screen viewer: pinch / double-tap zoom, swipe ---------------- */
const viewer = (() => {
  const el = $("#viewer"), img = $(".v-img", el), cap = $(".v-cap", el), stage = $(".v-stage", el);
  let list = [], idx = 0, s = 1, tx = 0, ty = 0, pushed = false;
  const pts = new Map();
  let start = null, lastTap = 0;
  const apply = () => { img.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; };
  const reset = () => { s = 1; tx = 0; ty = 0; apply(); };
  function box() { return img.getBoundingClientRect(); }
  function zoomAt(ns, cx, cy) {
    ns = Math.min(5, Math.max(1, ns));
    // image-local point under (cx, cy) stays fixed; layout box = current rect minus current transform
    const b = box(), x0 = b.left - tx, y0 = b.top - ty;
    const px = (cx - x0 - tx) / s, py = (cy - y0 - ty) / s;
    s = ns; tx = cx - x0 - s * px; ty = cy - y0 - s * py;
    if (s === 1) { tx = 0; ty = 0; }
    apply();
  }
  function show(i) {
    idx = (i + list.length) % list.length;
    reset();
    img.src = list[idx].src;
    cap.textContent = (list.length > 1 ? `${idx + 1}/${list.length}  ` : "") + list[idx].cap;
    $(".v-prev", el).hidden = $(".v-next", el).hidden = list.length < 2;
  }
  stage.addEventListener("pointerdown", (e) => {
    stage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) start = { x: e.clientX, y: e.clientY, tx, ty, t: Date.now() };
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      start = { d: Math.hypot(a.x - b.x, a.y - b.y), s, pinch: true };
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && start && start.pinch) {
      const [a, b] = [...pts.values()];
      zoomAt(start.s * Math.hypot(a.x - b.x, a.y - b.y) / start.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    } else if (pts.size === 1 && start && !start.pinch && s > 1) {
      tx = start.tx + e.clientX - start.x; ty = start.ty + e.clientY - start.y; apply();
    }
  });
  const up = (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size === 0 && start && !start.pinch) {
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (s === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(idx + (dx < 0 ? 1 : -1));
      else if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - start.t < 300) {
        if (Date.now() - lastTap < 320) { zoomAt(s > 1 ? 1 : 2.5, e.clientX, e.clientY); lastTap = 0; }
        else lastTap = Date.now();
      }
    }
    if (pts.size === 1) { const p = [...pts.values()][0]; start = { x: p.x, y: p.y, tx, ty, t: 0 }; }
    if (pts.size === 0) start = null;
  };
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);
  $(".v-close", el).addEventListener("click", () => api.close());
  $(".v-prev", el).addEventListener("click", () => show(idx - 1));
  $(".v-next", el).addEventListener("click", () => show(idx + 1));
  document.addEventListener("keydown", (e) => {
    if (!api.isOpen) return;
    if (e.key === "Escape") api.close();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });
  window.addEventListener("popstate", () => { if (api.isOpen && pushed) { pushed = false; api.close(true); } });
  const api = {
    isOpen: false,
    open(l, i) {
      list = l; el.hidden = false; api.isOpen = true; document.body.style.overflow = "hidden";
      show(i);
      try { history.pushState({ viewer: 1 }, "", location.hash || "#/"); pushed = true; } catch (e) { pushed = false; }
    },
    close(fromHistory) {
      el.hidden = true; api.isOpen = false; document.body.style.overflow = ""; img.removeAttribute("src");
      if (!fromHistory && pushed) { pushed = false; history.back(); }
    },
  };
  return api;
})();

/* ---------------- offline status ---------------- */
let swReg = null;
function offlineStatus() {
  const el = $("#status");
  if (!el) return;
  const set = (cls, html) => { el.className = "status " + cls; el.innerHTML = `<span class="dot"></span>${html}`; };
  if (!("serviceWorker" in navigator) || location.protocol === "file:") {
    set("", '<span class="txt">此浏览器不支持离线缓存，需要联网使用</span>'); return;
  }
  const ask = () => {
    if (!$("#status")) { clearInterval(offlineStatus._t); return; }
    const sw = navigator.serviceWorker.controller || (swReg && (swReg.active || swReg.installing || swReg.waiting));
    if (sw) sw.postMessage({ type: "status" });
  };
  navigator.serviceWorker.onmessage = (e) => {
    if (!e.data || e.data.type !== "status" || !$("#status")) return;
    const { cached, total } = e.data;
    if (cached >= total) {
      set("ok", `<span class="txt">已可离线使用 · 全部 ${total} 个文件已保存在本机</span>`);
      clearInterval(offlineStatus._t);
    } else {
      set("busy", `<span class="txt" style="flex:none">离线包下载中 ${cached}/${total}</span><span class="bar"><i style="width:${(100 * cached / total).toFixed(0)}%"></i></span>`);
    }
  };
  clearInterval(offlineStatus._t);
  offlineStatus._t = setInterval(ask, 1200);
  setTimeout(ask, 300);
}

/* ---------------- boot ---------------- */
(async function boot() {
  try {
    const r = await fetch("data.json");
    D = await r.json();
  } catch (e) {
    app.innerHTML = '<div class="boot">数据加载失败，请联网后重试</div>';
    return;
  }
  try {
    const ks = await Promise.race([idb.keys(), new Promise((r) => setTimeout(() => r([]), 500))]);
    PHOTO_KEYS = new Set((ks || []).map(String));
  } catch (e) { /* no IndexedDB: photos live for this session only */ }
  route();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    try {
      swReg = await navigator.serviceWorker.register("sw.js");
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    } catch (e) { /* offline caching unavailable */ }
  }
})();

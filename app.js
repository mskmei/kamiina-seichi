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
        <p>点地点里的<b>截图</b>会直接在 Google 地图中打开该点（导航需要联网）；截图右上角按钮可全屏放大，双指缩放、左右滑动切换。</p>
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
    <div class="hint">${ICON.pin.replace("<svg", '<svg width="14" height="14"')} 点截图 → Google 地图定位此点；右上角按钮放大</div>
    <div class="shots">${s.shots.map((sh, k) => {
      const [ep, ...rest] = sh.cap.split(" · ");
      return `<figure class="shot">
        <a class="im" href="${s.gmap}" target="_blank" rel="noopener"><img src="${sh.src}" alt="${esc(sh.cap)}" loading="${k < 2 ? "eager" : "lazy"}" decoding="async">
          <span class="pin">${ICON.pin}地图</span>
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

/* ---------------- router with scroll memory ---------------- */
const scrolls = {};
let cur = null;
function go(h) { location.hash = h; }
function route() {
  if (cur != null) scrolls[cur] = window.scrollY;
  const h = location.hash || "#/";
  cur = h;
  const m = h.match(/^#\/(r|s)\/(.+)$/);
  if (!m) renderHome();
  else if (m[1] === "r") renderRegion(m[2]);
  else renderSpot(decodeURIComponent(m[2]));
  const y = m && m[1] === "s" ? 0 : (scrolls[h] || 0);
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
  route();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    try {
      swReg = await navigator.serviceWorker.register("sw.js");
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    } catch (e) { /* offline caching unavailable */ }
  }
})();

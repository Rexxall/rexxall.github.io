/* Rex — rexxall.github.io. Vanilla, no build step. */
(function () {
  "use strict";
  const wall = document.getElementById("wall");
  const posters = [...wall.querySelectorAll(".pst")];

  const INFO = {
    "video-summary": { page: "video-summary/", media: { video: "video-summary/demo.mp4", poster: "video-summary/demo-poster.jpg", w: 1920, h: 1200, inline: true }, install: true,
      notes: ["Paste a YouTube or Bilibili link", "Key points with timestamps, and the frames worth keeping", "Click a time and the video plays beside the note"],
      extra: '<a href="https://chromewebstore.google.com/detail/video-summary-capture/jomhbnehfmgblkllekjeioancoocppjn">Chrome companion</a>' },
    "ai-assistant-suite": { media: { src: "assets/cabinet/aas.png?v=4", w: 1164, h: 860, max: 481 }, install: true,
      notes: ["Title, tags, folder and tidier text, proposed", "Cloud models or one on your own machine", "Nothing changes until you tick it"] },
    "git-note-history": { page: "git-note-history/", media: { src: "git-note-history/f/trail.jpg", w: 880, h: 493, max: 440 }, install: true,
      notes: ["Reads the Git history you already keep, never commits", "Search any sentence you ever wrote", "Put one deleted passage back where it was"] },
    "ai-accounting": { page: "ai-accounting/", media: { src: "assets/cabinet/acc.jpg", w: 1120, h: 218, max: 509 }, install: true,
      notes: ["Photograph a receipt or import a bill", "Read, totalled and sorted", "Checked against the numbers before it lands"] },
    "polyglot-helper": { page: "polyglot-helper/", media: { src: "polyglot-helper/f/lookup.jpg", w: 1572, h: 704 }, install: true,
      notes: ["Select a word, get its reading in place", "Picks the phrases in your own notes worth learning to say", "Kept in a review list inside your vault"] },
    "japan-work-secretary": { media: { src: "assets/cabinet/jws.png?v=2", w: 1192, h: 839, max: 481 }, install: true,
      notes: ["Log a shift in one line", "The week measured against the 28-hour limit", "Warned before you cross it"] },
    "pass-countdown": { media: { src: "assets/cabinet/pc.png?v=2", w: 1228, h: 823, max: 481 }, install: true,
      notes: ["Uses left", "Time left", "The pace you need to finish"] },
    "tasknotes-countdown": { page: "tasknotes-countdown/", media: { src: "assets/cabinet/tnc.jpg", w: 1154, h: 964, max: 440 }, install: true,
      notes: ["Reads your TaskNotes deadlines", "A countdown for each", "Whether you will make it"] },
    noesis: { media: { video: "assets/noesis/demo-wide.mp4", poster: "assets/noesis/poster-wide.jpg", w: 1760, h: 1100, max: 880, narrow: { video: "assets/noesis/demo-narrow.mp4", poster: "assets/noesis/poster-narrow.jpg", w: 960, h: 1200 } }, app: "https://rexxall.github.io/noesis-paper-companion/", repo: "noesis-paper-companion",
      notes: ["Paste an arXiv ID or drop a PDF, and you are reading page 1", "With your AI key, the concepts the paper assumes you know are underlined; press W for a plain-language rewrite in the margin", "Finish by saying what the paper did in your own words; the AI never writes it for you"] },
    bunmyaku: { media: { src: "assets/bunmyaku-light.jpg", dark: "assets/bunmyaku-dark.jpg", w: 2560, h: 1600, wide: true, max: 880 }, app: "https://rexxall.github.io/bunmyaku-nihongo/", repo: "bunmyaku-nihongo",
      notes: ["Any Japanese material, turned into a lesson pack", "Readings, vocabulary, grammar and listening in one desk", "Your material and keys are stored on your machine"] },
    encore: { media: { src: "assets/encore.jpg", w: 2560, h: 1280, wide: true, max: 880 }, get: "https://github.com/Rexxall/encore-lyrics#install", repo: "encore-lyrics",
      notes: ["Listens to what is sung and lines the lyrics up with it", "The original with a translation underneath, on YouTube and Bilibili", "Official videos work in Chrome on any computer; live videos need an Apple Silicon Mac"] },
    ithaca: { media: { src: "assets/ithaca-light.jpg", dark: "assets/ithaca-dark.jpg", w: 1440, h: 900, wide: true, max: 880 }, get: "https://github.com/Rexxall/obsidian-ithaca/releases/latest", repo: "obsidian-ithaca",
      notes: ["Red pen, paper slips and margin notes", "Six papers, light and dark", "Install it from the latest release on GitHub"] },
  };
  const REPO = {};

  /* ---------- area = downloads, floor a third of the largest ---------- */
  function weights() {
    const d = posters.map(p => +p.dataset.d || 0);
    const max = Math.max(...d, 1), floor = max / 3;
    return posters.map((p, i) => ({ el: p, v: Math.max(d[i], floor) }));
  }
  function squarify(items, x, y, w, h, out) {
    if (!items.length) return;
    const total = items.reduce((a, b) => a + b.v, 0);
    if (items.length === 1) { out.push({ ...items[0], x, y, w, h }); return; }
    const side = Math.min(w, h);
    let row = [], best = Infinity;
    for (const it of items) {
      const r = [...row, it], s = r.reduce((a, b) => a + b.v, 0) / total * w * h, l = s / side;
      const worst = Math.max(...r.map(q => { const o = (q.v / total * w * h) / l; return Math.max(l / o, o / l); }));
      if (worst > best) break;
      best = worst; row = r;
    }
    const s = row.reduce((a, b) => a + b.v, 0) / total * w * h, l = s / side;
    let off = 0;
    row.forEach(q => {
      const o = (q.v / total * w * h) / l;
      out.push(w >= h ? { ...q, x, y: y + off, w: l, h: o } : { ...q, x: x + off, y, w: o, h: l });
      off += o;
    });
    const rest = items.slice(row.length);
    if (w >= h) squarify(rest, x + l, y, w - l, h, out); else squarify(rest, x, y + l, w, h - l, out);
  }
  // phones: two columns of equal width, so each poster's height carries its share instead
  function columns(items, W, gap) {
    const n = W >= 720 ? 3 : 2, cw = (W - gap * (n - 1)) / n;
    const minV = Math.min(...items.map(i => i.v));
    const unit = Math.max(cw * 1.25 / items[0].v, 128 / minV), colH = new Array(n).fill(0), out = [];
    items.forEach(it => {
      const c = colH.indexOf(Math.min(...colH)), h = it.v * unit;
      out.push({ ...it, x: c * (cw + gap), y: colH[c], w: cw + gap, h: h + gap });
      colH[c] += h + gap;
    });
    wall.style.height = Math.max(...colH) - gap + "px";
    return out;
  }
  function layout() {
    const W = wall.clientWidth;
    const narrow = W < 620;
    const gap = narrow ? 10 : 12;
    const items = weights().sort((a, b) => b.v - a.v);
    let out = [];
    if (!narrow) {
      wall.style.height = "";
      const H = wall.clientHeight;
      if (!W || !H) return;
      // every poster must stay readable: raise the wall a little first, and only then hang them in columns
      const tight = r => r.w - gap < 170 || r.h - gap < 140;
      for (let h = H; h <= H * 1.6; h += 20) {
        out = [];
        squarify(items, 0, 0, W + gap, h + gap, out);
        if (!out.some(tight)) { if (h > H) wall.style.height = h + "px"; break; }
        out = [];
      }
    }
    if (!out.length) out = columns(items, W, gap);
    out.forEach(r => {
      Object.assign(r.el.style, {
        left: r.x + "px", top: r.y + "px",
        width: Math.max(0, r.w - gap) + "px", height: Math.max(0, r.h - gap) + "px",
      });
    });
  }
  new ResizeObserver(() => requestAnimationFrame(layout)).observe(wall);
  layout();

  /* ---------- room guide: every poster numbered, and read in one line before anyone taps ---------- */
  const guide = document.getElementById("guide");
  const APP = { noesis: "https://rexxall.github.io/noesis-paper-companion/", bunmyaku: "https://rexxall.github.io/bunmyaku-nihongo/" };
  if (guide) {
    guide.innerHTML = posters.map((p, i) => {
      const id = p.dataset.id, no = String(i + 1);
      const tag = document.createElement("span");
      tag.className = "no"; tag.setAttribute("aria-hidden", "true"); tag.textContent = no;
      p.querySelector("a").append(tag);
      const nm = p.querySelector(".nm").textContent, ln = p.querySelector(".ln").textContent;
      if (p.dataset.jaLn) p.querySelector(".ln").dataset.ja = p.dataset.jaLn;
      const open = APP[id] ? ` <a class="go" href="${APP[id]}">Open<span aria-hidden="true"> ↗</span></a>` : "";
      return `<li data-for="${id}"><a class="gi" href="#${id}"><span class="gno" aria-hidden="true">${no}</span><span class="gnm">${nm}</span><span class="gln" data-en="${ln.replace(/"/g, "&quot;")}" data-ja="${p.dataset.jaLn || ln}">${ln}</span></a>${open}</li>`;
    }).join("");
    // pointing at a guide line lights its poster, and the other way round
    const pair = (id, on) => {
      const p = wall.querySelector(`[data-id="${id}"]`), g = guide.querySelector(`[data-for="${id}"]`);
      p && p.classList.toggle("lit", on); g && g.classList.toggle("lit", on);
    };
    const hover = (root, sel, key) => {
      root.addEventListener("pointerover", e => { const t = e.target.closest(sel); t && pair(t.dataset[key], true); });
      root.addEventListener("pointerout", e => { const t = e.target.closest(sel); t && pair(t.dataset[key], false); });
    };
    hover(guide, "li", "for"); hover(wall, ".pst", "id");
  }

  /* ---------- 日本語: the headline, the label and the guide, for readers in Japan ---------- */
  const langLink = document.getElementById("lang");
  const store = { get() { try { return localStorage.getItem("lang"); } catch (e) { return null; } }, set(v) { try { localStorage.setItem("lang", v); } catch (e) {} } };
  function setLang(ja) {
    document.documentElement.lang = ja ? "ja" : "en";
    document.querySelectorAll("[data-ja]").forEach(el => {
      if (el.dataset.en == null) el.dataset.en = el.textContent;
      // "|" marks phrase boundaries (bunsetsu): each phrase stays whole when the line wraps
      if (ja && el.dataset.ja.includes("|")) {
        el.replaceChildren(...el.dataset.ja.split("|").map(t => Object.assign(document.createElement("span"), { className: "ph", textContent: t })));
      } else el.textContent = ja ? el.dataset.ja : el.dataset.en;
    });
    if (langLink) {
      langLink.textContent = ja ? "English" : "日本語";
      langLink.lang = ja ? "en" : "ja";
      langLink.hreflang = ja ? "en" : "ja";
      langLink.href = ja ? "?lang=en" : "?lang=ja";
    }
  }
  const q = new URLSearchParams(location.search).get("lang");
  let ja = q ? q === "ja" : store.get() === "ja";
  if (ja) setLang(true);
  if (langLink) langLink.addEventListener("click", e => {
    e.preventDefault();
    ja = !ja; setLang(ja); store.set(ja ? "ja" : "en");
    history.replaceState(history.state, "", location.pathname + (ja ? "?lang=ja" : "") + location.hash);
  });

  /* ---------- fresh counts (same origin, tiny); baked numbers stay if this fails ---------- */
  const fmtN = n => n.toLocaleString("en-US");
  const plural = n => (n === 1 ? " download" : " downloads");
  // dev only: ?data=worst on localhost swaps in realistic growth to test the wall
  const worst = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).get("data") === "worst";
  const ready = fetch("data/stats.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).then(d => {
    if (!d || !d.plugins) return;
    if (worst) {
      const W = { "video-summary": 12480, "ai-assistant-suite": 1, "git-note-history": 3021, "tasknotes-countdown": 1 };
      d.plugins.forEach(p => { if (W[p.id] != null) { p.downloads = W[p.id]; p.versions = p.id === "video-summary" ? Array.from({ length: 84 }, (_, i) => ["3." + i + ".0", 40 + (i * 37) % 300]) : p.versions; } });
      d.total = d.plugins.reduce((a, p) => a + (p.downloads || 0), 0);
    }
    let changed = false;
    d.plugins.forEach(p => {
      REPO[p.id] = p;
      const el = wall.querySelector(`[data-id="${p.id}"]`);
      if (!el || p.downloads == null) return;
      if (+el.dataset.d !== p.downloads) {
        el.dataset.d = p.downloads; changed = true;
        el.querySelector(".dl").innerHTML = `<b>${fmtN(p.downloads)}</b>${plural(p.downloads)}`;
      }
      const flap = el.querySelector(".flap");
      if (flap) { const ds = String(p.downloads).split(""); flap.style.setProperty("--n", ds.length); flap.innerHTML = ds.map(c => `<i>${c}</i>`).join(""); }
    });
    const tot = document.querySelector(".label .num");
    if (tot && d.total) tot.textContent = fmtN(d.total);
    if (changed) layout();
  }).catch(() => {});

  /* ---------- poster sheet ---------- */
  const sheet = document.getElementById("sheet");
  const $ = id => document.getElementById(id);
  const fmt = iso => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  let lastFocus = null, lastFocusOverride = null;

  // GoatCounter events: which poster was opened, which link inside it was followed. No per-person data.
  const track = (path, title) => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path, title, event: true }); } catch (e) {} };
  let current = null;

  let closing = 0;
  function open(id, push) {
    const el = wall.querySelector(`[data-id="${id}"]`), info = INFO[id];
    if (!el || !info) return;
    if (current !== id || !sheet.open) track("open-" + id, "Opened " + id);
    current = id;
    lastFocus = lastFocusOverride || el.querySelector("a"); lastFocusOverride = null;
    const clone = el.cloneNode(true);
    clone.removeAttribute("style");
    clone.querySelector("a").setAttribute("tabindex", "-1");
    clone.querySelector("a").removeAttribute("href");
    $("sheet-poster").replaceChildren(clone);
    $("sheet-name").textContent = el.querySelector(".nm").textContent;
    $("sheet-line").textContent = document.documentElement.lang === "ja" && el.dataset.jaLn ? el.dataset.jaLn : el.querySelector(".ln").textContent;
    $("sheet-notes").innerHTML = info.notes.map(n => `<li>${n}</li>`).join("");
    const m = info.media, alt = el.querySelector(".nm").textContent + " in use";
    const narrow = m.narrow && matchMedia("(max-width: 600px)").matches ? m.narrow : null, vm = narrow || m;
    const inline = !!(m.video && m.inline), wide = !inline && !!(m.video || m.wide);
    sheet.classList.toggle("has-video", wide);
    $("sheet-shot").hidden = wide || inline;
    $("sheet-clip").hidden = !inline;
    $("sheet-clip").innerHTML = inline ? `<video src="${m.video}" poster="${m.poster}" width="${m.w}" height="${m.h}" autoplay muted loop playsinline preload="none" aria-label="${alt}"></video>` : "";
    $("sheet-wide").hidden = !wide;
    $("sheet-vid").innerHTML = m.wide && !m.video
      ? `<picture>${m.dark ? `<source media="(prefers-color-scheme: dark)" srcset="${m.dark}">` : ""}<img src="${m.src}" alt="${alt}" width="${m.w}" height="${m.h}" decoding="async" style="max-width:min(${m.max || m.w}px,100%)"></picture>`
      : wide && m.video
      ? `<video src="${vm.video}" poster="${vm.poster}" width="${vm.w}" height="${vm.h}" autoplay muted loop playsinline preload="none" aria-label="${alt}"${m.max && !narrow ? ` style="max-width:min(${m.max}px,100%)"` : ""}></video>` : "";
    $("sheet-shot").innerHTML = wide || inline ? ""
      : `${m.dark ? `<source media="(prefers-color-scheme: dark)" srcset="${m.dark}">` : ""}<img src="${m.src}" alt="${alt}" width="${m.w}" height="${m.h}" decoding="async" style="${m.max ? `max-width:${m.max}px` : ""}">`;
    // with a video: notes and version strip go under it; without: back beside the poster
    const text = sheet.querySelector(".sheet-text");
    if (wide) $("sheet-wide").append($("sheet-notes"), $("sheet-strip"));
    else text.insertBefore($("sheet-notes"), $("sheet-shot")), text.insertBefore($("sheet-strip"), $("sheet-links"));
    const v = $("sheet-vid").querySelector("video") || $("sheet-clip").querySelector("video");
    if (v && matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("autoplay"); v.controls = true; }

    const s = REPO[id], strip = $("sheet-strip");
    if (s && s.versions && s.versions.length) {
      const max = Math.max(...s.versions.map(v => v[1]), 1);
      $("sheet-bars").innerHTML = s.versions.map(([v, c]) => `<i style="height:${Math.max(3, c / max * 100)}%" title="${v}: ${c}"></i>`).join("");
      const top = s.versions.reduce((a, b) => (b[1] > a[1] ? b : a));
      $("sheet-cap").textContent = `${s.versions.length} versions, ${fmtN(s.downloads)}${plural(s.downloads)}. Most: ${top[0]} (${fmtN(top[1])}).` + (s.latest && s.latest.date ? ` Latest: ${s.latest.tag}, ${fmt(s.latest.date)}.` : "");
      $("sheet-bars").setAttribute("role", "img");
      $("sheet-bars").setAttribute("aria-label", `Downloads per version, ${s.versions.length} versions`);
      strip.hidden = false;
    } else if (s && s.downloads != null) {
      $("sheet-bars").innerHTML = "";
      $("sheet-cap").textContent = `${fmtN(s.downloads)}${plural(s.downloads)}.`;
      strip.hidden = false;
    } else strip.hidden = true;

    const repo = s ? s.repo : info.repo;
    const links = [];
    if (info.install) links.push(`<a class="btn" href="https://obsidian.md/plugins?id=${id}">Install in Obsidian</a>`);
    if (info.get) links.push(`<a class="btn" href="${info.get}">Get it</a>`);
    if (info.app) links.push(`<a class="btn" href="${info.app}">Open</a>`);
    if (info.page) links.push(`<a href="${info.page}">The page</a>`);
    if (repo) links.push(`<a href="https://github.com/Rexxall/${repo}">Code</a>`);
    if (info.extra) links.push(info.extra);
    $("sheet-links").innerHTML = links.join("");

    // grow out of the poster that was clicked, and go back into it
    const r = el.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    const sw = Math.min(1080, vw - 32), sh = Math.min(vh - 32, 900);
    sheet.style.setProperty("--from", `${r.left + r.width / 2 - (vw - sw) / 2}px ${r.top + r.height / 2 - (vh - sh) / 2}px`);
    closing++;                              // cancel any close still running from the last sheet
    sheet.classList.remove("out");
    if (!sheet.open) sheet.showModal();
    sheet.querySelector(".sheet-in").focus({ preventScroll: true });
    sheet.scrollTop = 0;
    if (push) history.pushState({ sheet: id }, "", "#" + id);
  }
  function close() {
    if (!sheet.open || sheet.classList.contains("out")) return;
    sheet.classList.add("out");
    const my = ++closing;
    const done = () => { if (my !== closing) return; sheet.classList.remove("out"); if (sheet.open) sheet.close(); };
    sheet.addEventListener("animationend", done, { once: true });
    setTimeout(done, 260);
  }
  sheet.addEventListener("cancel", e => { e.preventDefault(); close(); });
  sheet.addEventListener("close", () => {
    $("sheet-shot").replaceChildren();
    // step back over the entry open() pushed, so Back leaves the page instead of reopening the sheet
    if (location.hash && INFO[location.hash.slice(1)]) {
      if (history.state && history.state.sheet) history.back();
      else history.replaceState(null, "", location.pathname + location.search);
    }
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  });
  $("sheet-links").addEventListener("click", e => {
    const a = e.target.closest("a");
    if (a && current) track("link-" + current + "-" + a.textContent.trim().toLowerCase().replace(/\s+/g, "-"), a.href);
  });
  sheet.addEventListener("click", e => {
    if (e.target === sheet || e.target.closest("[data-close]")) close();
  });
  wall.addEventListener("click", e => {
    const a = e.target.closest("a");
    if (!a) return;
    const id = a.parentElement.dataset.id;
    if (!INFO[id]) return;
    e.preventDefault();
    open(id, true);
  });
  if (guide) guide.addEventListener("click", e => {
    const a = e.target.closest("a.gi");
    if (!a) return;
    e.preventDefault();
    lastFocusOverride = a;
    open(a.parentElement.dataset.for, true);
  });
  function fromHash() {
    const id = location.hash.slice(1);
    if (INFO[id]) open(id, false); else close();
  }
  addEventListener("popstate", fromHash);
  /* ---------- the galaxy in About: nothing is fetched until it is nearly on screen ---------- */
  const sky = document.getElementById("sky");
  if (sky && "IntersectionObserver" in window) {
    const view = sky.querySelector(".sky-view"), img = view.querySelector("img"), btn = view.querySelector(".sky-btn");
    const small = matchMedia("(max-width: 700px)").matches, dir = "assets/galaxy/";
    // a still for readers who asked for less motion or less data
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData);
    let v = null, paused = false;
    const near = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      near.disconnect();
      img.src = small ? img.dataset.small : img.dataset.src;
    }, { rootMargin: "300px 0px" });
    near.observe(view);
    const play = () => v.play().catch(() => { paused = true; label(); });
    const label = () => { btn.classList.toggle("off", paused); btn.setAttribute("aria-label", paused ? "Play the animation" : "Pause the animation"); };
    if (!still) new IntersectionObserver(es => {
      const on = es[es.length - 1].isIntersecting;
      if (on && !v) {
        v = document.createElement("video");
        Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto" });
        v.setAttribute("aria-hidden", "true");
        v.innerHTML = small ? `<source src="${dir}loop-small.mp4" type="video/mp4">`
          : `<source src="${dir}loop-av1.mp4" type='video/mp4; codecs="av01.0.12M.10"'><source src="${dir}loop.mp4" type="video/mp4">`;
        v.addEventListener("playing", () => { v.classList.add("on"); btn.hidden = false; }, { once: true });
        img.after(v);
      }
      if (v && !paused) on ? play() : v.pause();
    }, { threshold: .15 }).observe(view);
    btn.addEventListener("click", () => { paused = !paused; paused ? v.pause() : play(); label(); });
  }

  window.drawHeat && drawHeat(document.getElementById("heat"), document.getElementById("heat-cap"), "data/activity.json");
  if (location.hash) {
    Promise.race([ready, new Promise(r => setTimeout(r, 800))]).then(fromHash);
  }
})();

/* Hestia Google: swaps the Google logo for Hestia, lining the "Google"
 * lettering in the artwork up with the real logo so the character appears
 * to stand behind the search page. */
(function () {
  "use strict";

  const api = browser;
  const root = document.documentElement;

  const path = location.pathname;
  const isResults = path.startsWith("/search");
  const isHome = path === "/" || path.startsWith("/webhp") || path === "/imghp";
  if (!isHome && !isResults) return;

  // Hide the stock logo straight away so it never flashes; undone if disabled
  // or if no logo turns up.
  root.classList.add("hestia-pending");

  const HOME_LOGO = [
    "img.lnXdpd", "#hplogo", ".k1zIA img", ".k1zIA svg",
    "img[alt='Google']", "svg[aria-label='Google']"
  ];
  const RESULTS_LOGO = [
    "a[aria-label='Go to Google Home'] svg", "a[aria-label='Go to Google Home'] img",
    "#logo svg", "#logo img", "a#logo", ".logo a svg",
    "a[href*='webhp'] svg", "a[href*='webhp'] img"
  ];
  const SEARCH_BOX = ["form[role='search']", "form[action='/search']"];

  let settings = Object.assign({}, HESTIA_DEFAULTS);
  let pick = null;            // chosen image for this page load
  let overlay = null;         // our <img>
  let logo = null;            // the element we're covering
  let raised = [];            // search forms lifted above the artwork
  let frame = 0;

  function enabledHere() {
    return isResults ? settings.results : settings.home;
  }

  function choose() {
    if (settings.image !== "random") {
      const found = HESTIA_IMAGES.find((i) => i.id === settings.image);
      if (found) return found;
    }
    if (!pick) pick = HESTIA_IMAGES[Math.floor(Math.random() * HESTIA_IMAGES.length)];
    return pick;
  }

  function visible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 24 && r.height > 12;
  }

  function findLogo() {
    for (const sel of isResults ? RESULTS_LOGO : HOME_LOGO) {
      for (const el of document.querySelectorAll(sel)) {
        if (el !== overlay && visible(el)) return el;
      }
    }
    return null;
  }

  // Where the lettering should land, in page coordinates.
  function targetBox(el) {
    const r = el.getBoundingClientRect();
    const sx = window.scrollX, sy = window.scrollY;
    const aspect = r.width / r.height;
    if (!isDoodle(el) && aspect > 2.2 && aspect < 3.8) {
      // Standard wordmark (measured from Google's own logo file): letters fill
      // the width, cap top sits at the top edge, baseline at 75% of the height
      // (the g's tail hangs below).
      return {
        left: r.left + sx,
        right: r.right + sx,
        top: r.top + sy + r.height * 0.01,
        base: r.top + sy + r.height * 0.75
      };
    }
    // A Doodle: put a standard-size wordmark where the normal logo would sit,
    // centred and near the bottom of the Doodle area, just above the search box.
    const w = isResults ? 92 : 272;
    const h = w * 0.255;
    const cx = r.left + sx + r.width / 2;
    const base = isResults ? r.top + sy + r.height / 2 + h / 2 : r.bottom + sy - 24;
    return { left: cx - w / 2, right: cx + w / 2, top: base - h, base: base };
  }

  function isDoodle(el) {
    const src = el.getAttribute("src") || "";
    const alt = el.getAttribute("alt") || el.getAttribute("aria-label") || "";
    return src.includes("/logos/doodles") || (el.id === "hplogo" && alt !== "Google");
  }

  function ensureOverlay(img) {
    const src = api.runtime.getURL(img.file);
    if (!overlay) {
      overlay = document.createElement("img");
      overlay.className = "hestia-art";
      overlay.alt = "";
      overlay.setAttribute("aria-hidden", "true");
      overlay.decoding = "async";
      overlay.addEventListener("load", () => {
        requestAnimationFrame(() => overlay && overlay.classList.add("hestia-in"));
      });
      document.body.appendChild(overlay);
    }
    if (overlay.dataset.id !== img.id) {
      overlay.classList.remove("hestia-in");
      overlay.dataset.id = img.id;
      overlay.src = src;
    }
    overlay.classList.toggle("hestia-results", isResults);
    overlay.classList.toggle("hestia-fade", !isResults && settings.fade);
  }

  function raiseSearchBox() {
    if (isResults || raised.length) return;
    for (const sel of SEARCH_BOX) {
      const form = document.querySelector(sel);
      if (!form) continue;
      if (getComputedStyle(form).position === "static") form.style.position = "relative";
      form.style.zIndex = "3";
      raised.push(form);
      break;
    }
  }

  /* ---------- AI Overview ---------- */

  const AI_LABELS = new Set([
    "AI Overview", "AI overview", "Übersicht mit KI", "Aperçu IA", "Vista creada con IA",
    "Panoramica IA", "AI による概要", "Visão geral criada por IA"
  ]);
  const AI_MARKERS = "#m-x-content";
  // Never hide a block that contains these (that would take real results with it).
  const STOP_AT = "#rso, .MjjYud, #center_col, #rcnt, #search, #botstuff";

  function aiBlockFrom(start) {
    let block = start;
    for (let p = block.parentElement; p && p !== document.body; p = p.parentElement) {
      if (p.matches("#rso, #center_col, #rcnt, #cnt, #main")) break;
      if (!block.querySelector(STOP_AT) && p.querySelector(STOP_AT)) break;
      block = p;
    }
    return block;
  }

  function sweepAI() {
    const on = settings.noAI;
    root.classList.toggle("hestia-noai", !!on);
    if (!on) {
      document.querySelectorAll(".hestia-ai-hidden").forEach((b) => b.classList.remove("hestia-ai-hidden"));
      return;
    }
    // Safety net: if something we hid has since grown to contain real results,
    // un-hide it and let it be re-evaluated below.
    document.querySelectorAll(".hestia-ai-hidden").forEach((b) => {
      if (b.querySelector(STOP_AT)) b.classList.remove("hestia-ai-hidden");
    });
    // Only decide once the normal results exist, so we know where they start.
    if (!document.querySelector("#rso")) return;

    const starts = [...document.querySelectorAll(AI_MARKERS)];
    for (const el of document.querySelectorAll("#rcnt strong, #rcnt h1, #rcnt h2, #rcnt [role='heading']")) {
      if (AI_LABELS.has(el.textContent.trim())) starts.push(el);
    }
    for (const s of starts) {
      if (s.closest(".hestia-ai-hidden")) continue;
      aiBlockFrom(s).classList.add("hestia-ai-hidden");
    }
  }

  /* ---------- AI Mode buttons ---------- */

  const AI_MODE_LABELS = new Set(["AI Mode", "AI mode", "KI-Modus", "Mode IA", "Modo IA", "Modalità IA", "AI モード"]);

  // Text of an element ignoring <style>/<script> inside it (Google puts
  // inline style sheets inside some buttons).
  function visibleText(el) {
    if (el.textContent.length > 4000) return "";
    let s = "";
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest("style, script") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)
    });
    for (let n; (n = w.nextNode()); ) s += n.nodeValue;
    return s;
  }

  function sweepAIMode() {
    const on = settings.noAIMode;
    root.classList.toggle("hestia-noaimode", !!on);
    if (!on) {
      document.querySelectorAll(".hestia-aimode-hidden").forEach((b) => b.classList.remove("hestia-aimode-hidden"));
      return;
    }
    for (const el of document.querySelectorAll("a, button, [role='button'], [role='link']")) {
      if (el.closest(".hestia-aimode-hidden")) continue;
      const href = el.getAttribute("href") || "";
      const label = (el.getAttribute("aria-label") || visibleText(el)).trim();
      if (!href.includes("udm=50") && !AI_MODE_LABELS.has(label)) continue;
      // Take its wrapper(s) too when they hold nothing else, e.g. the tab's
      // list item, so no empty gap is left behind.
      let target = el;
      for (let i = 0; i < 3; i++) {
        const p = target.parentElement;
        if (!p || p.childElementCount !== 1 || p.matches("form, nav, ul, [role='list'], [role='navigation']")) break;
        target = p;
      }
      target.classList.add("hestia-aimode-hidden");
    }
  }

  function tick() {
    frame = 0;
    if (!document.body) return;
    if (isResults) sweepAI();
    sweepAIMode();
    place();
  }

  function place() {
    if (!document.body) return;
    if (!enabledHere()) return teardown();

    const found = findLogo();
    if (!found) return;
    if (found !== logo) {
      unhide();
      logo = found;
      logo.classList.add("hestia-hidden");
      if (isDoodle(logo)) hideDoodleExtras(logo);
    }

    const img = choose();
    ensureOverlay(img);
    raiseSearchBox();

    const t = targetBox(logo);
    const m = img.mark;
    let s = ((t.right - t.left) / (m.right - m.left)) * (img.boost || 1) * (settings.scale / 100);
    const cx = (t.left + t.right) / 2;
    const cy = (t.top + t.base) / 2;
    const mcx = (m.left + m.right) / 2;
    const mcy = (m.top + m.base) / 2;

    // Keep her head on screen: shrink rather than run off the top.
    const minTop = isResults ? 2 : 8;
    if (cy - mcy * s < minTop) s = Math.max(0.05, (cy - minTop) / mcy);

    const st = overlay.style;
    st.width = img.w * s + "px";
    st.height = img.h * s + "px";
    st.left = cx - mcx * s + "px";
    st.top = cy - mcy * s + "px";

    root.classList.remove("hestia-pending");
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  // Doodles come with a floating Share button; hide it along with the Doodle.
  function hideDoodleExtras(el) {
    let node = el.parentElement;
    for (let i = 0; node && i < 5; i++, node = node.parentElement) {
      const share = node.querySelectorAll("[aria-label='Share'], [aria-label='Share Doodle']");
      if (share.length) {
        share.forEach((s) => s.classList.add("hestia-hidden", "hestia-extra"));
        return;
      }
    }
  }

  function unhide() {
    if (logo) logo.classList.remove("hestia-hidden");
    document.querySelectorAll(".hestia-extra").forEach((s) => s.classList.remove("hestia-hidden", "hestia-extra"));
  }

  function teardown() {
    if (overlay) { overlay.remove(); overlay = null; }
    unhide();
    logo = null;
    for (const f of raised) { f.style.zIndex = ""; f.style.position = ""; }
    raised = [];
    root.classList.remove("hestia-pending");
  }

  /* ---------- tab icon ---------- */

  let favObserver = null;
  const iconURL = api.runtime.getURL("icons/icon-64.png");

  function applyFavicon() {
    if (!document.head) return;
    const links = document.head.querySelectorAll("link[rel~='icon']");
    let ours = null;
    for (const l of links) {
      if (l.dataset.hestia) ours = l;
      else l.remove();
    }
    if (!ours) {
      ours = document.createElement("link");
      ours.rel = "icon";
      ours.type = "image/png";
      ours.dataset.hestia = "1";
      ours.href = iconURL;
      document.head.appendChild(ours);
    }
  }

  function syncFavicon() {
    if (settings.favicon) {
      applyFavicon();
      if (!favObserver && document.head) {
        favObserver = new MutationObserver(applyFavicon);
        favObserver.observe(document.head, { childList: true });
      }
    } else if (favObserver) {
      favObserver.disconnect();
      favObserver = null;
      const ours = document.head.querySelector("link[data-hestia]");
      if (ours) ours.remove();
      const l = document.createElement("link");
      l.rel = "icon";
      l.href = "/favicon.ico";
      document.head.appendChild(l);
    }
  }

  /* ---------- wiring ---------- */

  function start() {
    syncFavicon();
    schedule();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    // If no logo ever shows up (unusual page), stop hiding things.
    setTimeout(() => { if (!overlay) root.classList.remove("hestia-pending"); }, 2500);
  }

  api.storage.local.get(HESTIA_DEFAULTS).then(init, () => init({}));

  function init(stored) {
    settings = Object.assign({}, HESTIA_DEFAULTS, stored);
    if (isResults && settings.noAI) root.classList.add("hestia-noai");
    if (settings.noAIMode) root.classList.add("hestia-noaimode");
    if (!enabledHere()) root.classList.remove("hestia-pending");
    if (document.body) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  }

  // Live updates from the popup.
  api.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    for (const k in changes) settings[k] = changes[k].newValue;
    if (changes.image && overlay) overlay.dataset.id = "";
    if (changes.favicon) syncFavicon();
    schedule();
  });
})();

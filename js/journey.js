/*
 * journey.js — "morph" slides through my milestones (like PowerPoint's Morph transition).
 * Reads NODES and EDGES from journey-data.js and artHTML() from stickers.js.
 *
 * Every milestone is ONE element that stays on screen the whole time. On each slide the
 * current milestone is large in the hero spot; all others are small, sitting at their
 * place in a mini graph. Scrolling one step changes the slide, and CSS transitions morph
 * every element from its old position and size to its new one.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const section = $("tour");
  const stage = $("stage");
  const itemsEl = $("items");
  const mapSvg = $("minimap");
  const textEl = $("slide-text");
  const counter = $("counter");
  const hint = $("scroll-hint");

  const NS = "http://www.w3.org/2000/svg";
  const order = NODES.map((n) => n.id);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Elements: one per milestone ------------------------------------------
  const items = {};
  NODES.forEach((n, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "m-item";
    b.title = n.title;
    b.setAttribute("aria-label", `Go to milestone ${k + 1}: ${n.title}`);
    b.innerHTML = artHTML(n.sticker);
    b.addEventListener("click", () => goTo(k));
    itemsEl.appendChild(b);
    items[n.id] = b;
  });

  // Text for every slide, stacked in one place; CSS cross-fades the current one
  const slides = NODES.map((n, k) => {
    const d = document.createElement("div");
    d.className = "slide";
    d.innerHTML = `
      <p class="slide__step">Milestone ${k + 1} of ${NODES.length}</p>
      <h2>${n.title}</h2>
      ${n.when ? `<p class="slide__when">${n.when}</p>` : ""}
      ${n.text.map((t) => `<p>${t}</p>`).join("")}
      ${n.link ? `<p><a href="${n.link.href}">${n.link.label}</a></p>` : ""}`;
    textEl.appendChild(d);
    return d;
  });

  const lines = EDGES.map(([a, b]) => {
    const l = document.createElementNS(NS, "line");
    l.dataset.a = a;
    l.dataset.b = b;
    mapSvg.appendChild(l);
    return l;
  });

  // ---- Layout: where "hero" and each "mini" position is ----------------------
  let L = null;

  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight;
    const narrow = w < 760;
    const pad = Math.max(20, (w - 1040) / 2);

    let hero;
    if (narrow) {
      const size = Math.min(w * 0.46, h * 0.28);
      hero = { size, cx: w / 2, cy: 16 + size / 2 };
    } else {
      const size = Math.min(h * 0.6, w * 0.36, 460);
      hero = { size, cx: w - pad - size / 2, cy: h / 2 };
    }

    const mini = narrow ? 26 : 36;
    const map = narrow
      ? { x: 16, w: w - 32, h: Math.min(h * 0.2, 150) }
      : { x: pad, w: Math.min(380, w * 0.36), h: Math.min(h * 0.3, 230) };
    map.y = h - map.h - (narrow ? 46 : 56);

    // scale graph coordinates into the mini map
    const xs = NODES.map((n) => n.x), ys = NODES.map((n) => n.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const pos = {};
    NODES.forEach((n) => {
      pos[n.id] = {
        x: map.x + mini / 2 + ((n.x - minX) / (maxX - minX || 1)) * (map.w - mini),
        y: map.y + mini / 2 + ((n.y - minY) / (maxY - minY || 1)) * (map.h - mini),
      };
    });

    mapSvg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    lines.forEach((l) => {
      const A = pos[l.dataset.a], B = pos[l.dataset.b];
      l.setAttribute("x1", A.x); l.setAttribute("y1", A.y);
      l.setAttribute("x2", B.x); l.setAttribute("y2", B.y);
    });

    // text sits left of the hero (desktop) or under it (phone), always above the map
    stage.style.setProperty("--text-top", `${hero.size + 36}px`);
    stage.style.setProperty("--text-bottom", `${h - map.y + 16}px`);

    // every item is drawn at hero size and scaled down for the mini spots
    Object.values(items).forEach((b) => {
      b.style.width = b.style.height = `${hero.size}px`;
    });

    L = { hero, mini, pos };
  }

  // ---- Apply a slide --------------------------------------------------------
  let current = -1;

  function show(k, instant) {
    current = k;

    stage.classList.toggle("no-anim", !!instant || reducedMotion);
    const half = L.hero.size / 2;
    order.forEach((id, i) => {
      const b = items[id];
      const isHero = i === k;
      const x = isHero ? L.hero.cx : L.pos[id].x;
      const y = isHero ? L.hero.cy : L.pos[id].y;
      const s = isHero ? 1 : L.mini / L.hero.size;
      b.style.transform = `translate(${x - half}px, ${y - half}px) scale(${s})`;
      b.className = "m-item " + (isHero ? "is-hero" : i < k ? "is-past" : "is-future");
      b.tabIndex = isHero ? -1 : 0;
    });

    // edges between milestones already reached
    lines.forEach((l) => {
      const reached = Math.max(order.indexOf(l.dataset.a), order.indexOf(l.dataset.b)) <= k;
      l.setAttribute("class", reached ? "is-done" : "");
    });

    counter.textContent = `${k + 1} / ${order.length}`;
    hint.hidden = k === order.length - 1;
    slides.forEach((d, i) => {
      d.className = "slide " + (i === k ? "is-current" : i < k ? "is-before" : "is-after");
      d.inert = i !== k;
    });
  }


  // ---- Scroll -> slide index ------------------------------------------------
  function sizeSection() {
    section.style.height = `calc(${(order.length - 1) * 70}vh + ${stage.offsetHeight}px)`;
  }

  const stickyTop = () => parseFloat(getComputedStyle(stage).top) || 0;

  function slideFromScroll() {
    const total = section.offsetHeight - stage.offsetHeight;
    const scrolled = clamp(stickyTop() - section.getBoundingClientRect().top, 0, total);
    return Math.round((total > 0 ? scrolled / total : 0) * (order.length - 1));
  }

  function goTo(k) {
    const total = section.offsetHeight - stage.offsetHeight;
    const sectionTop = section.getBoundingClientRect().top + scrollY - stickyTop();
    scrollTo({ top: sectionTop + (k / (order.length - 1)) * total, behavior: reducedMotion ? "auto" : "smooth" });
  }

  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const k = slideFromScroll();
      if (k !== current) show(k);
    });
  }, { passive: true });

  addEventListener("resize", () => { layout(); sizeSection(); show(current, true); });

  // Plain-list version for anyone who prefers reading
  $("plain-list").innerHTML = NODES.map((n) =>
    `<li><strong>${n.title}</strong>${n.when ? ` (${n.when})` : ""}<br>${n.text.join(" ")}</li>`
  ).join("");

  layout();
  sizeSection();
  show(slideFromScroll(), true);
})();

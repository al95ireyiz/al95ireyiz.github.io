/*
 * journey.js — scroll-driven tour of my milestone graph.
 * Reads START, NODES and EDGES from journey-data.js.
 *
 * The tour visits NODES in the order they are listed in journey-data.js.
 * Scrolling moves a "camera" (the SVG viewBox) from one node to the next in that
 * order, draws the edge that led there, shows the node's story in a card, and fades
 * in that milestone's full-screen animated scene behind the graph.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const section = $("tour");
  const stage = $("stage");
  const svg = $("graph");
  const card = $("node-card");
  const scenesEl = $("scenes");
  const counter = $("counter");
  const hint = $("scroll-hint");

  const NS = "http://www.w3.org/2000/svg";
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const adj = Object.fromEntries(NODES.map((n) => [n.id, []]));
  EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let order = [];
  let parentOf = {};

  // ---- Visiting order -----------------------------------------------------
  // Listed order; each node is reached from its first neighbour earlier in the list.
  function computeOrder() {
    order = NODES.map((n) => n.id);
    parentOf = {};
    order.forEach((id, k) => {
      const earlier = adj[id].filter((nb) => order.indexOf(nb) < k);
      if (earlier.length) parentOf[id] = earlier.sort((a, b) => order.indexOf(a) - order.indexOf(b))[0];
    });
  }

  // ---- Build the drawing once ------------------------------------------------
  const el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    if (parent) parent.appendChild(e);
    return e;
  };

  const edgeLayer = el("g", {}, svg);
  const traceLayer = el("g", {}, svg);
  const nodeLayer = el("g", {}, svg);

  EDGES.forEach(([a, b]) => {
    el("line", { x1: byId[a].x, y1: byId[a].y, x2: byId[b].x, y2: byId[b].y, class: "edge" }, edgeLayer);
  });

  const traces = {};   // child id -> line drawn from its parent
  const nodeEls = {};
  NODES.forEach((n) => {
    const g = el("g", { class: "node", transform: `translate(${n.x} ${n.y})`, "data-id": n.id }, nodeLayer);
    el("circle", { r: 22 }, g);
    const mark = el("text", { class: "node__mark", "text-anchor": "middle", dy: "0.35em" }, g);
    n.label.forEach((line, i) => {
      const t = el("text", { class: "node__label", "text-anchor": "middle", y: 42 + i * 16 }, g);
      t.textContent = line;
    });
    nodeEls[n.id] = { g, mark };
  });

  // One full-screen scene per milestone, cross-faded by scroll position
  const sceneEls = {};
  NODES.forEach((n) => {
    const d = document.createElement("div");
    d.className = "scene";
    d.innerHTML = sceneHTML(n.sticker);
    scenesEl.appendChild(d);
    sceneEls[n.id] = d;
  });

  function buildTraces() {
    traceLayer.innerHTML = "";
    Object.keys(traces).forEach((k) => delete traces[k]);
    order.forEach((id) => {
      const p = parentOf[id];
      if (!p) return;
      const A = byId[p], B = byId[id];
      const line = el("line", { x1: A.x, y1: A.y, x2: B.x, y2: B.y, class: "trace" }, traceLayer);
      const len = Math.hypot(B.x - A.x, B.y - A.y);
      line.style.strokeDasharray = len;
      line.dataset.len = len;
      traces[id] = line;
    });
  }

  // ---- Scroll -> progress ---------------------------------------------------
  function sizeSection() {
    // one "screen" of scrolling per step, plus the first screen
    section.style.height = `calc(${(order.length - 1) * 85}vh + ${stage.offsetHeight}px)`;
  }

  function progress() {
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const total = section.offsetHeight - stage.offsetHeight;
    const scrolled = clamp(top - section.getBoundingClientRect().top, 0, total);
    return total > 0 ? (scrolled / total) * (order.length - 1) : 0;
  }

  // Hold still near each node, glide in between
  function ease(frac) {
    const s = clamp((frac - 0.2) / 0.6, 0, 1);
    return s * s * (3 - 2 * s);
  }

  // ---- Render --------------------------------------------------------------
  let shownIndex = -1;

  function update() {
    const p = progress();
    const last = order.length - 1;
    const i = Math.min(Math.floor(p), last);
    const s = i === last ? 0 : ease(p - i);
    const pe = i + s;

    // camera
    const a = byId[order[i]];
    const b = byId[order[Math.min(i + 1, last)]];
    const w = stage.clientWidth, h = stage.clientHeight;
    const narrow = w < 700;
    const baseW = narrow ? 420 : 1000;
    const worldW = baseW * (1 + (reducedMotion ? 0 : 0.35 * Math.sin(Math.PI * s)));
    const worldH = worldW * (h / w);
    let cx = lerp(a.x, b.x, s);
    let cy = lerp(a.y, b.y, s);
    if (narrow) cy += worldH * 0.17;   // node above the card
    else cx += worldW * 0.2;           // node left of the card
    svg.setAttribute("viewBox", `${cx - worldW / 2} ${cy - worldH / 2} ${worldW} ${worldH}`);

    // edges drawn so far
    order.forEach((id, k) => {
      const t = traces[id];
      if (!t) return;
      const drawn = clamp(pe - (k - 1), 0, 1);
      t.style.strokeDashoffset = t.dataset.len * (1 - drawn);
    });

    // nodes
    const cur = Math.round(pe);
    order.forEach((id, k) => {
      const { g, mark } = nodeEls[id];
      const state = k === cur ? "current" : k < cur ? "visited" : "future";
      g.setAttribute("class", `node node--${state}`);
      mark.textContent = k <= cur ? k + 1 : "";
    });

    // story card
    const idx = Math.round(p);
    if (idx !== shownIndex) {
      shownIndex = idx;
      const n = byId[order[idx]];
      card.innerHTML = `
        <p class="card__step">Milestone ${idx + 1} of ${order.length}</p>
        <h2>${n.title}</h2>
        ${n.when ? `<p class="card__when">${n.when}</p>` : ""}
        ${n.text.map((t) => `<p>${t}</p>`).join("")}
        ${n.link ? `<p><a href="${n.link.href}">${n.link.label}</a></p>` : ""}`;
    }
    const d = Math.abs(p - idx);
    card.style.opacity = reducedMotion ? 1 : clamp(1 - (d - 0.15) / 0.25, 0, 1);

    // background scenes
    order.forEach((id, k) => {
      const dist = Math.abs(p - k);
      const op = reducedMotion ? (k === idx ? 1 : 0) : clamp(1 - (dist - 0.1) / 0.4, 0, 1);
      sceneEls[id].style.opacity = op;
      sceneEls[id].classList.toggle("is-active", op > 0);
    });

    counter.textContent = `${cur + 1} / ${order.length}`;
    hint.hidden = p > last - 0.05;
  }

  let ticking = false;
  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }

  // ---- Events ---------------------------------------------------------------
  addEventListener("scroll", requestUpdate, { passive: true });
  addEventListener("resize", () => { sizeSection(); requestUpdate(); });

  // Clicking a node scrolls to it
  svg.addEventListener("click", (e) => {
    const g = e.target.closest(".node");
    if (!g) return;
    const k = order.indexOf(g.dataset.id);
    const total = section.offsetHeight - stage.offsetHeight;
    const top = parseFloat(getComputedStyle(stage).top) || 0;
    const sectionTop = section.getBoundingClientRect().top + scrollY - top;
    scrollTo({ top: sectionTop + (k / (order.length - 1)) * total, behavior: reducedMotion ? "auto" : "smooth" });
  });


  // Plain-list version for anyone who prefers reading
  $("plain-list").innerHTML = NODES.map((n) =>
    `<li><strong>${n.title}</strong>${n.when ? ` (${n.when})` : ""}<br>${n.text.join(" ")}</li>`
  ).join("");

  computeOrder();
  buildTraces();
  sizeSection();
  update();
})();

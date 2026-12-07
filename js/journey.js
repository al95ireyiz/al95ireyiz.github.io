/*
 * journey.js — a little robot runs through my milestone graph.
 * Reads NODES and EDGES from journey-data.js and artHTML() from stickers.js.
 *
 * The world is the graph itself, blown up so that every milestone fills the screen.
 * Each node gets a full-screen cell, placed by its x/y in journey-data.js (rows and
 * columns). Every edge is a route: a track along the parent's ground, then a ladder
 * down into the child's cell. Scrolling walks the robot along the real tree path from
 * one milestone to the next (backtracking up ladders when the next milestone is on
 * another branch, like a DFS), and the camera follows it.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const section = $("tour");
  const stage = $("stage");
  const world = $("world");
  const routesSvg = $("routes");
  const far = $("far");
  const runner = $("runner");
  const counter = $("counter");
  const hint = $("scroll-hint");
  const mini = $("overview");

  const NS = "http://www.w3.org/2000/svg";
  const N = NODES.length;
  const order = NODES.map((n) => n.id);
  const idx = Object.fromEntries(order.map((id, i) => [id, i]));
  const HUES = [225, 200, 350, 170, 45, 265, 140, 210, 15, 190];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- Grid: each distinct x is a column, each distinct y a row -------------
  const colOf = {}, rowOf = {};
  const xs = [...new Set(NODES.map((n) => n.x))].sort((a, b) => a - b);
  const ys = [...new Set(NODES.map((n) => n.y))].sort((a, b) => a - b);
  NODES.forEach((n) => { colOf[n.id] = xs.indexOf(n.x); rowOf[n.id] = ys.indexOf(n.y); });

  // ---- Graph helpers ----------------------------------------------------------
  const adj = Object.fromEntries(order.map((id) => [id, []]));
  EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });

  // shortest path between two nodes (BFS), as a list of ids
  function treePath(from, to) {
    const prev = { [from]: null };
    const q = [from];
    while (q.length) {
      const u = q.shift();
      if (u === to) break;
      adj[u].forEach((v) => { if (!(v in prev)) { prev[v] = u; q.push(v); } });
    }
    const path = [];
    for (let u = to; u != null; u = prev[u]) path.unshift(u);
    return path;
  }

  // ---- DOM: panels, pads, routes, overview -------------------------------------
  const panels = {}, pads = {};
  NODES.forEach((n, k) => {
    const p = document.createElement("article");
    p.className = "panel";
    p.style.setProperty("--h", HUES[k % HUES.length]);
    p.innerHTML = `
      <div class="panel__text">
        <p class="panel__step">Milestone ${k + 1} of ${N}</p>
        <h2>${n.title}</h2>
        ${n.when ? `<p class="panel__when">${n.when}</p>` : ""}
        ${n.text.map((t) => `<p>${t}</p>`).join("")}
        ${n.link ? `<p><a href="${n.link.href}">${n.link.label}</a></p>` : ""}
      </div>
      <div class="panel__art">${artHTML(n.sticker)}</div>`;
    world.insertBefore(p, routesSvg);
    panels[n.id] = p;

    const b = document.createElement("button");
    b.type = "button";
    b.className = "pad";
    b.setAttribute("aria-label", `Go to milestone ${k + 1}: ${n.title}`);
    b.innerHTML = `<span>${k + 1}</span>`;
    b.addEventListener("click", () => goTo(k));
    world.appendChild(b);
    pads[n.id] = b;
  });

  const edgeEls = EDGES.map(([a, b]) => {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<path class="track"/><g class="ladder"><path class="rails"/><path class="rungs"/></g>`;
    routesSvg.appendChild(g);
    return { a, b, g };
  });

  // ---- Layout (depends on screen size) --------------------------------------------
  let W, H, G, steps, weights, totalWeight, cum, miniDot;

  function layout() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const narrow = W < 760;
    G = narrow ? 60 : 72;                      // ground strip at the bottom of each cell

    const pad = (id) => ({ x: colOf[id] * W + W / 2, y: rowOf[id] * H + H - G });
    const ladderX = (id) => colOf[id] * W + (narrow ? 14 : W / 2);

    // route of an edge, parent -> child: along the parent's ground, then down a ladder
    const routes = {};
    EDGES.forEach(([a, b]) => {
      const P0 = pad(a), P1 = pad(b), lx = ladderX(b);
      const pts = [P0, { x: lx, y: P0.y }, { x: lx, y: P1.y }, P1];
      routes[a + ">" + b] = pts.filter((p, i) => i === 0 || p.x !== pts[i - 1].x || p.y !== pts[i - 1].y);
    });
    const route = (u, v) => routes[u + ">" + v] || routes[v + ">" + u].slice().reverse();

    // world size and cells
    stage.style.setProperty("--cell-w", `${W}px`);
    world.style.width = `${xs.length * W}px`;
    world.style.height = `${ys.length * H}px`;
    routesSvg.setAttribute("width", xs.length * W);
    routesSvg.setAttribute("height", ys.length * H);
    NODES.forEach((n) => {
      const p = panels[n.id].style;
      p.left = `${colOf[n.id] * W}px`;
      p.top = `${rowOf[n.id] * H}px`;
      p.width = `${W}px`;
      p.height = `${H}px`;
      const P = pad(n.id);
      pads[n.id].style.left = `${P.x}px`;
      pads[n.id].style.top = `${P.y}px`;
    });

    // draw the routes: tracks for horizontal parts, ladders for vertical ones
    edgeEls.forEach((e) => {
      const pts = routes[e.a + ">" + e.b];
      let track = "", rails = "", rungs = "";
      for (let i = 1; i < pts.length; i++) {
        const A = pts[i - 1], B = pts[i];
        if (A.y === B.y) track += `M${A.x} ${A.y}H${B.x}`;
        else {
          rails += `M${A.x - 9} ${A.y}V${B.y}M${A.x + 9} ${A.y}V${B.y}`;
          rungs += `M${A.x} ${A.y + 8}V${B.y}`;
        }
      }
      e.g.querySelector(".track").setAttribute("d", track || "M0 0");
      e.g.querySelector(".rails").setAttribute("d", rails || "M0 0");
      e.g.querySelector(".rungs").setAttribute("d", rungs || "M0 0");
    });

    // the walk: for each step k -> k+1, the polyline along the tree path
    steps = [];
    for (let k = 0; k < N - 1; k++) {
      const ids = treePath(order[k], order[k + 1]);
      let pts = [pad(ids[0])];
      for (let j = 1; j < ids.length; j++) pts = pts.concat(route(ids[j - 1], ids[j]).slice(1));
      let len = 0;
      const acc = [0];
      for (let j = 1; j < pts.length; j++) { len += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y); acc.push(len); }
      steps.push({ pts, acc, len, hops: ids.length - 1 });
    }
    // longer walks (backtracking) get a bit more scrolling
    weights = steps.map((s) => 1 + 0.35 * (s.hops - 1));
    totalWeight = weights.reduce((a, b) => a + b, 0);
    cum = [0];
    weights.forEach((w) => cum.push(cum[cum.length - 1] + w));

    // overview map of the whole graph
    const sc = 1 / W;
    mini.setAttribute("viewBox", `-0.15 -0.1 ${xs.length + 0.3} ${ys.length + 0.2}`);
    mini.innerHTML =
      EDGES.map(([a, b]) => {
        const pts = routes[a + ">" + b];
        return `<polyline data-a="${a}" data-b="${b}" points="${pts.map((p) => `${p.x * sc},${p.y / H}`).join(" ")}"/>`;
      }).join("") +
      NODES.map((n) => { const P = pad(n.id); return `<circle data-id="${n.id}" cx="${P.x * sc}" cy="${P.y / H}" r="0.16"/>`; }).join("") +
      `<circle class="me" r="0.22"/>`;
    miniDot = mini.querySelector(".me");
    mini.style.aspectRatio = `${xs.length + 0.3} / ${ys.length + 0.2}`;
  }

  // ---- Scroll -> position on the walk ------------------------------------------
  function sizeSection() {
    section.style.height = `calc(${Math.round(totalWeight * 90)}vh + ${stage.offsetHeight}px)`;
  }

  const stickyTop = () => parseFloat(getComputedStyle(stage).top) || 0;
  const scrollTotal = () => section.offsetHeight - stage.offsetHeight;

  // flat spots around each milestone, so the robot rests there for a while
  function ease(f) {
    const t = clamp((f - 0.2) / 0.6, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function pointAt(step, d) {
    const { pts, acc } = step;
    let j = 1;
    while (j < pts.length - 1 && acc[j] < d) j++;
    const A = pts[j - 1], B = pts[j];
    const segLen = acc[j] - acc[j - 1] || 1;
    const t = clamp((d - acc[j - 1]) / segLen, 0, 1);
    return { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t, vertical: A.x === B.x && A.y !== B.y };
  }

  let last = null, current = -1, stopTimer;

  function update() {
    const total = scrollTotal();
    const f = total > 0 ? clamp((stickyTop() - section.getBoundingClientRect().top) / total, 0, 1) : 0;
    const t = f * totalWeight;
    let k = 0;
    while (k < steps.length - 1 && cum[k + 1] <= t) k++;
    const local = ease(clamp((t - cum[k]) / weights[k], 0, 1));
    const step = steps[k];
    const P = pointAt(step, local * step.len);

    // camera keeps the robot at the bottom middle of the screen
    const camX = P.x - W / 2, camY = P.y - (H - G);
    world.style.transform = `translate(${-camX}px, ${-camY}px)`;
    far.style.backgroundPosition = `${-camX * 0.25}px ${-camY * 0.25}px`;
    miniDot.setAttribute("cx", P.x / W);
    miniDot.setAttribute("cy", P.y / H);

    // run on tracks, climb on ladders, face the way we are going
    if (last && (Math.abs(P.x - last.x) > 0.5 || Math.abs(P.y - last.y) > 0.5)) {
      const climbing = P.vertical || Math.abs(P.y - last.y) > Math.abs(P.x - last.x);
      runner.classList.toggle("is-climbing", climbing);
      runner.classList.toggle("is-running", !climbing);
      if (!climbing) runner.classList.toggle("is-back", P.x < last.x);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => runner.classList.remove("is-running", "is-climbing"), 150);
    }
    last = P;

    const node = local < 0.5 ? k : k + 1;
    if (node !== current) {
      current = node;
      order.forEach((id, i) => {
        panels[id].classList.toggle("is-current", i === node);
        panels[id].inert = i !== node;
        pads[id].classList.toggle("is-current", i === node);
        pads[id].classList.toggle("is-visited", i < node);
      });
      edgeEls.forEach((e) => e.g.setAttribute("class", Math.max(idx[e.a], idx[e.b]) <= node ? "is-done" : ""));
      mini.querySelectorAll("polyline").forEach((l) =>
        l.classList.toggle("is-done", Math.max(idx[l.dataset.a], idx[l.dataset.b]) <= node));
      mini.querySelectorAll("circle[data-id]").forEach((c) =>
        c.classList.toggle("is-done", idx[c.dataset.id] <= node));
      counter.textContent = `${node + 1} / ${N}`;
      hint.hidden = node === N - 1;
    }
  }

  function goTo(k) {
    const sectionTop = section.getBoundingClientRect().top + scrollY - stickyTop();
    scrollTo({ top: sectionTop + (cum[k] / totalWeight) * scrollTotal(), behavior: reducedMotion ? "auto" : "smooth" });
  }

  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });

  addEventListener("resize", () => { layout(); sizeSection(); update(); });

  // Plain-list version for anyone who prefers reading
  $("plain-list").innerHTML = NODES.map((n) =>
    `<li><strong>${n.title}</strong>${n.when ? ` (${n.when})` : ""}<br>${n.text.join(" ")}</li>`
  ).join("");

  layout();
  sizeSection();
  update();
})();

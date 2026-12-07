/*
 * journey.js — steer a little robot through my milestone graph with W A S D.
 * Reads NODES and EDGES from journey-data.js and artHTML() from stickers.js.
 *
 * The world is the graph itself, blown up so that every milestone fills the screen.
 * Each node gets a full-screen cell, placed by its x/y in journey-data.js (rows and
 * columns). Every edge is a route: a track along the parent's ground, then a ladder
 * down into the child's cell. The robot can only move along these routes: A/D run
 * along tracks, W/S climb ladders. Reaching a pad "finds" that milestone. Clicking a
 * pad makes the robot walk there by itself along the shortest route.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const stage = $("stage");
  const world = $("world");
  const routesSvg = $("routes");
  const far = $("far");
  const runner = $("runner");
  const counter = $("counter");
  const hint = $("hint");
  const mini = $("overview");

  const NS = "http://www.w3.org/2000/svg";
  const N = NODES.length;
  const order = NODES.map((n) => n.id);
  const HUES = [225, 200, 350, 170, 45, 265, 140, 210, 15, 190];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const OPP = { L: "R", R: "L", U: "D", D: "U" };
  const ARROW = { L: "←", R: "→", U: "↑", D: "↓" };
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));

  // ---- Grid: each distinct x is a column, each distinct y a row -------------
  const colOf = {}, rowOf = {};
  const xs = [...new Set(NODES.map((n) => n.x))].sort((a, b) => a - b);
  const ys = [...new Set(NODES.map((n) => n.y))].sort((a, b) => a - b);
  NODES.forEach((n) => { rowOf[n.id] = ys.indexOf(n.y); });
  // Keep roads short: neighbouring x values share a column whenever no two
  // milestones would end up on the same screen.
  const colGroups = [];
  xs.forEach((x) => {
    const rows = NODES.filter((n) => n.x === x).map((n) => rowOf[n.id]);
    const last = colGroups[colGroups.length - 1];
    if (last && rows.every((r) => !last.rows.has(r))) { last.xs.push(x); rows.forEach((r) => last.rows.add(r)); }
    else colGroups.push({ xs: [x], rows: new Set(rows) });
  });
  const COLS = colGroups.length;
  NODES.forEach((n) => { colOf[n.id] = colGroups.findIndex((g) => g.xs.includes(n.x)); });
  const nodeAt = {};
  NODES.forEach((n) => { nodeAt[rowOf[n.id] + "," + colOf[n.id]] = n.id; });

  // ---- DOM: panels, pads, routes ---------------------------------------------------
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
    b.setAttribute("aria-label", `Walk to milestone ${k + 1}: ${n.title}`);
    b.innerHTML = `<span>${k + 1}</span>`;
    b.addEventListener("click", () => walkTo(n.id));
    world.appendChild(b);
    pads[n.id] = b;
  });

  const edgeEls = EDGES.map(([a, b]) => {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<path class="track"/><g class="ladder"><path class="rails"/><path class="rungs"/></g>`;
    routesSvg.appendChild(g);
    return { a, b, g };
  });

  // ---- Layout and the movement graph -------------------------------------------------
  let W, H, G, CW, V, padKey, padAt, miniDot;   // CW: width of one milestone's cell
  const key = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

  function layout() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const narrow = W < 760;
    G = narrow ? 60 : 72;                      // ground strip at the bottom of each cell

    // on wide screens a cell is only as wide as its content needs, so roads stay short
    CW = narrow ? W : Math.min(W, 1120);
    const pad = (id) => ({ x: colOf[id] * CW + CW / 2, y: rowOf[id] * H + H - G });
    const ladderX = (id) => colOf[id] * CW + (narrow ? 14 : CW / 2);

    // route of an edge, parent -> child: along the parent's ground, then down a ladder
    const routes = {};
    EDGES.forEach(([a, b]) => {
      const P0 = pad(a), P1 = pad(b), lx = ladderX(b);
      const pts = [P0, { x: lx, y: P0.y }, { x: lx, y: P1.y }, P1];
      routes[a + ">" + b] = pts.filter((p, i) => i === 0 || p.x !== pts[i - 1].x || p.y !== pts[i - 1].y);
    });

    stage.style.setProperty("--cell-w", `${CW}px`);
    world.style.width = `${COLS * CW}px`;
    world.style.height = `${ys.length * H}px`;
    routesSvg.setAttribute("width", COLS * CW);
    routesSvg.setAttribute("height", ys.length * H);
    NODES.forEach((n) => {
      const s = panels[n.id].style;
      s.left = `${colOf[n.id] * CW}px`;
      s.top = `${rowOf[n.id] * H}px`;
      s.width = `${CW}px`;
      s.height = `${H}px`;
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

    // movement graph: every route point is a vertex; straight pieces are links,
    // split wherever another vertex lies on them (so overlapping tracks join up)
    V = {};
    const segs = [];
    Object.values(routes).forEach((pts) => {
      pts.forEach((p) => { V[key(p)] = V[key(p)] || { x: p.x, y: p.y, nb: [] }; });
      for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]);
    });
    const linked = new Set();
    segs.forEach(([A, B]) => {
      const horiz = Math.abs(A.y - B.y) < 0.5;
      const on = Object.keys(V).filter((k) => {
        const v = V[k];
        return horiz
          ? Math.abs(v.y - A.y) < 0.5 && v.x >= Math.min(A.x, B.x) - 0.5 && v.x <= Math.max(A.x, B.x) + 0.5
          : Math.abs(v.x - A.x) < 0.5 && v.y >= Math.min(A.y, B.y) - 0.5 && v.y <= Math.max(A.y, B.y) + 0.5;
      }).sort((p, q) => (horiz ? V[p].x - V[q].x : V[p].y - V[q].y));
      for (let i = 1; i < on.length; i++) {
        const id = on[i - 1] + "|" + on[i];
        if (linked.has(id)) continue;
        linked.add(id);
        V[on[i - 1]].nb.push(on[i]);
        V[on[i]].nb.push(on[i - 1]);
      }
    });
    padKey = {};
    padAt = {};
    NODES.forEach((n) => { const k = key(pad(n.id)); padKey[n.id] = k; padAt[k] = n.id; });

    // road signs wherever roads split: one board per direction, naming the nearest milestone
    world.querySelectorAll(".sign").forEach((el) => el.remove());
    Object.keys(V).forEach((u) => {
      if (V[u].nb.length < 3) return;
      const boards = V[u].nb
        .map((v) => ({ dir: dirOf(u, v), id: nearestPad(v, u) }))
        .filter((b) => b.id)
        .sort((a, b) => "ULRD".indexOf(a.dir) - "ULRD".indexOf(b.dir));
      const sign = document.createElement("div");
      // at a pad (and on phones, where forks sit at the screen edge) keep boards on the right
      sign.className = padAt[u] || narrow ? "sign sign--right" : "sign";
      sign.setAttribute("aria-hidden", "true");
      sign.style.left = `${V[u].x + (padAt[u] ? 58 : 26)}px`;
      sign.style.top = `${V[u].y}px`;
      sign.innerHTML = `<div class="sign__boards">${boards.map((b) =>
        `<span class="sign__board sign__board--${b.dir}">${ARROW[b.dir]} ${byId[b.id].label.join(" ")}</span>`).join("")}</div>`;
      world.appendChild(sign);
    });

    // overview map of the whole graph
    mini.setAttribute("viewBox", `-0.15 -0.1 ${COLS + 0.3} ${ys.length + 0.2}`);
    mini.innerHTML =
      EDGES.map(([a, b]) => {
        const pts = routes[a + ">" + b];
        return `<polyline data-a="${a}" data-b="${b}" points="${pts.map((p) => `${p.x / CW},${p.y / H}`).join(" ")}"/>`;
      }).join("") +
      NODES.map((n) => { const P = pad(n.id); return `<circle data-id="${n.id}" cx="${P.x / CW}" cy="${P.y / H}" r="0.16"/>`; }).join("") +
      `<circle class="me" r="0.22"/>`;
    miniDot = mini.querySelector(".me");
    mini.style.aspectRatio = `${COLS + 0.3} / ${ys.length + 0.2}`;
  }

  // closest milestone pad reachable from vertex `start` without going back through `blocked`
  function nearestPad(start, blocked) {
    const dist = { [start]: 0 }, seen = new Set([blocked]);
    for (;;) {
      let u = null;
      Object.keys(dist).forEach((k) => { if (!seen.has(k) && (u === null || dist[k] < dist[u])) u = k; });
      if (u === null) return null;
      if (padAt[u]) return padAt[u];
      seen.add(u);
      V[u].nb.forEach((v) => {
        if (seen.has(v)) return;
        const nd = dist[u] + linkLen(u, v);
        if (!(v in dist) || nd < dist[v]) dist[v] = nd;
      });
    }
  }

  const dirOf = (a, b) => {
    const A = V[a], B = V[b];
    return Math.abs(A.y - B.y) < 0.5 ? (B.x > A.x ? "R" : "L") : (B.y > A.y ? "D" : "U");
  };
  const linkLen = (a, b) => Math.abs(V[a].x - V[b].x) + Math.abs(V[a].y - V[b].y);
  const neighborIn = (u, want, exclude) => V[u].nb.find((v) => v !== exclude && dirOf(u, v) === want);

  // ---- Robot state: standing on vertex a (b null), or d pixels along link a -> b ------
  let S, lastPad = order[0], cam = null, auto = null;
  const visited = new Set();

  function robotPos() {
    if (!S.b) return { x: V[S.a].x, y: V[S.a].y };
    const t = S.d / linkLen(S.a, S.b);
    return { x: V[S.a].x + (V[S.b].x - V[S.a].x) * t, y: V[S.a].y + (V[S.b].y - V[S.a].y) * t };
  }

  function placeAtPad(id) {
    S = { a: padKey[id], b: null, d: 0 };
    cam = null;
  }

  // ---- Input ----------------------------------------------------------------------
  const KEYS = {
    w: "U", arrowup: "U", s: "D", arrowdown: "D", a: "L", arrowleft: "L", d: "R", arrowright: "R",
    "pad-U": "U", "pad-D": "D", "pad-L": "L", "pad-R": "R",
  };
  let held = [];

  function stageInView() {
    const r = stage.getBoundingClientRect();
    return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4;
  }

  // jump: just for fun, it doesn't change where the robot is on the graph
  function jump() {
    if (runner.classList.contains("is-jumping")) return;
    runner.classList.add("is-jumping");
  }
  runner.addEventListener("animationend", (e) => {
    if (e.target === runner) runner.classList.remove("is-jumping");
  });

  addEventListener("keydown", (e) => {
    if (e.key === " " && !e.ctrlKey && !e.metaKey && stageInView()
        && !(e.target.closest && e.target.closest("input, textarea, select, button, a, [contenteditable]"))) {
      e.preventDefault();                        // space jumps instead of scrolling the page
      jump();
      return;
    }
    const k = e.key.toLowerCase();
    if (!(k in KEYS) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (!stageInView()) return;
    e.preventDefault();                          // arrow keys move the robot, not the page
    auto = null;
    if (!held.includes(k)) held.push(k);
  });
  addEventListener("keyup", (e) => { const k = e.key.toLowerCase(); held = held.filter((h) => h !== k); });
  addEventListener("blur", () => { held = []; });

  document.querySelectorAll("#dpad button").forEach((btn) => {
    if (btn.dataset.dir === "J") {
      btn.addEventListener("pointerdown", (e) => { e.preventDefault(); jump(); });
      return;
    }
    const k = "pad-" + btn.dataset.dir;
    const release = () => { held = held.filter((h) => h !== k); };
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      auto = null;
      if (!held.includes(k)) held.push(k);
    });
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("lostpointercapture", release);
  });

  // shortest route (Dijkstra) from where the robot is to a pad
  function walkTo(id) {
    const target = padKey[id];
    const dist = {}, prev = {}, done = new Set();
    Object.keys(V).forEach((k) => { dist[k] = Infinity; });
    if (!S.b) dist[S.a] = 0;
    else { dist[S.a] = S.d; dist[S.b] = linkLen(S.a, S.b) - S.d; }
    for (;;) {
      let u = null;
      Object.keys(V).forEach((k) => { if (!done.has(k) && dist[k] < Infinity && (u === null || dist[k] < dist[u])) u = k; });
      if (u === null || u === target) break;
      done.add(u);
      V[u].nb.forEach((v) => {
        const nd = dist[u] + linkLen(u, v);
        if (nd < dist[v]) { dist[v] = nd; prev[v] = u; }
      });
    }
    const path = [];
    for (let u = target; u !== undefined; u = prev[u]) path.unshift(u);
    auto = path;
    held = [];
  }

  // which way the robot wants to go this instant
  function wantDir() {
    if (auto) {
      while (auto.length && !S.b && S.a === auto[0]) auto.shift();
      if (!auto.length) { auto = null; return null; }
      const P = robotPos(), T = V[auto[0]];
      const dx = T.x - P.x, dy = T.y - P.y;
      return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "R" : "L") : (dy > 0 ? "D" : "U");
    }
    return held.length ? KEYS[held[held.length - 1]] : null;
  }

  // ---- Movement -----------------------------------------------------------------------
  function move(dt) {
    const run = Math.max(650, CW * 1.05), climb = Math.max(480, H * 0.95);
    let time = dt;
    for (let guard = 0; guard < 12 && time > 1e-4; guard++) {
      const want = wantDir();
      if (!want) return;

      if (!S.b) {
        // standing on a vertex: take the link that goes the way we want
        const u = S.a;
        let next = neighborIn(u, want);
        // pure corner: turn it automatically unless we asked to go straight back
        if (!next && !padAt[u] && V[u].nb.length === 2) next = V[u].nb.find((v) => dirOf(u, v) !== OPP[want]);
        if (!next) return;
        S = { a: u, b: next, d: 0 };
      }

      const seg = dirOf(S.a, S.b);
      if (want === OPP[seg]) {
        S = { a: S.b, b: S.a, d: linkLen(S.a, S.b) - S.d };
      } else if (want !== seg) {
        // sideways on a link: head for whichever end lets us turn that way
        if (!neighborIn(S.b, want) && neighborIn(S.a, want)) S = { a: S.b, b: S.a, d: linkLen(S.a, S.b) - S.d };
        else if (!neighborIn(S.b, want)) return;
      }

      const L = linkLen(S.a, S.b);
      const speed = dirOf(S.a, S.b) === "L" || dirOf(S.a, S.b) === "R" ? run : climb;
      const step = speed * time;
      if (S.d + step >= L) {
        time -= (L - S.d) / speed;
        S = { a: S.b, b: null, d: 0 };
        if (padAt[S.a]) arrive(padAt[S.a]);
      } else {
        S.d += step;
        time = 0;
      }
    }
  }

  function arrive(id) {
    lastPad = id;
    if (visited.has(id)) return;
    visited.add(id);
    pads[id].classList.add("is-visited");
    edgeEls.forEach((e) => e.g.classList.toggle("is-done", visited.has(e.a) && visited.has(e.b)));
    mini.querySelectorAll("polyline").forEach((l) =>
      l.classList.toggle("is-done", visited.has(l.dataset.a) && visited.has(l.dataset.b)));
    mini.querySelector(`circle[data-id="${id}"]`).classList.add("is-done");
    counter.textContent = `Found ${visited.size} / ${N}`;
    if (visited.size === N) {
      hint.textContent = `You found all ${N} milestones`;
      hint.classList.add("is-done");
    }
  }

  // ---- Frame loop ------------------------------------------------------------------------
  let currentCell = null, lastT = null, lastP = null;

  function frame(t) {
    const dt = lastT === null ? 0 : Math.min(0.05, (t - lastT) / 1000);
    lastT = t;
    move(dt);
    const P = robotPos();

    // run on tracks, climb on ladders, face the way we are going
    if (lastP) {
      const dx = P.x - lastP.x, dy = P.y - lastP.y;
      const moving = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
      const climbing = moving && Math.abs(dy) > Math.abs(dx);
      runner.classList.toggle("is-running", moving && !climbing);
      runner.classList.toggle("is-climbing", climbing);
      if (moving && !climbing) runner.classList.toggle("is-back", dx < 0);
    }
    lastP = P;

    // camera keeps the robot at the bottom middle of the screen, easing after it
    const tx = P.x - W / 2, ty = P.y - (H - G);
    if (!cam || reducedMotion) cam = { x: tx, y: ty };
    else {
      const k = Math.min(1, dt * 9);
      cam.x += (tx - cam.x) * k;
      cam.y += (ty - cam.y) * k;
    }
    world.style.transform = `translate(${-cam.x}px, ${-cam.y}px)`;
    far.style.backgroundPosition = `${-cam.x * 0.25}px ${-cam.y * 0.25}px`;
    miniDot.setAttribute("cx", P.x / CW);
    miniDot.setAttribute("cy", P.y / H);

    // the milestone whose screen the robot is in
    const cell = nodeAt[Math.floor((P.y + G / 2) / H) + "," + Math.floor(P.x / CW)] || null;
    if (cell !== currentCell) {
      currentCell = cell;
      order.forEach((id) => {
        panels[id].classList.toggle("is-current", id === cell);
        panels[id].inert = id !== cell;
        pads[id].classList.toggle("is-current", id === cell);
      });
    }
    requestAnimationFrame(frame);
  }

  addEventListener("resize", () => { layout(); placeAtPad(lastPad); });

  // Plain-list version for anyone who prefers reading
  $("plain-list").innerHTML = NODES.map((n) =>
    `<li><strong>${n.title}</strong>${n.when ? ` (${n.when})` : ""}<br>${n.text.join(" ")}</li>`
  ).join("");

  layout();
  placeAtPad(order[0]);
  arrive(order[0]);
  requestAnimationFrame(frame);
})();

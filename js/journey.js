/*
 * journey.js — explore my milestones as a graph search.
 * Reads START, NODES and EDGES from journey-data.js.
 *
 * The frontier is one array: new nodes are appended at the end.
 *   BFS takes from the front (a queue), DFS takes from the end (a stack).
 * Visitors can also click any frontier node to visit it directly.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const svg = $("graph");
  const panel = $("node-panel");
  const frontierEl = $("frontier");
  const frontierLabel = $("frontier-label");
  const progressEl = $("progress");
  const orderEl = $("visit-order");
  const nextBtn = $("next-step");

  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const adj = Object.fromEntries(NODES.map((n) => [n.id, []]));
  EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });

  let mode = "bfs";
  let visited, order, frontier, parent, current;

  // ---- Search state ---------------------------------------------------------
  function reset() {
    visited = new Set();
    order = [];
    frontier = [];
    parent = {};
    visit(START);
  }

  function visit(id) {
    frontier = frontier.filter((f) => f !== id);
    visited.add(id);
    order.push(id);
    current = id;
    adj[id].forEach((nb) => {
      if (visited.has(nb)) return;
      if (frontier.includes(nb)) {
        if (mode === "dfs") {           // DFS: rediscovered node goes back on top
          frontier = frontier.filter((f) => f !== nb);
          frontier.push(nb);
          parent[nb] = id;
        }
        return;
      }
      frontier.push(nb);
      parent[nb] = id;
    });
    render();
  }

  function nextStep() {
    if (!frontier.length) return;
    visit(mode === "bfs" ? frontier[0] : frontier[frontier.length - 1]);
  }

  // ---- Drawing --------------------------------------------------------------
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    return e;
  };

  function render() {
    svg.innerHTML = "";

    EDGES.forEach(([a, b]) => {
      const A = byId[a], B = byId[b];
      const used = (parent[b] === a && visited.has(b)) || (parent[a] === b && visited.has(a));
      svg.appendChild(el("line", {
        x1: A.x, y1: A.y, x2: B.x, y2: B.y,
        class: "edge" + (used ? " edge--used" : ""),
      }));
    });

    NODES.forEach((n) => {
      const state = n.id === current ? "current"
        : visited.has(n.id) ? "visited"
        : frontier.includes(n.id) ? "frontier" : "hidden";
      const clickable = state !== "hidden";

      const g = el("g", {
        class: `node node--${state}`,
        transform: `translate(${n.x} ${n.y})`,
        "data-id": n.id,
      });
      if (clickable) {
        g.setAttribute("tabindex", "0");
        g.setAttribute("role", "button");
      }
      g.setAttribute("aria-label",
        state === "hidden" ? "Not reachable yet" :
        `${n.title}${state === "frontier" ? ", reachable: press to visit" : ", visited"}`);

      g.appendChild(el("circle", { r: 24 }));
      const step = order.indexOf(n.id);
      const mark = el("text", { class: "node__mark", "text-anchor": "middle", dy: "0.35em" });
      mark.textContent = step >= 0 ? step + 1 : state === "frontier" ? "?" : "";
      g.appendChild(mark);

      n.label.forEach((line, i) => {
        const t = el("text", { class: "node__label", "text-anchor": "middle", y: 44 + i * 16 });
        t.textContent = state === "hidden" ? "" : line;
        g.appendChild(t);
      });
      svg.appendChild(g);
    });

    renderPanel();
    renderSide();
  }

  function renderPanel() {
    const n = byId[current];
    panel.innerHTML = `
      ${n.when ? `<p class="panel__when">${n.when}</p>` : ""}
      <h2>${n.title}</h2>
      ${n.text.map((p) => `<p>${p}</p>`).join("")}
      ${n.link ? `<p><a href="${n.link.href}">${n.link.label}</a></p>` : ""}`;
  }

  function renderSide() {
    const total = NODES.length;
    progressEl.textContent = `Visited ${visited.size} of ${total}`;
    $("progress-bar").style.width = (visited.size / total) * 100 + "%";

    const isQueue = mode === "bfs";
    frontierLabel.textContent = isQueue ? "Queue (next one is on the left)" : "Stack (next one is on the left)";
    const shown = isQueue ? frontier : [...frontier].reverse();
    frontierEl.innerHTML = shown.length
      ? shown.map((id, i) => `<li${i === 0 ? ' class="is-next"' : ""}>${byId[id].title}</li>`).join("")
      : `<li class="is-empty">Empty</li>`;

    nextBtn.disabled = !frontier.length;

    if (visited.size === total) {
      orderEl.hidden = false;
      orderEl.innerHTML = `<strong>Every milestone visited.</strong> Your order: ` +
        order.map((id) => byId[id].label.join(" ")).join(", ") +
        `. Try the other search mode to see a different order.`;
    } else {
      orderEl.hidden = true;
    }
  }

  // ---- Events ---------------------------------------------------------------
  function activate(target) {
    const g = target.closest(".node");
    if (!g) return;
    const id = g.dataset.id;
    if (frontier.includes(id)) visit(id);
    else if (visited.has(id)) { current = id; render(); }
  }

  svg.addEventListener("click", (e) => activate(e.target));
  svg.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(e.target); }
  });

  nextBtn.addEventListener("click", nextStep);
  $("reset").addEventListener("click", reset);

  document.querySelectorAll("input[name=mode]").forEach((r) =>
    r.addEventListener("change", () => { mode = r.value; reset(); })
  );

  // Plain-list version for anyone who prefers reading
  $("plain-list").innerHTML = NODES.map((n) =>
    `<li><strong>${n.title}</strong>${n.when ? ` (${n.when})` : ""}<br>${n.text.join(" ")}</li>`
  ).join("");

  svg.setAttribute("viewBox", "0 0 800 600");
  reset();
})();

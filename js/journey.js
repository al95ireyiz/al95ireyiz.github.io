/*
 * journey.js — a side-scrolling run through my milestones.
 * Reads NODES from journey-data.js and artHTML() from stickers.js.
 *
 * Every milestone is its own full-screen panel. The panels sit side by side in one
 * long "world" with a ground track along the bottom and a numbered pad for each
 * milestone. Scrolling slides the world sideways while a small robot runs along the
 * track, and it stops on each pad so you can read that milestone.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const section = $("tour");
  const stage = $("stage");
  const world = $("world");
  const track = $("track");
  const far = $("far");
  const runner = $("runner");
  const counter = $("counter");
  const hint = $("scroll-hint");

  const N = NODES.length;
  const HUES = [225, 200, 350, 170, 45, 265, 140, 210, 15, 190]; // one tint per panel
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  world.style.width = `${N * 100}%`;

  // ---- One full-screen panel and one pad per milestone ------------------------
  const panels = NODES.map((n, k) => {
    const p = document.createElement("article");
    p.className = "panel";
    p.style.width = `${100 / N}%`;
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
    world.insertBefore(p, track);
    return p;
  });

  const pads = NODES.map((n, k) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pad";
    b.style.left = `${((k + 0.5) / N) * 100}%`;
    b.setAttribute("aria-label", `Go to milestone ${k + 1}: ${n.title}`);
    b.innerHTML = `<span>${k + 1}</span>`;
    b.addEventListener("click", () => goTo(k));
    track.appendChild(b);
    return b;
  });

  // ---- Scroll -> position in the world ----------------------------------------
  function sizeSection() {
    section.style.height = `calc(${(N - 1) * 90}vh + ${stage.offsetHeight}px)`;
  }

  const stickyTop = () => parseFloat(getComputedStyle(stage).top) || 0;
  const scrollTotal = () => section.offsetHeight - stage.offsetHeight;

  // 0 .. N-1, straight from the scroll position
  function rawProgress() {
    const total = scrollTotal();
    const scrolled = clamp(stickyTop() - section.getBoundingClientRect().top, 0, total);
    return total > 0 ? (scrolled / total) * (N - 1) : 0;
  }

  // flat spots around each whole number, so the robot rests on every pad for a while
  function ease(frac) {
    const t = clamp((frac - 0.2) / 0.6, 0, 1);
    return t * t * (3 - 2 * t);
  }

  let lastPos = null;
  let current = -1;
  let stopTimer;

  function update() {
    const raw = rawProgress();
    const i = Math.min(Math.floor(raw), Math.max(N - 2, 0));
    const pos = N > 1 ? i + ease(raw - i) : 0;

    world.style.transform = `translateX(${(-pos / N) * 100}%)`;
    far.style.backgroundPosition = `${-pos * stage.clientWidth * 0.25}px 0`;

    // run while the world is moving, face the way we are going
    if (lastPos !== null && Math.abs(pos - lastPos) > 0.0005) {
      runner.classList.add("is-running");
      runner.classList.toggle("is-back", pos < lastPos);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => runner.classList.remove("is-running"), 150);
    }
    lastPos = pos;

    const k = Math.round(pos);
    if (k !== current) {
      current = k;
      panels.forEach((p, j) => {
        p.classList.toggle("is-current", j === k);
        p.inert = j !== k;
      });
      pads.forEach((b, j) => {
        b.classList.toggle("is-current", j === k);
        b.classList.toggle("is-visited", j < k);
      });
      counter.textContent = `${k + 1} / ${N}`;
      hint.hidden = k === N - 1;
    }
  }

  function goTo(k) {
    const sectionTop = section.getBoundingClientRect().top + scrollY - stickyTop();
    scrollTo({ top: sectionTop + (k / (N - 1)) * scrollTotal(), behavior: reducedMotion ? "auto" : "smooth" });
  }

  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });

  addEventListener("resize", () => { sizeSection(); update(); });

  // Plain-list version for anyone who prefers reading
  $("plain-list").innerHTML = NODES.map((n) =>
    `<li><strong>${n.title}</strong>${n.when ? ` (${n.when})` : ""}<br>${n.text.join(" ")}</li>`
  ).join("");

  sizeSection();
  update();
})();

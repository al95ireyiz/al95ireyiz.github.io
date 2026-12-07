/*
 * contest.js — "Ali Round #1": the About page as a programming contest.
 * Reads CONTEST and PROBLEMS from contest-data.js.
 *
 * Solving a problem (answering from its statement) gives Accepted, unlocks the
 * next one and raises the reader's rating, which is drawn on the rating graph.
 */
(function () {
  const $ = (id) => document.getElementById(id);
  const listEl = $("problem-list");
  const problemEl = $("problem");
  const submissionsEl = $("submissions");
  const scoreEl = $("score");
  const chartEl = $("rating-chart");
  const tipEl = $("rating-tip");

  const RANKS = [
    { min: 0, name: "Newbie", color: "#8a8a8a" },
    { min: 1200, name: "Pupil", color: "#3f9b3f" },
    { min: 1400, name: "Specialist", color: "#1fa39a" },
    { min: 1600, name: "Expert", color: "#3b6fd8" },
    { min: 1900, name: "Candidate Master", color: "#9a4fd1" },
    { min: 2100, name: "Master", color: "#d98a1a" },
    { min: 2400, name: "Grandmaster", color: "#d23c3c" },
  ];
  const rankOf = (r) => [...RANKS].reverse().find((k) => r >= k.min);

  const state = {
    current: 0,
    unlocked: 1,
    solved: new Set(),
    attempts: {},
    rating: CONTEST.startRating,
    history: [{ rating: CONTEST.startRating, label: "Registered", delta: 0 }],
    judging: false,
  };

  // ---- Problem list --------------------------------------------------------
  function renderList() {
    listEl.innerHTML = PROBLEMS.map((p, i) => {
      const locked = i >= state.unlocked;
      const solved = state.solved.has(p.id);
      const tries = state.attempts[p.id] || 0;
      let status = locked ? "🔒 Locked" : solved ? "✔ Accepted" : tries ? `✘ ${tries} wrong` : "Open";
      const cls = ["plist__item", solved && "is-ac", locked && "is-locked", i === state.current && "is-current"]
        .filter(Boolean).join(" ");
      return `<li><button type="button" class="${cls}" data-i="${i}" ${locked ? "disabled" : ""}
                ${i === state.current ? 'aria-current="true"' : ""}>
          <span class="plist__id">${p.id}</span>
          <span class="plist__title">${locked ? "???" : p.title}</span>
          <span class="plist__status">${status}</span>
        </button></li>`;
    }).join("");
  }

  listEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-i]");
    if (!btn || state.judging) return;
    state.current = Number(btn.dataset.i);
    renderList();
    renderProblem();
  });

  // ---- Problem view ---------------------------------------------------------
  function renderProblem() {
    const p = PROBLEMS[state.current];
    const solved = state.solved.has(p.id);
    problemEl.innerHTML = `
      <p class="problem__meta">Problem ${p.id} · time limit 1 second · memory limit 256 MB</p>
      <h2>${p.id}. ${p.title}</h2>
      <div class="problem__statement">${p.statement.map((s) => `<p>${s}</p>`).join("")}</div>
      <form class="problem__form" id="answer-form">
        <fieldset ${solved ? "disabled" : ""}>
          <legend><strong>Task.</strong> ${p.question}</legend>
          ${p.options.map((o, i) => `
            <label class="opt"><input type="radio" name="ans" value="${i}"
              ${solved && i === p.answer ? "checked" : ""}> ${o}</label>`).join("")}
        </fieldset>
        <div class="problem__actions">
          <button type="submit" class="btn btn--primary" ${solved ? "disabled" : ""}>Submit</button>
          <output class="verdict ${solved ? "verdict--ac" : ""}" id="verdict" aria-live="polite">${solved ? "Accepted" : ""}</output>
        </div>
      </form>
      <div id="next-slot"></div>`;
    $("answer-form").addEventListener("submit", onSubmit);
    if (solved) showNext();
  }

  function onSubmit(e) {
    e.preventDefault();
    if (state.judging) return;
    const p = PROBLEMS[state.current];
    const picked = e.target.querySelector("input[name=ans]:checked");
    const verdict = $("verdict");
    if (!picked) {
      verdict.className = "verdict";
      verdict.textContent = "Choose an answer first.";
      return;
    }

    const tries = state.attempts[p.id] || 0;
    const ok = Number(picked.value) === p.answer && !(p.failFirst && tries === 0);
    const failTest = p.failFirst && tries === 0 ? 7 : 2 + Math.floor(Math.random() * 4);
    const lastTest = ok ? 10 : failTest;

    state.judging = true;
    e.target.querySelector("button[type=submit]").disabled = true;
    verdict.className = "verdict verdict--running";

    let t = 1;
    const tick = setInterval(() => {
      verdict.textContent = `Running on test ${t}…`;
      if (t++ >= lastTest) {
        clearInterval(tick);
        setTimeout(() => finish(p, ok, failTest), 250);
      }
    }, ok ? 110 : 160);
  }

  function finish(p, ok, failTest) {
    state.judging = false;
    const verdict = $("verdict");
    const tries = state.attempts[p.id] || 0;
    let delta;

    if (ok) {
      delta = 160 + (tries === 0 ? 60 : 0);
      state.solved.add(p.id);
      state.unlocked = Math.min(PROBLEMS.length, state.unlocked + 1);
      verdict.className = "verdict verdict--ac";
      verdict.textContent = "Accepted";
    } else {
      delta = -25;
      state.attempts[p.id] = tries + 1;
      verdict.className = "verdict verdict--wa";
      verdict.textContent = `Wrong answer on test ${failTest}`;
      $("answer-form").querySelector("button[type=submit]").disabled = false;
    }

    state.rating += delta;
    state.history.push({
      rating: state.rating,
      delta,
      label: `${p.id}: ${ok ? "Accepted" : "Wrong answer"}`,
    });

    addSubmission(p, ok, failTest, delta);
    renderList();
    renderScore();
    renderChart();
    if (ok) {
      $("answer-form").querySelector("fieldset").disabled = true;
      showNext();
    }
  }

  function showNext() {
    const slot = $("next-slot");
    const next = state.current + 1;
    if (state.solved.size === PROBLEMS.length) {
      slot.innerHTML = `<div class="finished">
          <strong>All problems solved. Contest over!</strong>
          <p>Final rating: ${state.rating} (${rankOf(state.rating).name}). Thanks for reading my story this way.
          The same information is on the <a href="about.html">About page</a>, and my work is under
          <a href="projects.html">Projects</a>.</p></div>`;
    } else if (next < PROBLEMS.length) {
      slot.innerHTML = `<button type="button" class="btn btn--ghost" id="next-btn">Next problem: ${PROBLEMS[next].id} →</button>`;
      $("next-btn").addEventListener("click", () => {
        state.current = next;
        renderList();
        renderProblem();
        problemEl.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  // ---- Submissions + score --------------------------------------------------
  let subCount = 0;
  function addSubmission(p, ok, failTest, delta) {
    subCount++;
    const row = document.createElement("tr");
    row.innerHTML = `<td>${subCount}</td><td>${p.id}. ${p.title}</td>
      <td class="${ok ? "txt-ac" : "txt-wa"}">${ok ? "✔ Accepted" : `✘ Wrong answer on test ${failTest}`}</td>
      <td>${delta > 0 ? "+" : ""}${delta}</td><td>${state.rating}</td>`;
    submissionsEl.prepend(row);
    $("no-subs").hidden = true;
  }

  function renderScore() {
    const r = rankOf(state.rating);
    scoreEl.innerHTML = `
      <span><strong>${state.solved.size}</strong> / ${PROBLEMS.length} solved</span>
      <span>Rating <strong>${state.rating}</strong></span>
      <span class="rank"><i style="background:${r.color}"></i>${r.name}</span>`;
  }

  // ---- Rating graph (SVG) ---------------------------------------------------
  const W = 640, H = 260, PAD = { l: 44, r: 16, t: 14, b: 28 };
  const Y0 = 1000, Y1 = 2600;
  const yPos = (v) => PAD.t + (1 - (v - Y0) / (Y1 - Y0)) * (H - PAD.t - PAD.b);

  function renderChart() {
    const pts = state.history;
    const n = Math.max(pts.length - 1, 6);
    const xPos = (i) => PAD.l + (i / n) * (W - PAD.l - PAD.r);

    // rank bands, labelled so colour is never the only cue
    let svg = RANKS.map((rk, i) => {
      const lo = Math.max(rk.min, Y0);
      const hi = i + 1 < RANKS.length ? RANKS[i + 1].min : Y1;
      if (hi <= Y0) return "";
      return `<rect x="${PAD.l}" y="${yPos(hi)}" width="${W - PAD.l - PAD.r}" height="${yPos(lo) - yPos(hi)}"
                fill="${rk.color}" fill-opacity="0.13"/>
              <text class="band-label" x="${PAD.l + 14}" y="${yPos(hi) + 13}">${rk.name}</text>`;
    }).join("");

    // y axis ticks
    [1200, 1600, 2000, 2400].forEach((v) => {
      svg += `<text class="axis-label" x="${PAD.l - 8}" y="${yPos(v) + 4}" text-anchor="end">${v}</text>`;
    });
    svg += `<text class="axis-label" x="${PAD.l}" y="${H - 8}">start</text>
            <text class="axis-label" x="${W - PAD.r}" y="${H - 8}" text-anchor="end">submissions →</text>`;

    // line
    const d = pts.map((p, i) => `${i ? "L" : "M"}${xPos(i).toFixed(1)},${yPos(p.rating).toFixed(1)}`).join(" ");
    svg += `<path d="${d}" fill="none" class="rating-line" stroke-width="2" stroke-linejoin="round"/>`;

    // markers with a surface ring + larger invisible hit targets
    pts.forEach((p, i) => {
      const x = xPos(i), y = yPos(p.rating);
      svg += `<circle cx="${x}" cy="${y}" r="5" class="rating-dot" stroke-width="2"/>
              <circle cx="${x}" cy="${y}" r="13" fill="transparent" class="hit" tabindex="0"
                data-i="${i}" aria-label="${p.label}, rating ${p.rating}"/>`;
    });

    chartEl.innerHTML = svg;
  }

  chartEl.addEventListener("pointerover", showTip);
  chartEl.addEventListener("focusin", showTip);
  chartEl.addEventListener("pointerout", () => (tipEl.hidden = true));
  chartEl.addEventListener("focusout", () => (tipEl.hidden = true));

  function showTip(e) {
    const hit = e.target.closest(".hit");
    if (!hit) return;
    const p = state.history[Number(hit.dataset.i)];
    const delta = p.delta ? ` (${p.delta > 0 ? "+" : ""}${p.delta})` : "";
    tipEl.innerHTML = `<strong>${p.rating}</strong>${delta}<br>${p.label}<br>${rankOf(p.rating).name}`;
    tipEl.style.left = (Number(hit.getAttribute("cx")) / W) * 100 + "%";
    tipEl.style.top = (Number(hit.getAttribute("cy")) / H) * 100 + "%";
    tipEl.hidden = false;
  }

  // ---- Start ---------------------------------------------------------------
  $("contest-title").textContent = CONTEST.title;
  chartEl.setAttribute("viewBox", `0 0 ${W} ${H}`);
  renderList();
  renderProblem();
  renderScore();
  renderChart();
})();

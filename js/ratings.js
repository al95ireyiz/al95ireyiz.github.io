/*
 * ratings.js — live contest ratings for al95ireyiz.
 * Fills every element marked data-rating="codeforces|atcoder|eolymp" (and data-max / data-title
 * variants) with numbers fetched straight from each site's public API when the page opens.
 * The numbers written in the HTML are a snapshot, so the page still makes sense offline or
 * if a site is down.
 */
(function () {
  const HANDLE = "al95ireyiz";

  // Rating colours, the same ones each site uses for its ranks
  const CF_COLORS = {
    newbie: "#808080", pupil: "#008000", specialist: "#03a89e", expert: "#0000ff",
    "candidate master": "#aa00aa", master: "#ff8c00", "international master": "#ff8c00",
    grandmaster: "#ff0000", "international grandmaster": "#ff0000", "legendary grandmaster": "#ff0000",
  };
  const atcoderColor = (r) =>
    ["#808080", "#804000", "#008000", "#00c0c0", "#0000ff", "#c0c000", "#ff8000", "#ff0000"][Math.min(7, Math.floor(r / 400))];
  const EOLYMP_LEVELS = { 6: "Specialist", 7: "Expert", 8: "Candidate", 9: "Master" };
  const EOLYMP_COLORS = { 6: "#03a89e", 7: "#0000ff", 8: "#2b7fff", 9: "#ff8c00" };
  const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase());

  function show(site, values) {
    for (const [key, value] of Object.entries(values)) {
      if (value === undefined || value === null || value === "") continue;
      const attr = key === "rating" ? "" : `-${key}`;
      document.querySelectorAll(`[data-rating${attr}="${site}"]`).forEach((el) => {
        el.textContent = value;
        if (key === "rating" && values.color) el.style.setProperty("--rating-color", values.color);
      });
    }
    document.querySelectorAll(`[data-rating-card="${site}"]`).forEach((el) => {
      el.classList.add("is-live");
      if (values.color) el.style.setProperty("--rating-color", values.color);
    });
  }

  const getJSON = (url, options) => fetch(url, options).then((r) => {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  });

  // Ranks: Codeforces' full ranking and AtCoder's profile page can't be read by a webpage,
  // so scripts/fetch_ranks.py works them out and saves data/ranks.json next to the site.
  const fmt = (n) => Number(n).toLocaleString("en");
  const setAll = (attr, site, text) =>
    document.querySelectorAll(`[${attr}="${site}"]`).forEach((el) => { el.textContent = text; });
  getJSON(new URL("../data/ranks.json", document.currentScript ? document.currentScript.src : location.href))
    .then((d) => {
      const cf = d.codeforces, ac = d.atcoder;
      if (cf) {
        setAll("data-rank-world", "codeforces", `#${fmt(cf.worldRank)}`);
        setAll("data-rank-country", "codeforces", `#${fmt(cf.countryRank)}`);
      }
      if (ac) {
        setAll("data-rank-world", "atcoder", `#${fmt(ac.worldRank)}`);
        setAll("data-rank-top", "atcoder", `Top ${ac.topPercent}%`);
      }
    })
    .catch(() => {});

  // Codeforces: official API
  getJSON(`https://codeforces.com/api/user.info?handles=${HANDLE}`)
    .then((d) => {
      const u = d.result[0];
      show("codeforces", {
        rating: u.rating, max: u.maxRating, title: titleCase(u.rank || ""),
        color: CF_COLORS[u.rank],
      });
    })
    .catch(() => {});

  // AtCoder: rating history, through the AtCoder Problems mirror (AtCoder itself blocks other sites)
  getJSON(`https://kenkoooo.com/atcoder/proxy/users/${HANDLE}/history/json`)
    .then((h) => {
      const rated = h.filter((c) => c.IsRated);
      if (!rated.length) return;
      const now = rated[rated.length - 1].NewRating;
      show("atcoder", {
        rating: now, max: Math.max(...rated.map((c) => c.NewRating)),
        title: `${rated.length} rated contests`, color: atcoderColor(now),
      });
    })
    .catch(() => {});

  // eolymp: public GraphQL API
  getJSON("https://api.eolymp.com/spaces/00000000-0000-0000-0000-000000000000/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `{ members(first: 1, filters: { userNickname: { eq: "${HANDLE}" } }) { nodes { rating level rank } } }`,
    }),
  })
    .then((d) => {
      const m = d.data.members.nodes[0];
      if (!m) return;
      show("eolymp", { rating: m.rating, title: EOLYMP_LEVELS[m.level], rank: `#${m.rank}`, color: EOLYMP_COLORS[m.level] });
    })
    .catch(() => {});
})();

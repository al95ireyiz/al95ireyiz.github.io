/*
 * stickers.js — animated SVG artwork, one per milestone, shown as a full-screen
 * background scene behind the journey graph.
 * Drawn in code (no downloaded GIFs). Animations live in css/journey.css
 * (.st-* for the parts, .scene--* for the big movement across the screen).
 * A node in journey-data.js picks one with  sticker: "drone"  — or a path to your own
 * image/GIF, e.g.  sticker: "assets/images/me.gif".
 */
const BG = '<circle cx="60" cy="60" r="56" fill="#e8edff"/>';

const STICKERS = {
  drone: `${BG}
    <g class="st-hover">
      <line x1="30" y1="52" x2="90" y2="52" stroke="#1b2230" stroke-width="5" stroke-linecap="round"/>
      <line x1="30" y1="52" x2="30" y2="44" stroke="#1b2230" stroke-width="4"/>
      <line x1="90" y1="52" x2="90" y2="44" stroke="#1b2230" stroke-width="4"/>
      <ellipse class="st-prop" cx="30" cy="42" rx="17" ry="3.5" fill="#1b2230" opacity=".7"/>
      <ellipse class="st-prop" cx="90" cy="42" rx="17" ry="3.5" fill="#1b2230" opacity=".7"/>
      <rect x="43" y="48" width="34" height="22" rx="9" fill="#2952e3"/>
      <circle cx="60" cy="59" r="5" fill="#fff"/>
      <line x1="51" y1="70" x2="46" y2="81" stroke="#1b2230" stroke-width="3" stroke-linecap="round"/>
      <line x1="69" y1="70" x2="74" y2="81" stroke="#1b2230" stroke-width="3" stroke-linecap="round"/>
    </g>`,

  terminal: `${BG}
    <rect x="16" y="28" width="88" height="64" rx="9" fill="#1b2230"/>
    <circle cx="27" cy="38" r="3" fill="#e5484d"/>
    <circle cx="36" cy="38" r="3" fill="#f5b301"/>
    <circle cx="45" cy="38" r="3" fill="#30a46c"/>
    <text x="25" y="62" font-family="monospace" font-size="14" font-weight="700" fill="#7d9bff">&gt;</text>
    <rect class="st-type" x="38" y="53" width="48" height="8" rx="2" fill="#e7ebf2"/>
    <rect class="st-blink" x="25" y="71" width="10" height="10" fill="#7d9bff"/>`,

  verdict: `${BG}
    <g class="st-wa">
      <rect x="22" y="38" width="76" height="44" rx="10" fill="#e5484d"/>
      <text x="60" y="68" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#fff">WA</text>
    </g>
    <g class="st-ac">
      <rect x="22" y="38" width="76" height="44" rx="10" fill="#30a46c"/>
      <text x="60" y="68" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#fff">AC</text>
    </g>`,

  globe: `${BG}
    <circle cx="60" cy="60" r="32" fill="#2952e3"/>
    <ellipse class="st-meridian" cx="60" cy="60" rx="14" ry="32" fill="none" stroke="#fff" stroke-width="3" opacity=".85"/>
    <line x1="28" y1="60" x2="92" y2="60" stroke="#fff" stroke-width="3" opacity=".85"/>
    <path d="M34 44 H86 M34 76 H86" stroke="#fff" stroke-width="2" opacity=".5"/>
    <g class="st-orbit"><circle cx="60" cy="16" r="6" fill="#f5b301"/></g>`,

  medal: `${BG}
    <g class="st-swing">
      <path d="M42 10 L55 48 H65 L52 10 Z" fill="#2952e3"/>
      <path d="M78 10 L65 48 H55 L68 10 Z" fill="#e5484d"/>
      <circle cx="60" cy="72" r="25" fill="#d5dae3" stroke="#9aa3b2" stroke-width="4"/>
      <circle cx="60" cy="72" r="16" fill="none" stroke="#b5bdca" stroke-width="2"/>
      <text x="60" y="80" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="22" fill="#5a6372">2</text>
    </g>`,

  cap: `${BG}
    <g class="st-hover">
      <path d="M38 58 V74 C38 84 82 84 82 74 V58 L60 68 Z" fill="#2952e3"/>
      <path d="M60 30 L102 49 L60 68 L18 49 Z" fill="#1b2230"/>
      <g class="st-tassel">
        <path d="M60 49 L94 52 V74" stroke="#f5b301" stroke-width="3" fill="none" stroke-linecap="round"/>
        <rect x="90" y="72" width="8" height="10" rx="2" fill="#f5b301"/>
      </g>
      <circle cx="60" cy="49" r="4" fill="#f5b301"/>
    </g>`,

  board: `${BG}
    <rect x="18" y="26" width="84" height="56" rx="4" fill="#2f5d50" stroke="#8a6a44" stroke-width="5"/>
    <text x="60" y="50" text-anchor="middle" font-family="monospace" font-size="11" fill="#fff">O(n log n)</text>
    <path class="st-draw" d="M30 66 Q44 56 56 66 T84 64" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <line x1="42" y1="84" x2="34" y2="100" stroke="#8a6a44" stroke-width="4" stroke-linecap="round"/>
    <line x1="78" y1="84" x2="86" y2="100" stroke="#8a6a44" stroke-width="4" stroke-linecap="round"/>`,

  laptop: `${BG}
    <rect x="28" y="30" width="64" height="44" rx="5" fill="#1b2230"/>
    <rect x="33" y="35" width="54" height="34" rx="2" fill="#2952e3"/>
    <text class="st-pulse" x="60" y="57" text-anchor="middle" font-family="monospace" font-weight="700" font-size="15" fill="#fff">&lt;/&gt;</text>
    <path d="M18 78 H102 L95 87 H25 Z" fill="#9aa3b2"/>`,

  plane: `${BG}
    <path class="st-dash" d="M12 94 Q34 86 46 68" stroke="#9aa3b2" stroke-width="2.5" stroke-dasharray="5 6" fill="none" stroke-linecap="round"/>
    <g transform="translate(66 54) rotate(-18)">
      <g class="st-fly">
        <path d="M30 0 L-26 -18 L-10 2 Z" fill="#2952e3"/>
        <path d="M30 0 L-10 2 L-20 20 Z" fill="#1b3bb0"/>
        <path d="M30 0 L-10 2 L-4 8 Z" fill="#7d9bff"/>
      </g>
    </g>`,

  tests: `${BG}
    <rect x="26" y="20" width="68" height="80" rx="8" fill="#fff" stroke="#d6dbe4" stroke-width="2"/>
    ${[0, 1, 2].map((i) => {
      const y = 42 + i * 20;
      return `<rect x="35" y="${y - 3}" width="32" height="6" rx="3" fill="#d6dbe4"/>
      <g class="st-tick st-tick${i}">
        <circle cx="80" cy="${y}" r="7" fill="#30a46c"/>
        <path d="M76.5 ${y} l2.5 2.8 l5 -5.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
    }).join("")}`,
};

// How each scene moves across the screen
const SCENE_MOTION = {
  drone: "fly", plane: "fly",
  medal: "swing",
  cap: "rise",
  verdict: "pulse",
  globe: "drift", terminal: "drift", board: "drift", laptop: "drift", tests: "drift",
};

function sceneHTML(name) {
  if (!name) return "";
  if (name.includes(".")) return `<div class="scene__art scene--drift"><img src="${name}" alt=""></div>`;
  const svg = STICKERS[name];
  if (!svg) return "";
  const art = svg.replace(BG, "");          // no background circle at full size
  if (SCENE_MOTION[name] === "rise") {      // a few caps thrown up at different times
    return [0, 1, 2].map((i) =>
      `<div class="scene__art scene--rise scene--rise${i}"><svg class="art" viewBox="0 0 120 120">${art}</svg></div>`
    ).join("");
  }
  return `<div class="scene__art scene--${SCENE_MOTION[name] || "drift"}"><svg class="art" viewBox="0 0 120 120">${art}</svg></div>`;
}

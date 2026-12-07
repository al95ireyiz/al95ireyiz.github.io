/*
 * journey-data.js — the CONTENT of the journey page.
 * Logic lives in journey.js. To change text, edit only this file.
 *
 * NODES: x/y are positions in an 800 x 560 drawing area.
 * EDGES: undirected connections between node ids.
 * START: the first milestone. The tour visits NODES in the order they are listed.
 * sticker: a built-in name from stickers.js, or a path to your own image/GIF.
 */
const START = "start";

const NODES = [
  {
    id: "start", sticker: "drone", label: ["Where it", "started"], x: 400, y: 50,
    title: "Where it started",
    when: "10th grade",
    text: [
      "I watched a show about university students who built drones. Some detected landmines, others helped people with everyday tasks.",
      "That was when I decided I wanted to build useful things too, so I started programming.",
    ],
  },
  {
    id: "contests", sticker: "terminal", label: ["First", "contests"], x: 400, y: 150,
    title: "First contests",
    text: [
      "I started solving problems online and competing. I still take part in regular rounds on Codeforces, AtCoder and eolymp.",
    ],
  },
  {
    id: "losing", sticker: "verdict", label: ["Losing,", "a lot"], x: 230, y: 250,
    title: "Losing, a lot",
    text: [
      "I have lost many contests, online and onsite. After each one I went back to the topics that beat me and trained them until they stopped being weak spots.",
      "It taught me to be consistent and to stay calm when time is running out.",
    ],
  },
  {
    id: "olympiads", sticker: "globe", label: ["Olympiads"], x: 570, y: 250,
    title: "Olympiads",
    when: "APIO: 2024–25 and 2025–26",
    text: [
      "IDDA Cup, IOStream Cup, COCI, the Azerbaijan NOI, and two seasons of APIO.",
    ],
  },
  {
    id: "noi", sticker: "medal", label: ["NOI", "silver"], x: 400, y: 340,
    title: "Silver medal at the Azerbaijan NOI",
    text: [
      "My main achievement so far, at the national olympiad in informatics.",
    ],
  },
  {
    id: "ada", sticker: "cap", label: ["ADA", "University"], x: 230, y: 430,
    title: "ADA University",
    text: [
      "I applied to ADA University after school and was accepted with my NOI silver medal.",
    ],
  },
  {
    id: "icpc", sticker: "balloons", label: ["ICPC"], x: 230, y: 520,
    title: "ICPC: on to the semifinals",
    when: "Autumn 2026",
    text: [
      "I compete in the ICPC for ADA University and have qualified for the semifinals, which take place next year.",
      "2026 ICPC Azerbaijan Qualification: Highest Honor, and a Second Award with my team. 2026 ICPC Azerbaijan Regional Contest: Second Award.",
    ],
  },
  {
    id: "teaching", sticker: "board", label: ["Teaching"], x: 570, y: 430,
    title: "Teaching",
    when: "Since 28 July 2026",
    text: [
      "I teach an informatics olympiad camp, Həll Saatı, of about 20 students. See the <a href=\"https://hellsaati.github.io/\" target=\"_blank\" rel=\"noopener\">camp website</a> and the <a href=\"https://www.youtube.com/playlist?list=PLqUiUWvHaN-CWHsHxtA0-_nAGkhUi3Xc2\" target=\"_blank\" rel=\"noopener\">lesson videos on YouTube</a>.",
      "I'm also coaching more than 10 students privately for the NOI. For private coaching, email me at <a class=\"email\" href=\"#\" data-user=\"alisuleymanzade56\" data-domain=\"gmail.com\" data-subject=\"Private NOI coaching\">Show email</a>.",
    ],
  },
  {
    id: "holberton", sticker: "laptop", label: ["Holberton"], x: 110, y: 520,
    title: "Holberton School",
    text: [
      "Full Stack Foundations and Full Stack Web Development. I was accepted to both with a 100% tuition scholarship.",
    ],
  },
  {
    id: "uk", sticker: "plane", label: ["Next:", "UK"], x: 330, y: 520,
    title: "Next: Computer Science in the UK",
    text: [
      "I'm applying to UK universities for Computer Science. Edinburgh is my first choice, then Manchester and Imperial.",
      "I'm also preparing for AP Calculus BC, AP Computer Science, AP Statistics and AP Physics 1.",
    ],
  },
  {
    id: "judge", sticker: "tests", label: ["Online", "judge"], x: 570, y: 520,
    title: "An online judge for Azerbaijan",
    text: [
      "A programming judge in the spirit of eolymp and USACO, aimed at higher quality problems. I plan to apply for funding so anyone can use it for free.",
    ],
    link: { href: "../projects/#online-judge", label: "Read more on the Projects page" },
  },
];

const EDGES = [
  ["start", "contests"],
  ["contests", "losing"],
  ["losing", "olympiads"],
  ["olympiads", "noi"],
  ["noi", "ada"],
  ["noi", "teaching"],
  ["ada", "holberton"],
  ["ada", "icpc"],
  ["ada", "uk"],
  ["teaching", "judge"],
];

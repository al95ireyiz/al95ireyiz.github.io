/*
 * contest-data.js — the CONTENT of the contest page (problems = parts of my story).
 * Logic lives in contest.js. To change text, edit only this file.
 *
 * Each problem:
 *   statement   paragraphs shown to the reader
 *   question    the "task": answerable from the statement
 *   options     answer choices;  answer = index of the correct one
 *   failFirst   true -> the first submission always gets Wrong Answer (on purpose)
 */
const CONTEST = {
  title: "Ali Round #1 (Div. 2)",
  startRating: 1200,
};

const PROBLEMS = [
  {
    id: "A",
    title: "How It Started",
    statement: [
      "In 10th grade I watched a show about university students who built drones. Some of the drones detected landmines; others helped people with ordinary daily tasks.",
      "That was the moment I decided I wanted to build useful things too, and I started programming.",
    ],
    question: "What got Ali into computer science?",
    options: [
      "A school robotics club",
      "A show about students building drones",
      "A video game",
    ],
    answer: 1,
  },
  {
    id: "B",
    title: "Contest Calendar",
    statement: [
      "Over the years I've competed in IDDA Cup, IOStream Cup, the Azerbaijan NOI, COCI, and APIO in both the 2024–25 and 2025–26 seasons.",
      "Between those, I keep solving regular rounds on Codeforces, AtCoder and eolymp.",
    ],
    question: "Which olympiad did Ali take part in for two seasons in a row?",
    options: ["IOI", "APIO", "EGOI"],
    answer: 1,
  },
  {
    id: "C",
    title: "Wrong Answer on Test 7",
    statement: [
      "I have lost many contests, online and onsite. Every time, I went back to the topics that beat me and trained them until they stopped being weak spots.",
      "Olympiads also taught me consistency, and how to stay calm when time is running out.",
      "<em>Note: the first submission to this problem always fails. That's part of the story.</em>",
    ],
    question: "What does Ali do after losing a contest?",
    options: [
      "Takes a long break from programming",
      "Goes back to the weak topics and trains them",
      "Sticks to easy problems",
    ],
    answer: 1,
    failFirst: true,
  },
  {
    id: "D",
    title: "Silver",
    statement: [
      "All of that work paid off at the national olympiad in informatics: I won a silver medal at the Azerbaijan NOI.",
      "It's my main achievement so far, and it got me into ADA University.",
    ],
    question: "Which medal did Ali win at the Azerbaijan NOI?",
    options: ["Gold", "Silver", "Bronze"],
    answer: 1,
  },
  {
    id: "E",
    title: "From Student to Teacher",
    statement: [
      "Since 28 July 2026 I've been teaching at an informatics olympiad camp with about 20 students.",
      "I'm also starting to coach a school student who reached the NOI semifinals last year. And I'm building an online judge for Azerbaijan, in the spirit of eolymp and USACO, which I want to keep free for everyone.",
    ],
    question: "Roughly how many students are in Ali's olympiad camp?",
    options: ["About 5", "About 20", "About 100"],
    answer: 1,
  },
  {
    id: "F",
    title: "Next Round: UK",
    statement: [
      "After school I applied to ADA University. Alongside that, I'm teaching, preparing for AP Calculus BC, AP Computer Science and AP Statistics, and applying to UK universities for Computer Science.",
      "Manchester and Imperial are on my list, but one university is my first choice.",
    ],
    question: "Which university is Ali's first choice?",
    options: ["Imperial College London", "University of Manchester", "University of Edinburgh"],
    answer: 2,
  },
];

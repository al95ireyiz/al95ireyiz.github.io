# Personal Portfolio Website

Personal portfolio of **Ali Suleymanzade**, a competitive programmer and informatics olympiad coach, built for **SITE 1101: Principles of Information Systems** (Fall 2026, Project 4).
It's a static site built with plain HTML, CSS and JavaScript and hosted on GitHub Pages.

**Live site:** https://al95ireyiz.github.io/  
**Repository:** https://github.com/al95ireyiz/al95ireyiz.github.io

## Pages

| Page | File | What's on it |
|------|------|--------------|
| Home | `index.html` | Profile photo and a short intro |
| About | `about.html` | Education, activities, skills |
| Projects | `projects.html` | Course projects (Project 1, Hour of Code, Robotics), this site, an online judge and a mobile data saver |
| Contest | `contest.html` | My About page as a programming contest: an interactive, gamified resume (bonus) |

## Structure

```
.
├── index.html, about.html, projects.html, contest.html
├── css/
│   ├── style.css      # global styles (nav, footer, layout, page sections)
│   └── contest.css    # styles used only by contest.html
├── js/
│   ├── layout.js      # injects the shared nav bar + footer into every page
│   ├── main.js        # mobile menu toggle, footer year
│   ├── contest-data.js # problems = the text content of the contest page
│   └── contest.js     # judge, unlocking, scoring and the SVG rating graph
└── assets/images/     # photos, screenshots, favicon
```

The nav bar and footer are defined once in `js/layout.js`, so changing a link there updates every page.

## The contest page

The About page can also be played as a programming contest. Each "problem" tells one part of my
story (how I started, olympiads, losing and improving, teaching, university plans). Picking the
right answer goes through a fake judge ("Running on test 3…") and returns **Accepted**, which
unlocks the next problem. Each verdict changes the reader's rating, and that rating is drawn live on an
SVG graph with rank bands, next to a submissions table. Problem C always fails on the first
try. That's on purpose, because the story is about losing and coming back.

## Running locally

No build step is needed. Open `index.html` in a browser, or use the VS Code *Live Server* extension.

## Built with

- HTML5, CSS3 (custom properties, grid, `prefers-color-scheme` dark mode)
- Vanilla JavaScript
- Git and GitHub Pages
- An AI coding agent (Claude Code), as required by the course. The full chat is submitted separately.

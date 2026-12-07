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
| Journey | `journey.html` | My path as morphing slides: an interactive resume (bonus) |

## Structure

```
.
├── index.html, about.html, projects.html, journey.html
├── css/
│   ├── style.css      # global styles (nav, footer, layout, page sections)
│   └── journey.css    # styles used only by journey.html
├── js/
│   ├── layout.js      # injects the shared nav bar + footer into every page
│   ├── main.js        # mobile menu toggle, footer year
│   ├── journey-data.js # nodes, edges and text of the journey graph
│   ├── stickers.js    # animated SVG artwork for each milestone
│   └── journey.js     # morph slides: layout, scroll steps and the mini map
└── assets/images/     # photos, screenshots, favicon
```

The nav bar and footer are defined once in `js/layout.js`, so changing a link there updates every page.

## The journey page

My path into computer science told as slides with a morph transition, like PowerPoint's
Morph. Every milestone is one element (an animated SVG drawing) that stays on screen the whole
time. On each slide the current milestone is large on the right, next to its story, and all
the others sit small in a mini graph of my journey in the corner, with their connections drawn
in. Scrolling one step moves to the next slide: the big milestone shrinks and flies back to its
place in the mini graph while the next one grows out of the graph into the spotlight, and the
text cross-fades. This is done with CSS transitions on each element's position and size. The
drawings (a drone, a WA verdict flipping to AC, a swinging silver medal and so on) are drawn in
code, so no downloaded GIFs are needed. Clicking a milestone in the mini graph jumps to it, and
a plain-list version is available too.

## Running locally

No build step is needed. Open `index.html` in a browser, or use the VS Code *Live Server* extension.

## Built with

- HTML5, CSS3 (custom properties, grid, `prefers-color-scheme` dark mode)
- Vanilla JavaScript
- Git and GitHub Pages
- An AI coding agent (Claude Code), as required by the course. The full chat is submitted separately.

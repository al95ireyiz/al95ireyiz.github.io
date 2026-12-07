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
| Journey | `journey.html` | My path as a graph you travel through by scrolling, with an animated sticker per milestone: an interactive resume (bonus) |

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
│   ├── stickers.js    # animated SVG stickers, one per milestone
│   └── journey.js     # scroll-driven camera and SVG drawing
└── assets/images/     # photos, screenshots, favicon
```

The nav bar and footer are defined once in `js/layout.js`, so changing a link there updates every page.

## The journey page

My path into computer science is drawn as a graph: each milestone is a node, connected to the
ones it led to. The page is a scroll-driven tour. The graph stays pinned on screen, and as you
scroll, a "camera" (the SVG viewBox) glides from one milestone to the next, pulling back
mid-move to show the whole graph. The edge used to reach each node draws itself, and the
milestone's story appears on a card together with a small animated sticker. The stickers are
drawn in code as SVG (a drone, a WA verdict that flips to AC, a swinging silver medal, and so on),
so no downloaded GIFs are needed. Clicking a node scrolls to it, and a plain-list version is
available too.

## Running locally

No build step is needed. Open `index.html` in a browser, or use the VS Code *Live Server* extension.

## Built with

- HTML5, CSS3 (custom properties, grid, `prefers-color-scheme` dark mode)
- Vanilla JavaScript
- Git and GitHub Pages
- An AI coding agent (Claude Code), as required by the course. The full chat is submitted separately.

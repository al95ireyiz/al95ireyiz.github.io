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
| Journey | `journey.html` | A robot runs through the graph of my milestones, one full screen each: an interactive resume (bonus) |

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
│   └── journey.js     # graph world, routes, the walking robot and the overview map
└── assets/images/     # photos, screenshots, favicon
```

The nav bar and footer are defined once in `js/layout.js`, so changing a link there updates every page.

## The journey page

My path into computer science as a graph you travel through with a little robot. The graph
(nodes and edges in `js/journey-data.js`) is blown up so that every milestone fills the whole
screen: each node's x and y decide its row and column. Every edge becomes a route, a track
along the parent's ground and then a ladder down into the child's screen. Scrolling walks the
robot along the real tree path from one milestone to the next, so when the next milestone is
on another branch it climbs back up and goes around, like the backtracking in a DFS. It runs
on tracks, climbs ladders, turns around when you scroll back, and the camera follows it. An
overview map in the corner shows the whole graph and where the robot is. Each milestone has an
animated drawing made in code as SVG. Clicking a numbered pad jumps there, and a plain-list
version is available too.

## Running locally

No build step is needed. Open `index.html` in a browser, or use the VS Code *Live Server* extension.

## Built with

- HTML5, CSS3 (custom properties, grid, `prefers-color-scheme` dark mode)
- Vanilla JavaScript
- Git and GitHub Pages
- An AI coding agent (Claude Code), as required by the course. The full chat is submitted separately.

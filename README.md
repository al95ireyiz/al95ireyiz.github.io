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
| Journey | `journey.html` | Steer a robot with W A S D through the graph of my milestones, one full screen each: an interactive resume (bonus) |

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
│   └── journey.js     # graph world, W A S D movement on its routes, overview map
└── assets/images/     # photos, screenshots, favicon
```

The nav bar and footer are defined once in `js/layout.js`, so changing a link there updates every page.

## The journey page

My path into computer science as a small game. The graph of my milestones (nodes and edges in
`js/journey-data.js`) is blown up so that every milestone fills the whole screen: each node's
y decides its row and its x its column, and neighbouring columns are merged whenever no two
milestones would land on the same screen, which keeps the roads short. On wide screens a
cell is only as wide as its content needs, so the roads stay short there too. Every edge becomes a route, a track along the parent's
ground and then a ladder down into the child's screen. You steer a little robot with W A S D
or the arrow keys (or the on-screen buttons on a phone): it can only move along the routes,
running on tracks and climbing ladders, and the camera follows it. Space (or the Jump button)
makes it jump, just for fun. Wherever roads split there
is a road sign pointing to the nearest milestone in each direction. Reaching a milestone's pad
counts it as found, and the goal is to find them all. Every road also has an "AC" coin to
collect. Progress is saved in the browser (localStorage), so found milestones and coins stay
when you come back; "Start over" resets it. Finding the last milestone sets off a balloon
celebration. Sound effects are made in code with the Web Audio API and are off by default
(there is a sound button). "Show me around" walks the robot through every milestone in order,
for visitors who'd rather watch than play. An overview map in the corner shows the
whole graph and where the robot is. Clicking a numbered pad makes the robot walk there by
itself along the shortest route (Dijkstra). Each milestone has an animated drawing made in
code as SVG, and a plain-list version is available too.

## Running locally

No build step is needed. Open `index.html` in a browser, or use the VS Code *Live Server* extension.

## Built with

- HTML5, CSS3 (custom properties, grid, `prefers-color-scheme` dark mode)
- Vanilla JavaScript
- Git and GitHub Pages
- An AI coding agent (Claude Code), as required by the course. The full chat is submitted separately.

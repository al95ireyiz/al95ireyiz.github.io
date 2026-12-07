# Personal Portfolio Website

Personal portfolio of **Ali Suleymanzade**, a competitive programmer and informatics olympiad coach, built for **SITE 1101: Principles of Information Systems** (Fall 2026, Project 4).
It's a static site built with plain HTML, CSS and JavaScript and hosted on GitHub Pages.

**Live site:** https://al95ireyiz.github.io/  
**Repository:** https://github.com/al95ireyiz/al95ireyiz.github.io

## Pages

| Page | File | What's on it |
|------|------|--------------|
| Home | `home/` | Profile photo, short intro, live contest ratings and skills |
| About | `about/` | My story, ICPC certificates, ratings, olympiads, teaching, education |
| Projects | `projects/` | Course projects (Project 1, Hour of Code, Robotics), this site, an online judge and a mobile data saver |
| Journey | `journey/` | Steer a robot with W A S D through the graph of my milestones, one full screen each: an interactive resume (bonus) |
| Résumé | `resume/` | A one-page résumé with a Print / Save as PDF button |

## Structure

```
.
├── home/, about/, projects/, journey/, resume/   # one folder per page, each with an index.html
├── index.html, about.html, …  # redirects from the root and the old .html addresses
├── css/
│   ├── style.css      # global styles (nav, footer, layout, page sections, hovers, transitions)
│   ├── art.css        # animations for the SVG drawings in the journey game
│   ├── journey.css    # styles used only by journey.html
│   └── resume.css     # résumé sheet and its print layout
├── js/
│   ├── theme.js       # light/dark theme: follows the device, toggle remembers a choice
│   ├── layout.js      # injects the shared nav bar + footer into every page
│   ├── ratings.js     # live contest ratings (Codeforces, AtCoder, eolymp)
│   ├── main.js        # menu, theme toggle, click-to-play videos, image protection, footer year
│   ├── journey-data.js # nodes, edges and text of the journey graph
│   ├── stickers.js    # animated SVG artwork for each milestone
│   └── journey.js     # graph world, W A S D movement on its routes, overview map
└── assets/images/     # photos, screenshots, favicon
```

The nav bar and footer are defined once in `js/layout.js`, so changing a link there updates every page.

To preview locally with the same clean addresses, double-click `preview.bat` (needs Python):
it opens http://localhost:8000/home/. Opening the HTML files directly also works, but then the
address bar shows `…/index.html`.

Each page sits in its own folder so the addresses are clean: `al95ireyiz.github.io/about/` rather
than `about.html`. GitHub Pages serves a folder's `index.html` automatically; the site root and the
old `.html` addresses redirect to the new ones, so older links keep working.

## Site-wide features

- **Light and dark theme.** It follows the device setting by default; the moon/sun button in the
  nav bar switches it and remembers the choice (`js/theme.js` runs in `<head>` so there is no flash).
- **Page transitions.** A soft cross-fade between pages using CSS view transitions, with a simple
  fade-in for browsers that don't support them.
- **Hover animations.** Nav underlines that grow, buttons that lift, timeline items that slide,
  project images that zoom.
- **Link previews.** Open Graph tags give each page a title, description and preview image
  (`assets/images/og-image.jpg`, a screenshot of the Journey page) when the link is shared.
- **Live contest ratings.** `js/ratings.js` loads my Codeforces, AtCoder and eolymp ratings from each
  site's public API (AtCoder through the AtCoder Problems mirror) for the About page and the résumé.
  The numbers in the HTML are a fallback snapshot.
- **Printable résumé.** `resume.html` prints as a single A4 page.
- **Images** can't be dragged out or saved with right-click (screenshots are still possible).
- **404 page.** `404.html` shows the journey robot, lost, with links back home (GitHub Pages uses
  it for any address that doesn't exist).
- **Icons, sitemap.** Home-screen icons and `site.webmanifest` for phones, plus `sitemap.xml` and
  `robots.txt` so search engines find every page.
- **Respects reduced motion.** With "reduce motion" turned on, animations and transitions are switched off.

## The journey page

My path into computer science as a small game. The graph of my milestones (nodes and edges in
`js/journey-data.js`) is blown up so that every milestone fills the whole screen: each node's
y decides its row and its x its column, and neighbouring columns are merged whenever no two
milestones would land on the same screen, which keeps the roads short. On wide screens a
cell is only as wide as its content needs, so the roads stay short there too. Every edge becomes a route, a track along the parent's
ground and then a ladder down into the child's screen. You steer a little robot with W A S D
or the arrow keys (or the on-screen buttons on a phone): it can only move along the routes,
running on tracks and climbing ladders, and the camera follows it, leaving little dust puffs
behind. Space (or the Jump button) makes it jump, just for fun. Wherever roads split there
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

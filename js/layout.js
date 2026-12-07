/*
 * layout.js — shared navigation bar and footer.
 * Injected with a classic script (no fetch / modules) so it also works
 * when a page is opened straight from disk (file://).
 *
 * Edit SITE below once, and every page updates.
 */
const SITE = {
  name: "Ali Suleymanzade",
  repoUrl: "https://github.com/al95ireyiz/al95ireyiz.github.io",
  // Where people can reach me (shown in the footer). No email, to avoid spam.
  contact: { label: "GitHub", url: "https://github.com/al95ireyiz" },
  links: [
    // Extra footer icons (no email: avoid spam).
    { label: "LinkedIn", url: "https://www.linkedin.com/in/al95ireyiz", icon: "linkedin" },
  ],
};

const ICONS = {
  github:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z"/></svg>',
  moon:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="icon-moon"><path fill="currentColor" d="M21 14.5A9 9 0 0 1 9.5 3a.5.5 0 0 0-.65-.6A10 10 0 1 0 21.6 15.15a.5.5 0 0 0-.6-.65Z"/></svg>',
  sun:
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="icon-sun"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>',
};

// Each page lives in its own folder (home/index.html is served as /home/),
// so the addresses read al95ireyiz.github.io/about/ instead of about.html.
const PAGES = [
  { href: "home/", label: "Home" },
  { href: "about/", label: "About" },
  { href: "projects/", label: "Projects" },
  { href: "journey/", label: "Journey" },
  { href: "resume/", label: "Résumé" },
];
const ROOT = window.SITE_ROOT || "../";   // every page is one folder deep (404.html sets "/")

function currentPage() {
  const parts = location.pathname.split("/").filter(Boolean);
  if (parts[parts.length - 1] === "index.html") parts.pop();
  return `${parts.pop()}/`;
}

function renderHeader() {
  const here = currentPage();
  const items = PAGES.map(
    (p) =>
      `<li><a href="${ROOT}${p.href}"${p.href === here ? ' aria-current="page"' : ""}>${p.label}</a></li>`
  ).join("");

  return `
    <nav class="nav container" aria-label="Main">
      <a class="nav__brand" href="${ROOT}home/">Ali<span>.</span></a>
      <button class="nav__toggle" aria-expanded="false" aria-controls="nav-menu">
        <span class="sr-only">Open menu</span><span class="nav__bar"></span>
      </button>
      <ul class="nav__menu" id="nav-menu">
        ${items}
        <li>
          <a class="nav__icon" href="${SITE.repoUrl}" target="_blank" rel="noopener"
             aria-label="Website source code on GitHub" title="Source on GitHub">${ICONS.github}</a>
        </li>
        <li>
          <button class="theme-toggle" type="button" aria-label="Switch theme" title="Switch theme">${ICONS.moon}${ICONS.sun}</button>
        </li>
      </ul>
    </nav>`;
}

function renderFooter() {
  const extra = SITE.links
    .map(
      (l) =>
        `<a href="${l.url}" target="_blank" rel="noopener" aria-label="${l.label}">${ICONS[l.icon] || l.label}</a>`
    )
    .join("");

  return `
    <div class="footer container">
      <p>&copy; <span id="year"></span> ${SITE.name}</p>
      <p class="footer__contact">Want to get in touch? Find me on
        <a href="${SITE.contact.url}" target="_blank" rel="noopener">${SITE.contact.label}</a>
        or <a href="${SITE.links[0].url}" target="_blank" rel="noopener">${SITE.links[0].label}</a>.</p>
      <div class="footer__links">
        <a href="${SITE.repoUrl}" target="_blank" rel="noopener" aria-label="GitHub repository">${ICONS.github}</a>
        ${extra}
      </div>
    </div>`;
}

document.getElementById("site-header").innerHTML = renderHeader();
document.getElementById("site-footer").innerHTML = renderFooter();

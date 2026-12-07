/*
 * main.js — small behaviours shared by every page.
 * Loaded after layout.js, so the header/footer already exist.
 */

// Mobile menu toggle
const toggle = document.querySelector(".nav__toggle");
const menu = document.getElementById("nav-menu");

if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    menu.classList.toggle("is-open", !open);
  });
}

// Light / dark toggle (theme.js does the work and remembers the choice)
const themeBtn = document.querySelector(".theme-toggle");
function labelThemeButton() {
  if (!themeBtn || !window.getTheme) return;
  const next = getTheme() === "dark" ? "light" : "dark";
  themeBtn.setAttribute("aria-label", `Switch to ${next} mode`);
  themeBtn.title = `Switch to ${next} mode`;
}
if (themeBtn && window.setTheme) {
  themeBtn.addEventListener("click", () => setTheme(getTheme() === "dark" ? "light" : "dark"));
  document.addEventListener("themechange", labelThemeButton);
  labelThemeButton();
}

// Pictures can't be dragged out or saved with right-click.
// (Nothing on the web can stop screenshots; this just removes the easy ways.)
function protectImages(root) {
  root.querySelectorAll("img, svg.art").forEach((img) => img.setAttribute("draggable", "false"));
}
protectImages(document);
document.addEventListener("dragstart", (e) => {
  if (e.target.closest && e.target.closest("img, svg.art")) e.preventDefault();
});
document.addEventListener("contextmenu", (e) => {
  if (e.target.closest && e.target.closest("img, svg.art, .hero__frame, .video")) e.preventDefault();
});

// Lightbox: pictures (a[data-lightbox]) and YouTube videos (a.video[data-yt])
// open on top of the page instead of in a new tab. Click outside, × or Esc closes it.
const lightboxLinks = document.querySelectorAll("a[data-lightbox], a.video[data-yt]");
if (lightboxLinks.length && window.HTMLDialogElement) {
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML = '<button class="lightbox__close" type="button" aria-label="Close">&times;</button><div class="lightbox__body"></div>';
  document.body.appendChild(box);
  const body = box.querySelector(".lightbox__body");

  lightboxLinks.forEach((a) => a.addEventListener("click", (e) => {
    const thumb = a.querySelector("img");
    const label = thumb ? thumb.alt : "";
    if (a.dataset.yt && !location.protocol.startsWith("http")) {
      // Opened as a file (file://) the YouTube player refuses to load (error 153),
      // so show the thumbnail with a button to watch it on YouTube instead.
      body.innerHTML = `<div class="lightbox__offline">
          <img src="${thumb.src}" alt="${label}" draggable="false">
          <p>Videos play here on the live site. Opened as a local file, YouTube won't play them.</p>
          <a class="btn btn--primary" href="${a.href}" target="_blank" rel="noopener">Watch on YouTube</a>
        </div>`;
      box.classList.remove("lightbox--video");
    } else if (a.dataset.yt) {
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1`;
      frame.title = label;
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      body.replaceChildren(frame);
      box.classList.add("lightbox--video");
    } else {
      const img = document.createElement("img");
      img.src = a.href;
      img.alt = label;
      img.draggable = false;
      body.replaceChildren(img);
      box.classList.remove("lightbox--video");
    }
    e.preventDefault();
    box.showModal();
  }));
  box.addEventListener("click", (e) => { if (!e.target.closest("iframe, .lightbox__offline a")) box.close(); });
  box.addEventListener("close", () => { if (!box.open) body.replaceChildren(); });   // stops the video
}

// Opened as files (file://) there is no web server to turn a folder link like ../about/
// into ../about/index.html, so rewrite those links (including ones added later, like the
// journey panels). On the real site nothing changes.
if (location.protocol === "file:") {
  const fixLinks = (root) => {
    root.querySelectorAll("a[href]").forEach((a) => {
      if (a.protocol === "file:" && a.pathname.endsWith("/")) {
        a.href = a.pathname + "index.html" + a.hash;
      }
    });
  };
  fixLinks(document);
  new MutationObserver(() => fixLinks(document)).observe(document.body, { childList: true, subtree: true });
}

// Email addresses are not written in the pages, so spam bots can't collect them.
// "Show email" puts the address together when someone clicks it (or prints the page).
function revealEmail(a) {
  const address = `${a.dataset.user}@${a.dataset.domain}`;
  const subject = a.dataset.subject ? `?subject=${encodeURIComponent(a.dataset.subject)}` : "";
  a.href = `mailto:${address}${subject}`;
  a.textContent = address;
  a.classList.add("is-shown");
}
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a.email:not(.is-shown)");
  if (!a) return;
  e.preventDefault();          // the first click shows it; the next one opens the email app
  revealEmail(a);
});
window.addEventListener("beforeprint", () => document.querySelectorAll("a.email:not(.is-shown)").forEach(revealEmail));

// Footer year
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

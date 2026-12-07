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

// YouTube videos: show the thumbnail, and only load the player when clicked.
// Opened from a file (no web address) the player can't run, so the link just opens YouTube.
document.querySelectorAll("a.video[data-yt]").forEach((link) => {
  link.addEventListener("click", (e) => {
    if (!location.protocol.startsWith("http")) return;
    e.preventDefault();
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.yt}?autoplay=1`;
    frame.title = link.querySelector("img").alt;
    frame.allow = "autoplay; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    link.replaceWith(frame);
  });
});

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

// Lightbox: links marked data-lightbox open their picture on top of the page
const lightboxLinks = document.querySelectorAll("a[data-lightbox]");
if (lightboxLinks.length && window.HTMLDialogElement) {
  const box = document.createElement("dialog");
  box.className = "lightbox";
  box.innerHTML = '<button class="lightbox__close" type="button" aria-label="Close">&times;</button><img alt="">';
  document.body.appendChild(box);
  const boxImg = box.querySelector("img");
  boxImg.setAttribute("draggable", "false");
  lightboxLinks.forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    const img = a.querySelector("img");
    boxImg.src = a.href;
    boxImg.alt = img ? img.alt : "";
    box.showModal();
  }));
  box.addEventListener("click", () => box.close());   // click anywhere (or Esc) to close
}

// Footer year
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

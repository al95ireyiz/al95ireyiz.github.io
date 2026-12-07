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

// Footer year
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

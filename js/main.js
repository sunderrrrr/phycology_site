"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const menu = document.getElementById("primary-nav");
const narrowLayout = window.matchMedia("(max-width: 960px)");

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.hidden = false;
menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

menu.addEventListener("click", (event) => {
  if (event.target.closest("a") && narrowLayout.matches) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

narrowLayout.addEventListener("change", () => setMenuOpen(false));

const hero = document.querySelector(".hero");
const portrait = document.querySelector(".hero-photo img");

function revealPortrait() {
  const allowsMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (allowsMotion && window.scrollY < 48 && portrait.naturalWidth) {
    hero.classList.add("hero-motion");
  }
}

if (portrait.complete) {
  revealPortrait();
} else {
  portrait.addEventListener("load", revealPortrait, { once: true });
}

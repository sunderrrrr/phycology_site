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

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll(".faq-list details").forEach((item) => {
  const summary = item.querySelector("summary");
  const answer = item.querySelector(".faq-answer");
  let animation;

  summary.addEventListener("click", (event) => {
    if (event.defaultPrevented || !answer.animate) return;
    if (reduceMotion.matches && !animation) return;
    event.preventDefault();

    const opening = !item.open || item.classList.contains("faq-closing");
    const startHeight = item.open ? answer.getBoundingClientRect().height : 0;
    if (animation) {
      animation.onfinish = null;
      animation.cancel();
    }

    item.open = true;
    item.classList.toggle("faq-closing", !opening);
    const endHeight = opening ? answer.getBoundingClientRect().height : 0;

    const finish = () => {
      item.open = opening;
      item.classList.remove("faq-closing");
      animation?.cancel();
      animation = undefined;
    };

    if (reduceMotion.matches || startHeight === endHeight) {
      finish();
      return;
    }

    animation = answer.animate({
      height: [`${startHeight}px`, `${endHeight}px`],
      overflow: ["hidden", "hidden"],
    }, {
      duration: 320,
      easing: getComputedStyle(item).getPropertyValue("--ease").trim(),
      fill: "forwards",
    });
    animation.onfinish = finish;
  });
});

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

const educationViewer = document.querySelector(".education-viewer");
const educationDocuments = [...document.querySelectorAll(".education-document")];

if (typeof educationViewer?.showModal === "function" && educationDocuments.length > 1) {
  const image = educationViewer.querySelector("img");
  const name = educationViewer.querySelector(".education-viewer-name");
  const count = educationViewer.querySelector(".education-viewer-count");
  const fullImage = educationViewer.querySelector(".education-viewer-full");
  let currentIndex = 0;
  let opener;
  let touchStart;
  let slideAnimation;
  let pendingSlide;

  function showDocument(index) {
    const direction = Math.sign(index - currentIndex);
    slideAnimation?.cancel();
    pendingSlide = undefined;
    currentIndex = (index + educationDocuments.length) % educationDocuments.length;
    const preview = educationDocuments[currentIndex];
    image.src = preview.href;
    image.loading = "eager";
    image.alt = preview.dataset.documentTitle;
    name.textContent = preview.dataset.documentTitle;
    count.textContent = `${currentIndex + 1} из ${educationDocuments.length}`;
    fullImage.href = preview.href;

    if (!educationViewer.open || reduceMotion.matches || !image.decode || !image.animate) return;

    const decoded = image.decode();
    pendingSlide = decoded;
    decoded.then(() => {
      if (pendingSlide !== decoded || !educationViewer.open || reduceMotion.matches) return;
      slideAnimation = image.animate(
        [
          { opacity: .35, transform: `translateX(${direction * 12}px)` },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 240, easing: getComputedStyle(educationViewer).getPropertyValue("--ease").trim() },
      );
    }, () => {
      if (pendingSlide === decoded) pendingSlide = undefined;
    });
  }

  educationDocuments.forEach((preview, index) => {
    preview.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = preview;
      showDocument(index);
      educationViewer.showModal();
    });
  });

  educationViewer.querySelector(".education-viewer-previous").addEventListener("click", () => {
    showDocument(currentIndex - 1);
  });
  educationViewer.querySelector(".education-viewer-next").addEventListener("click", () => {
    showDocument(currentIndex + 1);
  });
  educationViewer.querySelector(".education-viewer-close").addEventListener("click", () => {
    educationViewer.close();
  });
  educationViewer.addEventListener("click", (event) => {
    if (event.target === educationViewer) educationViewer.close();
  });
  educationViewer.addEventListener("close", () => {
    pendingSlide = undefined;
    slideAnimation?.cancel();
    touchStart = undefined;
    opener?.focus();
  });
  educationViewer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") event.stopPropagation();
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showDocument(currentIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });

  image.addEventListener("touchstart", (event) => {
    touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  image.addEventListener("touchcancel", () => {
    touchStart = undefined;
  });
  image.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const { clientX, clientY } = event.changedTouches[0];
    const horizontalDistance = clientX - touchStart.clientX;
    const verticalDistance = clientY - touchStart.clientY;
    touchStart = undefined;

    if (Math.abs(horizontalDistance) > 40 && Math.abs(horizontalDistance) > Math.abs(verticalDistance)) {
      showDocument(currentIndex + (horizontalDistance < 0 ? 1 : -1));
    }
  }, { passive: true });
}

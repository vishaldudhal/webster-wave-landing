const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");
const form = document.querySelector("#enquiry-form");
const status = document.querySelector("#form-status");
const showcase = document.querySelector("[data-showcase]");

document.querySelector("#year").textContent = new Date().getFullYear();
form.elements.startedAt.value = Date.now().toString();

window.addEventListener("scroll", () => {
  header.classList.toggle("scrolled", window.scrollY > 16);
}, { passive: true });

menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!open));
  menuButton.setAttribute("aria-label", open ? "Open menu" : "Close menu");
  mobileNav.hidden = open;
});

mobileNav.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
  mobileNav.hidden = true;
});

if (showcase) {
  const tabs = [...showcase.querySelectorAll("[data-feature-tab]")];
  const panels = [...showcase.querySelectorAll("[data-feature-panel]")];
  const tabList = showcase.querySelector(".showcase-tabs");
  const track = showcase.querySelector(".showcase-track");
  const current = showcase.querySelector("[data-showcase-current]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pauseReasons = new Set();
  const autoplayDelay = 6500;
  let activeFeature = 0;
  let trackPosition = 1;
  let transitioning = false;
  let autoplayTimer;
  let interactionTimer;

  const firstClone = panels[0].cloneNode(true);
  const lastClone = panels.at(-1).cloneNode(true);
  [firstClone, lastClone].forEach((clone) => {
    clone.removeAttribute("id");
    clone.removeAttribute("aria-labelledby");
    clone.removeAttribute("data-feature-panel");
    clone.setAttribute("role", "presentation");
    clone.setAttribute("aria-hidden", "true");
  });
  track.prepend(lastClone);
  track.append(firstClone);
  track.style.transition = "none";
  track.style.transform = "translateX(-100%)";
  requestAnimationFrame(() => { track.style.transition = ""; });

  const syncFeatureUi = (focus = false) => {
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === activeFeature;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel, panelIndex) => panel.setAttribute("aria-hidden", String(panelIndex !== activeFeature)));
    current.textContent = String(activeFeature + 1).padStart(2, "0");
    const activeTab = tabs[activeFeature];
    tabList.scrollTo({ left: activeTab.offsetLeft - (tabList.clientWidth - activeTab.offsetWidth) / 2, behavior: reducedMotion.matches ? "auto" : "smooth" });
    if (focus) activeTab.focus();
  };

  const moveTrack = (position) => {
    trackPosition = position;
    transitioning = true;
    track.style.transform = `translateX(-${trackPosition * 100}%)`;
  };

  const selectFeature = (index, focus = false) => {
    activeFeature = (index + tabs.length) % tabs.length;
    syncFeatureUi(focus);
    moveTrack(activeFeature + 1);
  };

  const moveFeature = (direction) => {
    const next = activeFeature + direction;
    if (next >= tabs.length) {
      activeFeature = 0;
      syncFeatureUi();
      moveTrack(tabs.length + 1);
    } else if (next < 0) {
      activeFeature = tabs.length - 1;
      syncFeatureUi();
      moveTrack(0);
    } else {
      selectFeature(next);
    }
  };

  track.addEventListener("transitionend", (event) => {
    if (event.propertyName !== "transform") return;
    if (trackPosition === tabs.length + 1 || trackPosition === 0) {
      track.style.transition = "none";
      trackPosition = activeFeature + 1;
      track.style.transform = `translateX(-${trackPosition * 100}%)`;
      track.offsetHeight;
      track.style.transition = "";
    }
    transitioning = false;
  });

  const stopAutoplay = () => clearInterval(autoplayTimer);
  const startAutoplay = () => {
    stopAutoplay();
    if (reducedMotion.matches || pauseReasons.size) return;
    autoplayTimer = setInterval(() => moveFeature(1), autoplayDelay);
  };
  const pause = (reason) => { pauseReasons.add(reason); stopAutoplay(); };
  const resume = (reason) => { pauseReasons.delete(reason); startAutoplay(); };
  const registerInteraction = () => {
    pause("interaction");
    clearTimeout(interactionTimer);
    interactionTimer = setTimeout(() => resume("interaction"), 9000);
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => { registerInteraction(); selectFeature(index); });
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      registerInteraction();
      if (event.key === "Home") return selectFeature(0, true);
      if (event.key === "End") return selectFeature(tabs.length - 1, true);
      selectFeature(activeFeature + (event.key === "ArrowRight" ? 1 : -1), true);
    });
  });
  showcase.querySelector("[data-showcase-prev]").addEventListener("click", () => { registerInteraction(); moveFeature(-1); });
  showcase.querySelector("[data-showcase-next]").addEventListener("click", () => { registerInteraction(); moveFeature(1); });
  showcase.addEventListener("mouseenter", () => pause("hover"));
  showcase.addEventListener("mouseleave", () => resume("hover"));
  showcase.addEventListener("focusin", () => pause("focus"));
  showcase.addEventListener("focusout", (event) => { if (!showcase.contains(event.relatedTarget)) resume("focus"); });
  showcase.addEventListener("pointerdown", registerInteraction);
  document.addEventListener("visibilitychange", () => document.hidden ? pause("hidden") : resume("hidden"));
  reducedMotion.addEventListener("change", startAutoplay);
  startAutoplay();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const button = form.querySelector('button[type="submit"]');
  const payload = Object.fromEntries(new FormData(form));
  button.disabled = true;
  button.classList.add("loading");
  button.firstChild.textContent = "Sending ";
  status.className = "";
  status.textContent = "Sending your enquiry…";

  try {
    const response = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "We couldn’t send your enquiry.");
    form.reset();
    form.elements.startedAt.value = Date.now().toString();
    status.className = "success";
    status.textContent = "Thanks. Your enquiry is with the WAVE team.";
  } catch (error) {
    status.className = "error";
    status.textContent = `${error.message} You can also email info@webster.co.in.`;
  } finally {
    button.disabled = false;
    button.classList.remove("loading");
    button.firstChild.textContent = "Send Enquiry ";
  }
});

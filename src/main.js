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
  const track = showcase.querySelector(".showcase-track");
  const current = showcase.querySelector("[data-showcase-current]");
  let activeFeature = 0;

  const selectFeature = (index, focus = false) => {
    activeFeature = (index + tabs.length) % tabs.length;
    track.style.transform = `translateX(-${activeFeature * 100}%)`;
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === activeFeature;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((panel, panelIndex) => panel.setAttribute("aria-hidden", String(panelIndex !== activeFeature)));
    current.textContent = String(activeFeature + 1).padStart(2, "0");
    if (focus) tabs[activeFeature].focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectFeature(index));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Home") return selectFeature(0, true);
      if (event.key === "End") return selectFeature(tabs.length - 1, true);
      selectFeature(activeFeature + (event.key === "ArrowRight" ? 1 : -1), true);
    });
  });
  showcase.querySelector("[data-showcase-prev]").addEventListener("click", () => selectFeature(activeFeature - 1));
  showcase.querySelector("[data-showcase-next]").addEventListener("click", () => selectFeature(activeFeature + 1));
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

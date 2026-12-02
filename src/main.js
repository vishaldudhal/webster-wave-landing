const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");
const form = document.querySelector("#enquiry-form");
const status = document.querySelector("#form-status");
const workflowTabs = [...document.querySelectorAll("[data-workflow-tab]")];
const workflowPanels = [...document.querySelectorAll("[data-workflow-panel]")];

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

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

function selectWorkflow(step, moveFocus = false) {
  workflowTabs.forEach((tab) => {
    const selected = tab.dataset.workflowTab === step;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    if (selected && moveFocus) tab.focus();
  });
  workflowPanels.forEach((panel) => {
    const selected = panel.dataset.workflowPanel === step;
    panel.hidden = !selected;
    panel.classList.toggle("active", selected);
  });
}

workflowTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectWorkflow(tab.dataset.workflowTab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % workflowTabs.length;
    if (event.key === "ArrowLeft") next = (index - 1 + workflowTabs.length) % workflowTabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = workflowTabs.length - 1;
    selectWorkflow(workflowTabs[next].dataset.workflowTab, true);
  });
});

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

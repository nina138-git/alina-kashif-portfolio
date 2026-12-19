document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = [...document.querySelectorAll(".nav-link")];

function closeMenu() {
  menuToggle.classList.remove("open");
  primaryNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.classList.toggle("open", !isOpen);
  primaryNav.classList.toggle("open", !isOpen);
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  document.body.classList.toggle("menu-open", !isOpen);
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (!targetId || targetId === "#") return;
    const target = document.querySelector(targetId);
    if (!target) return;
    event.preventDefault();
    closeMenu();
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start"
    });
    history.replaceState(null, "", targetId);
  });
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 820) closeMenu();
});

const observedSections = [...document.querySelectorAll("main section[id]")];
const activeObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const id = visible.target.id;
      navLinks.forEach((link) => {
        const isActive =
          link.getAttribute("href") === `#${id}` ||
          (id === "journey" && link.getAttribute("href") === "#about") ||
          (id === "approach" && link.getAttribute("href") === "#projects");
        link.classList.toggle("active", isActive);
      });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: [0, .2, .5] })
  : null;

observedSections.forEach((section) => activeObserver?.observe(section));

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".accordion-item button").forEach((button) => {
  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    button.setAttribute("aria-expanded", String(!isOpen));
    panel.hidden = isOpen;
  });
});

const projectDetails = {
  flight: {
    title: "Flight Reservation System",
    kicker: "Desktop Application",
    description: "An academic desktop application for flight reservation tasks that connects a Python graphical interface with an Oracle database.",
    tech: ["Python", "CustomTkinter", "Oracle Database"],
    focus: "Exploring desktop UI development, database connectivity, reservation workflows, and structured data handling."
  },
  recipe: {
    title: "AI-Powered Recipe Assistant",
    kicker: "AI-Powered Application",
    description: "An AI-based recipe assistant using retrieval-augmented generation, a vector knowledge base, and automated workflows.",
    tech: ["n8n", "Supabase", "Gemini", "RAG"],
    focus: "Learning how AI tools, vector search, and workflow automation can work together to provide contextual recipe assistance."
  },
  urbankey: {
    title: "UrbanKey – AI-Powered Real Estate CRM",
    kicker: "AI Real Estate CRM",
    description: "An AI-powered real estate CRM that automates customer inquiries, property matching, follow-ups, voice reception, and property viewing coordination through six integrated workflows.",
    tech: ["React", "TypeScript", "Supabase", "n8n", "Gemini", "Vapi"],
    focus: "Understanding how an application can coordinate CRM data, automated workflows, AI responses, and voice-based interactions."
  }
};

const modal = document.getElementById("project-modal");
const modalTitle = document.getElementById("modal-title");
const modalKicker = document.getElementById("modal-kicker");
const modalDescription = document.getElementById("modal-description");
const modalTech = document.getElementById("modal-tech");
const modalFocus = document.getElementById("modal-focus");
let lastModalTrigger = null;

function openModal(projectId, trigger) {
  const details = projectDetails[projectId];
  if (!details) return;
  lastModalTrigger = trigger;
  modalTitle.textContent = details.title;
  modalKicker.textContent = details.kicker;
  modalDescription.textContent = details.description;
  modalFocus.textContent = details.focus;
  modalTech.replaceChildren();
  details.tech.forEach((technology) => {
    const chip = document.createElement("span");
    chip.textContent = technology;
    modalTech.appendChild(chip);
  });
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector(".modal-close").focus();
}

function closeModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  lastModalTrigger?.focus();
}

document.querySelectorAll("[data-modal]").forEach((button) => {
  button.addEventListener("click", () => openModal(button.dataset.modal, button));
});
document.querySelectorAll("[data-modal-close]").forEach((element) => {
  element.addEventListener("click", closeModal);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeModal();
  if (event.key === "Tab" && !modal.hidden) {
    const focusable = modal.querySelectorAll("button, [href], input, textarea, [tabindex]:not([tabindex='-1'])");
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

const contactForm = document.getElementById("contact-form");
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("name");
  const email = document.getElementById("email");
  const subject = document.getElementById("subject");
  const message = document.getElementById("message");
  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");

  nameError.textContent = "";
  emailError.textContent = "";
  messageError.textContent = "";
  [name, email, message].forEach((field) => field.classList.remove("invalid"));

  let valid = true;
  if (!name.value.trim()) {
    nameError.textContent = "Please enter your name.";
    name.classList.add("invalid");
    valid = false;
  }
  if (!email.value.trim()) {
    emailError.textContent = "Please enter your email.";
    email.classList.add("invalid");
    valid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    emailError.textContent = "Please enter a valid email address.";
    email.classList.add("invalid");
    valid = false;
  }
  if (!message.value.trim()) {
    messageError.textContent = "Please enter a message.";
    message.classList.add("invalid");
    valid = false;
  }
  if (!valid) {
    contactForm.querySelector(".invalid")?.focus();
    return;
  }

  const emailSubject = subject.value.trim() || "Portfolio enquiry";
  const emailBody =
    `Hello Alina,\n\n${message.value.trim()}\n\nFrom: ${name.value.trim()}\nEmail: ${email.value.trim()}`;
  const gmailUrl =
    `https://mail.google.com/mail/?view=cm&fs=1&to=alinakashif138@gmail.com` +
    `&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
  window.open(gmailUrl, "_blank", "noopener,noreferrer");
});

document.getElementById("current-year").textContent = new Date().getFullYear();

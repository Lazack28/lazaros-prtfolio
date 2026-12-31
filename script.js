(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");
  const navLinks = [...document.querySelectorAll(".nav-menu a")];
  const sections = [...document.querySelectorAll("main section[id]")];
  const revealItems = document.querySelectorAll(".reveal");
  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#form-status");
  const portrait = document.querySelector(".portrait-frame");

  document.querySelector("#year").textContent = new Date().getFullYear();

  const closeMenu = () => {
    navMenu.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
    document.body.classList.remove("menu-open");
  };

  navToggle.addEventListener("click", () => {
    const opening = !navMenu.classList.contains("open");
    navMenu.classList.toggle("open", opening);
    navToggle.setAttribute("aria-expanded", String(opening));
    navToggle.setAttribute("aria-label", opening ? "Close navigation menu" : "Open navigation menu");
    document.body.classList.toggle("menu-open", opening);
  });
  navLinks.forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  const updateHeader = () => header.classList.toggle("scrolled", window.scrollY > 20);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
  sections.forEach(section => sectionObserver.observe(section));

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  const portraitImage = portrait.querySelector("img");
  portraitImage.addEventListener("error", () => portrait.classList.add("image-failed"));
  portraitImage.addEventListener("load", () => {
    if (portraitImage.naturalWidth === 1 && portraitImage.naturalHeight === 1) {
      portrait.classList.add("image-failed");
    }
  });

  const validationMessages = {
    name: "Please enter at least 2 characters.",
    email: "Please enter a valid email address.",
    subject: "Please enter a subject of at least 3 characters.",
    message: "Please enter a message of at least 10 characters."
  };

  const validateField = field => {
    const error = document.querySelector(`#${field.id}-error`);
    let valid = field.checkValidity();
    if (field.id === "email" && field.value) valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value);
    field.classList.toggle("invalid", !valid);
    error.textContent = valid ? "" : validationMessages[field.id];
    return valid;
  };

  form.querySelectorAll("input, textarea").forEach(field => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.classList.contains("invalid")) validateField(field);
    });
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const fields = [...form.querySelectorAll("input, textarea")];
    const valid = fields.map(validateField).every(Boolean);
    if (!valid) {
      status.textContent = "Please correct the highlighted fields.";
      fields.find(field => !field.checkValidity())?.focus();
      return;
    }
    status.textContent = "Message delivery requires a backend integration. Your message was not sent.";
  });
})();

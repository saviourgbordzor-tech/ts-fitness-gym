/* ============================================================
   TS FITNESS GYM — interactions
   ============================================================ */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Sticky header: mobile menu ---------- */
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");

  function setMenu(open) {
    if (!header || !navToggle || !nav) return;
    header.classList.toggle("nav-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setMenu(navToggle.getAttribute("aria-expanded") !== "true");
    });
  }

  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
  }

  document.addEventListener("click", function (event) {
    if (header && header.classList.contains("nav-open") && !header.contains(event.target)) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header && header.classList.contains("nav-open")) {
      setMenu(false);
      if (navToggle) navToggle.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) setMenu(false);
  });

  /* ---------- Weekly timetable filters ---------- */
  const tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  const rows = Array.prototype.slice.call(document.querySelectorAll(".schedule-row"));
  const countLabel = document.getElementById("schedule-count");

  function updateCount(visible) {
    if (!countLabel) return;
    const total = rows.length;
    countLabel.textContent = visible === total
      ? "Showing all " + total + " sessions this week"
      : "Showing " + visible + " of " + total + " sessions";
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const filter = tab.getAttribute("data-filter");

      tabs.forEach(function (other) {
        const active = other === tab;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      let visible = 0;
      rows.forEach(function (row) {
        const show = filter === "all" || row.getAttribute("data-group") === filter;
        row.hidden = !show;
        if (show) visible += 1;
      });
      updateCount(visible);
    });
  });

  updateCount(rows.length);

  /* ---------- Plan buttons pre-fill the registration form ---------- */
  const form = document.getElementById("register-form");
  const planSelect = document.getElementById("plan");
  const nameInput = document.getElementById("fullname");
  const status = document.getElementById("form-status");

  document.querySelectorAll(".select-plan").forEach(function (button) {
    button.addEventListener("click", function () {
      const plan = button.getAttribute("data-plan");
      if (planSelect) planSelect.value = plan;

      if (status) {
        status.textContent = "Plan added: " + plan + " — complete the details below.";
      }

      const target = document.getElementById("registration");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      if (nameInput) {
        window.setTimeout(function () { nameInput.focus({ preventScroll: true }); }, 450);
      }
    });
  });

  /* ---------- Set a sensible minimum start date ---------- */
  const dateInput = document.getElementById("startdate");
  if (dateInput) {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
    dateInput.min = localDate.toISOString().slice(0, 10);
  }

  /* ---------- Format registration message and open WhatsApp ---------- */
  function formatDate(value) {
    if (!value) return "Flexible / as soon as possible";
    const date = new Date(value + "T00:00:00");
    if (isNaN(date.getTime())) return value;
    try {
      return new Intl.DateTimeFormat("en-GB", {
        weekday: "short", day: "numeric", month: "short", year: "numeric"
      }).format(date);
    } catch (error) {
      return value;
    }
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (typeof form.reportValidity === "function" && !form.reportValidity()) return;

      const data = new FormData(form);
      const message = [
        "Hello TS Fitness Gym 👋",
        "",
        "I'd like to register for a membership / trial at Ho Poly Junction.",
        "",
        "*Full Name:* " + (data.get("fullname") || "").toString().trim(),
        "*Phone:* " + (data.get("phone") || "").toString().trim(),
        "*Fitness Goal:* " + (data.get("goal") || "").toString().trim(),
        "*Chosen Plan:* " + (data.get("plan") || "").toString().trim(),
        "*Preferred Start Date:* " + formatDate((data.get("startdate") || "").toString().trim()),
        "",
        "Please confirm availability and next steps. Thank you!"
      ].join("\n");

      const url = "https://wa.me/233207699202?text=" + encodeURIComponent(message);
      const link = document.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();

      if (status) {
        status.textContent = "Opening WhatsApp with your registration message…";
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  [".program-grid > .reveal", ".plan-grid > .reveal"].forEach(function (selector) {
    document.querySelectorAll(selector).forEach(function (item, index) {
      item.style.transitionDelay = (index * 70) + "ms";
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("in-view"); });
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();

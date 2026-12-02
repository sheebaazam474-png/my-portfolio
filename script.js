// Set current copyright year automatically
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Theme toggle (persisted in localStorage)
const htmlEl = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
}

const savedTheme = localStorage.getItem("portfolio-theme") || "dark";
applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    localStorage.setItem("portfolio-theme", nextTheme);
  });
}

// Mobile navigation toggle
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.getElementById("nav-links");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Scroll progress indicator
const scrollProgress = document.getElementById("scroll-progress");
window.addEventListener(
  "scroll",
  () => {
    if (!scrollProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;
  },
  { passive: true }
);

// Scroll reveal animations
const revealElements = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && revealElements.length) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );
  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("revealed"));
}

// Scroll-spy for active navigation links
const sections = document.querySelectorAll("main section[id]");
const navLinkItems = document.querySelectorAll(".nav__link");

if ("IntersectionObserver" in window && sections.length && navLinkItems.length) {
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinkItems.forEach((item) => {
            item.classList.toggle("active", item.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((sec) => spyObserver.observe(sec));
}

// Project category filters
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !matches);
    });
  });
});

// One-click email copy button
const copyEmailBtn = document.getElementById("copy-email-btn");
const emailLink = document.getElementById("email-link");

if (copyEmailBtn && emailLink) {
  const copyLabel = copyEmailBtn.querySelector("span");
  copyEmailBtn.addEventListener("click", async () => {
    const emailText = emailLink.textContent.trim();
    try {
      await navigator.clipboard.writeText(emailText);
      if (copyLabel) copyLabel.textContent = "Copied!";
      setTimeout(() => {
        if (copyLabel) copyLabel.textContent = "Copy";
      }, 1800);
    } catch {
      if (copyLabel) copyLabel.textContent = emailText;
    }
  });
}

// Contact form validation & feedback
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = contactForm.name.value.trim();
    const email = contactForm.email.value.trim();
    const message = contactForm.message.value.trim();

    if (!name || !email || !message) {
      formStatus.textContent = "Please fill in all required fields.";
      formStatus.className = "form-status error";
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";
      formStatus.className = "form-status error";
      return;
    }

    formStatus.textContent = `Thanks, ${name}! Your message has been prepared (connect Formspree or a backend endpoint to deliver live emails).`;
    formStatus.className = "form-status success";
    contactForm.reset();
  });
}

// Ambient constellation / particle background canvas
(function initBackgroundCanvas() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let particles = [];
  const pointer = { x: null, y: null };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(68, Math.max(26, Math.floor((width * height) / 24000)));
    particles = Array.from({ length: count }, () => {
      const vx = (Math.random() - 0.5) * 0.4;
      const vy = (Math.random() - 0.5) * 0.4;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx,
        vy,
        baseVx: vx,
        baseVy: vy,
        r: Math.random() * 1.8 + 0.9,
      };
    });
  }

  window.addEventListener("resize", resize);
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true }
  );
  window.addEventListener("pointerleave", () => {
    pointer.x = null;
    pointer.y = null;
  });

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const isLight = htmlEl.getAttribute("data-theme") === "light";
    const dotColor = isLight ? "79, 70, 229" : "129, 140, 248";
    const lineColor = isLight ? "79, 70, 229" : "99, 102, 241";

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      let nearCursor = 0;

      if (!prefersReduced) {
        if (pointer.x !== null && pointer.y !== null) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 220 && dist > 18) {
            const pull = (1 - dist / 220) * 0.045;
            p.vx += (dx / dist) * pull;
            p.vy += (dy / dist) * pull;
            nearCursor = 1 - dist / 220;
          }
        }

        // Gently relax velocity back toward natural drift
        p.vx = p.vx * 0.985 + p.baseVx * 0.015;
        p.vy = p.vy * 0.985 + p.baseVy * 0.015;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) {
          p.vx *= -1;
          p.baseVx *= -1;
          p.x = Math.max(0, Math.min(width, p.x));
        }
        if (p.y < 0 || p.y > height) {
          p.vy *= -1;
          p.baseVy *= -1;
          p.y = Math.max(0, Math.min(height, p.y));
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + nearCursor * 1.1, 0, Math.PI * 2);
      ctx.fillStyle = nearCursor > 0
        ? `rgba(6, 182, 212, ${Math.min(0.9, (isLight ? 0.45 : 0.65) + nearCursor * 0.35)})`
        : `rgba(${dotColor}, ${isLight ? 0.32 : 0.5})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${lineColor}, ${(1 - dist / 140) * (isLight ? 0.14 : 0.22)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (pointer.x !== null && pointer.y !== null) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 185) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - dist / 185) * 0.38})`;
          ctx.lineWidth = 1.15;
          ctx.stroke();
        }
      }
    }

    if (!prefersReduced) {
      requestAnimationFrame(draw);
    }
  }

  resize();
  draw();
})();

// Cursor-following ambient spotlight, magnetic buttons, and card surface glow
(function initCursorAttraction() {
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover || prefersReduced) return;

  const cursorGlow = document.getElementById("cursor-glow");
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;
  let glowActive = false;

  window.addEventListener(
    "pointermove",
    (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (cursorGlow && !glowActive) {
        glowActive = true;
        cursorGlow.classList.add("is-active");
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    if (cursorGlow) {
      glowActive = false;
      cursorGlow.classList.remove("is-active");
    }
  });

  function animateSpotlight() {
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    if (cursorGlow) {
      cursorGlow.style.transform = `translate3d(${currentX - 230}px, ${currentY - 230}px, 0)`;
    }
    requestAnimationFrame(animateSpotlight);
  }
  animateSpotlight();

  // Magnetic attraction on buttons and icon controls
  const magneticSelector = ".btn, .theme-toggle, .filter-btn, .action-link, .social-pill, .copy-btn, .back-to-top";
  document.querySelectorAll(magneticSelector).forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const relY = (e.clientY - rect.top - rect.height / 2) / rect.height;
      const strength = 9;
      el.style.transform = `translate3d(${(relX * strength).toFixed(2)}px, ${(relY * strength - 2).toFixed(2)}px, 0)`;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });

  // Cursor-tracking surface glow & subtle tilt on cards
  document.querySelectorAll(".glass-card, .showcase-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--card-x", `${x}px`);
      card.style.setProperty("--card-y", `${y}px`);

      const rotateY = ((x / rect.width) - 0.5) * 4;
      const rotateX = (0.5 - (y / rect.height)) * 4;
      card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });
})();

/* ==========================================================================
   Jagbir Singh — Portfolio Interactions
   Vanilla JavaScript, zero dependencies.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js-ready");

  // 1. Dynamic footer year
  const footerYear = document.getElementById("footerYear");
  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  // 2. Header border on scroll & top reading progress bar
  const header = document.getElementById("siteHeader");
  const progressBar = document.getElementById("scrollProgress");
  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-link"));
  const trackedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${ratio}%`;
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    // Active nav link
    let currentId = "";
    const marker = scrollTop + 140;
    for (const sec of trackedSections) {
      if (sec.offsetTop <= marker) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href").slice(1);
      link.classList.toggle("is-active", targetId === currentId);
    });
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  // 3. Mobile navigation drawer
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");

  const closeMenu = () => {
    if (!siteNav || !menuToggle) return;
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    const icon = menuToggle.querySelector("i");
    if (icon) icon.className = "ri-menu-3-line";
  };

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      const icon = menuToggle.querySelector("i");
      if (icon) icon.className = isOpen ? "ri-close-line" : "ri-menu-3-line";
    });

    siteNav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (
        siteNav.classList.contains("is-open") &&
        !siteNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // 4. Subtle scroll reveal animations
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 5. Project category filter
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));
  const galleryCount = document.getElementById("galleryCount");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      let visible = 0;
      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          visible += 1;
          card.classList.add("is-visible");
        }
      });

      if (galleryCount) {
        galleryCount.textContent = `Showing ${visible} of ${projectCards.length} projects`;
      }
    });
  });

  // 6. Project Quick-View Modal
  const modal = document.getElementById("projectModal");
  const modalShotFrame = document.getElementById("modalShotFrame");
  const modalImg = document.getElementById("modalImg");
  const modalMeta = document.getElementById("modalMeta");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalStack = document.getElementById("modalStack");
  const modalLink = document.getElementById("modalLink");
  let lastFocused = null;

  const openModal = (card) => {
    if (!modal || !card) return;
    lastFocused = document.activeElement;

    modalTitle.textContent = card.dataset.title || "";
    modalMeta.textContent = card.dataset.meta || "";
    modalSummary.textContent = card.dataset.summary || "";
    modalLink.href = card.dataset.url || "#";

    modalImg.src = card.dataset.img || "";
    modalImg.alt = `${card.dataset.title || "Project"} preview`;
    modalShotFrame.classList.toggle("shot-bubble", card.dataset.crop === "bubble");

    modalStack.innerHTML = "";
    (card.dataset.stack || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((tech) => {
        const chip = document.createElement("span");
        chip.textContent = tech;
        modalStack.appendChild(chip);
      });

    modal.hidden = false;
    document.body.classList.add("modal-open");
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.closest(".project-card"));
    });
  });

  if (modal) {
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal();
      closeMenu();
    }
  });

  // 7. Toast helper
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  };

  // 8. One-click copy email
  const copyBtn = document.getElementById("copyEmailBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "pawanjs29feb@gmail.com";
      const label = copyBtn.querySelector("span");
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
      }
      if (label) label.textContent = "Copied";
      showToast("Email copied: " + email);
      window.setTimeout(() => {
        if (label) label.textContent = "Copy";
      }, 1800);
    });
  }

  // 9. Quick contact form (opens pre-filled mailto safely)
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = contactForm.senderName.value.trim();
      const email = contactForm.senderEmail.value.trim();
      const message = contactForm.senderMessage.value.trim();

      if (!name || !email || !message) {
        if (formStatus) formStatus.textContent = "Please fill in your name, email, and message.";
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formStatus) formStatus.textContent = "Please enter a valid email address.";
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Jagbir,\n\n${message}\n\nBest regards,\n${name}\n(${email})`);
      window.location.href = `mailto:pawanjs29feb@gmail.com?subject=${subject}&body=${body}`;

      if (formStatus) formStatus.textContent = "Opening your email app with your draft ready.";
      showToast("Draft ready in your email client");
    });
  }
});

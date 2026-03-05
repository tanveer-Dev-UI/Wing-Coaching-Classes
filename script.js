(function () {
  const title = document.getElementById("split-title");
  if (!title) return;

  const text = title.textContent.trim();
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmallScreen = window.matchMedia("(max-width: 768px)").matches;
  const isLowPowerDevice =
    (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4) ||
    (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4);
  const useLiteMotion = !prefersReducedMotion && (isSmallScreen || isLowPowerDevice);
  const charDelay = useLiteMotion ? 34 : 58;
  const segment = (value) =>
    typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter("en", { granularity: "grapheme" }).segment(value)].map(
          (item) => item.segment
        )
      : Array.from(value);
  const words = text.split(/\s+/);

  if (useLiteMotion) document.body.classList.add("lite-motion");

  title.textContent = "";
  let index = 0;

  for (const word of words) {
    const wordWrap = document.createElement("span");
    wordWrap.className = "word";

    for (const ch of segment(word)) {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch;
      span.style.setProperty("--char-delay", `${index * charDelay}ms`);
      span.setAttribute("aria-hidden", "true");
      wordWrap.appendChild(span);
      index += 1;
    }

    title.appendChild(wordWrap);
  }

  title.setAttribute("aria-label", text);

  requestAnimationFrame(() => {
    title.classList.add("is-in");
  });
})();

(function () {
  const menuToggle = document.getElementById("menuToggle");
  const menuShell = document.getElementById("mobileMenu");
  const menuClose = document.getElementById("menuClose");
  if (!menuToggle || !menuShell || !menuClose) return;

  const closeTargets = menuShell.querySelectorAll("[data-close-menu], .mobile-menu-link");
  let isOpen = false;

  const openMenu = () => {
    isOpen = true;
    document.body.classList.add("menu-open");
    menuShell.setAttribute("aria-hidden", "false");
    menuToggle.setAttribute("aria-expanded", "true");
  };

  const closeMenu = () => {
    isOpen = false;
    document.body.classList.remove("menu-open");
    menuShell.setAttribute("aria-hidden", "true");
    menuToggle.setAttribute("aria-expanded", "false");
  };

  menuToggle.addEventListener("click", () => {
    if (isOpen) {
      closeMenu();
      return;
    }
    openMenu();
  });

  menuClose.addEventListener("click", closeMenu);

  closeTargets.forEach((target) => {
    target.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      closeMenu();
    }
  });

  const desktopQuery = window.matchMedia("(min-width: 981px)");
  const handleDesktopSwitch = (event) => {
    if (event.matches && isOpen) closeMenu();
  };

  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", handleDesktopSwitch);
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(handleDesktopSwitch);
  }
})();

(function () {
  const cards = Array.from(document.querySelectorAll(".stack-card"));
  if (!cards.length) return;

  cards.forEach((card, index) => {
    card.style.setProperty("--index", String(index));
  });

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const isLiteMotion = document.body.classList.contains("lite-motion");
  const lightweightMode = prefersReducedMotion || isMobile || isLiteMotion;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          return;
        }
        if (!lightweightMode) entry.target.classList.remove("is-visible");
      });
    },
    { threshold: 0.18 }
  );

  cards.forEach((card) => observer.observe(card));

  if (lightweightMode) {
    cards.forEach((card) => {
      card.style.setProperty("--card-depth", "0");
      card.style.setProperty("--card-active", "1");
      card.style.setProperty("--card-lift", "0");
      card.style.setProperty("--card-tilt", "0");
    });
    return;
  }

  let ticking = false;

  const update = () => {
    ticking = false;
    const viewportHeight = window.innerHeight || 1;
    const stickyTop = Math.min(124, Math.max(88, viewportHeight * 0.12));

    cards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const start = stickyTop;
      const end = -viewportHeight * 0.56;
      const rawDepth = (start - rect.top) / (start - end);
      const depth = Math.max(0, Math.min(1, rawDepth));

      const center = rect.top + rect.height * 0.5;
      const distanceFromCenter = Math.abs(center - viewportHeight * 0.5);
      const active = Math.max(0, 1 - distanceFromCenter / (viewportHeight * 0.72));

      const lift = depth * (26 + index * 6);
      const tilt = depth * (index % 2 === 0 ? 0.8 : -0.8);

      card.style.setProperty("--card-depth", depth.toFixed(3));
      card.style.setProperty("--card-active", active.toFixed(3));
      card.style.setProperty("--card-lift", lift.toFixed(2));
      card.style.setProperty("--card-tilt", tilt.toFixed(2));
    });
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  update();
})();

(function () {
  const form = document.getElementById("demoForm");
  const status = document.getElementById("demoFormStatus");
  if (!form || !status) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "Thanks! Demo request received. Team will call you shortly.";
    form.reset();
  });
})();

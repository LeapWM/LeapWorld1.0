// Lightweight motion layer: scroll progress, section reveals, nav state, counters, hero spotlight.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const top = document.querySelector(".top");

  // Scroll progress bar + header state
  let ticking = false;
  function onScroll() {
    const max = root.scrollHeight - innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    root.style.setProperty("--scroll", progress.toFixed(4));
    top?.classList.toggle("scrolled", scrollY > 24);
    ticking = false;
  }
  addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Scroll reveals with stagger (elements declare data-reveal + optional --d delay)
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !reduce.matches) {
    const io = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("is-in"));
  }

  // Active navigation link
  const links = new Map([...document.querySelectorAll('nav a[href^="#"]')].map(a => [a.getAttribute("href").slice(1), a]));
  const sections = [...document.querySelectorAll("main > section[id]")];
  if (sections.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach(a => a.classList.remove("active"));
        links.get(entry.target.id)?.classList.add("active");
      }
    }, { rootMargin: "-42% 0px -54% 0px", threshold: 0 });
    sections.forEach(section => navObserver.observe(section));
  }

  // Count-up for dataset numbers
  function countUp(el) {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    if (!Number.isFinite(target)) return;
    if (reduce.matches) { el.textContent = target.toFixed(decimals); return; }
    const start = performance.now();
    const duration = 1500;
    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        countUp(entry.target);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.6 });
    counters.forEach(el => counterObserver.observe(el));
  } else {
    counters.forEach(countUp);
  }

  // Cursor spotlight over the hero
  const masthead = document.querySelector(".masthead");
  if (masthead && !reduce.matches) {
    masthead.addEventListener("pointermove", event => {
      const rect = masthead.getBoundingClientRect();
      masthead.style.setProperty("--mx", `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
      masthead.style.setProperty("--my", `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
    });
  }
})();

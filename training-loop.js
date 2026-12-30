(() => {
  const diagram = document.querySelector(".training-diagram");
  const buttons = diagram.querySelectorAll(".loop-controls button");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const signals = new Map();
  let visible = false;

  for (const route of diagram.querySelectorAll("path[data-layer]")) {
    const pulse = route.cloneNode(false);
    pulse.removeAttribute("marker-end");
    pulse.setAttribute("aria-hidden", "true");
    pulse.setAttribute("class", "loop-pulse");
    pulse.setAttribute("pathLength", "100");
    route.after(pulse);
    const mode = route.dataset.layer;
    const target = diagram.querySelector(`[data-node="${route.dataset.target}"] .node-ring`);
    const tag = diagram.querySelector(`.flow-tag[data-route="${route.dataset.route}"] .tag-ring`);
    if (!signals.has(mode)) signals.set(mode, []);
    signals.get(mode).push({ pulse, target, tag });
  }

  function cancelAnimations({ pulse, target, tag }) {
    for (const element of [pulse, target, tag]) {
      element?.getAnimations().forEach(animation => animation.cancel());
    }
  }

  function loopKeyframes(index, count, frames) {
    const start = index / count;
    const span = 0.86 / count;
    const out = [];
    if (start > 0) out.push({ ...frames[0], offset: 0 });
    frames.forEach((frame, i) => {
      const local = typeof frame.offset === "number" ? frame.offset : i / (frames.length - 1);
      out.push({ ...frame, offset: start + span * local });
    });
    const tail = frames[frames.length - 1];
    if (start + span < 1) out.push({ ...tail, offset: 1 });
    return out;
  }

  function playSequence() {
    for (const routes of signals.values()) routes.forEach(cancelAnimations);
    if (!visible || motion.matches || document.hidden) return;
    const mode = diagram.dataset.mode;
    const routes = signals.get(mode) || [];
    const cycle = 2240;
    routes.forEach(({ pulse, target, tag }, index) => {
      pulse.animate(loopKeyframes(index, routes.length, [
        { strokeDashoffset: "10", opacity: 0 },
        { strokeDashoffset: "0", opacity: 1, offset: 0.1 },
        { strokeDashoffset: "-90", opacity: 1, offset: 0.9 },
        { strokeDashoffset: "-100", opacity: 0 }
      ]), { duration: cycle, iterations: Infinity, easing: "linear" });
      if (tag) tag.animate(loopKeyframes(index, routes.length, [
        { opacity: 0 }, { opacity: 1, offset: 0.22 },
        { opacity: 1, offset: 0.78 }, { opacity: 0 }
      ]), { duration: cycle, iterations: Infinity, easing: "linear" });
      if (target) target.animate(loopKeyframes(index, routes.length, [
        { opacity: 0 }, { opacity: 1, offset: 0.3 },
        { opacity: 1, offset: 0.72 }, { opacity: 0 }
      ]), { duration: cycle, iterations: Infinity, easing: "linear" });
    });
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      diagram.dataset.mode = button.dataset.mode;
      for (const option of buttons) {
        option.setAttribute("aria-pressed", String(option === button));
      }
      playSequence();
    });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playSequence();
  }, { threshold: 0.15 }).observe(diagram);
  motion.addEventListener("change", playSequence);
  document.addEventListener("visibilitychange", playSequence);
})();


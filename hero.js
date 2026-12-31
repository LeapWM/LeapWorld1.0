/* Hero film stage: opening title card → film plays → loops (end card on skip / off-screen) */
(() => {
  const masthead = document.querySelector(".masthead");
  const video = document.querySelector("#drive-video");
  if (!masthead || !video) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skipButton = masthead.querySelector(".hero-skip");
  const replayButton = masthead.querySelector("[data-replay]");
  let state = masthead.dataset.state || "end";
  let timers = [];
  let visible = true;
  // "Skip intro" ends the loop for the rest of the visit.
  let stopped = false;

  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };
  // Loop right away once the stage rests on the end card while still in view.
  function loopIfIdle() {
    if (state === "end" && !reduceMotion && !stopped && visible) startOpening();
  }

  function setState(next) {
    state = next;
    masthead.dataset.state = next;
    document.body.classList.toggle("film-mode", next === "opening" || next === "playing");
  }

  function playFilm() {
    clearTimers();
    setState("playing");
    try {
      video.currentTime = 0;
    } catch (error) {}
    const started = video.play();
    if (started && typeof started.catch === "function") started.catch(finishFilm);
    // Safety net in case the "ended" event never fires.
    after(32000, () => {
      if (state === "playing") finishFilm();
    });
  }

  function finishFilm() {
    if (state === "end") return;
    clearTimers();
    video.pause();
    setState("end");
    loopIfIdle();
  }

  function startOpening() {
    if (reduceMotion) {
      setState("end");
      return;
    }
    setState("opening");
    video.pause();
    after(3400, playFilm);
  }

  video.addEventListener("ended", () => {
    if (state !== "playing") return;
    // Hold the film's own end frame for a beat, then finish.
    clearTimers();
    after(1600, finishFilm);
  });

  video.addEventListener("error", () => {
    // The film cannot load: stop looping and rest on the end card.
    stopped = true;
    if (state === "opening" || state === "playing") finishFilm();
  });

  if (skipButton) {
    skipButton.addEventListener("click", () => {
      stopped = true;
      if (state === "opening" || state === "playing") finishFilm();
    });
  }
  if (replayButton) {
    replayButton.addEventListener("click", () => {
      if (state === "end") playFilm();
    });
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        if (state === "opening" || state === "playing") finishFilm();
      } else {
        // Back in view: loop right away.
        loopIfIdle();
      }
    }, { threshold: 0.15 }).observe(masthead);
  }

  startOpening();
})();

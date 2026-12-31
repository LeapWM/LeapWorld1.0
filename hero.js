/* Hero film stage: opening title card → film plays → end card */
(() => {
  const masthead = document.querySelector(".masthead");
  const video = document.querySelector("#drive-video");
  if (!masthead || !video) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skipButton = masthead.querySelector(".hero-skip");
  const replayButton = masthead.querySelector("[data-replay]");
  let state = masthead.dataset.state || "end";
  let timers = [];

  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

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
    // Hold the film's own end frame for a beat before the end card fades in.
    clearTimers();
    after(1600, finishFilm);
  });

  if (skipButton) {
    skipButton.addEventListener("click", () => {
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
      if (!entry.isIntersecting && (state === "opening" || state === "playing")) finishFilm();
    }, { threshold: 0.15 }).observe(masthead);
  }

  startOpening();
})();

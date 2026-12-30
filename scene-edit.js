/* Scene-edit closed-loop showcase — case tabs, camera rail, synced origin / closed-loop views and BEV */
(() => {
  const root = document.querySelector("#scene-edit");
  if (!root) return;

  const isZh = /^zh/i.test(document.documentElement.lang || "");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const BASE = "assets/scene-edit/";
  const EASE = "cubic-bezier(.22,.61,.36,1)";

  const CAMERAS = [
    { key: "FrontWide", zh: "前广角", en: "Front wide" },
    { key: "FrontNarrow", zh: "前窄角", en: "Front narrow" },
    { key: "FrontLeft", zh: "左前", en: "Front left" },
    { key: "FrontRight", zh: "右前", en: "Front right" },
    { key: "BackLeft", zh: "左后", en: "Rear left" },
    { key: "Back", zh: "正后", en: "Rear" },
    { key: "BackRight", zh: "右后", en: "Rear right" },
  ];
  // Closed-loop simulation is rendered for six cameras; the rear camera keeps the recording only.
  const LOOPSIM_CAMS = new Set([
    "FrontWide", "FrontNarrow", "FrontLeft", "FrontRight", "BackLeft", "BackRight",
  ]);
  const DURATIONS = {
    "42618896": 9,
    "57807588": 15,
    "57865459": 15,
    "58738407": 9,
  };
  const SCENE_NAMES = {
    zh: ["场景一", "场景二", "场景三", "场景四"],
    en: ["Scene 1", "Scene 2", "Scene 3", "Scene 4"],
  };

  const tabs = Array.from(root.querySelectorAll("[data-scene-case]"));
  const caseIds = tabs.map((tab) => tab.dataset.sceneCase);
  if (!caseIds.length) return;

  const views = root.querySelector(".se-views");
  const camRail = root.querySelector(".se-cams");
  const originVideo = root.querySelector("#se-video-origin");
  const loopView = root.querySelector("#se-view-loopsim");
  const loopVideo = root.querySelector("#se-video-loopsim");
  const unavailable = root.querySelector(".se-view-unavailable");
  const bevVideo = root.querySelector("#se-video-bev");
  const bevStage = root.querySelector(".se-bev-stage");
  const timeInput = root.querySelector("#se-time");
  const clock = root.querySelector("#se-clock");
  const timecode = root.querySelector("#se-timecode");
  const cameraLabel = root.querySelector("#se-camera-label");
  const playBtn = root.querySelector("#se-play");
  const caseIndexEl = root.querySelector("#se-case-index");
  const bevCaseEl = root.querySelector("#se-bev-case");

  if (!originVideo || !loopVideo || !bevVideo || !timeInput || !playBtn) return;

  let currentCase = caseIds[0];
  let currentCam = "FrontWide";
  let visible = false;
  let wantsPlayback = !reduceMotion.matches;
  let raf = 0;

  const camButtons = new Map();

  /* ---------- camera rail ---------- */
  CAMERAS.forEach(({ key, zh, en }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("aria-pressed", "false");

    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";

    const caption = document.createElement("span");
    const name = document.createElement("b");
    name.textContent = isZh ? zh : en;
    const code = document.createElement("small");
    code.textContent = key;
    caption.append(name, code);
    btn.append(img, caption);

    btn.addEventListener("click", () => selectCamera(key));
    if (camRail) camRail.append(btn);
    camButtons.set(key, { btn, img });
  });

  /* ---------- helpers ---------- */
  function cameraMeta(key) {
    return CAMERAS.find((c) => c.key === key) || CAMERAS[0];
  }

  function sceneName(caseId) {
    const index = Math.max(0, caseIds.indexOf(caseId));
    const names = isZh ? SCENE_NAMES.zh : SCENE_NAMES.en;
    return names[index] || names[0];
  }

  function cameraText(key) {
    const cam = cameraMeta(key);
    return isZh ? `${cam.zh} · ${cam.key}` : `${cam.en} · ${cam.key}`;
  }

  function formatSeconds(value) {
    return `${Number(value).toFixed(1)} s`;
  }

  function setSource(video, src, poster) {
    const oldSrc = video.getAttribute("src");
    if ((oldSrc || "") === (src || "")) return false;
    video.pause();
    if (src) {
      if (poster) video.setAttribute("poster", poster);
      else video.removeAttribute("poster");
      video.src = src;
      video.load();
    } else {
      video.removeAttribute("src");
      video.removeAttribute("poster");
      video.load();
    }
    return true;
  }

  function updatePlayLabel() {
    const playing = !originVideo.paused && !originVideo.ended;
    playBtn.textContent = isZh ? (playing ? "暂停" : "播放") : (playing ? "Pause" : "Play");
    playBtn.setAttribute("aria-label", isZh ? (playing ? "暂停播放" : "播放") : (playing ? "Pause playback" : "Play"));
  }

  function updateTimeUI(t, max) {
    const duration = max || Number(timeInput.max) || DURATIONS[currentCase] || originVideo.duration || 0;
    const clamped = Math.max(0, Math.min(duration, t));
    timeInput.value = clamped.toFixed(2);
    clock.textContent = formatSeconds(clamped);
    timecode.textContent = `${clamped.toFixed(1).padStart(4, "0")} / ${duration.toFixed(1).padStart(4, "0")} s`;
  }

  /* ---------- source loading ---------- */
  function loadCurrent(resetTime) {
    const compare = LOOPSIM_CAMS.has(currentCam);
    const casePath = `${BASE}${currentCase}/`;
    const poster = `${casePath}posters/${currentCam}.jpg`;
    const start = resetTime ? 0 : (Number(timeInput.value) || 0);

    setSource(originVideo, `${casePath}origin/${currentCam}.mp4`, poster);
    setSource(loopVideo, compare ? `${casePath}loopsim/${currentCam}.mp4` : null, compare ? poster : null);
    setSource(bevVideo, `${casePath}bev.mp4`, `${casePath}bev.jpg`);

    if (loopView) loopView.classList.toggle("is-unavailable", !compare);
    if (unavailable) unavailable.hidden = compare;

    const duration = DURATIONS[currentCase] || 0;
    timeInput.max = duration.toFixed(2);
    updateTimeUI(start, duration);

    if (visible && wantsPlayback) playAll();
    updatePlayLabel();
  }

  function updateActiveCameraUI() {
    cameraLabel.textContent = cameraText(currentCam);
    originVideo.setAttribute("aria-label", isZh
      ? `原始观测 · ${cameraText(currentCam)}`
      : `Source observation · ${cameraText(currentCam)}`);
    loopVideo.setAttribute("aria-label", isZh
      ? `闭环仿真 · ${cameraText(currentCam)}`
      : `Closed-loop simulation · ${cameraText(currentCam)}`);
    camButtons.forEach(({ btn }, key) => {
      btn.setAttribute("aria-pressed", String(key === currentCam));
    });
  }

  /* ---------- playback ---------- */
  function ensureTick() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function playAll() {
    if (!visible) return;
    const play = (video) => {
      if (!video || !video.getAttribute("src")) return;
      const promise = video.play();
      if (promise && typeof promise.catch === "function") promise.catch(() => {});
    };
    play(originVideo);
    play(loopVideo);
    play(bevVideo);
    ensureTick();
  }

  function pauseAll() {
    originVideo.pause();
    loopVideo.pause();
    bevVideo.pause();
  }

  function bevTimeFor(t, timelineDuration) {
    const dur = bevVideo.duration;
    if (!Number.isFinite(dur) || dur <= 0) return 0;
    const total = timelineDuration || DURATIONS[currentCase] || 1;
    const ratio = Math.max(0, Math.min(1, t / total));
    return Math.min(Math.max(0, dur - 0.02), ratio * dur);
  }

  function seekAll(t) {
    const duration = Number(timeInput.max) || DURATIONS[currentCase] || 0;
    const clamped = Math.max(0, Math.min(duration, Number(t) || 0));

    if (originVideo.readyState >= 1) originVideo.currentTime = clamped;
    if (loopVideo.readyState >= 1 && loopVideo.getAttribute("src")) {
      loopVideo.currentTime = clamped;
    }
    if (bevVideo.readyState >= 1 && Number.isFinite(bevVideo.duration) && bevVideo.duration > 0) {
      bevVideo.currentTime = bevTimeFor(clamped, duration);
    }
    updateTimeUI(clamped, duration);
  }

  function tick() {
    raf = 0;
    if (!visible) return;
    const v = originVideo;
    if (v.paused || v.ended) return;

    if (v.readyState >= 2) {
      const t = v.currentTime;
      const duration = v.duration || DURATIONS[currentCase] || 0;

      if (loopVideo.readyState >= 2 && loopVideo.getAttribute("src") && !loopView.classList.contains("is-unavailable")) {
        if (Math.abs(loopVideo.currentTime - t) > 0.08) loopVideo.currentTime = t;
      }
      if (bevVideo.readyState >= 2 && Number.isFinite(bevVideo.duration) && bevVideo.duration > 0) {
        const target = bevTimeFor(t, duration);
        if (Math.abs(bevVideo.currentTime - target) > 0.12) bevVideo.currentTime = target;
      }

      updateTimeUI(t, duration);
    }
    raf = requestAnimationFrame(tick);
  }

  /* ---------- view transitions ---------- */
  function animateCaseSwitch() {
    if (reduceMotion.matches || typeof Element.prototype.animate !== "function") return;
    if (views) {
      views.animate(
        [
          { opacity: 0.35, filter: "blur(8px)", transform: "scale(.99)" },
          { opacity: 1, filter: "blur(0)", transform: "scale(1)" },
        ],
        { duration: 420, easing: EASE }
      );
    }
    if (bevStage) {
      bevStage.animate(
        [
          { opacity: 0.3, filter: "blur(8px)" },
          { opacity: 1, filter: "blur(0)" },
        ],
        { duration: 480, easing: EASE }
      );
    }
    Array.from(camButtons.values()).forEach(({ btn }, i) => {
      btn.animate(
        [
          { opacity: 0.2, transform: "translateY(8px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 320, delay: i * 30, easing: "ease-out", fill: "backwards" }
      );
    });
  }

  function animateCameraSwitch() {
    if (reduceMotion.matches || typeof Element.prototype.animate !== "function") return;
    Array.from(root.querySelectorAll(".se-view-stage")).forEach((stage, i) => {
      stage.animate(
        [
          { opacity: 0.45, filter: "blur(5px)" },
          { opacity: 1, filter: "blur(0)" },
        ],
        { duration: 280, delay: i * 45, easing: EASE }
      );
    });
  }

  /* ---------- selection ---------- */
  function selectCase(caseId, initial = false) {
    if (!initial && caseId === currentCase) return;
    if (!(caseId in DURATIONS)) return;
    currentCase = caseId;

    tabs.forEach((tab) => {
      tab.setAttribute("aria-pressed", String(tab.dataset.sceneCase === caseId));
    });

    const idx = String(caseIds.indexOf(caseId) + 1).padStart(2, "0");
    if (caseIndexEl) caseIndexEl.textContent = idx;
    if (bevCaseEl) bevCaseEl.textContent = sceneName(caseId);

    const posterBase = `${BASE}${caseId}/posters/`;
    CAMERAS.forEach(({ key }) => {
      const item = camButtons.get(key);
      if (item) item.img.src = `${posterBase}${key}.jpg`;
    });

    updateActiveCameraUI();
    loadCurrent(true);
    if (!initial) animateCaseSwitch();
  }

  function selectCamera(key) {
    if (key === currentCam) return;
    if (!CAMERAS.some((c) => c.key === key)) return;
    currentCam = key;
    updateActiveCameraUI();
    loadCurrent(false);
    animateCameraSwitch();
  }

  /* ---------- events ---------- */
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => selectCase(tab.dataset.sceneCase));
  });

  timeInput.addEventListener("input", () => seekAll(timeInput.value));

  playBtn.addEventListener("click", () => {
    wantsPlayback = originVideo.paused || originVideo.ended;
    if (wantsPlayback) playAll();
    else pauseAll();
    updatePlayLabel();
  });

  originVideo.addEventListener("play", () => {
    updatePlayLabel();
    ensureTick();
  });
  originVideo.addEventListener("pause", updatePlayLabel);
  originVideo.addEventListener("ended", updatePlayLabel);

  /* ---------- viewport autoplay ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (!visible) {
            visible = true;
            if (wantsPlayback) playAll();
          }
        } else if (visible) {
          visible = false;
          pauseAll();
        }
      });
    }, { threshold: 0.2 });
    io.observe(root);
  } else {
    visible = true;
    if (wantsPlayback) playAll();
  }

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", () => {
      if (reduceMotion.matches) {
        wantsPlayback = false;
        pauseAll();
        updatePlayLabel();
      }
    });
  }

  /* ---------- init ---------- */
  originVideo.muted = true;
  loopVideo.muted = true;
  bevVideo.muted = true;
  selectCase(caseIds[0], true);
  updatePlayLabel();
})();

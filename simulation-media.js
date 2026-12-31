const simulationFigure = document.querySelector("#simulation figure");
const simSequences = Array.from(simulationFigure.querySelectorAll("path[data-route]"), route => {
  const pulse = route.cloneNode(false);
  pulse.removeAttribute("marker-end");
  pulse.setAttribute("class", "loop-pulse");
  pulse.setAttribute("pathLength", "100");
  pulse.setAttribute("aria-hidden", "true");
  route.after(pulse);
  const target = simulationFigure.querySelector(`.flow-node[data-node="${route.dataset.target}"] .node-ring`);
  const tag = simulationFigure.querySelector(`.flow-tag[data-route="${route.dataset.route}"] .tag-ring`);
  return { pulse, target, tag };
});
const simMotion = matchMedia("(prefers-reduced-motion: reduce)");
let simVisible = false;

function simLoopKeyframes(index, count, frames) {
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

function stopSimulation() {
  for (const { pulse, target, tag } of simSequences) {
    for (const el of [pulse, target, tag]) {
      if (el) el.getAnimations().forEach(animation => animation.cancel());
    }
  }
}

function traceSimulation() {
  stopSimulation();
  if (!simVisible || document.hidden || simMotion.matches) return;
  const cycle = 4200;
  const count = simSequences.length;
  simSequences.forEach(({ pulse, target, tag }, index) => {
    pulse.animate(simLoopKeyframes(index, count, [
      { strokeDashoffset: "10", opacity: 0 },
      { strokeDashoffset: "0", opacity: 1, offset: 0.1 },
      { strokeDashoffset: "-90", opacity: 1, offset: 0.9 },
      { strokeDashoffset: "-100", opacity: 0 }
    ]), { duration: cycle, iterations: Infinity, easing: "linear" });
    if (tag) tag.animate(simLoopKeyframes(index, count, [
      { opacity: 0 }, { opacity: 1, offset: 0.22 },
      { opacity: 1, offset: 0.78 }, { opacity: 0 }
    ]), { duration: cycle, iterations: Infinity, easing: "linear" });
    if (target) target.animate(simLoopKeyframes(index, count, [
      { opacity: 0 }, { opacity: 1, offset: 0.3 },
      { opacity: 1, offset: 0.72 }, { opacity: 0 }
    ]), { duration: cycle, iterations: Infinity, easing: "linear" });
  });
}

simulationFigure.querySelector("button")?.addEventListener("click", traceSimulation);
new IntersectionObserver(([entry]) => {
  simVisible = entry.isIntersecting;
  traceSimulation();
}, { threshold: 0.35 }).observe(simulationFigure);
simMotion.addEventListener("change", traceSimulation);
document.addEventListener("visibilitychange", traceSimulation);

const signalCases = {
  "early-start": ["原版本在红灯期间提前起步。对照灯色与车辆开始移动的时刻。","The original version starts moving on red. Compare the signal with the first vehicle motion."],
  "turning-zone": ["原版本在待转区闯红灯。对照车辆驶出待转区时的信号相位。","The original version crosses on red from the turning area. Compare the signal phase as the vehicle leaves the area."],
  "vehicle-roll": ["原版本等灯时发生溜车。观察停车后车身相对标线和周围车辆的位置变化。","The original version rolls while waiting at the light. Compare its position against road markings and nearby vehicles after stopping."],
  "red-crossing": ["原场景出现闯红灯。对照车辆越过停止线时的灯色与两版行驶轨迹。","The original scene shows a red-light crossing. Compare the signal at the stop line and the two vehicle paths."]
};
const signalPanel = document.querySelector("#signals");
const signalFilm = signalPanel.querySelector("video");
const signalFilmLoop = signalPanel.querySelectorAll("video")[1];
const signalCaption = signalPanel.querySelector(".signal-caption");
const signalButtons = signalPanel.querySelectorAll("[data-signal-case]");
const signalLang = document.documentElement.lang === "en" ? 1 : 0;
let signalCase = "early-start";
signalCaption.textContent = signalCases[signalCase][signalLang];
function changeSignalFilm() {
  const playing = !signalFilm.paused;
  const root = "assets/signals/"+signalCase+"/";
  for (const [video, name] of [[signalFilm, "origin"], [signalFilmLoop, "loopsim"]]) {
    if (!video) continue;
    video.poster = root+name+".jpg";
    video.preload = "auto";
    video.src = root+name+".mp4";
  }
  signalFilm.onloadedmetadata = () => {
    if (signalFilmLoop && signalFilmLoop.readyState >= 1) signalFilmLoop.currentTime = signalFilm.currentTime;
    if (playing) {
      signalFilm.play().catch(()=>{});
      if (signalFilmLoop) signalFilmLoop.play().catch(()=>{});
    }
  };
  signalCaption.textContent = signalCases[signalCase][signalLang];
  for (const button of signalButtons) button.setAttribute("aria-pressed",String(button.dataset.signalCase===signalCase));
}
if (signalFilmLoop) {
  // The original film is the timeline master; the closed-loop film follows its play state and seeks.
  const followLoop = () => {
    if (signalFilmLoop.readyState >= 1 && Math.abs(signalFilmLoop.currentTime - signalFilm.currentTime) > .08) {
      signalFilmLoop.currentTime = signalFilm.currentTime;
    }
  };
  signalFilm.addEventListener("play", () => signalFilmLoop.play().catch(()=>{}));
  signalFilm.addEventListener("pause", () => { if (!signalFilm.ended) signalFilmLoop.pause(); });
  signalFilm.addEventListener("seeking", followLoop);
  signalFilm.addEventListener("seeked", followLoop);
}
for (const button of signalButtons) button.onclick = () => {
  if (button.dataset.signalCase === signalCase) return;
  signalCase = button.dataset.signalCase;
  changeSignalFilm();
};

function revealSignalDetails() {
  for (const box of signalPanel.querySelectorAll(".signal-focus")) {
    box.getAnimations().forEach(animation => animation.cancel());
    if (!simMotion.matches) {
      box.animate([
        {opacity:0, transform:"scale(1.08)"},
        {opacity:1, transform:"scale(1)", offset:.35},
        {opacity:0, transform:"scale(1)"}
      ], {duration:1050, easing:"ease-out"});
    }
  }
}
signalFilm.addEventListener("loadeddata",revealSignalDetails);
if (signalFilmLoop) signalFilmLoop.addEventListener("loadeddata",revealSignalDetails);
new IntersectionObserver(([entry],observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  revealSignalDetails();
  if (!simMotion.matches) {
    signalFilm.play().catch(() => {});
    if (signalFilmLoop) signalFilmLoop.play().catch(() => {});
  }
}, {threshold:.5}).observe(signalFilm);


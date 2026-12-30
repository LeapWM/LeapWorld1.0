const rec = document.querySelector(".recon");
const sceneChoice = rec.querySelector("select");
const frame = rec.querySelector("canvas");
const ctxRec = frame.getContext("2d");
const split = rec.querySelector("#rec-split");
const timeline = rec.querySelector("#rec-time");
const playButton = rec.querySelector("#rec-play");
const chinese = document.documentElement.lang.startsWith("zh");
const cameraNames = [
  ["FrontLeft","左前","Front left"], ["FrontWide","前广角","Front wide"],
  ["FrontNarrow","前窄角","Front narrow"], ["FrontRight","右前","Front right"],
  ["BackLeft","左后","Rear left"], ["Back","正后","Rear"], ["BackRight","右后","Rear right"]
];
let camera = null;
let wantsPlayback = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const wall = rec.querySelector(".rec-wall");
const overview = rec.querySelector(".rec-all");
const tileContexts = [];
function selectCamera(key) {
  if (camera === key) return;
  const tile = wall.querySelector(`[data-tile="${key || camera}"] canvas`);
  const source = camera ? frame : tile;
  const from = source.getBoundingClientRect();
  const ghost = document.createElement("canvas");
  if (!reduceMotion.matches && from.width) {
    ghost.width = source.width;
    ghost.height = source.height;
    ghost.getContext("2d").drawImage(source,0,0);
  }
  camera = key;
  loadPair(false);
  const destination = key ? frame : tile;
  if (!reduceMotion.matches && from.width) {
    const to = destination.getBoundingClientRect();
    ghost.className = "camera-flight";
    Object.assign(ghost.style,{left:from.left+"px",top:from.top+"px",width:from.width+"px",height:from.height+"px"});
    document.body.append(ghost);
    const flight = ghost.animate([{transform:"none"},{opacity:.1,transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(${to.width/from.width},${to.height/from.height})`}],{duration:320,easing:"cubic-bezier(.2,.75,.25,1)"});
    flight.onfinish = flight.oncancel = () => ghost.remove();
  }
}
let media;
function paintComparison() {
  if (!media || media.readyState < 2) return;
  if (!camera) {
    tileContexts.forEach((ctx,i) => {
      const {width,height} = ctx.canvas;
      // seven.mp4 is a 4x2 grid of LeapFM views (row stride 416 px, wide cameras 288 high).
      ctx.drawImage(media,(i%4)*512,Math.floor(i/4)*416,width,height,0,0,width,height);
    });
  } else {
  const w = frame.width, h = frame.height;
  const x = Math.round(w * split.value / 100);
  if (x) ctxRec.drawImage(media,0,0,x,h,0,0,x,h);
  if (w>x) ctxRec.drawImage(media,w+x,0,w-x,h,x,0,w-x,h);
  }
  timeline.value = media.currentTime;
  rec.querySelector("output").textContent = media.currentTime.toFixed(1)+" s";
}
function loadPair(reset) {
  const start = reset ? 0 : Number(timeline.value);
  wall.hidden = Boolean(camera);
  frame.parentElement.hidden = !camera;
  overview.setAttribute("aria-pressed",String(!camera));
  rec.classList.toggle("seven-view",!camera);
  if (media) {
    media.pause();
    media.removeAttribute("src");
    media.load();
  }
  const video = document.createElement("video");
  media = video;
  video.muted = video.playsInline = video.loop = true;
  const root = "assets/reconstruction/"+sceneChoice.value+"/";
  for (const button of rec.querySelectorAll("[data-camera]")) {
    button.setAttribute("aria-pressed",String(button.dataset.camera === camera));

  }
  for (const cone of rec.querySelectorAll("[data-cone]")) {
    cone.classList.toggle("selected", cone.dataset.cone === camera);
  }
  let firstPaint = true;
  ctxRec.clearRect(0,0,frame.width,frame.height);
  function updatePlay() {
    if (media !== video) return;
    playButton.textContent = video.paused ? (chinese?"播放":"Play") : (chinese?"暂停":"Pause");
  }
  updatePlay();
  video.onplay = video.onpause = updatePlay;
  video.onloadedmetadata = () => {
    if (media !== video) return;
    if (camera) { frame.width = video.videoWidth/2; frame.height = video.videoHeight; }
    timeline.max = Math.max(0,video.duration-.1).toFixed(1);
    video.currentTime = Math.min(start,Number(timeline.max));
    if (wantsPlayback && !rec.hidden) video.play().catch(updatePlay);
  };
  video.ontimeupdate = video.onloadeddata = video.onseeked = () => {
    if (media !== video || video.readyState < 2 || video.seeking) return;
    paintComparison();
    if (firstPaint && !reduceMotion.matches) {
      if (camera) frame.animate([{opacity:.4,transform:"scale(.98)"},{opacity:1,transform:"scale(1)"}],240);
      else [...wall.children].forEach((tile,i) => tile.animate([{opacity:.4,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],{duration:210,delay:i*28}));
    }
    firstPaint = false;
  };
  function nextFrame() {
    if (media !== video) return;
    paintComparison();
    video.requestVideoFrameCallback(nextFrame);
  }
  video.requestVideoFrameCallback?.(nextFrame);
  video.src = root+(camera || "seven")+".mp4";
  video.preload = "auto";
  video.load();
}
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const map = rec.querySelector(".rec-cams");
const cameraGeometry = [
  [55,120,-51,40], [100,102,0,92,43], [100,102,0,20,86], [145,120,51,40],
  [58,172,-130,48], [100,179,180,50], [142,172,130,48]
];
function conePath(x,y,angle,width,radius=42) {
  const point = a => {
    const radians = a * Math.PI / 180;
    return [x + radius*Math.sin(radians),y - radius*Math.cos(radians)].join(" ");
  };
  return `M ${x} ${y} L ${point(angle-width/2)} A ${radius} ${radius} 0 0 1 ${point(angle+width/2)} Z`;
}
map.insertAdjacentHTML("afterbegin", `<svg class="car-map" viewBox="0 0 200 280" aria-hidden="true">
  <g fill="none" stroke="#324c43" stroke-dasharray="2 5"><circle cx="100" cy="143" r="62"/><circle cx="100" cy="143" r="90"/></g>
  ${cameraNames.map(([key],i)=>`<path data-cone="${key}" d="${conePath(...cameraGeometry[i])}"/>`).join("")}
  <g fill="#344c44" stroke="#a9bdb1" stroke-width="1.4">
    <rect x="81" y="100" width="38" height="83" rx="13"/>
    <path fill="#10251f" d="M86 120 Q100 114 114 120 L111 132 H89 Z M90 156 H110 L114 168 Q100 173 86 168 Z"/>
    <path d="M85 134 V154 M115 134 V154" fill="none"/>
  </g></svg>`);
for (const [key,zh,en] of cameraNames) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.camera = key;
  b.textContent = chinese ? zh : en;
  rec.querySelector(".rec-cams").append(b);
  const tile = document.createElement("div");
  tile.dataset.tile = key;
  const canvas = document.createElement("canvas");
  // Tile backing store matches the seven.mp4 cell (512 px wide) for a sharp overview.
  canvas.width = 512;
  canvas.height = ["FrontWide","FrontNarrow"].includes(key) ? 288 : 416;
  tileContexts.push(canvas.getContext("2d"));
  const label = document.createElement("button");
  label.type = "button";
  label.textContent = b.textContent;
  tile.append(canvas,label);
  canvas.onclick = () => selectCamera(key);
  wall.append(tile);
  b.onclick = label.onclick = () => selectCamera(key);
  const cone = map.querySelector(`[data-cone="${key}"]`);
  cone.style.cursor = "pointer";
  cone.onclick = () => selectCamera(key);
  function highlight(active) {
    for (const el of [b,tile,cone]) el.classList.toggle("linked",active);
  }
  for (const el of [b,tile,cone]) {
    el.onpointerenter = el.onfocusin = () => highlight(true);
    el.onpointerleave = el.onfocusout = () => highlight(false);
  }
}
overview.onclick = () => selectCamera(null);
function openReconstruction() {
  if (!media) loadPair(true);
  else if (wantsPlayback) media.play().catch(()=>{});
}
sceneChoice.onchange = () => loadPair(true);
split.oninput = () => {
  rec.style.setProperty("--split",split.value+"%");
  paintComparison();
};
playButton.onclick = () => {
  wantsPlayback = media.paused;
  if (wantsPlayback) media.play().catch(()=>{});
  else media.pause();
};
timeline.oninput = () => { if (media.readyState) media.currentTime = Number(timeline.value); };

let hintFrame = 0;
let hintDone = false;
function stopHint() {
  hintDone = true;
  cancelAnimationFrame(hintFrame);
}
split.addEventListener("pointerdown",stopHint);
split.addEventListener("keydown",stopHint);
new IntersectionObserver(([entry],observer) => {
  if (!entry.isIntersecting || hintDone || !media || media.readyState < 2) return;
  hintDone = true;
  observer.disconnect();
  if (reduceMotion.matches) return;
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1,(now-start)/800);
    split.value = Math.round(50+10*(1-t)**2);
    split.oninput();
    if (t<1) hintFrame=requestAnimationFrame(tick);
  }
  hintFrame=requestAnimationFrame(tick);
}, {threshold:.35}).observe(frame);


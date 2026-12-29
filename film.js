(() => {
  const hero = document.querySelector(".cover");
  const canvas = document.querySelector("#drive-film");
  const ctx = canvas.getContext("2d");
  const threeCanvas = document.querySelector("#drive-film-3d");
  const video = document.querySelector("#drive-video");
  const control = document.querySelector("#film-play");
  const caption = document.querySelector("#film-caption");
  const strip = document.querySelector(".film-strip");
  const chapters = Array.from(document.querySelectorAll("[data-shot]"));
  const openButton = document.querySelector("#film-open");
  const fullDialog = document.querySelector("#film-dialog");
  const fullVideo = fullDialog?.querySelector("video");
  const closeButton = document.querySelector("#film-dialog-close");
  const config = window.leapworld.heroFilm;
  const stills = ["hero", "cloud", "splats"].map(name => {
    const image = new Image();
    image.src = "assets/" + name + ".jpg";
    return image;
  });
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = true, visible = true, current = 0, last = 0, frame = 0;
  let useVideo = Boolean(config.src);
  let hero3d = null;
  const duration = 14;
  const stageTimes = [0, 4.4, 9.4];
  const isZh = /^zh/i.test(document.documentElement.lang || "");
  const stageCaptions = isZh
    ? ["原始观测 · 记录道路", "三维重建 · 点云与高斯", "新视角渲染 · 沿新轨迹"]
    : ["Observation · recorded road", "3D reconstruction · points & Gaussians", "Novel view · new trajectory"];
  function smooth(value) {
    const x = Math.max(0, Math.min(1, value));
    return x*x*(3-2*x);
  }
  // Paint in depth bands. A larger lateral offset near the road gives the
  // storyboard parallax while preserving image alignment between representations.
  function paintLayer(image, time, alpha, options = {}) {
    if (!image.complete || !image.naturalWidth || alpha <= 0) return;
    const { blend = "source-over", driftScale = 1, zoom = 0 } = options;
    const w = canvas.width, h = canvas.height;
    const iw = image.naturalWidth, ih = image.naturalHeight;
    const drift = smooth((time-5.5)/7) * (1-smooth((time-12.6)/1.3)) * driftScale;
    const scale = Math.max(w/iw,h/ih)*(1.07+zoom+0.05*Math.sin(Math.PI*time/duration));
    const W = iw*scale, H = ih*scale;
    const x = (w-W)*(w/h < 1 ? .68 : .5);
    const y = (h-H)*.59;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = blend;
    const rows = 60;
    for (let row=0; row<rows; row++) {
      const v = row/rows;
      const depth = .16 + Math.max(0,v-.5)*3.2;
      const shift = drift*depth*w*.039;
      const top = Math.round(y+H*v), bottom = Math.round(y+H*(row+1)/rows);
      ctx.drawImage(image,0,ih*v,iw,ih/rows,x+shift,top,W,bottom-top);
    }
    ctx.restore();
  }
  function paintSweep(time, start, span, strength, color) {
    const progress = (time-start)/span;
    if (!ctx || progress <= 0 || progress >= 1 || strength <= 0) return;
    const x = canvas.width * (.1 + .8*smooth(progress));
    const band = Math.max(60, canvas.width*.09);
    const gradient = ctx.createLinearGradient(x-band,0,x+band,0);
    gradient.addColorStop(0,"rgba(0,0,0,0)");
    gradient.addColorStop(.5,color);
    gradient.addColorStop(1,"rgba(0,0,0,0)");
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.globalAlpha = strength * Math.sin(Math.PI*progress);
    ctx.fillStyle = gradient;
    ctx.fillRect(x-band,0,band*2,canvas.height);
    ctx.restore();
  }
  function render() {
    const t = useVideo ? video.currentTime : current;
    const starts = useVideo && Array.isArray(config.starts) ? config.starts : stageTimes;
    const shot = starts.reduce((n,s,i)=>t>=s ? i : n,0);
    chapters.forEach((b,i)=>b.setAttribute("aria-pressed", String(i===shot)));
    control.textContent = translate(playing ? "暂停动画" : "播放动画");
    const total = useVideo && Number.isFinite(video.duration) && video.duration > 0 ? video.duration : duration;
    if (strip) strip.style.setProperty("--film-progress", Math.max(0, Math.min(1, t / total || 0)).toFixed(4));
    if (!useVideo && caption) {
      const text = stageCaptions[shot] || "";
      if (caption.textContent !== text) caption.textContent = text;
    }
    if (useVideo) return;
    if (hero3d) {
      hero3d.render(t, duration);
      return;
    }
    if (!ctx) return;
    paintLayer(stills[0],t,1);
    const cloud = smooth((t-3.1)/1.5)*(1-smooth((t-6.9)/1.35));
    const splat = smooth((t-5.7)/1.5)*(1-smooth((t-10.3)/1.5));
    const dim = Math.max(cloud,splat)*.28;
    if (dim > 0) {
      ctx.save();
      ctx.globalAlpha = dim;
      ctx.fillStyle = "#03100c";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.restore();
    }
    if (cloud > 0) paintLayer(stills[1],t,cloud*.9,{blend:"screen",driftScale:.85,zoom:.02});
    if (splat > 0) paintLayer(stills[2],t,splat,{blend:"screen",driftScale:1.15,zoom:.045});
    paintSweep(t,3.2,1.8,cloud,"rgba(196,243,107,.16)");
    paintSweep(t,5.8,1.8,splat,"rgba(123,224,214,.18)");
  }
  function tick(now) {
    if (!last) last=now;
    if (now-last>=32) {
      if (!useVideo) current=(current+(now-last)/1000)%duration;
      last=now;
      render();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    render();
    const run=playing && visible && !document.hidden;
    if (useVideo) {
      if (run) video.play().catch(()=>{ if(video.paused){playing=false; render();} });
      else video.pause();
    }
    if (run) frame=requestAnimationFrame(tick);
  }
  new ResizeObserver(()=>{
    const scale=Math.min(1.45,devicePixelRatio,1600/hero.clientWidth);
    canvas.width=Math.round(hero.clientWidth*scale);
    canvas.height=Math.round(hero.clientHeight*scale);
    render();
  }).observe(hero);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(hero);
  document.addEventListener("visibilitychange",sync);
  motion.addEventListener("change",()=>{if(motion.matches) playing=true;sync();});
  control.onclick=()=>{playing=!playing;sync();};
  let resumeAfterDialog = false;
  if (fullDialog && openButton) {
    const closeFull = () => {
      fullVideo?.pause();
      if (fullDialog.open) fullDialog.close();
    };
    openButton.addEventListener("click", () => {
      resumeAfterDialog = playing && !video.paused;
      if (resumeAfterDialog) { playing = false; sync(); }
      if (typeof fullDialog.showModal === "function") {
        fullDialog.showModal();
        fullVideo?.play().catch(() => {});
      } else {
        window.open(fullVideo?.currentSrc || "kepler-promo-v20.mp4", "_blank");
      }
    });
    closeButton?.addEventListener("click", closeFull);
    fullDialog.addEventListener("click", event => { if (event.target === fullDialog) closeFull(); });
    fullDialog.addEventListener("close", () => {
      fullVideo?.pause();
      if (resumeAfterDialog) { resumeAfterDialog = false; playing = true; sync(); }
    });
  }
  chapters.forEach((button,i)=>button.onclick=()=>{
    if(useVideo) video.currentTime=config.starts[i];
    else current=[.4,4.8,9.8][i];
    sync();
  });
  stills.forEach(img=>img.addEventListener("load",render));
  if (!useVideo && threeCanvas) {
    import("./hero-three.js").then(async ({ createHeroScene }) => {
      if (useVideo) return;
      const api = await createHeroScene(threeCanvas, stills[0]);
      if (useVideo) { api.dispose?.(); return; }
      hero3d = api;
      hero.classList.add("has-3d");
      render();
    }).catch(() => {
      hero.classList.remove("has-3d");
    });
  }
  if(useVideo){
    hero.classList.add("has-video");
    video.hidden=false;
    if (!video.getAttribute("poster")) video.poster = "assets/hero-film-poster.jpg";
    video.src=config.src;
    video.loop=true;
    video.addEventListener("ended", () => {
      if (!playing || !useVideo) return;
      video.currentTime = 0;
      video.play().catch(() => {});
    });
    caption.textContent=translate(config.caption);
    video.addEventListener("loadedmetadata",sync);
    video.addEventListener("error",()=>{
      useVideo=false;
      hero.classList.remove("has-video");
      video.hidden=true;
      caption.textContent=translate("视频暂不可用 · 单图模拟");
      sync();
    });
  }
  sync();
})();


const { reportUrl } = window.leapworld;
const reportLink = document.querySelector("#report-link");
if (reportLink && reportUrl && reportLink.tagName === "A") reportLink.href = reportUrl;

// Weather comparison grid: rows are recorded cases, columns are weather conditions.
const weatherGridConfig = window.leapworld?.weatherGrid;

function weatherCopy() {
  const zh = document.documentElement.lang.startsWith("zh");
  return zh ? {
    case: "场景", original: "原始", sunny: "晴天", rain: "雨天", fog: "雾天", snow: "雪天"
  } : {
    case: "Case", original: "Original", sunny: "Sunny", rain: "Rain", fog: "Fog", snow: "Snow"
  };
}

function buildWeatherGrid() {
  const grid = document.querySelector("#weather-grid");
  if (!grid || !weatherGridConfig || grid.childElementCount) return;
  const labels = weatherCopy();
  const table = document.createElement("table");
  table.className = "weather-table";
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  const corner = document.createElement("th");
  corner.scope = "col";
  corner.className = "weather-corner";
  corner.textContent = labels.case;
  headRow.append(corner);
  for (const column of weatherGridConfig.columns) {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = labels[column] ?? column;
    headRow.append(th);
  }
  thead.append(headRow);
  table.append(thead);

  const tbody = document.createElement("tbody");
  weatherGridConfig.cases.forEach((caseId, caseIndex) => {
    const row = document.createElement("tr");
    const rowHead = document.createElement("th");
    rowHead.scope = "row";
    rowHead.className = "weather-case";
    const number = document.createElement("span");
    number.textContent = String(caseIndex + 1).padStart(2, "0");
    rowHead.append(number);
    row.append(rowHead);

    for (const column of weatherGridConfig.columns) {
      const td = document.createElement("td");
      const poster = `${weatherGridConfig.base}/${caseId}/${column}.jpg?v=20261231r`;
      const src = `${weatherGridConfig.base}/${caseId}/${column}.mp4?v=20261231r`;
      const tile = document.createElement("div");
      tile.className = "weather-tile";
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "none";
      video.poster = poster;
      video.dataset.src = src;
      video.setAttribute("aria-hidden", "true");
      video.tabIndex = -1;
      tile.append(video);
      td.append(tile);
      row.append(td);
    }
    tbody.append(row);
  });
  table.append(tbody);
  grid.append(table);

  // Reuse one inline player on narrow screens instead of decoding the full grid.
  const compact = matchMedia("(max-width: 980px)");
  const mobile = document.createElement("div");
  mobile.className = "weather-mobile";
  const scene = document.createElement("select");
  scene.setAttribute("aria-label", labels.case);
  weatherGridConfig.cases.forEach((id, i) => scene.add(new Option(labels.case + " " + String(i + 1).padStart(2, "0"), id)));
  const options = document.createElement("div");
  const player = document.createElement("video");
  player.controls = player.loop = player.muted = player.playsInline = true;
  player.preload = "none";
  mobile.append(scene, options, player);
  grid.append(mobile);
  let column = 0;
  let visible = false;
  function update() {
    const tile = tbody.rows[scene.selectedIndex].cells[column + 1].querySelector("video");
    player.poster = tile.poster;
    player.setAttribute("aria-label", scene.selectedOptions[0].text + " · " + labels[weatherGridConfig.columns[column]]);
    Array.from(options.children).forEach((button, i) => button.setAttribute("aria-pressed", String(i === column)));
    if (compact.matches && visible) {
      player.src = tile.dataset.src;
      player.play().catch(() => {});
    }
  }
  weatherGridConfig.columns.forEach((key, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = labels[key];
    button.onclick = () => { column = i; update(); };
    options.append(button);
  });
  scene.onchange = update;
  function layout() {
    table.hidden = compact.matches;
    mobile.hidden = !compact.matches;
    player.pause();
    if (compact.matches) update();
    else if (player.hasAttribute("src")) {
      player.removeAttribute("src");
      player.load();
    }
  }
  compact.addEventListener("change", layout);
  layout();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target;
      if (video === player) {
        visible = entry.isIntersecting;
        if (visible && compact.matches) update();
        else player.pause();
      } else if (entry.isIntersecting && !compact.matches) {
        if (!video.hasAttribute("src")) video.src = video.dataset.src;
        video.play().catch(() => {});
      } else video.pause();
    }
  });
  grid.querySelectorAll("video").forEach(video => observer.observe(video));
}

// Feedforward point-cloud mapping clips: featured player with a thumbnail strip.
const mappingConfig = window.leapworld?.mappingClips;
function buildMappingGrid() {
  const list = document.querySelector("#mapping-list");
  const player = document.querySelector("#mapping-video");
  const label = document.querySelector("#mapping-label");
  if (!list || !player || !mappingConfig || list.childElementCount) return;
  const zh = document.documentElement.lang.startsWith("zh");
  const pad = number => String(number).padStart(2, "0");

  const selectCase = (index, autoplay = true) => {
    const caseId = mappingConfig.cases[index];
    player.poster = `${mappingConfig.base}/${caseId}.jpg`;
    player.src = `${mappingConfig.base}/${caseId}.mp4`;
    player.defaultPlaybackRate = 3;
    player.playbackRate = 3;
    player.load();
    const caseName = `${zh ? "场景" : "Case"} ${pad(index + 1)}`;
    if (label) label.textContent = caseName;
    player.setAttribute("aria-label", `${caseName} ${zh ? "点云建图" : "point-cloud mapping"}`);
    list.querySelectorAll("button").forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    if (autoplay) player.play().catch(() => {});
  };

  mappingConfig.cases.forEach((caseId, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    const thumb = document.createElement("img");
    thumb.src = `${mappingConfig.base}/${caseId}.jpg`;
    thumb.alt = "";
    const text = document.createElement("span");
    text.innerHTML = `<b>${pad(index + 1)}</b><code>${zh ? "场景" : "Case"}</code>`;
    button.append(thumb, text);
    button.addEventListener("click", () => selectCase(index));
    list.append(button);
  });

  selectCase(0, false);
  const target = document.querySelector(".mapping") || player;
  const start = () => {
    player.defaultPlaybackRate = 3;
    player.playbackRate = 3;
    player.play().catch(() => {});
  };
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        start();
      }
    }, { threshold: 0.05 });
    observer.observe(target);
  } else {
    start();
  }
}

buildMappingGrid();
buildWeatherGrid();

if (typeof openReconstruction === "function") openReconstruction();


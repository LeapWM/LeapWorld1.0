// Set reportUrl to the approved report URL. Video entries accept local asset paths or HTTPS URLs.
window.leapworld = {
  reportUrl: "",
  demos: {
    reconstruction: {
      mode: "SCENE RECONSTRUCTION",
      title: "从驾驶记录重建场景",
      detail: "计划展示同一段道路的原始观测、分组件高斯重建及新视角渲染。",
      watch: "关注道路几何、动态参与者与遮挡区域的细节。",
      video: "", poster: "", captions: ""
    },
    weather: {
      mode: "WEATHER CONTROL",
      title: "让天气条件可编辑",
      detail: "展示同一场景下的多种天气变化，包括原始、晴天、雨天、雾天与雪天。",
      watch: "关注天气变化与道路几何、车辆位置之间的对应关系。",
      video: "", poster: "", captions: ""
    },
    closedloop: {
      mode: "CLOSED-LOOP DRIVING",
      title: "让道路响应驾驶决策",
      detail: "计划展示交通信号或 ETC 闸机变化后，策略动作如何更新仿真状态与相机观测。",
      watch: "关注车辆动作、环境状态和相机画面在事件发生时的同步。",
      video: "", poster: "", captions: ""
    }
  }
};

Object.assign(window.leapworld.demos.closedloop, {
  title: "闸机抬起时，车辆何时可以通过？",
  detail: "预留同一次 ETC 接近过程的对照片段，比较授权时刻变化后的闸杆、净空与停车位置。",
  watch: "闸杆开始抬起与车辆获得足够净空是两个时刻。"
});
window.leapworld.demos.signal = {
  mode:"TRAFFIC SIGNAL INTERVENTION", title:"同一路口，改变信号相位",
  detail:"预留信号灯相位干预视频，对照各相机中的灯色、停止线位置与自车越线时刻。",
  watch:"观察车辆越过停止线时，画面灯色与该车道的通行规则是否对应。",
  video:"", poster:"", captions:""
};

// Set src to the final continuous film. starts contains three stage times in seconds.
window.leapworld.heroFilm = { src: "kepler-promo-v20.mp4", starts: [0, 5.8, 15.1], caption: "真实采集 · 点云与高斯 · 驾驶视角" };

// Weather comparison grid: each row is a recorded case, each column a weather condition.
window.leapworld.weatherGrid = {
  base: "assets/weather",
  columns: ["original", "sunny", "rain", "fog", "snow"],
  cases: [
    "bag_11314750",
    "bag_12114405",
    "bag_15295413",
    "bag_15295824",
    "bag_18224951",
    "bag_18227035",
    "csv_135196",
    "csv_135198",
    "csv_1716324",
    "csv_1716325",
    "csv_1716346",
    "csv_1782038"
  ]
};
// Feedforward point-cloud mapping clips shown under Demonstrations.
window.leapworld.mappingClips = {
  base: "assets/mapping",
  cases: ["50861406", "43725589", "46312719", "46528972", "46772863"]
};

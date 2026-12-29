const translations = {
  "暂停动画": "Pause film",
  "从驾驶记录重建场景": "Reconstructing a recorded street",
  "计划展示同一段道路的原始观测、分组件高斯重建及新视角渲染。": "The planned sequence compares recorded observations, a component-wise Gaussian reconstruction and renders from new viewpoints.",
  "关注道路几何、动态参与者与遮挡区域的细节。": "Inspect the road geometry, moving actors and newly visible surfaces.",
  "在新位置查询同一个场景": "Query the same street from a new pose",
  "分组件高斯重建流程": "Component-wise Gaussian reconstruction",
  "标定相机、稀疏激光雷达和车辆位姿共同确定尺度。LeapRec 融合相邻帧深度，反投影得到静态点云，再在每个场景中拟合可编辑资产。": "Calibrated cameras, sparse LiDAR and vehicle poses establish metric scale. LeapRec fuses depth across neighboring frames, back-projects it into a static point cloud and fits editable assets for each scene.",
  "分组件表示": "Scene components",
  "分别处理背景、路面、天空、刚体、可变形参与者与阴影。": "Background, road, sky, rigid actors, deformable actors and shadows are represented separately.",
  "逐场景拟合": "Per-scene fitting",
  "先稳定静态结构，再拟合参与者，最后联合优化。": "Fit the static structure first, then the actors, before refining all components together.",
  "目标视角输出": "Target-view references",
  "在给定相机位姿和时刻渲染 RGB 与几何参考，供 LeapFM 使用。": "Render RGB and geometric references for LeapFM at a specified camera pose and time.",
  "让七个镜头共享场景变化": "Keep seven cameras in agreement",
  "LeapFM 多视角训练与双条件通路": "Multi-view training and the two conditioning pathways",
  "在 Wan2.1-5B 视频扩散骨干上，极线注意力在相邻视角之间交换特征，相机射线编码提供几何条件。模型支持文本生成、图像引导和历史视频续写。": "LeapFM builds on Wan2.1-5B. Epipolar attention exchanges information across camera views, while encoded viewing rays supply geometry. It supports text-to-video, image-guided synthesis and continuation from a video history.",
  "三阶段预训练": "Progressive pretraining",
  "先以约 480p、13 帧学习跨视角对应，再用 81 帧学习续写，最后以约 720p、49 帧细化远处小目标。": "Learn cross-view correspondence on 13 frames at roughly 480p, extend continuation to 81 frames, then refine small details on 49-frame windows at roughly 720p.",
  "外观与布局控制": "Appearance and layout",
  "冻结骨干，引入视觉参考、有效掩码及六维天气条件；另一通路编码参与者框、地图和信号状态。": "A frozen backbone receives visual references, validity masks and six weather variables. A second pathway encodes actor boxes, maps and signal states.",
  "少步生成": "Few-step sampling",
  "通过分布匹配蒸馏训练四步采样学生模型，端到端响应还包含渲染、编码与解码。": "Distribution-matching distillation trains a four-step student. End-to-end latency also includes rendering, encoding and decoding.",
  "让动作决定下一帧观测": "Let the action determine the next observation",
  "LeapSim 闭环观测生成设计": "Closed-loop observation generation",
  "闭环设计把策略、车辆动力学和生成器接到同一场景状态。策略提出加速度和转向，运动学自行车模型推进自车，更新后的相机位姿决定下一组参考。": "The simulation design connects the policy, vehicle dynamics and generator through one scene state. A kinematic bicycle model applies acceleration and steering. Updated camera poses determine the next visual references.",
  "同步条件": "Synchronized conditions",
  "同一时刻的车辆、信号灯、闸机和环境状态驱动七个视角与事件判定。": "Vehicle, signal, gate and environmental states at one timestamp govern all seven views and event checks.",
  "因果历史": "Causal history",
  "只有对应动作已执行的帧进入历史。策略改变指令时，基于旧指令的剩余帧被丢弃。": "Only frames corresponding to executed actions enter the history. A changed command discards unused frames generated for the previous command.",
  "可重复分支": "Repeatable branches",
  "保存状态、控制器计时、随机种子与已接受历史，从同一起点比较干预。完整策略闭环与事件同步仍需系统验证。": "Save state, controller timers, seeds and accepted history to compare interventions from the same starting point. Full policy integration and event synchronization still require system-level validation.",
  "系统总览": "System architecture",
  "数据构建与质量筛选": "Dataset construction and quality control",
  "让天气条件可编辑": "Editing weather",
  "展示同一场景下的多种天气变化，包括原始、晴天、雨天、雾天与雪天。": "Compare one scene across original, sunny, rainy, foggy and snowy conditions.",
  "关注天气变化与道路几何、车辆位置之间的对应关系。": "Inspect how weather changes align with road geometry and vehicle positions.",
  "让道路响应驾驶决策": "Driving decisions in the loop",
  "计划展示交通信号或 ETC 闸机变化后，策略动作如何更新仿真状态与相机观测。": "The planned sequence follows the simulation state and camera observations after a signal or toll-gate intervention.",
  "关注车辆动作、环境状态和相机画面在事件发生时的同步。": "Check the timing of vehicle motion, environmental changes and visible events.",
  "闸机抬起时，车辆何时可以通过？": "When is there clearance to pass?",
  "预留同一次 ETC 接近过程的对照片段，比较授权时刻变化后的闸杆、净空与停车位置。": "Matched approaches to a toll gate will compare gate motion, clearance and stopping position as authorization timing changes.",
  "闸杆开始抬起与车辆获得足够净空是两个时刻。": "Compare the instant the arm starts rising with the instant the vehicle can clear it.",
  "同一路口，改变信号相位": "One intersection, different signal phases",
  "预留信号灯相位干预视频，对照各相机中的灯色、停止线位置与自车越线时刻。": "A planned phase intervention compares the visible signal in each camera, the stop line and the vehicle crossing time.",
  "观察车辆越过停止线时，画面灯色与该车道的通行规则是否对应。": "At the crossing, compare the observed signal color with the rule governing that lane.",
  "驾驶场景重建与渲染": "Driving scene reconstruction and rendering",
  "真实采集 · 点云与高斯 · 驾驶视角": "Real capture · points and Gaussians · driving view",
  "中文": "Chinese",
  "阅读技术报告": "Read the report",
  "播放动画": "Play film",
  "视频暂不可用 · 单图模拟": "Video unavailable · Single-image simulation",
  "放大技术图": "Enlarge diagram",
  "技术报告示意图": "Report illustration"
};
const translate = text => document.documentElement.lang === "en" ? (translations[text] ?? text) : text;

// Carry the current section and open panels across the two static editions.
document.addEventListener("DOMContentLoaded", () => {
  const sections = [...document.querySelectorAll("main > section")];
  const panels = [...document.querySelectorAll("main details")];
  const switcher = document.querySelector("#switch-language");
  switcher.addEventListener("click", () => {
    const section = sections.filter(el => el.getBoundingClientRect().top <= 120).pop() || sections[0];
    const box = section.getBoundingClientRect();
    const target = new URL(switcher.href);
    target.searchParams.set("section",section.id || "intro");
    target.searchParams.set("offset",Math.max(0,-box.top/box.height).toFixed(4));
    const moduleButton = document.querySelector('[data-module][aria-pressed="true"]');
    if (moduleButton) target.searchParams.set("module", moduleButton.dataset.module);
    const demoButton = document.querySelector('[data-demo][aria-pressed="true"]');
    if (demoButton) target.searchParams.set("demo", demoButton.dataset.demo);
    target.searchParams.set("open",panels.map(p=>p.open ? "1":"0").join(""));
    switcher.href=target;
  });
  const params=new URLSearchParams(location.search);
  if (!params.has("section")) return;
  for(const name of ["module","demo"]) {
    const button=[...document.querySelectorAll("[data-"+name+"]")].find(el=>el.dataset[name]===params.get(name));
    button?.click();
  }
  panels.forEach((panel,i)=>{panel.open=params.get("open")?.[i]==="1";});
  const section=sections.find(el=>el.id===params.get("section"))||sections[0];
  const offset=Math.min(1,Math.max(0,Number(params.get("offset"))||0));
  function restore() {
    window.scrollTo({top:section.getBoundingClientRect().top+scrollY+section.offsetHeight*offset,behavior:"instant"});
  }
  if(params.get("section")!=="intro" || offset>0) window.addEventListener("load",restore,{once:true});
});


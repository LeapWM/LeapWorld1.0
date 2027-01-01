const translations = {
  "暂停动画": "Pause film",
  "播放动画": "Play film",
  "视频暂不可用 · 单图模拟": "Video unavailable · Single-image simulation",
  "真实采集 · 点云与高斯 · 驾驶视角": "Real capture · points and Gaussians · driving view",
  "放大技术图": "Enlarge diagram",
  "技术报告示意图": "Report illustration",
  "动作与观测闭环": "Action and observation in LeapWorld",
  "从源片段到训练样本": "From source clips to training samples",

  "在新位置查询同一个场景": "Query the same street from a new pose",
  "LeapRec 场景拟合与渲染": "LeapRec scene fitting and rendering",
  "标定相机、稀疏激光雷达和车辆位姿共同确定尺度。LeapRec 融合相邻帧深度（前后各 5 帧，约需 0.5 s 前瞻），反投影得到静态点云，再为每个场景拟合六类可编辑组件。": "Calibrated cameras, sparse LiDAR and vehicle poses establish metric scale. LeapRec fuses depth across neighboring frames (five before and five after, about 0.5 s of lookahead), back-projects it into a static point cloud and fits six editable components for each scene.",
  "分组件表示": "Scene components",
  "背景、路面、刚体、可变形参与者、阴影与天穹六类组件分别建模。参与者与其阴影拥有独立位姿，移动目标时道路几何保持不变。": "Background, road, rigid actors, deformable actors, shadows and a sky cubemap are modeled separately. Actors and their shadows have their own poses, so moving an actor leaves the road geometry in place.",
  "三阶段逐场景拟合": "Per-scene fitting in three stages",
  "先优化背景与天穹（第 1–70 轮），再拟合路面、参与者与阴影（71–210 轮），最后联合细化（211–250 轮）。渲染分辨率另按轮次调整，第 1–7 轮为原始宽高的 1/8，第 8–21 轮为 1/4，第 22–250 轮为 1/2。": "Fit background and sky first (epochs 1–70), then road, actors and shadows (71–210), before joint refinement (211–250). On a separate schedule, render width and height increase from 1/8 of the sensor dimensions (epochs 1–7) to 1/4 (8–21) and 1/2 (22–250).",
  "目标视角输出": "Target-view references",
  "在给定相机位姿和时刻渲染 RGB 参考与支撑掩码，供 LeapFM 使用。": "Render an RGB reference and a support mask for LeapFM at a specified camera pose and time.",

  "让七个镜头共享场景变化": "Keep seven cameras in agreement",
  "LeapFM 训练：三阶段预训练与适配器后训练": "LeapFM training: three-stage pretraining and adapter post-training",
  "LeapFM 以 Wan2.2-TI2V-5B 为视频扩散骨干，在 10 Hz 同步七路相机序列上训练。4D 旋转位置编码刻画 (t, h, w, v)，Plücker 射线经 FiLM 提供相机几何，门控极线注意力在各视角之间交换特征。": "LeapFM builds on the Wan2.2-TI2V-5B video diffusion backbone and trains on synchronized seven-camera sequences at 10 Hz. 4D rotary embeddings index (t, h, w, v), Plücker ray coordinates enter through FiLM, and a gated epipolar attention layer exchanges features across views.",
  "三阶段预训练": "Progressive pretraining",
  "由 13 帧 / 480p / 1.2 s 的跨视角对齐，到 81 帧 / 480p / 8.0 s 的视频续写，再到 49 帧 / 720p / 4.8 s 的细节细化。": "Pre-training moves from 13-frame cross-view alignment at 480p (1.2 s), to 81-frame video continuation at 480p (8.0 s), to 49-frame detail refinement at 720p (4.8 s).",
  "外观与布局控制": "Appearance and layout control",
  "冻结骨干，只训练适配器。外观通路接收渲染参考、支撑掩码与六维天气（云、雾、雨、雪、积水、积雪）；布局通路将 3D 框、地图与信号相位投影到各视角，并逐块参与注意力。控制可独立关闭。": "The backbone stays frozen and only adapters are trained. The appearance pathway takes the rendered reference, support mask and six weather variables (cloud, fog, rain, snow, puddle, snow cover). The layout pathway projects 3D boxes, maps and signal phases into each view and joins every transformer block's attention. Each control can be dropped independently.",
  "少步生成": "Few-step sampling",
  "分布匹配蒸馏训练四步采样学生模型；教师每段需 50 个采样步、100 次去噪调用，学生仅需 4 次，并保留参考、天气与布局条件。": "Distribution-matching distillation trains a four-step student. The teacher needs 50 sampling steps and 100 denoiser calls per segment; the student uses four calls while keeping the reference, weather and layout inputs.",

  "让动作决定下一帧观测": "Let the action determine the next observation",
  "LeapSim 闭环观测生成与重调度": "Closed-loop observation generation and rescheduling",
  "LeapSim 把策略、车辆动力学与生成器接到同一个场景状态：策略给出加速度与转向，运动学自行车模型每 100 ms 推进自车，更新后的相机位姿决定下一组参考与布局。": "LeapSim connects the policy, vehicle dynamics and generator through one scene state. The policy supplies acceleration and steering, a kinematic bicycle model advances the ego vehicle every 100 ms, and the updated camera poses determine the next references and layout.",
  "同步条件": "Synchronized conditions",
  "同一时刻的自车、参与者、信号灯、闸机与环境状态驱动七路观测与事件判定，包括越线、净空与碰撞。": "Ego, actor, signal, gate and environmental states at one timestamp drive all seven views and the event checks for crossings, clearance and collisions.",
  "因果历史": "Causal history",
  "只有对应动作已执行的帧进入历史。策略改变指令时，未使用的预测帧被丢弃，并从改变时刻重新生成。": "Only frames corresponding to executed actions enter the history. When the policy changes its command, unused predicted frames are discarded and generation restarts from that moment.",
  "三种重现方式": "Three ways to revisit a scene",
  "回放（记录位姿与事件）、脚本干预（改变轨迹、目标或事件时序）与策略交互（执行动作决定下一位姿）共用同一重建场景。": "Replay with recorded poses and events, scripted interventions that change a trajectory, object or event schedule, and policy interaction in which the executed action determines the next pose all share the same reconstructed scene."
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
    target.searchParams.set("open",panels.map(p=>p.open ? "1":"0").join(""));
    switcher.href=target;
  });
  const params=new URLSearchParams(location.search);
  if (!params.has("section")) return;
  const module=[...document.querySelectorAll("[data-module]")].find(el=>el.dataset.module===params.get("module"));
  module?.click();
  panels.forEach((panel,i)=>{panel.open=params.get("open")?.[i]==="1";});
  const section=sections.find(el=>el.id===params.get("section"))||sections[0];
  const offset=Math.min(1,Math.max(0,Number(params.get("offset"))||0));
  function restore() {
    window.scrollTo({top:section.getBoundingClientRect().top+scrollY+section.offsetHeight*offset,behavior:"instant"});
  }
  if(params.get("section")!=="intro" || offset>0) window.addEventListener("load",restore,{once:true});
});

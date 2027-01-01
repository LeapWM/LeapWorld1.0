const modules = {
  rec: {
    heading: "在新位置查询同一个场景", figure: "LeapRec 场景拟合与渲染",
    body: "标定相机、稀疏激光雷达和车辆位姿共同确定尺度。LeapRec 融合相邻帧深度（前后各 5 帧，约需 0.5 s 前瞻），反投影得到静态点云，再为每个场景拟合六类可编辑组件。",
    steps: [["分组件表示","背景、路面、刚体、可变形参与者、阴影与天穹六类组件分别建模。参与者与其阴影拥有独立位姿，移动目标时道路几何保持不变。"],["三阶段逐场景拟合","先优化背景与天穹（第 1–70 轮），再拟合路面、参与者与阴影（71–210 轮），最后联合细化（211–250 轮）。渲染分辨率另按轮次调整，第 1–7 轮为原始宽高的 1/8，第 8–21 轮为 1/4，第 22–250 轮为 1/2。"],["目标视角输出","在给定相机位姿和时刻渲染 RGB 参考与支撑掩码，供 LeapFM 使用。"]]
  },
  fm: {
    heading: "让七个镜头共享场景变化", figure: "LeapFM 训练：三阶段预训练与适配器后训练",
    body: "LeapFM 以 Wan2.2-TI2V-5B 为视频扩散骨干，在 10 Hz 同步七路相机序列上训练。4D 旋转位置编码刻画 (t, h, w, v)，Plücker 射线经 FiLM 提供相机几何，门控极线注意力在各视角之间交换特征。",
    steps: [["三阶段预训练","由 13 帧 / 480p / 1.2 s 的跨视角对齐，到 81 帧 / 480p / 8.0 s 的视频续写，再到 49 帧 / 720p / 4.8 s 的细节细化。"],["外观与布局控制","冻结骨干，只训练适配器。外观通路接收渲染参考、支撑掩码与六维天气（云、雾、雨、雪、积水、积雪）；布局通路将 3D 框、地图与信号相位投影到各视角，并逐块参与注意力。控制可独立关闭。"],["少步生成","分布匹配蒸馏训练四步采样学生模型；教师每段需 50 个采样步、100 次去噪调用，学生仅需 4 次，并保留参考、天气与布局条件。"]]
  },
  sim: {
    heading: "让动作决定下一帧观测", figure: "LeapSim 闭环观测生成与重调度",
    body: "LeapSim 把策略、车辆动力学与生成器接到同一个场景状态：策略给出加速度与转向，运动学自行车模型每 100 ms 推进自车，更新后的相机位姿决定下一组参考与布局。",
    steps: [["同步条件","同一时刻的自车、参与者、信号灯、闸机与环境状态驱动七路观测与事件判定，包括越线、净空与碰撞。"],["因果历史","只有对应动作已执行的帧进入历史。策略改变指令时，未使用的预测帧被丢弃，并从改变时刻重新生成。"],["三种重现方式","回放（记录位姿与事件）、脚本干预（改变轨迹、目标或事件时序）与策略交互（执行动作决定下一位姿）共用同一重建场景。"]]
  }
};
const figures = {system:"动作与观测闭环", data:"从源片段到训练样本", ...Object.fromEntries(Object.entries(modules).map(([key, entry]) => [key, entry.figure]))};
const atlas = document.querySelector("#atlas");
function showModule(key) {
  const entry = modules[key];
  document.querySelectorAll("[data-module]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.module === key)));
  const english = document.documentElement.lang === "en";
  const pipeline = {
    rec: english ? ["Calibrated cameras and sparse LiDAR","Fit six scene components","RGB reference and support mask"] : ["标定相机与稀疏激光雷达","拟合六类场景组件","RGB 参考与支撑掩码"],
    fm: english ? ["Reference, mask and scene controls","Generate aligned views","Seven camera observations"] : ["参考图、掩码与场景条件","生成同步七路视角","七路相机观测"],
    sim: english ? ["Policy actions","Advance vehicle and traffic state","New poses, reference and layout"] : ["策略动作","推进自车与交通状态","新位姿、参考与布局"]
  }[key];
  const labels = english ? ["Input","Process","Output"] : ["输入","处理","输出"];
  const facts = pipeline.map((value,i) => '<div><dt>'+labels[i]+'</dt><dd>'+value+'</dd></div>').join("");
  atlas.innerHTML = '<div class="atlas-copy"><h3>'+translate(entry.heading)+'</h3><dl class="module-facts">'+facts+'</dl><details><summary>'+(english?'Technical details':'技术细节')+'</summary><p>'+translate(entry.body)+'</p><dl>'+entry.steps.map(([term, desc]) => '<dt>'+translate(term)+'</dt><dd>'+translate(desc)+'</dd>').join("")+'</dl></details></div><figure class="plate"><button class="zoom" data-figure="'+key+'"><img src="assets/'+key+'.jpg" alt="'+translate(entry.figure)+'"><span>'+translate('放大技术图')+'</span></button><figcaption>'+translate(entry.figure)+' · '+translate('技术报告示意图')+'</figcaption></figure>';
}
showModule("rec");
const dialog = document.querySelector("#figure-dialog");
document.addEventListener("click", event => {
  const module = event.target.closest("[data-module]");
  if (module) showModule(module.dataset.module);
  const trigger = event.target.closest("[data-figure]");
  if (!trigger) return;
  const key = trigger.dataset.figure;
  document.querySelector("#figure-title").textContent = translate(figures[key]);
  const img = document.querySelector("#large-figure");
  img.src = "assets/"+key+".jpg" + (key === "data" ? "?v=fig2" : "");
  img.alt = translate(figures[key]);
  dialog.showModal();
});
document.querySelector("#dismiss").onclick = () => dialog.close();
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });


new IntersectionObserver(([entry], observer) => {
  if (entry.isIntersecting) {
    entry.target.classList.add("entered");
    observer.disconnect();
  }
}, {threshold:.4}).observe(document.querySelector(".numbers"));


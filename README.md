# LeapWorld 1.0 — 项目主页

LeapWorld 1.0: A World Model for Interactive Driving in Reconstructed Scenes  
Leap-WorldModel Team · LEAPMOTOR Inc. · 2026 年 12 月

- 英文页：`index.html`
- 中文页：`zh.html`
- 技术报告：`report/LeapWorld-1.0.pdf`；`report/LeapWorld_submission.pdf` 为稿件版

## 本地预览

直接打开 `index.html` 即可；或在本目录运行：

```bash
python3 -m http.server 8000
```

访问 http://localhost:8000/ （英文）或 http://localhost:8000/zh.html （中文）。

## 发布到 GitHub Pages

1. 把本目录的全部内容放到目标仓库根目录，保持 `index.html`、`.nojekyll` 位于根目录。
2. 推送到 `main` 分支。
3. 仓库 Settings → Pages → Build and deployment：Source 选 `Deploy from a branch`，Branch 选 `main`、`/(root)`，保存。
4. 页面资源全部使用相对路径，可直接部署在 `https://<user>.github.io/<repo>/` 子路径下。

当前 `index.html` / `zh.html` 中的 canonical、`hreflang`、`og:*`、`twitter:*` 按 `https://leapwm.github.io/LeapWorld1.0/` 填写；如果最终仓库地址不同，需要整体替换这两份 HTML 中对应的 URL。

仓库体积在 GitHub Pages 站点 1 GB 上限内，最大单文件为 `kepler-promo-v20.mp4`（44.5 MB），低于 GitHub 100 MB 的单文件上限，也低于会触发提示的 50 MB 阈值。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `index.html` / `zh.html` | 英文 / 中文静态页面，内容保持一致 |
| `style.css` | 全站样式 |
| `language.js` | 动态文案的中英映射；切换语言时保留章节与展开状态 |
| `content.js` | 报告地址、天气网格、建图序列等配置 |
| `hero.js` / `motion.js` / `site.js` | 首屏短片循环、滚动动效、天气网格与建图播放器 |
| `atlas.js` | 方法章节三个模块（LeapRec / LeapFM / LeapSim）的文字与图版切换 |
| `reconstruction.js` | 七相机重建对比（LeapRec ↔ LeapFM 分割滑块） |
| `scene-edit.js` | 场景编辑闭环（四个场景 × 六个相机，BEV 同步） |
| `simulation-media.js` / `signal-motion.js` / `signal-bev.js` | 信号灯闭环对比、同场景 BEV 示意 |
| `training-loop.js` | 2.0 展望中的驾驶 / 训练双闭环动画 |
| `assets/` | 图片、视频等静态资源 |
| `report/` | 技术报告 PDF |

## 更新内容

- 静态文案：直接修改 `index.html` 与 `zh.html` 中对应段落，两份页面需同步。
- 动态中文文案（方法模块、短片字幕等）：修改 `atlas.js` 等脚本中的中文，并在 `language.js` 的 `translations` 中补充对应英文。
- 报告地址：修改 `content.js` 中的 `reportUrl`，以及 `index.html` / `zh.html` 中 `#report-link` 的 `href`。
- 演示素材：视频与封面放在 `assets/` 下。天气网格与建图序列在 `content.js` 的 `weatherGrid` / `mappingClips` 中配置；场景编辑的四个场景 ID、时长在 `scene-edit.js` 的 `DURATIONS` 中配置。
- 首屏短片：`kepler-promo-v20.mp4`（封面 `assets/hero-film-poster.jpg`），循环逻辑在 `hero.js`：片头标题卡 → 正片 → 自动循环；点击“跳过片头”或滚出视口后停在结束页。

## 技术图版

`assets/` 下全部技术图版均取自技术报告：`system.jpg`（图 1）、`data.jpg`（图 3）、`rec.jpg`（图 6）、`fm.jpg`（图 10）、`sim.jpg`（图 13）、`results-controls.jpg`（图 15）。定稿后可用同名高清图直接替换。

## Language editions

Open `index.html` for English (the default) or `zh.html` for Chinese. Both editions share the same media assets, video configuration and report URL. The language link preserves the current section and open panels.

Header and footer use the Leapmotor shield mark and wordmark lockup from the technical report (`figures/logo.pdf` mark + report header wordmark): `assets/leapmotor-light.png` on dark backgrounds and `assets/leapmotor-dark.png` in the footer. Favicons (`assets/leapmotor-tab.png/.ico`) are generated from the same mark.

Third-party: Instrument Sans and Instrument Serif load from Google Fonts; monospace text uses the system stack.

If the hero video fails to load, `hero.js` stops the loop and rests on the end card.

## 视频素材

视频位说明见 [assets/video/README.md](assets/video/README.md)。

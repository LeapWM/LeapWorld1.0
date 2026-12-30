# Video assets

All clips are silent, muted, autoplay/loop-friendly MP4 (H.264) files served with relative paths. Keep the directory layout below when replacing a clip; filenames are referenced from the scripts and `content.js`.

| Slot | Files | Configured in |
| --- | --- | --- |
| Hero film + full film dialog | `../kepler-promo-v20.mp4`, `../kepler-promo-poster.jpg` | `content.js` → `heroFilm` |
| Weather grid (12 cases × 5 conditions) | `../weather/<case>/{original,sunny,rain,fog,snow}.{mp4,jpg}` | `content.js` → `weatherGrid` |
| Feedforward mapping (5 cases) | `../mapping/<case>.{mp4,jpg}` | `content.js` → `mappingClips` |
| Seven-camera reconstruction (2 scenes) | `../reconstruction/<scene>/seven.mp4` (4×2 grid of LeapFM views, 512×416 / 512×288 cells) and `<camera>.mp4` ([LeapRec \| LeapFM] pair, 960 px per half) | `reconstruction.js` |
| Scene-edit closed loop (4 scenes) | `../scene-edit/<case>/{origin,loopsim}/<camera>.mp4`, `bev.mp4`, `posters/<camera>.jpg` | `scene-edit.js` → `DURATIONS` |
| Traffic-signal comparison (4 cases) | `../signals/<case>/{origin,loopsim}.{mp4,jpg}` and `{origin,loopsim}-lights.jpg` | `simulation-media.js`, `signal-bev.js`, `signal-motion.js` |

Notes

- `reconstruction`: rebuilt at native quality from `/mnt/c2-worldmodel/LeapWorldModel1.0/reconstruction/<scene>/{render,fix}` — `render` is LeapRec, `fix` is LeapFM; the overview grid uses the fix (LeapFM) frames only.
- `scene-edit`: the closed-loop view exists for six cameras (`FrontWide`, `FrontNarrow`, `FrontLeft`, `FrontRight`, `BackLeft`, `BackRight`); `Back` keeps the original observation only and shows an overlay instead of a video.
- `signals`: the four cases are `early-start`, `turning-zone`, `vehicle-roll`, `red-crossing`. Each has two separate 1280×752, 10 fps clips built from the trafficlight materials: `origin.mp4` (recorded original) and `loopsim.mp4` (closed-loop version), each a composite of FrontNarrow, a zoomed signal detail, FrontWide and the four corner cameras, with a lime highlight box marking the signal head. The page shows the shared BEV on the left and the two clips stacked on the right (original on top, closed-loop below), played synchronously from the original clip's timeline. `origin.jpg` / `loopsim.jpg` are first-frame posters; `origin-lights.jpg` / `loopsim-lights.jpg` are 10-column sprite sheets (320×72 cells) of per-frame FrontNarrow signal crops used in the BEV header. Ego motion comes from `signal-motion.js` (top-band optical flow, per-mille background expansion per frame); `signal-bev.js` normalizes each side by its own approach-to-stop progress so the schematic ego stays aligned with its clip.

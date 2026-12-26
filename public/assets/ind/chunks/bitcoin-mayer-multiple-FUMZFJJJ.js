import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bitcoin-mayer-multiple.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  psmaLength: 200
};
var inputConfig = [
  { id: "psmaLength", type: "int", title: "Price SMA Length", defval: 200 }
];
var AZURE = String(color.new(color.rgb(0, 128, 255), 0));
var AQUA = String(color.new(color.rgb(0, 255, 255), 0));
var MINT = String(color.new(color.rgb(0, 255, 128), 0));
var CHARTREUSE = String(color.new(color.rgb(128, 255, 0), 0));
var YELLOW = String(color.new(color.rgb(255, 255, 0), 0));
var AMBER = String(color.new(color.rgb(255, 204, 0), 0));
var ORANGE = String(color.new(color.rgb(255, 128, 0), 0));
var RED = String(color.new(color.rgb(255, 0, 0), 0));
var VIOLET = String(color.new(color.rgb(148, 78, 208), 0));
var BLACK = color.black;
var LEVELS = [
  [0.55, "Smash Buy", BLACK, 2],
  [0.7, "90% Higher", VIOLET, 2],
  [0.85, "75% Higher", AZURE, 2],
  [1, "Boost DCA", AQUA, 1],
  [1.2, "Median", MINT, 1],
  [1.45, "Caution", CHARTREUSE, 1],
  [1.9, "Danger", YELLOW, 1],
  [2.2, "Extreme Euphoria", AMBER, 1],
  [2.6, "Correction Imminent", ORANGE, 1],
  [3, "Correction Imminent", RED, 1]
];
var plotConfig = [
  ...LEVELS.map(([, title, c, w], k) => ({ id: `plot${k}`, title, color: c, lineWidth: w })),
  { id: "plot10", title: "Mayer Multiple", color: BLACK, lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "Mayer Multiple",
  shortTitle: "Mayer Multiple",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma = new WindowSma(cfg.psmaLength);
      const s = { sma, plots: Array.from({ length: LEVELS.length + 1 }, () => []), steps: [sma], vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ma = s.sma.step(b.close);
      LEVELS.forEach(([value, , c2], k) => {
        s.plots[k][i] = { time: b.time, value, color: c2 };
      });
      const multiple = b.close / ma;
      const c = gt(multiple, 2.6) ? RED : gt(multiple, 2.2) ? ORANGE : gt(multiple, 1.9) ? AMBER : gt(multiple, 1.45) ? YELLOW : gt(multiple, 1.2) ? CHARTREUSE : gt(multiple, 1) ? MINT : gt(multiple, 0.85) ? AQUA : gt(multiple, 0.7) ? AZURE : gt(multiple, 0.55) ? VIOLET : BLACK;
      s.plots[LEVELS.length][i] = { time: b.time, value: Number.isFinite(multiple) ? multiple : NaN, color: c };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var BitcoinMayerMultiple = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BitcoinMayerMultiple,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

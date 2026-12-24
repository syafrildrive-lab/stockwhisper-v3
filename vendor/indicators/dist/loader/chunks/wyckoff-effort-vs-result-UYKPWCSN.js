import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/wyckoff-effort-vs-result.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  avgVolumeLength: 50,
  volumeMultiplier: 1.5
};
var inputConfig = [
  { id: "avgVolumeLength", type: "int", title: "Average Volume Lookback", defval: 50, min: 1 },
  { id: "volumeMultiplier", type: "float", title: "High Volume Multiplier", defval: 1.5, min: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Accumulation Line", color: String(color.new(color.red, 0)), lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Distribution Line", color: String(color.new(color.green, 0)), lineWidth: 2, style: "linebr" }
];
var metadata = {
  title: "Wyckoff Effort vs. Result",
  shortTitle: "Wyckoff E/R",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const accColor = String(color.new(color.red, 60));
  const distColor = String(color.new(color.green, 60));
  const accLine = String(color.new(color.red, 0));
  const distLine = String(color.new(color.green, 0));
  return {
    init() {
      const avgVolume = new WindowSma(cfg.avgVolumeLength);
      const s = { avgVolume, plot0: [], plot1: [], barColors: [], steps: [avgVolume], vars: {}, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const avgVolume = s.avgVolume.step(volume);
      const isHighVolume = gt(volume, avgVolume * cfg.volumeMultiplier);
      const isEffortAccumulation = gt(b.open, b.close) && isHighVolume;
      const isEffortDistribution = gt(b.close, b.open) && isHighVolume;
      if (isEffortAccumulation)
        s.barColors.push({ time: t, color: accColor });
      else if (isEffortDistribution)
        s.barColors.push({ time: t, color: distColor });
      s.plot0[i] = { time: t, value: isEffortAccumulation ? b.open : NaN, color: accLine };
      s.plot1[i] = { time: t, value: isEffortDistribution ? b.open : NaN, color: distLine };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        barColors: s.barColors.slice()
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
var WyckoffEffortVsResult = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  WyckoffEffortVsResult,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

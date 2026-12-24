import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/poc-volume-bar.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 60
};
var inputConfig = [
  { id: "length", type: "int", title: "Lookback bars for POC", defval: 60, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: color.aqua, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "POC Volume Bar (Highest Volume in Range)",
  shortTitle: "POC Volume Bar (Highest Volume in Range)",
  overlay: false
};
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const highest = new WindowExtreme(false, cfg.length);
      const s = { highest, plot0: [], steps: [highest], vars: {}, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const highestVol = s.highest.step(volume);
      const isPOC = eq(volume, highestVol);
      const baseColor = ge(b.close, b.open) ? color.aqua : color.blue;
      s.plot0[i] = { time: b.time, value: volume, color: isPOC ? color.yellow : baseColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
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
var PocVolumeBar = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PocVolumeBar,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

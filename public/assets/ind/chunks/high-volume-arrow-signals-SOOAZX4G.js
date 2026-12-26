import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/high-volume-arrow-signals.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lookbackLength: 20,
  multiplier: 1.5
};
var inputConfig = [
  { id: "lookbackLength", type: "int", title: "Volume MA Length", defval: 20, min: 5 },
  { id: "multiplier", type: "float", title: "Volume Multiplier", defval: 1.5, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Volume MA", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "High Volume Arrow Signals (Ajust\xE1vel)",
  shortTitle: "High Volume Arrow Signals (Ajust\xE1vel)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyColor = String(color.new(color.blue, 0));
  const sellColor = String(color.new(color.fuchsia, 0));
  return {
    init() {
      const volMa = new WindowSma(cfg.lookbackLength);
      const s = { volMa, plot0: [], markers: [], steps: [volMa], vars: {}, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const volMa = s.volMa.step(volume);
      const isHighVol = gt(volume, volMa * cfg.multiplier);
      const t = b.time;
      if (isHighVol && gt(b.close, b.open)) {
        s.markers.push({ time: t, position: "belowBar", shape: "arrowUp", color: buyColor, size: "normal" });
      }
      if (isHighVol && gt(b.open, b.close)) {
        s.markers.push({ time: t, position: "aboveBar", shape: "arrowDown", color: sellColor, size: "normal" });
      }
      s.plot0[i] = { time: t, value: volMa, color: color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice()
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
var HighVolumeArrowSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HighVolumeArrowSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/biggest-volume.ts
var defaultInputs = {
  accuracy: 14,
  alertSwitch: true
};
var inputConfig = [
  { id: "accuracy", type: "int", title: "Accuracy", defval: 14 },
  { id: "alertSwitch", type: "bool", title: "Enable Alert", defval: true }
];
var BL = "#00bcd4";
var WT = "#b2b5be";
var plotConfig = [
  { id: "plot0", title: "Volume", color: WT, lineWidth: 3, style: "histogram" }
];
var metadata = {
  title: "Volume",
  shortTitle: "Volume",
  overlay: false
};
var EPS = 1e-10;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var alertConditions = [
  { id: "alert0", title: "Big Volume", message: "Big Volume" }
];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hi = new WindowExtreme(false, cfg.accuracy);
      const s = { hi, plot0: [], flags: [[]], times: [[]], steps: [hi], vars: {}, lists: [], series: [] };
      s.lists = s.times;
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const hi = s.hi.step(volume);
      const big = eq(volume, hi);
      s.plot0[i] = { time: b.time, value: volume, color: big ? BL : WT };
      const f = cfg.alertSwitch && big;
      s.flags[0][i] = f;
      if (f)
        s.times[0].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var BiggestVolume = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BiggestVolume,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

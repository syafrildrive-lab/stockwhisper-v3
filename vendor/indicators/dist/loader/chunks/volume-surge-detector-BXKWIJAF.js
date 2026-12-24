import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-surge-detector.ts
var DEF_MA = "rgba(255, 255, 255, 0.46)";
var DEF_VOL1 = "rgba(38, 166, 153, 0.57)";
var DEF_VOL2 = "rgba(239, 83, 80, 0.53)";
var DEF_RATIO1 = "rgba(0, 187, 212, 0.87)";
var DEF_RATIO2 = "rgba(255, 235, 59, 0.85)";
var defaultInputs = {
  maLength: 14,
  maColor: DEF_MA,
  volColor1: DEF_VOL1,
  volColor2: DEF_VOL2,
  trigger1: 5,
  trigger2: 10,
  color1: DEF_RATIO1,
  color2: DEF_RATIO2
};
var inputConfig = [
  { id: "maLength", type: "int", title: "MA Length", defval: 14, group: "VOLUME SETTINGS" },
  { id: "maColor", type: "color", title: "MA Color", defval: DEF_MA, group: "VOLUME SETTINGS" },
  { id: "volColor1", type: "color", title: "Volume Color1", defval: DEF_VOL1, group: "VOLUME SETTINGS" },
  { id: "volColor2", type: "color", title: "Volume Color2", defval: DEF_VOL2, group: "VOLUME SETTINGS" },
  { id: "trigger1", type: "float", title: "Surge Level1", defval: 5, min: 1, group: "SURGE SETTINGS" },
  { id: "trigger2", type: "float", title: "Surge Level2", defval: 10, min: 1, group: "SURGE SETTINGS" },
  { id: "color1", type: "color", title: "Ratio Color1", defval: DEF_RATIO1, group: "SURGE SETTINGS" },
  { id: "color2", type: "color", title: "Ratio Color2", defval: DEF_RATIO2, group: "SURGE SETTINGS" }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: DEF_VOL1, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "MA", color: DEF_MA, lineWidth: 1 }
];
var metadata = {
  title: "Volume Surge Detector[SpeculationLab]",
  shortTitle: "Volume Surge Detector[SpeculationLab]",
  overlay: false,
  format: "volume"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const sma = new WindowSma(cfg.maLength);
      const s = { sma, plot0: [], plot1: [], flags: [[], []], times: [[], []], steps: [sma], vars: {}, lists: [], series: [] };
      s.lists = [...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const ma = s.sma.step(volume);
      const ratio = volume / ma;
      const alert1 = gt(ratio, cfg.trigger1);
      const alert2 = gt(ratio, cfg.trigger2);
      s.flags[0][i] = alert1;
      s.flags[1][i] = alert2;
      if (alert1)
        s.times[0].push(b.time);
      if (alert2)
        s.times[1].push(b.time);
      const c = alert2 ? cfg.color2 : alert1 ? cfg.color1 : gt(b.close, b.open) ? cfg.volColor1 : cfg.volColor2;
      s.plot0[i] = { time: b.time, value: volume, color: c };
      s.plot1[i] = { time: b.time, value: ma, color: cfg.maColor };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, format: metadata.format },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // alertcondition(alert1, "Volume Surge Trigger1") / alertcondition(alert2, "Volume Surge Trigger2")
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
var alertConditions = [
  { id: "alert0", title: "Volume Surge Trigger1", message: "Volume Surge Level 1 Detected \u{1F4CA}\uFF08\u6210\u4EA4\u91CF\u653E\u91CF Level 1 )" },
  { id: "alert1", title: "Volume Surge Trigger2", message: "Volume Surge Level 2 Detected \u{1F680}(\u6210\u4EA4\u91CF\u653E\u91CF Level 2) " }
];
var VolumeSurgeDetector = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeSurgeDetector,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

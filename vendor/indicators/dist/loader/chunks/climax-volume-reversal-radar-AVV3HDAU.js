import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/climax-volume-reversal-radar.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  showMA: true,
  lengthMA: 10,
  takingClose: 5,
  riskFactor: 1.618
};
var inputConfig = [
  { id: "showMA", type: "bool", title: "Show Volume MA", defval: true },
  { id: "lengthMA", type: "int", title: "Volume MA Length", defval: 10, min: 1 },
  { id: "takingClose", type: "int", title: "Reference Close Bars Back", defval: 5, min: 1 },
  { id: "riskFactor", type: "float", title: "Risk Factor", defval: 1.618, min: 0.1, step: 1e-3 }
];
var plotConfig = [
  { id: "plot0", title: "Volume", color: color.gray, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Volume MA", color: color.black, lineWidth: 2 }
];
var metadata = {
  title: "Climax Volume Reversal Radar",
  shortTitle: "Climax Vol Radar",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const avgVolume = new WindowSma(10);
      const volumeMa = new WindowSma(cfg.lengthMA);
      const s = {
        avgVolume,
        volumeMa,
        plot0: [],
        plot1: [],
        flags: [[], []],
        times: [[], []],
        steps: [avgVolume, volumeMa],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const vol = b.volume ?? NaN;
      const avgVolume = s.avgVolume.step(vol);
      const volumeMa = s.volumeMa.step(vol);
      const ref = i >= cfg.takingClose ? bars[i - cfg.takingClose].close : NaN;
      const highVolume = gt(vol, avgVolume * cfg.riskFactor);
      const bullishClimax = lt(b.close, ref) && lt(b.close, b.open) && highVolume;
      const bearishClimax = gt(b.close, ref) && gt(b.close, b.open) && highVolume;
      const c = bullishClimax ? color.green : bearishClimax ? color.red : color.gray;
      s.plot0[i] = { time: b.time, value: vol, color: c };
      s.plot1[i] = { time: b.time, value: cfg.showMA ? volumeMa : NaN, color: color.black };
      s.flags[0][i] = bullishClimax;
      s.flags[1][i] = bearishClimax;
      if (bullishClimax)
        s.times[0].push(b.time);
      if (bearishClimax)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // alertcondition(bullishClimax, "Bullish Climax Watch") / alertcondition(bearishClimax, "Bearish Climax Watch")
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
  { id: "alert0", title: "Bullish Climax Watch", message: "Bullish climax volume detected: possible capitulation or reversal watch zone." },
  { id: "alert1", title: "Bearish Climax Watch", message: "Bearish climax volume detected: possible buying exhaustion or reversal watch zone." }
];
var ClimaxVolumeReversalRadar = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ClimaxVolumeReversalRadar,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pocket-pivot-breakout.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  barsize: 3,
  ppdays: 10,
  gapcandle: false,
  gapvalue: 0.5
};
var inputConfig = [
  { id: "barsize", type: "int", title: "% change", defval: 3 },
  { id: "ppdays", type: "int", title: "Pocket Pivot Lookback Days", defval: 10 },
  { id: "gapcandle", type: "bool", title: "Gap-up Bar", defval: false },
  { id: "gapvalue", type: "float", title: "Gap-up Value in %", defval: 0.5 }
];
var plotConfig = [];
var metadata = {
  title: "Pocket Pivot Breakout",
  shortTitle: "Pocket Pivot Breakout",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const num = (v) => v === void 0 || v === null ? NaN : v;
  const size = cfg.ppdays + 1;
  const step = cfg.ppdays >= 1 ? 1 : -1;
  const idxs = [];
  if (size >= 0)
    for (let i = 1; step > 0 ? i <= cfg.ppdays : i >= cfg.ppdays; i += step)
      idxs.push(i);
  const bad = idxs.find((i) => i >= size);
  return {
    init() {
      if (size < 0)
        throw new Error(`Invalid array size ${size} in array.new`);
      const s = { markers: [], barColors: [], flags: [[], []], times: [[], []], steps: [], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.barColors, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      if (bad !== void 0)
        throw new Error(`Index ${bad} is out of bounds, array size is ${size}`);
      const b = bars[i];
      const vol = num(b.volume);
      const greenday = gt(b.close, b.open) && gt((b.close - b.open) / b.close * 100, cfg.barsize);
      const h1 = i > 0 ? bars[i - 1].high : NaN;
      const gapup = gt(b.low, h1) && gt((b.low - h1) / b.low * 100, cfg.gapvalue) && cfg.gapcandle;
      const volchk = new Array(size).fill(NaN);
      for (const k of idxs) {
        const p = i - k >= 0 ? bars[i - k] : void 0;
        volchk[k] = p && gt(p.close, p.open) ? 0 : p ? num(p.volume) : NaN;
      }
      let ppchk = 0;
      for (const k of idxs)
        if (lt(vol, volchk[k]))
          ppchk += 1;
      const ispp = ppchk < 1 && greenday;
      if (ispp)
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.blue, size: "auto" });
      if (gapup)
        s.barColors.push({ time: b.time, color: color.blue });
      [ispp, gapup].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(ispp, 'Pocket Pivot Breakout Alert') / alertcondition(gapup, 'Gap-Up Alert')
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
  { id: "alert0", title: "Pocket Pivot Breakout Alert", message: "Pocket Pivot Breakout Alert" },
  { id: "alert1", title: "Gap-Up Alert", message: "Gap-Up Alert" }
];
var PocketPivotBreakout = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  PocketPivotBreakout,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

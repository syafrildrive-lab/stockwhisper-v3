import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/candle-spread-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookbackPeriod: 500
};
var inputConfig = [
  { id: "lookbackPeriod", type: "int", title: "Smoothing Period", defval: 500 }
];
var plotConfig = [
  { id: "plot0", title: "Candle Spread Oscillator", color: String(color.new(color.aqua, 50)), lineWidth: 2, style: "areabr" }
];
var metadata = {
  title: "Candle Spread Oscillator (CS0)",
  shortTitle: "Candle Spread Oscillator (CS0)",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bottom = String(color.new(color.fuchsia, 50));
  const top = String(color.new(color.aqua, 50));
  return {
    init() {
      if (cfg.lookbackPeriod === 1)
        throw new Error("Invalid value of the 'length' argument (0.0) in the 'wma' function");
      const hma = taStep.hma(cfg.lookbackPeriod);
      const s = {
        hma,
        smoothed: [],
        plot0: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [hma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.smoothed, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.hma.step((b.close - b.open) / (b.high - b.low));
      s.smoothed[i] = v;
      if (isNaN(v)) {
        s.plot0[i] = { time: t, value: NaN };
      } else {
        const c = color.from_gradient(v, -0.1, 0.2, bottom, top);
        s.plot0[i] = { time: t, value: v, color: c };
        s.bgColors.push({ time: t, color: c });
      }
      const pv = i > 0 ? s.smoothed[i - 1] : NaN;
      const flags = [v > 0 && pv <= 0, v < 0 && pv >= 0];
      for (let k = 0; k < 2; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [{ value: 0, options: { title: "Midline", color: color.gray, linestyle: "dotted" } }],
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Cross Up", message: "Candle Spread Oscillator crossed above the midline." },
  { id: "alert1", title: "Cross Down", message: "Candle Spread Oscillator crossed below the midline." }
];
var CandleSpreadOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CandleSpreadOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

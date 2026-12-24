import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tasc-2025-06-cybernetic-oscillator.ts
var defaultInputs = {
  src: "close",
  hpPeriod: 30,
  lpPeriod: 20,
  rmsLength: 100,
  style: "Trend",
  threshold: 1
};
var inputConfig = [
  { id: "src", type: "source", title: "Source series:", defval: "close" },
  { id: "hpPeriod", type: "int", title: "Highpass period:", defval: 30, min: 3 },
  { id: "lpPeriod", type: "int", title: "Lowpass period:", defval: 20, min: 3 },
  { id: "rmsLength", type: "int", title: "RMS length:", defval: 100, min: 1 },
  { id: "style", type: "string", title: "Display style:", defval: "Trend", options: ["Trend", "Threshold"] },
  { id: "threshold", type: "float", title: "Threshold:", defval: 1, min: 0, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "Cybernetic Oscillator", color: "#4caf4f", lineWidth: 2 },
  { id: "plot1", title: "Upper threshold", color: "#b2b5be80", lineWidth: 1 },
  { id: "plot2", title: "Lower threshold", color: "#b2b5be80", lineWidth: 1 }
];
var metadata = {
  title: "TASC 2025.06 Cybernetic Oscillator",
  shortTitle: "CO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var nz = (x) => isNaN(x) ? 0 : x;
function coefs(period, isHp) {
  const a0 = 1.414 * Math.PI / period;
  const a1 = Math.exp(-a0);
  const c2 = 2 * a1 * Math.cos(a0);
  const c3 = -a1 * a1;
  const c1 = isHp ? (1 + c2 - c3) * 0.25 : 1 - c2 - c3;
  return [c1, c2, c3];
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const isThresh = cfg.style === "Threshold";
  const [h1, h2, h3] = coefs(cfg.hpPeriod, true);
  const [s1, s2, s3] = coefs(cfg.lpPeriod, false);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      if (cfg.hpPeriod < cfg.lpPeriod) {
        throw new Error("The highpass period cannot be less than the lowpass period.");
      }
      const ms = new WindowSma(cfg.rmsLength);
      const s = {
        ms,
        src: [],
        hp: [],
        lp: [],
        plot0: [],
        plot1: [],
        plot2: [],
        upperFill: [],
        lowerFill: [],
        steps: [ms],
        vars: { res: 0 },
        lists: [],
        series: []
      };
      s.series = [s.src, s.hp, s.lp, s.plot0, s.plot1, s.plot2, s.upperFill, s.lowerFill];
      return s;
    },
    bar(s, i, bars) {
      const { src, hp, lp } = s;
      src[i] = value(bars[i]);
      hp[i] = i >= 4 ? h1 * (src[i] - 2 * src[i - 1] + src[i - 2]) + h2 * nz(hp[i - 1]) + h3 * nz(hp[i - 2]) : 0;
      lp[i] = i >= 4 ? s1 * 0.5 * (hp[i] + hp[i - 1]) + s2 * nz(lp[i - 1]) + s3 * nz(lp[i - 2]) : hp[0];
      const ms = s.ms.step(lp[i] * lp[i]);
      const rms = Math.sqrt(ms);
      if (ne(rms, 0))
        s.vars.res = lp[i] / rms;
      const osc = s.vars.res;
      const time = bars[i].time;
      s.plot0[i] = { time, value: osc, color: isThresh ? "#aa9b9b" : gt(osc, 0) ? "#4caf4f" : "#af4e4c" };
      s.plot1[i] = { time, value: isThresh ? cfg.threshold : NaN, color: "#b2b5be80" };
      s.plot2[i] = { time, value: isThresh ? -cfg.threshold : NaN, color: "#b2b5be80" };
      s.upperFill[i] = isThresh && gt(osc, cfg.threshold) ? "#af4e4c93" : "transparent";
      s.lowerFill[i] = isThresh && lt(osc, -cfg.threshold) ? "#4caf4f93" : "transparent";
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: "#787B86", linestyle: "dashed" } }],
        fills: [
          // fill(p0, pu, isThresh and osc > thInput ? #af4e4c93 : na, title = "Upper fill")
          { plot1: "plot0", plot2: "plot1", options: { title: "Upper fill" }, colors: s.upperFill.slice() },
          // fill(p0, pl, isThresh and osc < -thInput ? #4caf4f93 : na, title = "Lower fill")
          { plot1: "plot0", plot2: "plot2", options: { title: "Lower fill" }, colors: s.lowerFill.slice() }
        ]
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
var TascCyberneticOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TascCyberneticOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

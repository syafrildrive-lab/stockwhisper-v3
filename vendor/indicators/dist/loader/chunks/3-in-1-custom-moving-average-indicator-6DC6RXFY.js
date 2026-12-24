import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/3-in-1-custom-moving-average-indicator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showBB: true,
  bbLength: 26,
  bbType: "SMA",
  bbSource: "close",
  bbMult: 2,
  bbOffset: 0,
  src: "close",
  offset: 0,
  plot1: true,
  type1: "EMA",
  len1: 21,
  plot2: true,
  type2: "EMA",
  len2: 55,
  plot3: false,
  type3: "EMA",
  len3: 100,
  alertPct: 2
};
var inputConfig = [
  { id: "showBB", type: "bool", title: "Show Bollinger Bands", defval: true },
  { id: "bbLength", type: "int", title: "Length", defval: 26, min: 1 },
  { id: "bbType", type: "string", title: "Basis MA Type", defval: "SMA", options: ["SMA", "EMA", "SMMA (RMA)", "WMA", "VWMA"] },
  { id: "bbSource", type: "source", title: "Source", defval: "close" },
  { id: "bbMult", type: "float", title: "StdDev", defval: 2, min: 1e-3, max: 50 },
  { id: "bbOffset", type: "int", title: "Offset", defval: 0, min: -500, max: 500 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500 },
  { id: "plot1", type: "bool", title: "Plot MA1", defval: true },
  { id: "type1", type: "string", title: "Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "len1", type: "int", title: "Length", defval: 21, min: 1 },
  { id: "plot2", type: "bool", title: "Plot MA2", defval: true },
  { id: "type2", type: "string", title: "Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "len2", type: "int", title: "Length", defval: 55, min: 1 },
  { id: "plot3", type: "bool", title: "Plot MA3", defval: false },
  { id: "type3", type: "string", title: "Type", defval: "EMA", options: ["SMA", "EMA"] },
  { id: "len3", type: "int", title: "Length", defval: 100, min: 1 },
  { id: "alertPct", type: "float", title: "Candle Move %", defval: 2, min: 0.1, max: 5e3 }
];
var plotConfig = [
  { id: "plot0", title: "Upper", color: "#858585", lineWidth: 1 },
  { id: "plot1", title: "Lower", color: "#858585", lineWidth: 1 },
  { id: "plot2", title: "MA1", color: color.yellow, lineWidth: 1 },
  { id: "plot3", title: "MA2", color: color.yellow, lineWidth: 1 },
  { id: "plot4", title: "MA3", color: color.black, lineWidth: 1 }
];
var metadata = {
  title: "Custom MAs V_4.0 ",
  shortTitle: "MAs_V_4.0",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bbValue = barSource(cfg.bbSource);
  const value = barSource(cfg.src);
  const bbK = cfg.bbOffset;
  const maK = cfg.offset;
  const maStep = (type, len) => {
    if (type === "EMA") {
      const m2 = taStep.ema(len);
      return { step: (v) => m2.step(v), commit: () => m2.commit() };
    }
    const m = new WindowSma(len);
    return { step: (v) => m.step(v), commit: () => m.commit() };
  };
  const basisStep = () => {
    switch (cfg.bbType) {
      case "EMA": {
        const m = taStep.ema(cfg.bbLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMMA (RMA)": {
        const m = taStep.rma(cfg.bbLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, cfg.bbLength), commit: () => m.commit() };
      }
      case "VWMA": {
        const m = taStep.vwma(cfg.bbLength);
        return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
      }
      default: {
        const m = new WindowSma(cfg.bbLength);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  const grey = () => "#858585";
  const black = () => color.black;
  return {
    fullRunReason: () => isBarSource(cfg.src) && (!cfg.showBB || isBarSource(cfg.bbSource)) ? null : "source of another study",
    init() {
      const basis = cfg.showBB ? basisStep() : null;
      const dev = cfg.showBB ? new WindowStdev(cfg.bbLength) : null;
      const mas = [maStep(cfg.type1, cfg.len1), maStep(cfg.type2, cfg.len2), maStep(cfg.type3, cfg.len3)];
      const s = {
        basis,
        dev,
        mas,
        upper: [],
        lower: [],
        ma1: [],
        ma2: [],
        ma3: [],
        col1: [],
        col2: [],
        shiftedBb: [[], []],
        shiftedMa: [[], [], []],
        spike: [],
        times: [],
        steps: [...basis ? [basis] : [], ...dev ? [dev] : [], ...mas],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.times];
      s.series = [s.upper, s.lower, s.ma1, s.ma2, s.ma3, s.col1, s.col2, s.spike];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      if (s.basis && s.dev) {
        const x2 = bbValue(b);
        const basis = s.basis.step(x2, b.volume ?? NaN);
        const sd = s.dev.step(x2);
        s.upper[i] = basis + sd * cfg.bbMult;
        s.lower[i] = basis - sd * cfg.bbMult;
      } else {
        s.upper[i] = NaN;
        s.lower[i] = NaN;
      }
      const x = value(b);
      const m1 = s.mas[0].step(x, NaN);
      const m2 = s.mas[1].step(x, NaN);
      s.ma1[i] = m1;
      s.ma2[i] = m2;
      s.ma3[i] = s.mas[2].step(x, NaN);
      s.col1[i] = ge(b.close, m1) ? color.yellow : color.red;
      s.col2[i] = ge(b.close, m2) ? color.yellow : color.red;
      const spike = ge(Math.abs(b.close - b.open) / b.open * 100, cfg.alertPct);
      s.spike[i] = spike;
      if (spike)
        s.times.push(b.time);
      if (bbK <= 0 && i + bbK >= 0) {
        const time = bars[i + bbK].time;
        s.shiftedBb[0][i + bbK] = { time, value: cfg.showBB ? s.upper[i] : NaN, color: "#858585" };
        s.shiftedBb[1][i + bbK] = { time, value: cfg.showBB ? s.lower[i] : NaN, color: "#858585" };
      }
      if (maK <= 0 && i + maK >= 0) {
        const time = bars[i + maK].time;
        s.shiftedMa[0][i + maK] = { time, value: cfg.plot1 ? m1 : NaN, color: s.col1[i] };
        s.shiftedMa[1][i + maK] = { time, value: cfg.plot2 ? m2 : NaN, color: s.col2[i] };
        s.shiftedMa[2][i + maK] = { time, value: cfg.plot3 ? s.ma3[i] : NaN, color: color.black };
      }
    },
    result(s, bars) {
      const n = bars.length;
      const interval = bbK > 0 || maK > 0 ? barInterval(bars) : 0;
      const shifted = (show, values, colorAt, k) => {
        const out = [];
        for (let i = 0; i < n; i++) {
          if (i + k < 0)
            continue;
          out.push({ time: barTime(bars, i + k, interval), value: show ? values[i] : NaN, color: colorAt(i) });
        }
        return out;
      };
      const kept = (points, k) => {
        points.length = Math.max(0, n + k);
        return points.slice();
      };
      const bb = bbK > 0 ? [shifted(cfg.showBB, s.upper, grey, bbK), shifted(cfg.showBB, s.lower, grey, bbK)] : s.shiftedBb.map((p) => kept(p, bbK));
      const ma = maK > 0 ? [
        shifted(cfg.plot1, s.ma1, (i) => s.col1[i], maK),
        shifted(cfg.plot2, s.ma2, (i) => s.col2[i], maK),
        shifted(cfg.plot3, s.ma3, black, maK)
      ] : s.shiftedMa.map((p) => kept(p, maK));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: bb[0], plot1: bb[1], plot2: ma[0], plot3: ma[1], plot4: ma[2] },
        // fill(bbUpper, bbLower, color = color.new(#858585, 100)): fully transparent
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: String(color.new("#858585", 100)) } }],
        alerts: liveAlertStates(alertConditions, [s.times], [n > 0 && s.spike[n - 1]])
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
  { id: "alert0", title: "Spike Alert", message: "Price moved {{close}} from open by threshold %" }
];
var ThreeInOneCustomMovingAverageIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ThreeInOneCustomMovingAverageIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

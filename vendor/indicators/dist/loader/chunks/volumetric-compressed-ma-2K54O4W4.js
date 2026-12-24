import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volumetric-compressed-ma.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  maType: "RMA",
  upThresh: 2,
  downThresh: -2,
  lenWindow: 81,
  lenMl: 21
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type", defval: "RMA", options: ["RMA", "SMA", "EMA", "WMA"] },
  { id: "upThresh", type: "int", title: "Upward threshold", defval: 2, min: 1 },
  { id: "downThresh", type: "int", title: "Downward threshold", defval: -2, max: -1 },
  { id: "lenWindow", type: "int", title: "Compression Lookback", defval: 81, min: 2 },
  { id: "lenMl", type: "int", title: "Comperative Lookback", defval: 21, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Compressed MA", color: color.white, lineWidth: 2 },
  { id: "plot1", title: "VWMA", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "Volumetric Compressed MA",
  shortTitle: "VCMA",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ma = (len2) => {
    switch (cfg.maType) {
      case "RMA":
        return taStep.rma(len2);
      case "SMA":
        return new WindowSma(len2);
      case "EMA":
        return taStep.ema(len2);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len2), commit: () => m.commit() };
      }
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  const len = cfg.lenWindow;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const upFill = String(color.rgb(0, 137, 123, 70));
  const downFill = String(color.rgb(136, 14, 79, 70));
  const overColor = "rgb(2, 145, 14)";
  return {
    init() {
      const s = {
        loc: taStep.wma(),
        num: ma(cfg.lenMl),
        den: ma(cfg.lenMl),
        vw: ma(len),
        data: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        vars: { pa: NaN, pb: NaN },
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.loc, s.num, s.den, s.vw];
      s.lists = [s.markers, ...s.times];
      s.series = [s.data, s.plot0, s.plot1, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, b, bars) {
      const v = s.vars;
      const bar = bars[b];
      const time = bar.time;
      const data = s.data;
      data[b] = Math.log(Math.abs(bar.volume ?? NaN));
      const loc = s.loc.step(data[b], len) ?? NaN;
      const wm = loc;
      let sum = 0;
      let sumW = 0;
      for (let i = 0; i <= len - 1; i++) {
        const w = len - i;
        const x = b - i >= 0 ? data[b - i] : NaN;
        sum = sum + Math.pow(x - wm, 2) * w;
        sumW = sumW + w;
      }
      const dev = Math.sqrt(sum / sumW);
      const threshDn = loc + dev * cfg.upThresh;
      const threshUp = loc + dev * cfg.downThresh;
      const compressed = Math.exp(Math.min(Math.max(data[b], threshUp), threshDn)) - Math.exp(threshUp);
      const num = s.num.step(bar.close * compressed) ?? NaN;
      const den = s.den.step(compressed) ?? NaN;
      const compMa = num / den;
      const vwma = s.vw.step(bar.close) ?? NaN;
      s.plot0[b] = { time, value: fin(compMa), color: color.white };
      s.plot1[b] = { time, value: fin(vwma), color: color.blue };
      s.fillColors[b] = gt(compMa, vwma) ? upFill : downFill;
      let crossOver = false;
      let crossUnder = false;
      if (!(isNaN(compMa) || isNaN(vwma))) {
        crossOver = compMa > vwma && v.pa <= v.pb;
        crossUnder = compMa < vwma && v.pa >= v.pb;
        v.pa = compMa;
        v.pb = vwma;
        if (Number.isFinite(vwma)) {
          if (crossOver) {
            s.markers.push({
              id: "shape0",
              time,
              position: "atPriceMiddle",
              price: vwma,
              shape: "circle",
              color: overColor,
              size: "small"
            });
          }
          if (crossUnder) {
            s.markers.push({
              id: "shape1",
              time,
              position: "atPriceMiddle",
              price: vwma,
              shape: "circle",
              color: color.maroon,
              size: "small"
            });
          }
        }
      }
      [crossOver, crossUnder].forEach((f, k) => {
        s.flags[k][b] = f;
        if (f)
          s.times[k].push(time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
        markers: s.markers.slice(),
        // alertcondition(crossover_rule, "Bullish Cross") / alertcondition(crossunder_rule, "Bearish Cross")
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
  { id: "alert0", title: "Bullish Cross", message: "Bullish Crossover Happened" },
  { id: "alert1", title: "Bearish Cross", message: "Bearish Crossunder Happened" }
];
var VolumetricCompressedMA = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumetricCompressedMA,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

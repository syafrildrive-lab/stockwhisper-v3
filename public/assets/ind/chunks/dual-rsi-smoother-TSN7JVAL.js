import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dual-rsi-smoother.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLength1: 5,
  rsiLength2: 6,
  rsiSmoothLen1: 6,
  rsiSmoothLen2: 13,
  line1Color: "rgb(255, 0, 217)",
  line2Color: "rgb(0, 200, 255)",
  highlightColor: color.lime,
  buyDotColor: "rgb(109, 244, 113)",
  sellDotColor: color.red
};
var inputConfig = [
  { id: "rsiLength1", type: "int", title: "RSI Length 1", defval: 5 },
  { id: "rsiLength2", type: "int", title: "RSI Length 2", defval: 6 },
  { id: "rsiSmoothLen1", type: "int", title: "Smooth Length RSI 1", defval: 6 },
  { id: "rsiSmoothLen2", type: "int", title: "Smooth Length RSI 2", defval: 13 },
  { id: "line1Color", type: "color", title: "Slow RSI Line Color", defval: "rgb(255, 0, 217)" },
  { id: "line2Color", type: "color", title: "Fast RSI Line Color", defval: "rgb(0, 200, 255)" },
  { id: "highlightColor", type: "color", title: "Buy Line Highlight Color", defval: color.lime },
  { id: "buyDotColor", type: "color", title: "Buy Dot Color", defval: "rgb(109, 244, 113)" },
  { id: "sellDotColor", type: "color", title: "Sell Dot Color", defval: color.red }
];
var plotConfig = [
  { id: "plot0", title: "RSI1", color: "rgb(0, 200, 255)", lineWidth: 2 },
  { id: "plot1", title: "RSI2", color: "rgb(255, 0, 217)", lineWidth: 2 }
];
var metadata = {
  title: "Dual RSI Smoother",
  shortTitle: "Dual RSI Smoother",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        rsi1: taStep.rsi(cfg.rsiLength1),
        rsi2: taStep.rsi(cfg.rsiLength2),
        sma1: new WindowSma(cfg.rsiSmoothLen1),
        sma2: new WindowSma(cfg.rsiSmoothLen2),
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi1, s.sma1, s.rsi2, s.sma2];
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const close = bars[i].close;
      const smoothed1 = s.sma1.step(s.rsi1.step(close));
      const smoothed2 = s.sma2.step(s.rsi2.step(close));
      const a1 = Math.min(100, Math.max(0, (smoothed1 - 50) * 1.25 + 50));
      const a2 = Math.min(100, Math.max(0, (smoothed2 - 50) * 1.3 + 50));
      const dot = (time, price, c, id) => {
        s.markers.push({
          time,
          position: "atPriceMiddle",
          price,
          shape: "circle",
          color: "transparent",
          text: "\u2022",
          textColor: c,
          size: "tiny",
          id
        });
      };
      const sum = a1 + a2;
      const rsi2Color = lt(sum, 55) ? cfg.highlightColor : ge(sum, 50) ? cfg.line1Color : color.blue;
      s.plot0[i] = { time: t, value: a1, color: cfg.line2Color };
      s.plot1[i] = { time: t, value: a2, color: rsi2Color };
      const highlightCondition1 = lt(a1, 30) && lt(a2, 35);
      const highlightCondition2 = gt(a2 - a1, 30);
      const highlightCondition3 = lt(a2, 25) && lt(a1, 22);
      const highlightBackground = highlightCondition1 || highlightCondition2;
      if (highlightBackground)
        dot(t, a1 - 5, cfg.buyDotColor, "char0");
      if (highlightCondition3)
        dot(t, a1 - 5, cfg.buyDotColor, "char1");
      const top1 = gt(a1, 75) && gt(a1 - a2, 12);
      const top2 = gt(a1, 95);
      if (top1)
        dot(t, a1 + 5, cfg.sellDotColor, "char2");
      if (top2)
        dot(t, a1 + 5, cfg.sellDotColor, "char3");
      [highlightBackground || highlightCondition3, top1 || top2].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(t);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Green Dot Alert", message: "Green Dot (Buy) condition triggered" },
  { id: "alert1", title: "Red Dot Alert", message: "Red Dot (Sell) condition triggered" }
];
var DualRsiSmoother = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DualRsiSmoother,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

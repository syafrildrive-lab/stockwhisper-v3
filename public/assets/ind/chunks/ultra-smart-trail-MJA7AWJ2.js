import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ultra-smart-trail.ts
import { taCore, taStep, color } from "oakscriptjs";
var defaultInputs = {
  showTfl: true,
  length: 24,
  smooth: 9,
  multiplier1: 0.618,
  multiplier2: 1,
  bullColor: "#0084ff",
  bearColor: "#ff9100",
  baseColor: "#787b86"
};
var inputConfig = [
  { id: "showTfl", type: "bool", title: "Trend Flow Line", defval: true },
  { id: "length", type: "int", title: "Length", defval: 24, min: 1 },
  { id: "smooth", type: "int", title: "Smooth", defval: 9, min: 1 },
  { id: "multiplier1", type: "float", title: "Multiplier (inner)", defval: 0.618, min: 0.01, step: 0.05 },
  { id: "multiplier2", type: "float", title: "Multiplier", defval: 1, min: 0.01, step: 0.05 },
  { id: "bullColor", type: "color", title: "Bullish", defval: "#0084ff" },
  { id: "bearColor", type: "color", title: "Bearish", defval: "#ff9100" },
  { id: "baseColor", type: "color", title: "Base", defval: "#787b86" }
];
var plotConfig = [
  { id: "plot0", title: "Level Upper 2", color: String(color.new("#ff9100", 50)), lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Level Lower 2", color: String(color.new("#0084ff", 50)), lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Level Upper", color: "transparent", lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "Level Lower", color: "transparent", lineWidth: 1, style: "linebr" },
  { id: "plot4", title: "Trend Flow Line", color: "#787b86", lineWidth: 3 }
];
var metadata = {
  title: "Ultra Smart Trail",
  shortTitle: "Ultra Smart Trail",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = cfg.length;
  const na = (v) => v === null || v === void 0 ? NaN : v;
  const hmaLen = Math.trunc(L * 100 / 24 * 20 / 100);
  const w1 = Math.round(L / 3);
  const w2 = Math.round((L - w1) / 3);
  const bearHalf = String(color.new(cfg.bearColor, 50));
  const bullHalf = String(color.new(cfg.bullColor, 50));
  const bearClear = String(color.new(cfg.bearColor, 100));
  const bullClear = String(color.new(cfg.bullColor, 100));
  const bear80 = String(color.new(cfg.bearColor, 80));
  const bull80 = String(color.new(cfg.bullColor, 80));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      for (const len of [hmaLen / 2, hmaLen, Math.floor(Math.sqrt(hmaLen)), w2, w1])
        taCore.wma([], len);
      const s = {
        wHalf: taStep.wma(),
        wFull: taStep.wma(),
        hma: taStep.wma(),
        dw2: taStep.wma(),
        dw1: taStep.wma(),
        sd: new WindowStdev(L),
        tfl: [],
        close: [],
        upper1: [],
        lower1: [],
        upper2: [],
        lower2: [],
        plots: Array.from({ length: 5 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.wHalf, s.wFull, s.hma, s.dw2, s.dw1, s.sd];
      s.series = [s.tfl, s.close, s.upper1, s.lower1, s.upper2, s.lower2, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const c = bars[i].close;
      s.close[i] = c;
      const diff = 2 * na(s.wHalf.step(c, hmaLen / 2)) - na(s.wFull.step(c, hmaLen));
      const hma = s.hma.step(diff, Math.floor(Math.sqrt(hmaLen)));
      const dwma = s.dw1.step(s.dw2.step(c, w2), w1);
      const tfl = (na(hma) + na(dwma) + na(hma)) / 3;
      s.tfl[i] = tfl;
      const sd = s.sd.step(c);
      const dev1 = cfg.multiplier1 * na(sd);
      const dev2 = cfg.multiplier2 * na(sd);
      const upper1 = tfl + dev1;
      const lower1 = tfl - dev1;
      const upper2 = tfl + dev2;
      const lower2 = tfl - dev2;
      s.upper1[i] = upper1;
      s.lower1[i] = lower1;
      const past = i - cfg.smooth >= 0 ? s.tfl[i - cfg.smooth] : NaN;
      const up = gt(tfl, past);
      const tflColor = ge(c, tfl) && up ? cfg.bullColor : le(c, tfl) && !up ? cfg.bearColor : cfg.baseColor;
      const prevClose = i > 0 ? s.close[i - 1] : NaN;
      const notTooLow = gt(prevClose, lower2);
      const notTooHigh = lt(prevClose, upper2);
      const p = s.plots;
      p[0][i] = { time: t, value: !up && notTooHigh ? fin(upper2) : NaN, color: bearHalf };
      p[1][i] = { time: t, value: up && notTooLow ? fin(lower2) : NaN, color: bullHalf };
      p[2][i] = { time: t, value: !up && notTooHigh ? fin(upper1) : NaN, color: bearClear };
      p[3][i] = { time: t, value: up && notTooLow ? fin(lower1) : NaN, color: bullClear };
      p[4][i] = { time: t, value: cfg.showTfl ? fin(tfl) : NaN, color: tflColor };
      s.upper2[i] = upper2;
      s.lower2[i] = lower2;
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        fills: [
          // fill(plotLevelLower2, plotLevelLower1, fLowerBand1, fLowerBand2, color.new(cBull, 100), color.new(cBull, 80))
          { plot1: "plot1", plot2: "plot3", options: { title: "Smart Trail Lower" }, gradient: {
            topValue: s.lower1.slice(),
            bottomValue: s.lower2.slice(),
            topColor: new Array(n).fill(bullClear),
            bottomColor: new Array(n).fill(bull80)
          } },
          // fill(plotLevelUpper1, plotLevelUpper2, fUpperBand1, fUpperBand2, color.new(cBear, 100), color.new(cBear, 80))
          { plot1: "plot2", plot2: "plot0", options: { title: "Smart Trail Upper" }, gradient: {
            topValue: s.upper1.slice(),
            bottomValue: s.upper2.slice(),
            topColor: new Array(n).fill(bearClear),
            bottomColor: new Array(n).fill(bear80)
          } }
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
var UltraSmartTrail = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  UltraSmartTrail,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

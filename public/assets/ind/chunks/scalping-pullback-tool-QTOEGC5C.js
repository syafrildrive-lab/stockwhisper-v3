import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/scalping-pullback-tool.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  hiLoLen: 34,
  fastEMAlength: 89,
  mediumEMAlength: 200,
  slowEMAlength: 600,
  showFastEMA: true,
  showMediumEMA: true,
  showSlowEMA: false,
  showHHLL: false,
  showFractals: true,
  filterBW: false,
  showBarColor: true,
  showBuySell: true,
  lookback: 3,
  delayArrow: false,
  showTrendBGcolor: true,
  useHAcandles: true
};
var inputConfig = [
  { id: "hiLoLen", type: "int", title: "High Low PAC channel Length", defval: 34, min: 2 },
  { id: "fastEMAlength", type: "int", title: "fastEMAlength", defval: 89, min: 2 },
  { id: "mediumEMAlength", type: "int", title: "mediumEMAlength", defval: 200, min: 2 },
  { id: "slowEMAlength", type: "int", title: "slowEMAlength", defval: 600, min: 2 },
  { id: "showFastEMA", type: "bool", title: "ShowFastEMA", defval: true },
  { id: "showMediumEMA", type: "bool", title: "ShowMediumEMA", defval: true },
  { id: "showSlowEMA", type: "bool", title: "ShowSlowEMA", defval: false },
  { id: "showHHLL", type: "bool", title: "ShowHHLL", defval: false },
  { id: "showFractals", type: "bool", title: "ShowFractals", defval: true },
  { id: "filterBW", type: "bool", title: "Show Ideal Fractals Only", defval: false },
  { id: "showBarColor", type: "bool", title: "Show coloured Bars around PAC", defval: true },
  { id: "showBuySell", type: "bool", title: "Show Buy/Sell Alert Arrows", defval: true },
  { id: "lookback", type: "int", title: "Pullback Lookback for PAC Cross Check", defval: 3, min: 1 },
  { id: "delayArrow", type: "bool", title: "Show Alert Arrows Only on Closed Candles", defval: false },
  { id: "showTrendBGcolor", type: "bool", title: "ShowTrendBGcolor", defval: true },
  { id: "useHAcandles", type: "bool", title: "Use Heikin Ashi Candles in Algo Calculations", defval: true }
];
var GRAY = "#787B86";
var RED = "#FF5252";
var BLUE = "#2196F3";
var GREEN = "#4CAF50";
var YELLOW = "#FFEB3B";
var BLACK = "#363A45";
var LIME = "#00E676";
var MAROON = "#880E4F";
var T = (c, transp) => String(color.new(c, transp));
var plotConfig = [
  // The titles are those of the original: "High PAC EMA" is the EMA of the low and "Low PAC EMA" the EMA of the high
  { id: "plot0", title: "High PAC EMA", color: T(GRAY, 50), lineWidth: 1 },
  { id: "plot1", title: "Low PAC EMA", color: T(GRAY, 50), lineWidth: 1 },
  { id: "plot2", title: "Close PAC EMA", color: RED, lineWidth: 2 },
  { id: "plot3", title: "fastEMA", color: T(GREEN, 20), lineWidth: 2 },
  { id: "plot4", title: "mediumEMA", color: T(BLUE, 20), lineWidth: 3 },
  { id: "plot5", title: "slowEMA", color: T(BLACK, 20), lineWidth: 4 }
];
var fillConfig = [
  { id: "fill_0", plot1: "plot0", plot2: "plot1", color: T(GRAY, 90), title: "Fill HiLo PAC" }
];
var metadata = {
  title: "Scalping PullBack Tool R1.1 by JustUncleL",
  shortTitle: "SCALPTOOL R1.1",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var highAt = (bars, k) => k >= 0 ? bars[k].high : NaN;
var lowAt = (bars, k) => k >= 0 ? bars[k].low : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const delay = cfg.delayArrow ? 1 : 0;
  const bgGreen = T(GREEN, 90);
  const bgRed = T(RED, 90);
  const bgYellow = T(YELLOW, 90);
  const arrowUp = T(GREEN, 20);
  const arrowDown = T(MAROON, 20);
  return {
    init() {
      const s = {
        fast: taStep.ema(cfg.fastEMAlength),
        medium: taStep.ema(cfg.mediumEMAlength),
        slow: taStep.ema(cfg.slowEMAlength),
        pacCStep: taStep.ema(cfg.hiLoLen),
        pacLStep: taStep.ema(cfg.hiLoLen),
        pacUStep: taStep.ema(cfg.hiLoLen),
        tradeDirection: [],
        plots: [[], [], [], [], [], []],
        flags: [[], []],
        times: [[], []],
        markers: [],
        arrows: [],
        barColors: [],
        bgColors: [],
        steps: [],
        vars: {
          haOpen: NaN,
          haClose: NaN,
          tops: [NaN, NaN, NaN],
          bottoms: [NaN, NaN, NaN],
          sinceBelow: NaN,
          sinceAbove: NaN,
          sinceCloseAbove: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.fast, s.medium, s.slow, s.pacCStep, s.pacLStep, s.pacUStep];
      s.lists = [s.markers, s.arrows, s.barColors, s.bgColors, ...s.times];
      s.series = [s.tradeDirection, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      let haOpen = b.open;
      let haClose = b.close;
      let haHigh = b.high;
      let haLow = b.low;
      if (cfg.useHAcandles) {
        haClose = (b.open + b.high + b.low + b.close) / 4;
        haOpen = i > 0 ? (v.haOpen + v.haClose) / 2 : (b.open + b.close) / 2;
        haHigh = Math.max(b.high, haOpen, haClose);
        haLow = Math.min(b.low, haOpen, haClose);
        v.haOpen = haOpen;
        v.haClose = haClose;
      }
      const fastEMA = s.fast.step(haClose);
      const mediumEMA = s.medium.step(haClose);
      const slowEMA = s.slow.step(haClose);
      const pacC = s.pacCStep.step(haClose);
      const pacL = s.pacLStep.step(haLow);
      const pacU = s.pacUStep.step(haHigh);
      const trendDirection = gt(fastEMA, mediumEMA) && gt(pacL, mediumEMA) ? 1 : lt(fastEMA, mediumEMA) && lt(pacU, mediumEMA) ? -1 : 0;
      const h0 = highAt(bars, i), h1 = highAt(bars, i - 1), h2 = highAt(bars, i - 2), h3 = highAt(bars, i - 3), h4 = highAt(bars, i - 4);
      const l0 = lowAt(bars, i), l1 = lowAt(bars, i - 1), l2 = lowAt(bars, i - 2), l3 = lowAt(bars, i - 3), l4 = lowAt(bars, i - 4);
      const topf = cfg.filterBW ? lt(h4, h3) && lt(h3, h2) && gt(h2, h1) && gt(h1, h0) : lt(h4, h2) && le(h3, h2) && ge(h2, h1) && gt(h2, h0);
      const botf = cfg.filterBW ? gt(l4, l3) && gt(l3, l2) && lt(l2, l1) && lt(l1, l0) : gt(l4, l2) && ge(l3, l2) && le(l2, l1) && lt(l2, l0);
      const tops = v.tops;
      const bottoms = v.bottoms;
      if (topf) {
        tops[2] = tops[1];
        tops[1] = tops[0];
        tops[0] = h2;
      }
      if (botf) {
        bottoms[2] = bottoms[1];
        bottoms[1] = bottoms[0];
        bottoms[0] = l2;
      }
      const higherhigh = topf && lt(tops[1], tops[0]) && lt(tops[2], tops[0]);
      const lowerhigh = topf && gt(tops[1], tops[0]) && gt(tops[2], tops[0]);
      const higherlow = botf && lt(bottoms[1], bottoms[0]) && lt(bottoms[2], bottoms[0]);
      const lowerlow = botf && gt(bottoms[1], bottoms[0]) && gt(bottoms[2], bottoms[0]);
      if (cfg.showBarColor) {
        s.barColors.push({ time, color: gt(haClose, pacU) ? BLUE : lt(haClose, pacL) ? RED : GRAY });
      }
      if (cfg.showTrendBGcolor) {
        s.bgColors.push({ time, color: trendDirection === 1 ? bgGreen : trendDirection === -1 ? bgRed : bgYellow });
      }
      const markers = s.markers;
      if (i >= 2) {
        const at = bars[i - 2].time;
        if (cfg.showFractals && topf)
          markers.push({ time: at, position: "aboveBar", shape: "triangleDown", color: RED, id: "shape0" });
        if (cfg.showFractals && botf)
          markers.push({ time: at, position: "belowBar", shape: "triangleUp", color: LIME, id: "shape1" });
        if (cfg.showHHLL && higherhigh)
          markers.push({ time: at, position: "aboveBar", shape: "square", color: MAROON, text: "[HH]", id: "shape2" });
        if (cfg.showHHLL && lowerhigh)
          markers.push({ time: at, position: "aboveBar", shape: "square", color: MAROON, text: "[LH]", id: "shape3" });
        if (cfg.showHHLL && higherlow)
          markers.push({ time: at, position: "belowBar", shape: "square", color: GREEN, text: "[HL]", id: "shape4" });
        if (cfg.showHHLL && lowerlow)
          markers.push({ time: at, position: "belowBar", shape: "square", color: GREEN, text: "[LL]", id: "shape5" });
      }
      v.sinceBelow = lt(haClose, pacC) ? 0 : v.sinceBelow + 1;
      v.sinceAbove = gt(haClose, pacC) ? 0 : v.sinceAbove + 1;
      v.sinceCloseAbove = gt(b.close, pacC) ? 0 : v.sinceCloseAbove + 1;
      if (v.sinceBelow > 0)
        markers.push({ time, position: "bottom", shape: "xcross", color: "transparent", id: "shape6" });
      if (v.sinceCloseAbove > 0)
        markers.push({ time, position: "bottom", shape: "xcross", color: "transparent", id: "shape7" });
      const pacExitU = lt(haOpen, pacU) && gt(haClose, pacU) && le(v.sinceBelow, cfg.lookback);
      const pacExitL = gt(haOpen, pacL) && lt(haClose, pacL) && le(v.sinceAbove, cfg.lookback);
      const buy = trendDirection === 1 && pacExitU;
      const sell = trendDirection === -1 && pacExitL;
      const td = s.tradeDirection;
      const prev = i > 0 ? td[i - 1] : 0;
      const dir = prev === 1 && lt(haClose, pacC) ? 0 : prev === -1 && gt(haClose, pacC) ? 0 : prev === 0 && buy ? 1 : prev === 0 && sell ? -1 : prev;
      td[i] = dir;
      if (cfg.showBuySell && i - delay >= 0) {
        const before = i - delay - 1 >= 0 ? td[i - delay - 1] : 0;
        const now = td[i - delay];
        if (before === 0 && now !== 0) {
          s.arrows.push({ time: bars[i - delay].time, id: "arrow0", value: now, color: now > 0 ? arrowUp : arrowDown });
        }
      }
      const long = prev === 0 && dir === 1;
      const short = prev === 0 && dir === -1;
      s.flags[0][i] = long;
      s.flags[1][i] = short;
      if (long)
        s.times[0].push(time);
      if (short)
        s.times[1].push(time);
      s.plots[0][i] = { time, value: pacL };
      s.plots[1][i] = { time, value: pacU };
      s.plots[2][i] = { time, value: pacC };
      s.plots[3][i] = { time, value: cfg.showFastEMA ? fastEMA : NaN };
      s.plots[4][i] = { time, value: cfg.showMediumEMA ? mediumEMA : NaN };
      s.plots[5][i] = { time, value: cfg.showSlowEMA ? slowEMA : NaN };
    },
    copyVars: (v) => ({ ...v, tops: v.tops.slice(), bottoms: v.bottoms.slice() }),
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice(),
          plot5: s.plots[5].slice()
        },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: T(GRAY, 90), title: "Fill HiLo PAC" } }],
        markers: s.markers.slice(),
        arrows: s.arrows.slice(),
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(Long, "Buy Condition") / alertcondition(Short, "Sell Condition")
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
  { id: "alert0", title: "Buy Condition", message: "BUY" },
  { id: "alert1", title: "Sell Condition", message: "SELL" }
];
var ScalpingPullbackTool = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  alertConditions
};
export {
  ScalpingPullbackTool,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};

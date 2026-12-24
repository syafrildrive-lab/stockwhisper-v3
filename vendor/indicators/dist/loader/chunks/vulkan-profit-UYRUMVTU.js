import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vulkan-profit.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastWmaPeriod: 3,
  mediumWmaPeriod: 8,
  fastEmaPeriod: 18,
  slowEmaPeriod: 28,
  showMas: true,
  showSignals: true,
  showColoredLine: true,
  lineWidth: 2,
  lineOffset: 0.5
};
var inputConfig = [
  { id: "fastWmaPeriod", type: "int", title: "Fast WMA Period", defval: 3, min: 1, max: 50 },
  { id: "mediumWmaPeriod", type: "int", title: "Medium WMA Period", defval: 8, min: 1, max: 50 },
  { id: "fastEmaPeriod", type: "int", title: "Fast EMA Period", defval: 18, min: 1, max: 100 },
  { id: "slowEmaPeriod", type: "int", title: "Slow EMA Period", defval: 28, min: 1, max: 100 },
  { id: "showMas", type: "bool", title: "Show Moving Averages", defval: true },
  { id: "showSignals", type: "bool", title: "Show Buy/Sell Signals", defval: true },
  { id: "showColoredLine", type: "bool", title: "Show Colored Line", defval: true },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 2, min: 1, max: 5 },
  { id: "lineOffset", type: "float", title: "Line Offset (% of ATR)", defval: 0.5, min: 0.1, max: 3, step: 0.1 }
];
var BULL = "#00C176";
var BEAR = "#FF6B6B";
var NEUTRAL = "#B2B5BE";
var plotConfig = [
  { id: "plot0", title: "Signal Line", color: BULL, lineWidth: 2 },
  { id: "plot1", title: "Fast WMA (3)", color: "#1E88E5", lineWidth: 1 },
  { id: "plot2", title: "Medium WMA (8)", color: "#42A5F5", lineWidth: 1 },
  { id: "plot3", title: "Fast EMA (18)", color: "#FFA726", lineWidth: 1 },
  { id: "plot4", title: "Slow EMA (28)", color: "#FF7043", lineWidth: 2 }
];
var metadata = {
  title: "Vulkan Profit",
  shortTitle: "Vulkan Profit",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var bullColor = String(color.new(BULL, 0));
var bearColor = String(color.new(BEAR, 0));
var neutralColor = String(color.new(NEUTRAL, 0));
var MA_COLORS = [String(color.new("#1E88E5", 0)), String(color.new("#42A5F5", 0)), String(color.new("#FFA726", 0)), String(color.new("#FF7043", 0))];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const fastWma = taStep.wma();
      const mediumWma = taStep.wma();
      const fastEma = taStep.ema(cfg.fastEmaPeriod);
      const slowEma = taStep.ema(cfg.slowEmaPeriod);
      const atr = taStep.atr(14);
      const s = {
        fastWma,
        mediumWma,
        fastEma,
        slowEma,
        atr,
        signalLine: [],
        ma: [[], [], [], []],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [fastWma, mediumWma, fastEma, slowEma, atr],
        vars: { prevBullish: false, prevBearish: false, signalState: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.signalLine, ...s.ma, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const fastWma = s.fastWma.step(b.close, cfg.fastWmaPeriod);
      const mediumWma = s.mediumWma.step(b.close, cfg.mediumWmaPeriod);
      const fastEma = s.fastEma.step(b.close);
      const slowEma = s.slowEma.step(b.close);
      const atr = s.atr.step(b.high, b.low, b.close);
      const v = s.vars;
      const minShort = Math.min(fastWma, mediumWma);
      const maxShort = Math.max(fastWma, mediumWma);
      const minLong = Math.min(fastEma, slowEma);
      const maxLong = Math.max(fastEma, slowEma);
      const bullish = gt(minShort, maxLong);
      const bearish = gt(minLong, maxShort);
      const buy = bullish && !v.prevBullish;
      const sell = bearish && !v.prevBearish;
      v.prevBullish = bullish;
      v.prevBearish = bearish;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(t);
      if (sell)
        s.times[1].push(t);
      if (buy)
        v.signalState = 1;
      else if (sell)
        v.signalState = -1;
      else if (bullish && v.signalState !== 1)
        v.signalState = 1;
      else if (bearish && v.signalState !== -1)
        v.signalState = -1;
      const c = v.signalState === 1 ? bullColor : v.signalState === -1 ? bearColor : neutralColor;
      const pos = b.low - atr * cfg.lineOffset;
      s.signalLine[i] = { time: t, value: cfg.showColoredLine ? pos : NaN, color: c };
      if (cfg.showSignals && buy) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: bullColor, size: "normal" });
      }
      if (cfg.showSignals && sell) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: bearColor, size: "normal" });
      }
      const mas = [fastWma, mediumWma, fastEma, slowEma];
      for (let k = 0; k < 4; k++)
        s.ma[k][i] = { time: t, value: cfg.showMas ? mas[k] : NaN, color: MA_COLORS[k] };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.signalLine.slice(),
          plot1: s.ma[0].slice(),
          plot2: s.ma[1].slice(),
          plot3: s.ma[2].slice(),
          plot4: s.ma[3].slice()
        },
        markers: s.markers.slice(),
        // alertcondition(buy_signal, ...) / alertcondition(sell_signal, ...)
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
  { id: "alert0", title: "Vulkan Profit Buy Signal", message: "Vulkan Profit: BUY Signal" },
  { id: "alert1", title: "Vulkan Profit Sell Signal", message: "Vulkan Profit: SELL Signal" }
];
var VulkanProfit = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VulkanProfit,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buyers-vs-sellers.ts
import { taStep, math, color } from "oakscriptjs";
var defaultInputs = {
  length: 6,
  atrlength: 288,
  bullishtreshold: 0,
  bearishtreshold: 0,
  netmovelength: 3
};
var inputConfig = [
  { id: "length", type: "int", title: "Number of Bars To Include In The Calculation", defval: 6, group: "Size of The Data Sample" },
  {
    id: "atrlength",
    type: "int",
    title: "Length of The ATR",
    defval: 288,
    group: "Length of The ATR Used For Normalization of The Price Changes"
  },
  { id: "bullishtreshold", type: "float", title: "Bullish Bias Threshold", defval: 0, group: "Threshold For The Directional Bias" },
  { id: "bearishtreshold", type: "float", title: "Bearish Bias Threshold", defval: 0, group: "Threshold For The Directional Bias" },
  {
    id: "netmovelength",
    type: "int",
    title: "Net Move Average Length",
    defval: 3,
    group: "The Average of The Sum of Bullish & Bearish Moves"
  }
];
var INVISIBLE = String(color.new(color.white, 100));
var BIAS_BULL = String(color.new("#22ab94", 100));
var BIAS_BEAR = String(color.new("#f7525f", 100));
var BULL_FILL = String(color.new("#1848cc", 40));
var BEAR_FILL = String(color.new("#c2185b", 40));
var BULL_BG = String(color.new("#1848cc", 80));
var BEAR_BG = String(color.new("#c2185b", 80));
var plotConfig = [
  { id: "plot0", title: "ATR - Normalization of Price Movements", color: INVISIBLE, lineWidth: 1 },
  { id: "plot1", title: "Directional Bias", color: INVISIBLE, lineWidth: 1 },
  { id: "plot2", title: "Zero Line", color: color.gray, lineWidth: 1 },
  { id: "plot3", title: "Average Bullish Move", color: "#3179f5", lineWidth: 1 },
  { id: "plot4", title: "Average Bearish Move", color: "#ec407a", lineWidth: 1 },
  { id: "plot5", title: "The Sum of Bullish & Bearish Moves", color: "#d58a0a", lineWidth: 1 }
];
var metadata = {
  title: "Buyers vs Sellers",
  shortTitle: "Buyers vs Sellers",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, bullishtreshold, bearishtreshold } = cfg;
  return {
    init() {
      const atr = taStep.atr(cfg.atrlength);
      const ema = taStep.ema(cfg.netmovelength);
      const plots = [[], [], [], [], [], []];
      const bgColors = [];
      return { atr, ema, plots, bgColors, steps: [atr, ema], vars: {}, lists: [], series: [...plots, bgColors] };
    },
    bar(s, k, bars) {
      const b = bars[k];
      const atr = s.atr.step(b.high, b.low, b.close);
      let bullishsum = 0;
      let bearishsum = 0;
      for (let i = 0; i <= length - 1; i++) {
        const difference = k - i >= 0 ? bars[k - i].open - bars[k - i].close : NaN;
        if (lt(difference, 0))
          bullishsum = bullishsum + difference;
        else
          bearishsum = bearishsum + difference;
      }
      const bullishsumcorrect = bullishsum * -1;
      const bearishsumcorrect = bearishsum * -1;
      const bullishatr = bullishsumcorrect / (atr / 100);
      const bearishatr = bearishsumcorrect / (atr / 100);
      const bullishaverage = bullishatr / length;
      const bearishaverage = bearishatr / length;
      const bearishaveragepositive = bearishaverage * -1;
      const netmove = bullishaverage + bearishaverage;
      const bias = math.log(bullishaverage / bearishaveragepositive);
      const netmoveaverage = s.ema.step(netmove);
      const time = b.time;
      const bullishbias = gt(bias, bullishtreshold);
      const bearishbias = lt(bias, bearishtreshold);
      const p = s.plots;
      p[0][k] = { time, value: fin(atr), color: INVISIBLE };
      p[1][k] = { time, value: fin(bias), color: bullishbias ? BIAS_BULL : bearishbias ? BIAS_BEAR : INVISIBLE };
      p[2][k] = { time, value: 0, color: color.gray };
      p[3][k] = { time, value: fin(bullishaverage), color: "#3179f5" };
      p[4][k] = { time, value: fin(bearishaverage), color: "#ec407a" };
      p[5][k] = { time, value: fin(netmoveaverage), color: "#d58a0a" };
      s.bgColors[k] = { time, color: bullishbias ? BULL_BG : bearishbias ? BEAR_BG : INVISIBLE };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: [
          { plot1: "plot2", plot2: "plot3", options: { title: "Bullish Move Fill", color: BULL_FILL } },
          { plot1: "plot2", plot2: "plot4", options: { title: "Bearish Move Fill", color: BEAR_FILL } }
        ],
        bgColors: s.bgColors.slice()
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
var BuyersVsSellers = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuyersVsSellers,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

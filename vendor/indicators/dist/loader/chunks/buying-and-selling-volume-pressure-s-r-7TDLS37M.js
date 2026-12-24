import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buying-and-selling-volume-pressure-s-r.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  devMultiplier: 2,
  lookback: 10
};
var inputConfig = [
  { id: "length", type: "int", title: "Mid Line Length", defval: 20, min: 1 },
  { id: "devMultiplier", type: "float", title: "Deviation Multiplier", defval: 2 },
  { id: "lookback", type: "int", title: "Cumulative Lookback", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Support", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Resistance", color: color.red, lineWidth: 2 },
  { id: "plot2", title: "MidLine", color: color.white, lineWidth: 2 },
  { id: "plot3", title: "UpperLine", color: color.yellow, lineWidth: 2 },
  { id: "plot4", title: "LowerLine", color: color.yellow, lineWidth: 2 }
];
var metadata = {
  title: "Cumulative Buying and Selling Volume Pressure with Dynamic S/R",
  shortTitle: "Cumulative Buying and Selling Volume Pressure with Dynamic S/R",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, devMultiplier, lookback } = cfg;
  const nz = (x) => Number.isFinite(x) ? x : 0;
  const textColor = color.blue;
  return {
    init() {
      const s = {
        sma: new WindowSma(length),
        dev: new WindowStdev(length),
        cumBuy: [],
        cumSell: [],
        cBuy: [],
        cSell: [],
        support: [],
        resistance: [],
        mid: [],
        plots: [[], [], [], [], []],
        markers: [],
        steps: [],
        vars: { sb: 0, ss: 0, trendState: 0, prevTrend: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.sma, s.dev];
      s.lists = [s.markers];
      s.series = [s.cumBuy, s.cumSell, s.cBuy, s.cSell, s.support, s.resistance, s.mid, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const vol = b.volume ?? NaN;
      const denominator = b.high - b.low;
      const nonZero = !isNaN(denominator) && Math.abs(denominator) > EPS;
      const buying = nonZero ? vol * (b.close - b.low) / denominator : 0;
      const selling = nonZero ? vol * (b.high - b.close) / denominator : 0;
      if (!isNaN(buying))
        v.sb += buying;
      if (!isNaN(selling))
        v.ss += selling;
      s.cumBuy[i] = v.sb;
      s.cumSell[i] = v.ss;
      const cBuy = nz(i - lookback >= 0 ? v.sb - s.cumBuy[i - lookback] : NaN);
      const cSell = nz(i - lookback >= 0 ? v.ss - s.cumSell[i - lookback] : NaN);
      s.cBuy[i] = cBuy;
      s.cSell[i] = cSell;
      const bullishCross = i > 0 && le(s.cBuy[i - 1], s.cSell[i - 1]) && gt(cBuy, cSell);
      const bearishCross = i > 0 && ge(s.cBuy[i - 1], s.cSell[i - 1]) && lt(cBuy, cSell);
      const prevTrend = v.prevTrend;
      let trendState;
      if (bullishCross)
        trendState = 1;
      else if (bearishCross)
        trendState = -1;
      else
        trendState = prevTrend;
      v.trendState = trendState;
      const prevSupport = i > 0 ? s.support[i - 1] : NaN;
      let support;
      if (bullishCross)
        support = b.low;
      else if (eq(trendState, 1) && eq(prevTrend, 1))
        support = isNaN(prevSupport) ? b.low : Math.min(prevSupport, b.low);
      else if (isNaN(prevSupport))
        support = b.low;
      else
        support = prevSupport;
      s.support[i] = support;
      const prevResistance = i > 0 ? s.resistance[i - 1] : NaN;
      let resistance;
      if (bearishCross)
        resistance = b.high;
      else if (eq(trendState, -1) && eq(prevTrend, -1))
        resistance = isNaN(prevResistance) ? b.high : Math.max(prevResistance, b.high);
      else if (isNaN(prevResistance))
        resistance = b.high;
      else
        resistance = prevResistance;
      s.resistance[i] = resistance;
      v.prevTrend = trendState;
      const rawMid = (support + resistance) / 2;
      const mid = s.sma.step(rawMid);
      const sd = s.dev.step(rawMid);
      s.mid[i] = mid;
      const upper = mid + devMultiplier * sd;
      const lower = mid - devMultiplier * sd;
      const t = b.time;
      const f = (x) => Number.isFinite(x) ? x : NaN;
      s.plots[0][i] = { time: t, value: f(support) };
      s.plots[1][i] = { time: t, value: f(resistance) };
      s.plots[2][i] = { time: t, value: f(mid) };
      s.plots[3][i] = { time: t, value: f(upper) };
      s.plots[4][i] = { time: t, value: f(lower) };
      if (i >= 1) {
        const c = b.close;
        const c1 = bars[i - 1].close;
        if (le(c1, s.mid[i - 1]) && gt(c, mid)) {
          s.markers.push({ time: t, position: "belowBar", shape: "arrowUp", color: color.green, size: "tiny", text: "Buy", textColor });
        }
        if (ge(c1, s.mid[i - 1]) && lt(c, mid)) {
          s.markers.push({ time: t, position: "aboveBar", shape: "arrowDown", color: color.red, size: "tiny", text: "Sell", textColor });
        }
      }
    },
    result(s) {
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 },
        markers: s.markers.slice()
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
var BuyingAndSellingVolumePressureSR = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuyingAndSellingVolumePressureSR,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

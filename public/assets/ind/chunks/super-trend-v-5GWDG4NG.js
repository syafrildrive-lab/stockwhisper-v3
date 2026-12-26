import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/super-trend-v.ts
import {
  taStep,
  color,
  timeframe
} from "oakscriptjs";
var defaultInputs = {
  tf: 720,
  stMult: 1,
  stPeriod: 10,
  multiplier: 2,
  len5: 150
};
var inputConfig = [
  { id: "tf", type: "int", title: "tf", defval: 720 },
  { id: "stMult", type: "float", title: "SuperTrend Multiplier", defval: 1, min: 0, max: 100, step: 0.01 },
  { id: "stPeriod", type: "int", title: "SuperTrend Period", defval: 10, min: 1 },
  { id: "multiplier", type: "float", title: "TP", defval: 2, min: 1 },
  { id: "len5", type: "int", title: "TP length", defval: 150, min: 1 }
];
var RED = "#FF5252";
var BLUE = "#2196F3";
var LIME = "#00E676";
var ORANGE = "#FF9800";
var GREEN = "#4CAF50";
var WHITE = "#FFFFFF";
var C_LIME_60 = String(color.new(LIME, 60));
var C_ORANGE_60 = String(color.new(ORANGE, 60));
var C_LIME_80 = String(color.new(LIME, 80));
var C_ORANGE_80 = String(color.new(ORANGE, 80));
var F_LIME = String(color.new(LIME, 70));
var F_ORANGE = String(color.new(ORANGE, 70));
var plotConfig = [
  { id: "plot0", title: "Weighted EMA", color: RED, lineWidth: 1 },
  { id: "plot1", title: "Open EMA", color: BLUE, lineWidth: 1 },
  { id: "plot2", title: "Weighted EMA Cloud", color: C_LIME_60, lineWidth: 1 },
  { id: "plot3", title: "Open EMA Cloud", color: C_LIME_80, lineWidth: 2 },
  { id: "plot4", title: "SuperTrend", color: GREEN, lineWidth: 2, style: "cross" }
];
var fillConfig = [
  { id: "fill0", plot1: "plot2", plot2: "plot3", title: "Plots Background", palette: [F_LIME, F_ORANGE] }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "buy", style: "labelup", location: "belowbar", color: GREEN, text: "Buy", textcolor: WHITE, size: "small" },
  { id: "shape1", kind: "shape", title: "sell", style: "labeldown", location: "abovebar", color: RED, text: "Sell", textcolor: WHITE, size: "small" },
  { id: "shape2", kind: "shape", title: "low", style: "labelup", location: "belowbar", color: RED, text: "TP", textcolor: WHITE, size: "small" },
  { id: "shape3", kind: "shape", title: "high", style: "labeldown", location: "abovebar", color: GREEN, text: "TP", textcolor: WHITE, size: "small" }
];
var alertConditions = [
  { id: "alert0", title: "buy", message: "Alert Fired!" },
  { id: "alert1", title: "sell", message: "Alert Fired!" },
  { id: "alert2", title: "sell tp", message: "Alert Fired!" },
  { id: "alert3", title: "buy tp", message: "Alert Fired!" }
];
var metadata = {
  title: "Super trend V",
  shortTitle: "Super trend V",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const { tf, stMult, stPeriod, multiplier, len5 } = { ...defaultInputs, ...inputs };
  return {
    // the EMA length follows the chart timeframe (from the bar gaps without a chart timeframe)
    key: (bars, chart) => chartTimeframe(bars, chart),
    init(bars, chart) {
      const tfInfo = timeframe.info(chartTimeframe(bars, chart) || "1D");
      const len = tfInfo.isintraday && tfInfo.multiplier >= 1 ? Math.trunc(tf / tfInfo.multiplier * 7) : 7;
      const s = {
        cum: taStep.cum(),
        priceSpread: new WindowStdev(28),
        smooth: new WindowSma(14),
        vSpread: new WindowStdev(28),
        c: taStep.ema(len),
        o: taStep.ema(len),
        atr: taStep.atr(stPeriod),
        crossUp: taStep.crossover(),
        crossDn: taStep.crossunder(),
        sdev: new WindowStdev(len5),
        low1: taStep.crossover(),
        high1: taStep.crossunder(),
        stLine: [],
        plots: [[], [], [], [], []],
        fillColors: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        markers: [],
        steps: [],
        vars: { up1: NaN, dn1: NaN, trend: 1 },
        lists: [],
        series: []
      };
      s.steps = [s.cum, s.priceSpread, s.smooth, s.vSpread, s.c, s.o, s.atr, s.crossUp, s.crossDn, s.sdev, s.low1, s.high1];
      s.lists = [...s.times, s.markers];
      s.series = [s.stLine, ...s.plots, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const vs = s.vars;
      const spreadvol = (b.close - b.open) * 100 * ((b.volume ?? NaN) / ((b.high - b.low) * 100));
      const v = spreadvol + s.cum.step(spreadvol);
      const priceSpread = s.priceSpread.step(b.high - b.low);
      const dv = v - s.smooth.step(v);
      const vSpread = s.vSpread.step(dv);
      const shadow = dv / vSpread * priceSpread;
      const out = gt(shadow, 0) ? b.high + shadow : b.low + shadow;
      const c = s.c.step(out);
      const o = s.o.step(b.open);
      const atr = s.atr.step(b.high, b.low, b.close);
      const upLev = c - stMult * atr;
      const dnLev = c + stMult * atr;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const up1 = i > 0 ? vs.up1 : NaN;
      const dn1 = i > 0 ? vs.dn1 : NaN;
      const upTrend = gt(close1, up1) ? Math.max(upLev, up1) : upLev;
      const downTrend = lt(close1, dn1) ? Math.min(dnLev, dn1) : dnLev;
      const close = b.close;
      const trend = gt(close, dn1) ? 1 : lt(close, up1) ? -1 : i > 0 ? vs.trend : 1;
      const stLine = trend === 1 ? upTrend : downTrend;
      vs.up1 = upTrend;
      vs.dn1 = downTrend;
      vs.trend = trend;
      s.stLine[i] = stLine;
      const crossUp = s.crossUp.step(close, stLine);
      const crossDn = s.crossDn.step(close, stLine);
      let sumX = 0, sumY = 0, sumXSqr = 0, sumXY = 0;
      for (let k = 1; k <= len5; k++) {
        const j = i - (len5 - k);
        const val = j >= 0 ? bars[j].close : NaN;
        const per = k + 1;
        sumX = sumX + per;
        sumY = sumY + val;
        sumXSqr = sumXSqr + per * per;
        sumXY = sumXY + val * per;
      }
      const slope = (len5 * sumXY - sumX * sumY) / (len5 * sumXSqr - sumX * sumX);
      const average = sumY / len5;
      const intercept = average - slope * sumX / len5 + slope;
      const vwap1 = fin(intercept + slope * (len5 - 0));
      const sdev = s.sdev.step(close);
      const z1 = vwap1 + multiplier * sdev;
      const x1 = vwap1 - multiplier * sdev;
      const low1 = s.low1.step(close, x1);
      const high1 = s.high1.step(close, z1);
      const up = gt(c, o);
      const p = s.plots;
      p[0][i] = { time, value: fin(c) };
      p[1][i] = { time, value: fin(o) };
      p[2][i] = { time, value: fin(c), color: up ? C_LIME_60 : C_ORANGE_60 };
      p[3][i] = { time, value: fin(o), color: up ? C_LIME_80 : C_ORANGE_80 };
      s.fillColors[i] = up ? F_LIME : F_ORANGE;
      p[4][i] = { time, value: i > 0 ? fin(s.stLine[i - 1]) : NaN, color: trend === 1 ? GREEN : RED };
      const buy = !!crossUp && gt(close, o);
      const sell = !!crossDn && lt(close, o);
      const tpLow = !!low1;
      const tpHigh = !!high1;
      const f = s.flags;
      f[0][i] = buy;
      f[1][i] = sell;
      f[2][i] = tpLow;
      f[3][i] = tpHigh;
      for (let k = 0; k < 4; k++)
        if (f[k][i])
          s.times[k].push(time);
      if (buy)
        s.markers.push({ id: "shape0", time, position: "belowBar", shape: "labelUp", color: GREEN, text: "Buy", textColor: WHITE, size: "small" });
      if (sell)
        s.markers.push({ id: "shape1", time, position: "aboveBar", shape: "labelDown", color: RED, text: "Sell", textColor: WHITE, size: "small" });
      if (tpLow)
        s.markers.push({ id: "shape2", time, position: "belowBar", shape: "labelUp", color: RED, text: "TP", textColor: WHITE, size: "small" });
      if (tpHigh)
        s.markers.push({ id: "shape3", time, position: "aboveBar", shape: "labelDown", color: GREEN, text: "TP", textColor: WHITE, size: "small" });
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      const fills = [
        { id: "fill0", plot1: "plot2", plot2: "plot3", options: { title: "Plots Background" }, colors: s.fillColors.slice() }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        fills,
        markers: s.markers.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var SuperTrendV = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  shapeConfig,
  alertConditions
};
export {
  SuperTrendV,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};

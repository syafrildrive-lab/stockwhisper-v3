import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/lumina-trend-channels.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 21,
  multOuter: 2,
  multInner: 1,
  bullColor: "#00E676",
  bearColor: "#FF5252"
};
var inputConfig = [
  { id: "length", type: "int", title: "Channel Length", defval: 21, min: 5, group: "Calculation" },
  { id: "multOuter", type: "float", title: "Outer Band Multiplier", defval: 2, step: 0.1, group: "Calculation" },
  { id: "multInner", type: "float", title: "Inner Band Multiplier", defval: 1, step: 0.1, group: "Calculation" },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#00E676", group: "Style" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#FF5252", group: "Style" }
];
var plotConfig = [
  { id: "plot0", title: "Upper Outer", color: String(color.new("#00E676", 50)), lineWidth: 1 },
  { id: "plot1", title: "Upper Inner", color: String(color.new("#00E676", 70)), lineWidth: 1 },
  { id: "plot2", title: "Baseline", color: "#00E676", lineWidth: 2 },
  { id: "plot3", title: "Lower Inner", color: String(color.new("#00E676", 70)), lineWidth: 1 },
  { id: "plot4", title: "Lower Outer", color: String(color.new("#00E676", 50)), lineWidth: 1 },
  { id: "plot5", title: "Trend Change", color: "#00E676", lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "Lumina Trend Channels [Pineify]",
  shortTitle: "Lumina Channels [Pineify]",
  overlay: true
};
var EPS = 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        ema: taStep.ema(cfg.length),
        atr: taStep.atr(cfg.length),
        basis: [],
        plots: Array.from({ length: 6 }, () => []),
        fillCols: [[], [], [], []],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { trend: 1, rises: 0, falls: 0, lastClose: NaN, lastBasis: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.ema, s.atr];
      s.lists = [s.markers, ...s.times];
      s.series = [s.basis, ...s.plots, ...s.fillCols, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const bs = s.ema.step(b.close);
      const atr = s.atr.step(b.high, b.low, b.close);
      s.basis[i] = bs;
      const prevBasis = i > 0 ? s.basis[i - 1] : NaN;
      if (Number.isFinite(bs) && Number.isFinite(prevBasis)) {
        v.rises = !Number.isNaN(bs) && !Number.isNaN(prevBasis) && bs - prevBasis > EPS ? v.rises + 1 : 0;
        v.falls = !Number.isNaN(bs) && !Number.isNaN(prevBasis) && prevBasis - bs > EPS ? v.falls + 1 : 0;
      }
      const rising = v.rises >= 2;
      const falling = v.falls >= 2;
      const prevTrend = v.trend;
      v.trend = rising ? 1 : falling ? -1 : v.trend;
      const trend = v.trend;
      const css = trend === 1 ? cfg.bullColor : cfg.bearColor;
      const c50 = String(color.new(css, 50));
      const c70 = String(color.new(css, 70));
      const c85 = String(color.new(css, 85));
      const t = b.time;
      s.plots[0][i] = { time: t, value: bs + atr * cfg.multOuter, color: c50 };
      s.plots[1][i] = { time: t, value: bs + atr * cfg.multInner, color: c70 };
      s.plots[2][i] = { time: t, value: bs, color: css };
      s.plots[3][i] = { time: t, value: bs - atr * cfg.multInner, color: c70 };
      s.plots[4][i] = { time: t, value: bs - atr * cfg.multOuter, color: c50 };
      s.fillCols[0][i] = c85;
      s.fillCols[1][i] = c70;
      s.fillCols[2][i] = c70;
      s.fillCols[3][i] = c85;
      const changed = i > 0 && trend !== prevTrend;
      s.plots[5][i] = { time: t, value: changed ? bs : NaN, color: css };
      let crossUp = false;
      let crossDown = false;
      if (!isNaN(b.close) && !isNaN(bs)) {
        if (!isNaN(v.lastClose)) {
          crossUp = b.close > bs && v.lastClose <= v.lastBasis;
          crossDown = b.close < bs && v.lastClose >= v.lastBasis;
        }
        v.lastClose = b.close;
        v.lastBasis = bs;
      }
      const buy = crossUp && trend === 1;
      const sell = crossDown && trend === -1;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      s.flags[2][i] = changed;
      if (buy)
        s.times[0].push(t);
      if (sell)
        s.times[1].push(t);
      if (changed)
        s.times[2].push(t);
      if (buy) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: cfg.bullColor, size: "small" });
      }
      if (sell) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: cfg.bearColor, size: "small" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: Object.fromEntries(s.plots.map((p, k) => [`plot${k}`, p.slice()])),
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Outer Upper Fill" }, colors: s.fillCols[0].slice() },
          { plot1: "plot1", plot2: "plot2", options: { title: "Inner Upper Fill" }, colors: s.fillCols[1].slice() },
          { plot1: "plot2", plot2: "plot3", options: { title: "Inner Lower Fill" }, colors: s.fillCols[2].slice() },
          { plot1: "plot3", plot2: "plot4", options: { title: "Outer Lower Fill" }, colors: s.fillCols[3].slice() }
        ],
        markers: s.markers.slice(),
        // alertcondition(buySignal, ...) / alertcondition(sellSignal, ...) / alertcondition(ta.change(trend) != 0, ...)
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
  { id: "alert0", title: "Buy Signal", message: "Lumina Channels: Bullish Entry Detected" },
  { id: "alert1", title: "Sell Signal", message: "Lumina Channels: Bearish Entry Detected" },
  { id: "alert2", title: "Trend Change", message: "Lumina Channels: Channel Trend Changed Color" }
];
var LuminaTrendChannels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LuminaTrendChannels,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

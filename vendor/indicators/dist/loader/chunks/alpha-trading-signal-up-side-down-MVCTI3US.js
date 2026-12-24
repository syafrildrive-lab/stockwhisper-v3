import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/alpha-trading-signal-up-side-down.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  periods: 10,
  src: "hl2",
  multiplier: 3,
  changeATR: true,
  showSignals: true,
  highlighting: true
};
var inputConfig = [
  { id: "periods", type: "int", title: "ATR Period", defval: 10 },
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "multiplier", type: "float", title: "ATR Multiplier", defval: 3, step: 0.1 },
  { id: "changeATR", type: "bool", title: "Change ATR Calculation Method ?", defval: true },
  { id: "showSignals", type: "bool", title: "Show Buy/Sell Signals ?", defval: true },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off ?", defval: true }
];
var GREEN = String(color.new(color.green, 0));
var RED = String(color.new(color.red, 0));
var WHITE = String(color.new(color.white, 0));
var DRAWING_BLUE = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Up Trend", color: GREEN, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Down Trend", color: RED, lineWidth: 2, style: "linebr" },
  { id: "plot2", title: "OHLC4", color: DRAWING_BLUE, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "buy sell",
  shortTitle: "buy sell",
  overlay: true,
  format: "price",
  precision: 2
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      let atr;
      if (cfg.changeATR) {
        atr = taStep.atr(cfg.periods);
      } else {
        const tr = taStep.tr();
        const sma = new WindowSma(cfg.periods);
        atr = { step: (h, l, c) => sma.step(tr.step(h, l, c)), commit: () => {
          tr.commit();
          sma.commit();
        } };
      }
      const s = {
        atr,
        up: [],
        dn: [],
        trendArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        upColors: [],
        dnColors: [],
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [atr],
        vars: { trend: 1 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.up, s.dn, s.trendArr, s.plot0, s.plot1, s.plot2, s.upColors, s.dnColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { up, dn, trendArr } = s;
      const src = value(b) ?? NaN;
      const atr = s.atr.step(b.high, b.low, b.close) ?? NaN;
      const c1 = i > 0 ? bars[i - 1].close : NaN;
      let u = src - cfg.multiplier * atr;
      const up1 = i > 0 && !isNaN(up[i - 1]) ? up[i - 1] : u;
      u = gt(c1, up1) ? Math.max(u, up1) : u;
      let d = src + cfg.multiplier * atr;
      const dn1 = i > 0 && !isNaN(dn[i - 1]) ? dn[i - 1] : d;
      d = lt(c1, dn1) ? Math.min(d, dn1) : d;
      up[i] = u;
      dn[i] = d;
      const close = b.close;
      let trend = s.vars.trend;
      trend = trend === -1 && gt(close, dn1) ? 1 : trend === 1 && lt(close, up1) ? -1 : trend;
      s.vars.trend = trend;
      trendArr[i] = trend;
      const time = b.time;
      const prev = i > 0 ? trendArr[i - 1] : NaN;
      const buySignal = trend === 1 && prev === -1;
      const sellSignal = trend === -1 && prev === 1;
      const change = i > 0 && trend !== prev;
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      s.flags[2][i] = change;
      if (buySignal)
        s.times[0].push(time);
      if (sellSignal)
        s.times[1].push(time);
      if (change)
        s.times[2].push(time);
      if (buySignal && !isNaN(u)) {
        s.markers.push({ time, position: "atPriceMiddle", price: u, shape: "circle", color: GREEN, size: "tiny", id: "shape0" });
        if (cfg.showSignals) {
          s.markers.push({
            time,
            position: "atPriceBottom",
            price: u,
            shape: "labelUp",
            color: GREEN,
            size: "tiny",
            text: "Buy",
            textColor: WHITE,
            id: "shape1"
          });
        }
      }
      if (sellSignal && !isNaN(d)) {
        s.markers.push({ time, position: "atPriceMiddle", price: d, shape: "circle", color: RED, size: "tiny", id: "shape2" });
        if (cfg.showSignals) {
          s.markers.push({
            time,
            position: "atPriceTop",
            price: d,
            shape: "labelDown",
            color: RED,
            size: "tiny",
            text: "Sell",
            textColor: WHITE,
            id: "shape3"
          });
        }
      }
      s.plot0[i] = { time, value: trend === 1 ? u : NaN, color: GREEN };
      s.plot1[i] = { time, value: trend === 1 ? NaN : d, color: RED };
      s.plot2[i] = { time, value: (b.open + b.high + b.low + b.close) / 4, color: DRAWING_BLUE };
      s.upColors[i] = cfg.highlighting && trend === 1 ? GREEN : WHITE;
      s.dnColors[i] = cfg.highlighting && trend === -1 ? RED : WHITE;
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          format: metadata.format,
          precision: metadata.precision
        },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        fills: [
          { plot1: "plot2", plot2: "plot0", options: { title: "UpTrend Highligter" }, colors: s.upColors.slice() },
          { plot1: "plot2", plot2: "plot1", options: { title: "DownTrend Highligter" }, colors: s.dnColors.slice() }
        ],
        markers: s.markers.slice(),
        // alertcondition(buySignal) / alertcondition(sellSignal) / alertcondition(changeCond)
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
  { id: "alert0", title: "SuperTrend Buy", message: "SuperTrend Buy!" },
  { id: "alert1", title: "SuperTrend Sell", message: "SuperTrend Sell!" },
  { id: "alert2", title: "SuperTrend Direction Change", message: "SuperTrend has changed direction!" }
];
var AlphaTradingSignalUpSideDown = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AlphaTradingSignalUpSideDown,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

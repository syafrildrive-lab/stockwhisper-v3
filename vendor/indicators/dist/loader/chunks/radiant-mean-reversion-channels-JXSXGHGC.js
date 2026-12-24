import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/radiant-mean-reversion-channels.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Radiant Buy", message: "Price is reversing from oversold conditions" },
  { id: "alert1", title: "Radiant Sell", message: "Price is reversing from overbought conditions" }
];
var defaultInputs = {
  len: 21,
  mult: 2,
  smooth: 3,
  src: "close",
  colBull: "#089981",
  colBear: "#f23645",
  colNeu: "#2962ff"
};
var inputConfig = [
  { id: "len", type: "int", title: "Channel Length", defval: 21, min: 1 },
  { id: "mult", type: "float", title: "Band Multiplier", defval: 2, step: 0.1 },
  { id: "smooth", type: "int", title: "Oscillator Smoothing", defval: 3, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "colBull", type: "color", title: "Bullish Color", defval: "#089981" },
  { id: "colBear", type: "color", title: "Bearish Color", defval: "#f23645" },
  { id: "colNeu", type: "color", title: "Neutral Color", defval: "#2962ff" }
];
var plotConfig = [
  { id: "plot0", title: "Radiant Oscillator", color: "#089981", lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_ob", price: 90, title: "Extreme Overbought", color: String(color.new("#f23645", 50)), linestyle: "dotted" },
  { id: "hline_top", price: 80, title: "Overbought", color: String(color.new("#f23645", 50)), linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "Mean (Equilibrium)", color: String(color.new(color.gray, 50)), linestyle: "solid" },
  { id: "hline_bot", price: 20, title: "Oversold", color: String(color.new("#089981", 50)), linestyle: "dashed" },
  { id: "hline_os", price: 10, title: "Extreme Oversold", color: String(color.new("#089981", 50)), linestyle: "dotted" }
];
var fillConfig = [
  { id: "fill_bear", plot1: "hline_top", plot2: "hline_ob", color: String(color.new("#f23645", 85)), title: "Bearish Zone" },
  { id: "fill_bull", plot1: "hline_bot", plot2: "hline_os", color: String(color.new("#089981", 85)), title: "Bullish Zone" }
];
var metadata = {
  title: "Radiant Mean Reversion Channels [Pineify]",
  shortTitle: "Pineify - Radiant Channels",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const mean = taStep.hma(cfg.len);
      const atr = taStep.atr(cfg.len);
      const osc = taStep.wma();
      const long = taStep.crossover();
      const short = taStep.crossunder();
      const s = {
        mean,
        atr,
        osc,
        long,
        short,
        plot0: [],
        flags: [[], []],
        markers: [],
        steps: [mean, atr, osc, long, short],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = value(b);
      const mean = s.mean.step(src);
      const atr = s.atr.step(b.high, b.low, b.close);
      const volatility = atr * cfg.mult;
      const upper = mean + volatility;
      const lower = mean - volatility;
      const rawOsc = (src - lower) / (upper - lower) * 100;
      const osc = s.osc.step(rawOsc, cfg.smooth);
      const longSignal = s.long.step(osc, 20);
      const shortSignal = s.short.step(osc, 80);
      s.plot0[i] = {
        time: t,
        value: Number.isFinite(osc) ? osc : NaN,
        color: color.from_gradient(osc, 0, 100, cfg.colBear, cfg.colBull)
      };
      if (longSignal)
        s.markers.push({ time: t, position: "bottom", shape: "circle", color: cfg.colBull, size: "tiny" });
      if (shortSignal)
        s.markers.push({ time: t, position: "top", shape: "circle", color: cfg.colBear, size: "tiny" });
      s.flags[0][i] = !!longSignal;
      s.flags[1][i] = !!shortSignal;
    },
    result(s, bars) {
      const n = bars.length;
      const bearLine = String(color.new(cfg.colBear, 50));
      const bullLine = String(color.new(cfg.colBull, 50));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 90, options: { title: "Extreme Overbought", color: bearLine, linestyle: "dotted" } },
          { value: 80, options: { title: "Overbought", color: bearLine, linestyle: "dashed" } },
          { value: 50, options: { title: "Mean (Equilibrium)", color: String(color.new(color.gray, 50)), linestyle: "solid" } },
          { value: 20, options: { title: "Oversold", color: bullLine, linestyle: "dashed" } },
          { value: 10, options: { title: "Extreme Oversold", color: bullLine, linestyle: "dotted" } }
        ],
        fills: [
          {
            plot1: "hline_top",
            plot2: "hline_ob",
            options: { title: "Bearish Zone" },
            colors: new Array(n).fill(String(color.new(cfg.colBear, 85)))
          },
          {
            plot1: "hline_bot",
            plot2: "hline_os",
            options: { title: "Bullish Zone" },
            colors: new Array(n).fill(String(color.new(cfg.colBull, 85)))
          }
        ],
        markers: s.markers.slice(),
        // alertcondition(long_signal, "Radiant Buy") / alertcondition(short_signal, "Radiant Sell")
        alerts: alertStates(alertConditions, bars, s.flags)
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
var RadiantMeanReversionChannels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RadiantMeanReversionChannels,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

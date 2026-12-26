import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/premier-rsi.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  rsiLength: 14,
  stochLength: 8,
  smoothLength: 25
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "stochLength", type: "int", title: "Stoch Length", defval: 8, min: 1 },
  { id: "smoothLength", type: "int", title: "Smooth Length", defval: 25, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Premier RSI", color: "#000000", lineWidth: 2 },
  { id: "plot1", title: "PRO Histo", color: "#787B86", lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Premier RSI Oscillator",
  shortTitle: "PRO",
  overlay: false
};
function study(inputs) {
  const { source, rsiLength, stochLength, smoothLength } = { ...defaultInputs, ...inputs };
  const value = barSource(source);
  const len = Math.round(Math.sqrt(smoothLength));
  const warmup = rsiLength + stochLength + len * 2;
  return {
    fullRunReason: () => isBarSource(source) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(rsiLength);
      const stoch = taStep.stoch(stochLength);
      const ema1 = taStep.ema(len);
      const ema2 = taStep.ema(len);
      const s = {
        rsi,
        stoch,
        ema1,
        ema2,
        pro: [],
        plot0: [],
        plot1: [],
        barColors: [],
        steps: [rsi, stoch, ema1, ema2],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.pro, s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const r = s.rsi.step(value(bars[i]));
      const sk = s.stoch.step(r, r, r);
      const nsk = (sk - 50) * 0.1;
      const v = s.ema2.step(s.ema1.step(nsk));
      let pro = NaN;
      if (!(i < warmup || v == null)) {
        const expss = Math.exp(v);
        pro = (expss - 1) / (expss + 1);
      }
      s.pro[i] = pro;
      s.plot0[i] = { time, value: isNaN(pro) ? NaN : pro };
      s.plot1[i] = isNaN(pro) ? { time, value: NaN } : { time, value: pro, color: pro < 0 ? "#FF0000" : "#00FF00" };
      if (i >= warmup && !isNaN(pro)) {
        const prevPro = i > 0 ? s.pro[i - 1] : NaN;
        let color;
        if (pro < 0) {
          color = pro < prevPro ? "#FF0000" : "#FFA500";
        } else {
          color = pro > prevPro ? "#00FF00" : "#008000";
        }
        s.barColors.push({ time, color });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dotted", title: "Zero" } },
          { value: 0.9, options: { color: "#26A69A", linestyle: "solid", title: "Overbought" } },
          { value: -0.9, options: { color: "#EF5350", linestyle: "solid", title: "Oversold" } },
          { value: 0.2, options: { color: "#787B86", linestyle: "dashed" } },
          { value: -0.2, options: { color: "#787B86", linestyle: "dashed" } }
        ],
        barColors: s.barColors.slice()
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
var PremierRSI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PremierRSI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

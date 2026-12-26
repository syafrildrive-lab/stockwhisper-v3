import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bacap-price-structure-21-ema-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  changeBarCol: true,
  lineSize: 3,
  bullishColor: "rgb(0, 0, 0)",
  bearishColor: "rgb(255, 0, 255)",
  trendUpColor: "rgb(197, 197, 197)",
  trendDownColor: "rgb(255, 0, 255)",
  cloudColor: "rgba(120, 123, 134, 0.36)"
};
var inputConfig = [
  { id: "changeBarCol", type: "bool", title: "Change Bar Color", defval: true },
  { id: "lineSize", type: "int", title: "Line Size", defval: 3, min: 1 },
  { id: "bullishColor", type: "color", title: "Bullish Candle Color", defval: "rgb(0, 0, 0)" },
  { id: "bearishColor", type: "color", title: "Bearish Candle Color", defval: "rgb(255, 0, 255)" },
  { id: "trendUpColor", type: "color", title: "Uptrend Color", defval: "rgb(197, 197, 197)" },
  { id: "trendDownColor", type: "color", title: "Downtrend Color", defval: "rgb(255, 0, 255)" },
  { id: "cloudColor", type: "color", title: "Cloud Color", defval: "rgba(120, 123, 134, 0.36)" }
];
var plotConfig = [
  { id: "plot0", title: "EMA High", color: color.gray, lineWidth: 3 },
  { id: "plot1", title: "EMA Close", color: "rgb(197, 197, 197)", lineWidth: 3 },
  { id: "plot2", title: "EMA Low", color: color.gray, lineWidth: 3 }
];
var metadata = {
  title: "21DMA-STRUCTURE",
  shortTitle: "21DMA-STRUCTURE",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var NZ_COLOR = "#00000000";
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const eHigh = taStep.ema(21);
      const eClose = taStep.ema(21);
      const eLow = taStep.ema(21);
      const s = {
        eHigh,
        eClose,
        eLow,
        emaHigh: [],
        emaClose: [],
        emaLow: [],
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        steps: [eHigh, eClose, eLow],
        vars: { emaCloseColor: null, lastBarColor: null },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = [s.emaHigh, s.emaClose, s.emaLow, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const { emaHigh, emaClose, emaLow } = s;
      emaHigh[i] = s.eHigh.step(b.high);
      emaClose[i] = s.eClose.step(b.close);
      emaLow[i] = s.eLow.step(b.low);
      const isRising = i > 0 && gt(emaHigh[i], emaHigh[i - 1]) && gt(emaClose[i], emaClose[i - 1]) && gt(emaLow[i], emaLow[i - 1]);
      const isFalling = i > 0 && gt(emaHigh[i - 1], emaHigh[i]) && gt(emaClose[i - 1], emaClose[i]) && gt(emaLow[i - 1], emaLow[i]);
      v.emaCloseColor = isRising ? cfg.trendUpColor : isFalling ? cfg.trendDownColor : v.emaCloseColor ?? NZ_COLOR;
      const barColor = gt(b.close, emaHigh[i]) && gt(b.close, emaClose[i]) && gt(b.close, emaLow[i]) ? cfg.bullishColor : gt(emaLow[i], b.high) ? cfg.bearishColor : v.lastBarColor ?? NZ_COLOR;
      v.lastBarColor = barColor;
      if (cfg.changeBarCol)
        s.barColors.push({ time: b.time, color: barColor });
      s.plot0[i] = { time: b.time, value: emaHigh[i], color: color.gray };
      s.plot1[i] = { time: b.time, value: emaClose[i], color: v.emaCloseColor };
      s.plot2[i] = { time: b.time, value: emaLow[i], color: color.gray };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        // fill(pHigh, pLow, color = cloudColor, title = 'Neutral Cloud')
        fills: [
          {
            plot1: "plot0",
            plot2: "plot2",
            options: { title: "Neutral Cloud" },
            colors: new Array(n).fill(cfg.cloudColor)
          }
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
var BacapPriceStructure21EmaTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BacapPriceStructure21EmaTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

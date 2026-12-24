import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/evil-macd-trading-system.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 14,
  slowLength: 28,
  signalLength: 8,
  trendFilterPeriod: 60,
  volFilter: true,
  signalOffset: 1e-3
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "\u5FEB\u7EBF\u5468\u671F", defval: 14, min: 1, max: 50 },
  { id: "slowLength", type: "int", title: "\u6162\u7EBF\u5468\u671F", defval: 28, min: 1, max: 100 },
  { id: "signalLength", type: "int", title: "\u4FE1\u53F7\u7EBF\u5468\u671F", defval: 8, min: 1, max: 50 },
  { id: "trendFilterPeriod", type: "int", title: "\u8D8B\u52BF\u8FC7\u6EE4\u5747\u7EBF\u5468\u671F", defval: 60, min: 10, max: 200 },
  { id: "volFilter", type: "bool", title: "\u542F\u7528\u6210\u4EA4\u91CF\u8FC7\u6EE4", defval: true },
  { id: "signalOffset", type: "float", title: "\u4FE1\u53F7\u504F\u79FB\u91CF", defval: 1e-3, min: 1e-4, max: 0.01, step: 1e-4 }
];
var plotConfig = [
  { id: "plot0", title: "DIF", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "DEA", color: color.red, lineWidth: 2 },
  { id: "plot2", title: "MACD Bar", color: color.green, lineWidth: 1, style: "columns" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "0\u8F74", color: color.gray, linestyle: "dashed" }
];
var metadata = {
  title: "\u90AA\u4FEEMACD\u4EA4\u6613\u7CFB\u7EDF",
  shortTitle: "XX_MACD",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const green = String(color.new(color.green, 0));
  const red = String(color.new(color.red, 0));
  const bgUp = String(color.new(color.green, 90));
  const bgDn = String(color.new(color.red, 90));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        emaFast: taStep.ema(cfg.fastLength),
        emaSlow: taStep.ema(cfg.slowLength),
        dea: taStep.ema(cfg.signalLength),
        trend: taStep.ema(cfg.trendFilterPeriod),
        volSma: new WindowSma(20),
        crossUp: taStep.crossover(),
        crossDn: taStep.crossunder(),
        plots: [[], [], []],
        bgColors: [],
        sigBars: [],
        sigKinds: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.emaFast, s.emaSlow, s.dea, s.trend, s.volSma, s.crossUp, s.crossDn];
      s.lists = [s.bgColors, s.sigBars, s.sigKinds];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const dif = s.emaFast.step(close) - s.emaSlow.step(close);
      const dea = s.dea.step(dif);
      const macdBar = dif - dea;
      const trendMA = s.trend.step(close);
      const volume = b.volume ?? NaN;
      const volSma = s.volSma.step(volume);
      const crossUp = s.crossUp.step(dif, dea);
      const crossDn = s.crossDn.step(dif, dea);
      const uptrend = gt(close, trendMA);
      const downtrend = lt(close, trendMA);
      const volCondition = gt(volume / volSma, 1.2);
      let buySignal = crossUp && uptrend;
      if (cfg.volFilter)
        buySignal = buySignal && volCondition;
      let sellSignal = crossDn && downtrend;
      if (cfg.volFilter)
        sellSignal = sellSignal && volCondition;
      s.plots[0][i] = { time: t, value: fin(dif), color: color.blue };
      s.plots[1][i] = { time: t, value: fin(dea), color: color.red };
      s.plots[2][i] = { time: t, value: fin(macdBar), color: gt(macdBar, 0) ? color.green : color.red };
      if (buySignal) {
        s.sigBars.push(i);
        s.sigKinds.push(0);
      }
      if (sellSignal) {
        s.sigBars.push(i);
        s.sigKinds.push(1);
      }
      if (uptrend)
        s.bgColors.push({ time: t, color: bgUp });
      else if (downtrend)
        s.bgColors.push({ time: t, color: bgDn });
    },
    result(s, bars) {
      const n = bars.length;
      const sb = s.sigBars;
      const interval = sb.length > 0 && sb[sb.length - 1] + 5 >= n ? barInterval(bars) : void 0;
      const markers = [];
      for (let k = 0; k < sb.length; k++) {
        const i = sb[k];
        if (s.sigKinds[k] === 0) {
          if (i - 1 >= 0) {
            markers.push({ time: barTime(bars, i - 1, interval), position: "belowBar", shape: "triangleUp", color: green, size: "small" });
          }
          if (i - 5 >= 0) {
            markers.push({
              time: barTime(bars, i - 5, interval),
              position: "belowBar",
              shape: "labelUp",
              color: green,
              text: "\u4E70",
              textColor: color.white,
              size: "tiny"
            });
          }
        } else {
          markers.push({ time: barTime(bars, i + 1, interval), position: "aboveBar", shape: "triangleDown", color: red, size: "small" });
          markers.push({
            time: barTime(bars, i + 5, interval),
            position: "aboveBar",
            shape: "labelDown",
            color: red,
            text: "\u5356",
            textColor: color.white,
            size: "tiny"
          });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [{ value: 0, options: { title: "0\u8F74", color: color.gray, linestyle: "dashed" } }],
        markers,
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
var EvilMacdTradingSystem = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  EvilMacdTradingSystem,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

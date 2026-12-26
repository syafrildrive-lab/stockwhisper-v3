import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mr-crypto731.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  signalSmoothing: 9
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "MACD Fast Length", defval: 12 },
  { id: "slowLength", type: "int", title: "MACD Slow Length", defval: 26 },
  { id: "signalSmoothing", type: "int", title: "MACD Signal Smoothing", defval: 9 }
];
var plotConfig = [
  { id: "plot0", title: "MACD Line", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "Signal Line", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "MACD Histogram", color: color.gray, lineWidth: 1, style: "histogram" }
];
var metadata = {
  title: "Enhanced MACD with Strong Buy/Sell Signals",
  shortTitle: "MACD Signals",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var buyBg = String(color.new(color.lime, 80));
var sellBg = String(color.new(color.red, 80));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const macd = taStep.macd(cfg.fastLength, cfg.slowLength, cfg.signalSmoothing);
      const s = {
        macd,
        macdLine: [],
        signalLine: [],
        macdData: [],
        signalData: [],
        histData: [],
        markers: [],
        bgColors: [],
        steps: [macd],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      s.series = [s.macdLine, s.signalLine, s.macdData, s.signalData, s.histData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const [m, sig] = s.macd.step(b.close);
      const macdLine = s.macdLine;
      const signalLine = s.signalLine;
      macdLine[i] = m;
      signalLine[i] = sig;
      const histogram = m - sig;
      const crossover = i > 0 && macdLine[i] > signalLine[i] && macdLine[i - 1] <= signalLine[i - 1];
      const crossunder = i > 0 && macdLine[i] < signalLine[i] && macdLine[i - 1] >= signalLine[i - 1];
      const strongBuy = crossover && gt(macdLine[i], 0);
      const strongSell = crossunder && lt(macdLine[i], 0);
      if (strongBuy) {
        s.markers.push({ time: t, position: "bottom", shape: "triangleUp", color: color.lime, size: "small", text: "\u{1F680}", textColor: color.blue });
      }
      if (strongSell) {
        s.markers.push({ time: t, position: "top", shape: "triangleDown", color: color.red, size: "small", text: "\u{1F53B}", textColor: color.blue });
      }
      if (strongBuy)
        s.bgColors.push({ time: t, color: buyBg });
      if (strongSell)
        s.bgColors.push({ time: t, color: sellBg });
      s.macdData[i] = { time: t, value: m, color: color.green };
      s.signalData[i] = { time: t, value: sig, color: color.red };
      s.histData[i] = { time: t, value: histogram, color: color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.macdData.slice(), plot1: s.signalData.slice(), plot2: s.histData.slice() },
        markers: s.markers.slice(),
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
var MrCrypto731 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MrCrypto731,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

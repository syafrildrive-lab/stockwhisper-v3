import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ichimoku-hpotter.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  conversionPeriods: 9,
  basePeriods: 26,
  laggingSpan2Periods: 52,
  displacement: 26
};
var inputConfig = [
  { id: "conversionPeriods", type: "int", title: "conversionPeriods", defval: 9, min: 1 },
  { id: "basePeriods", type: "int", title: "basePeriods", defval: 26, min: 1 },
  { id: "laggingSpan2Periods", type: "int", title: "laggingSpan2Periods", defval: 52, min: 1 },
  { id: "displacement", type: "int", title: "displacement", defval: 26, min: 1 }
];
var V1 = (hex) => String(color.new(hex, 35));
var GREEN = "#008000";
var plotConfig = [
  { id: "plot0", title: "Tenkan", color: V1("#FF0000"), lineWidth: 1 },
  { id: "plot1", title: "Kijun", color: V1("#0000FF"), lineWidth: 1 },
  { id: "plot2", title: "Chikou", color: V1("#008080"), lineWidth: 1 },
  { id: "plot3", title: "SenkouA", color: V1("#800080"), lineWidth: 1 },
  { id: "plot4", title: "SenkouB", color: V1(GREEN), lineWidth: 1 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot3", plot2: "plot4", color: String(color.new(GREEN, 90)), title: "Plots Background" }
];
var metadata = {
  title: "Ichimoku2c",
  shortTitle: "Ichimoku2c",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const back = (x, i, k) => i - k >= 0 ? x[i - k] : NaN;
  return {
    init() {
      const ext = [cfg.conversionPeriods, cfg.basePeriods, cfg.laggingSpan2Periods].flatMap((length) => [new WindowExtreme(false, length), new WindowExtreme(true, length)]);
      const s = {
        ext,
        tenkan: [],
        kijun: [],
        senkouA: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        steps: ext,
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.plot2];
      s.series = [s.tenkan, s.kijun, s.senkouA, s.plot0, s.plot1, s.plot3, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const e = s.ext;
      const tenkan = (e[0].step(b.high) + e[1].step(b.low)) / 2;
      const kijun = (e[2].step(b.high) + e[3].step(b.low)) / 2;
      s.senkouA[i] = (e[4].step(b.high) + e[5].step(b.low)) / 2;
      s.tenkan[i] = tenkan;
      s.kijun[i] = kijun;
      s.plot0[i] = { time, value: tenkan };
      s.plot1[i] = { time, value: kijun };
      if (i - cfg.displacement >= 0) {
        s.plot2.push({ time: barTime(bars, i - cfg.displacement), value: b.close });
      }
      s.plot3[i] = { time, value: back(s.senkouA, i, cfg.displacement) };
      s.plot4[i] = { time, value: (back(s.tenkan, i, cfg.basePeriods) + back(s.kijun, i, cfg.basePeriods)) / 2 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        fills: fillConfig.map((f) => ({ plot1: f.plot1, plot2: f.plot2, options: { color: f.color, title: f.title } }))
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
var IchimokuHpotter = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, fillConfig };
export {
  IchimokuHpotter,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};

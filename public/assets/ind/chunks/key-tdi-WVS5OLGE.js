import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/key-tdi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 13,
  bandLen: 34,
  rsiPlLen: 2,
  trSlLen: 7
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "Lengthrsi", defval: 13 },
  { id: "bandLen", type: "int", title: "Lengthband", defval: 34 },
  { id: "rsiPlLen", type: "int", title: "Lengthrsipl", defval: 2 },
  { id: "trSlLen", type: "int", title: "Lengthtradesl", defval: 7 }
];
var plotConfig = [
  { id: "plot0", title: "Plot 1", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Plot 2", color: color.gray, lineWidth: 1 },
  { id: "plot2", title: "Plot 3", color: color.orange, lineWidth: 1 },
  { id: "plot3", title: "Plot 4", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Key_TDI",
  shortTitle: "Key_TDI",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = taStep.rsi(cfg.rsiLen);
      const base = new WindowSma(cfg.bandLen);
      const sd = new WindowStdev(cfg.bandLen);
      const fast = new WindowSma(cfg.rsiPlLen);
      const s = {
        rsi,
        base,
        sd,
        fast,
        upper: [],
        lower: [],
        mid: [],
        fastData: [],
        steps: [rsi, base, sd, fast],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.upper, s.lower, s.mid, s.fastData];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const rawRsi = s.rsi.step(bars[i].close);
      const baseSma = s.base.step(rawRsi);
      const dev = s.sd.step(rawRsi) * 1.6185;
      const fast = s.fast.step(rawRsi);
      s.upper[i] = { time, value: baseSma + dev, color: color.gray };
      s.lower[i] = { time, value: baseSma - dev, color: color.gray };
      s.mid[i] = { time, value: baseSma, color: color.orange };
      s.fastData[i] = { time, value: fast, color: color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.upper.slice(),
          plot1: s.lower.slice(),
          plot2: s.mid.slice(),
          plot3: s.fastData.slice()
        },
        hlines: [
          { value: 32, options: { title: "Level 32", color: color.gray, linestyle: "dashed" } },
          { value: 68, options: { title: "Level 68", color: color.gray, linestyle: "dashed" } }
        ]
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
var KeyTdi = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  KeyTdi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/alpha-sutte-model.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  len: 1
};
var inputConfig = [
  { id: "len", type: "int", title: "Sutte MA length", defval: 1, min: 1 }
];
var DEFAULT_BLUE = "#2962FF";
var COMBO_COL = String(color.new(color.yellow, 40));
var LOW_COL = String(color.new(color.aqua, 0));
var HIGH_COL = String(color.new(color.red, 0));
var plotConfig = [
  { id: "plot0", title: "Alpha-Sutte", color: DEFAULT_BLUE, lineWidth: 1 },
  { id: "plot1", title: "Adaptive Alpha Sutte", color: COMBO_COL, lineWidth: 1 },
  { id: "plot2", title: "Sutte Low MA", color: LOW_COL, lineWidth: 1 },
  { id: "plot3", title: "Sutte High MA", color: HIGH_COL, lineWidth: 1 }
];
var metadata = {
  title: "Alpha-Sutte Model",
  shortTitle: "Alpha-Sutte Model",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const lowMa = new WindowSma(cfg.len);
      const highMa = new WindowSma(cfg.len);
      const s = {
        lowMa,
        highMa,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        steps: [lowMa, highMa],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3];
      return s;
    },
    bar(s, i, bars) {
      const close = (k) => k >= 0 ? bars[k].close : NaN;
      const delta = close(i - 4);
      const alpha = close(i - 3);
      const beta = close(i - 2);
      const gamma = close(i - 1);
      const x = alpha - delta;
      const y = beta - alpha;
      const z = gamma - beta;
      const a = alpha + delta;
      const b = beta + alpha;
      const g = gamma + beta;
      const p1b = x / (a / 2) * alpha;
      const p2b = y / (b / 2) * beta;
      const p3b = z / (g / 2) * gamma;
      const aT = (p1b + p2b + p3b) / 3;
      const alphaSutte = aT + gamma;
      const bar = bars[i];
      const c = bar.close;
      const sutteL = (c + gamma) / 2 + c - bar.low;
      const sutteH = (c + gamma) / 2 + bar.high - c;
      const sutte = (sutteL + sutteH) / 2;
      const combo = (alphaSutte + sutte) / 2;
      const sutteLMA = s.lowMa.step(sutteL);
      const sutteHMA = s.highMa.step(sutteH);
      const time = bar.time;
      s.plot0[i] = { time, value: fin(alphaSutte), color: DEFAULT_BLUE };
      s.plot1[i] = { time, value: fin(combo), color: COMBO_COL };
      s.plot2[i] = { time, value: fin(sutteLMA), color: LOW_COL };
      s.plot3[i] = { time, value: fin(sutteHMA), color: HIGH_COL };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() }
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
var AlphaSutteModel = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AlphaSutteModel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

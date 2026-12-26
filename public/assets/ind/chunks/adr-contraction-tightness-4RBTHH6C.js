import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adr-contraction-tightness.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  shortLen: 20,
  longLen: 50,
  tightThresh: 0.7,
  superTightThresh: 0.5
};
var inputConfig = [
  { id: "shortLen", type: "int", title: "Short ADR% length (recent)", defval: 20, min: 1 },
  { id: "longLen", type: "int", title: "Long ADR% length (baseline)", defval: 50, min: 2 },
  { id: "tightThresh", type: "float", title: "Tight threshold", defval: 0.7, min: 0, step: 0.01 },
  { id: "superTightThresh", type: "float", title: "Super-tight threshold", defval: 0.5, min: 0, step: 0.01 }
];
var LOOSE = String(color.rgb(176, 58, 22));
var plotConfig = [
  { id: "plot0", title: "Contraction Ratio", color: LOOSE, lineWidth: 2 },
  { id: "plot1", title: "ADR% short (recent)", color: color.aqua, lineWidth: 1, display: "data_window" },
  { id: "plot2", title: "ADR% long (baseline)", color: color.gray, lineWidth: 1, display: "data_window" },
  { id: "plot3", title: "isTight (1/0)", color: String(color.new(color.yellow, 100)), lineWidth: 1, display: "data_window" },
  {
    id: "plot4",
    title: "isSuperTight (1/0)",
    color: String(color.new(color.lime, 100)),
    lineWidth: 1,
    display: "data_window"
  }
];
var metadata = {
  title: "ADR Contraction Tightness",
  shortTitle: "ADR Contract",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const shortSma = new WindowSma(cfg.shortLen);
      const longSma = new WindowSma(cfg.longLen);
      const s = {
        shortSma,
        longSma,
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        steps: [shortSma, longSma],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const rangePct = gt(b.low, 0) ? (b.high - b.low) / b.low * 100 : NaN;
      const adrShort = s.shortSma.step(rangePct) ?? NaN;
      const adrLong = s.longSma.step(rangePct) ?? NaN;
      const ratio = !Number.isFinite(adrLong) || eq(adrLong, 0) ? NaN : adrShort / adrLong;
      const naRatio = !Number.isFinite(ratio);
      const isTight = naRatio ? false : le(ratio, cfg.tightThresh);
      const isSuperTight = naRatio ? false : le(ratio, cfg.superTightThresh);
      const c = isSuperTight ? color.lime : isTight ? color.yellow : LOOSE;
      s.plot0[i] = { time, value: fin(ratio), color: c };
      s.plot1[i] = { time, value: fin(adrShort) };
      s.plot2[i] = { time, value: fin(adrLong) };
      s.plot3[i] = { time, value: isTight ? 1 : 0 };
      s.plot4[i] = { time, value: isSuperTight ? 1 : 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 1 },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice(), plot4: s.plot4.slice() },
        hlines: [
          { value: cfg.tightThresh, options: { title: "Tight threshold", color: color.yellow, linestyle: "dashed", linewidth: 1 } },
          {
            value: cfg.superTightThresh,
            options: { title: "Super-tight threshold", color: color.lime, linestyle: "dashed", linewidth: 1 }
          }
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
var AdrContractionTightness = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AdrContractionTightness,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

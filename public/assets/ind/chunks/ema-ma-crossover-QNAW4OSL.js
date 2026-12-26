import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-ma-crossover.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaLen: 12,
  smaLen: 26,
  src: "close"
};
var inputConfig = [
  { id: "emaLen", type: "int", title: "EMA Length", defval: 12, min: 1 },
  { id: "smaLen", type: "int", title: "SMA Length", defval: 26, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: "#00E676", lineWidth: 1 },
  { id: "plot1", title: "SMA", color: "#FF5252", lineWidth: 1 }
];
var metadata = {
  title: "EMA & MA Crossover",
  shortTitle: "EMAC",
  overlay: true
};
function study(inputs) {
  const { emaLen, smaLen, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  const warmup = Math.max(emaLen, smaLen);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const ema = taStep.ema(emaLen);
      const sma = new WindowSma(smaLen);
      const s = { ema, sma, plot0: [], plot1: [], barColors: [], steps: [ema, sma], vars: { pos: 0 }, lists: [], series: [] };
      s.lists = [s.barColors];
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const emaV = s.ema.step(v);
      const smaV = s.sma.step(v);
      s.plot0[i] = { time: b.time, value: i < warmup ? NaN : emaV ?? NaN };
      s.plot1[i] = { time: b.time, value: i < warmup ? NaN : smaV ?? NaN };
      if (i < warmup)
        return;
      const e = emaV ?? 0;
      const sm = smaV ?? 0;
      if (e < sm)
        s.vars.pos = 1;
      else if (e > sm)
        s.vars.pos = -1;
      const pos = s.vars.pos;
      if (pos === 1)
        s.barColors.push({ time: b.time, color: "#26A69A" });
      else if (pos === -1)
        s.barColors.push({ time: b.time, color: "#EF5350" });
      else
        s.barColors.push({ time: b.time, color: "#2196F3" });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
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
var EMAMACross = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EMAMACross,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/awesome-accelerator-zone-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  hideAwesome: true,
  hideAccelerator: true,
  hideZone: false,
  hideZoneBarsColor: false,
  maType: "SMA",
  fastLength: 5,
  slowLength: 34,
  acLength: 5,
  priceType: "hl2"
};
var inputConfig = [
  { id: "hideAwesome", type: "bool", title: "Hide AO", defval: true },
  { id: "hideAccelerator", type: "bool", title: "Hide AC", defval: true },
  { id: "hideZone", type: "bool", title: "Hide Zone Histogram", defval: false },
  { id: "hideZoneBarsColor", type: "bool", title: "Hide Zone Trading Color on Bars", defval: false },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "SMA", options: ["SMA", "EMA", "RMA", "WMA", "VWMA"] },
  { id: "fastLength", type: "int", title: "Fast MA Length", defval: 5, min: 1 },
  { id: "slowLength", type: "int", title: "Slow MA Length", defval: 34, min: 1 },
  { id: "acLength", type: "int", title: "AC MA Length", defval: 5, min: 1 },
  { id: "priceType", type: "string", title: "Price Type", defval: "hl2", options: ["close", "hl2", "hlc3", "ohlc4", "lhcc4", "open", "high", "low"] }
];
var plotConfig = [
  { id: "plot0", title: "AO", color: color.aqua, lineWidth: 2, style: "columns" },
  { id: "plot1", title: "AC", color: color.fuchsia, lineWidth: 2, style: "columns" },
  { id: "plot2", title: "Zone", color: color.green, lineWidth: 2, style: "columns" }
];
var metadata = {
  title: "AO_AC_ZONE (Customizable)",
  shortTitle: "AO_AC_ZONE",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function maStep(maType, length) {
  switch (maType) {
    case "SMA": {
      const m = new WindowSma(length);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "EMA":
      return taStep.ema(length);
    case "RMA":
      return taStep.rma(length);
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, length), commit: () => m.commit() };
    }
    case "VWMA":
      return new WindowVwma(length);
    default:
      return { step: () => NaN, commit: () => {
      } };
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const priceOf = (b) => {
    switch (cfg.priceType) {
      case "close":
        return b.close;
      case "hl2":
        return (b.high + b.low) / 2;
      case "hlc3":
        return (b.high + b.low + b.close) / 3;
      case "ohlc4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "lhcc4":
        return (b.low + b.high + b.close + b.close) / 4;
      case "open":
        return b.open;
      case "high":
        return b.high;
      case "low":
        return b.low;
      default:
        return NaN;
    }
  };
  return {
    init() {
      const fast = maStep(cfg.maType, cfg.fastLength);
      const slow = maStep(cfg.maType, cfg.slowLength);
      const acMa = maStep(cfg.maType, cfg.acLength);
      const s = {
        fast,
        slow,
        acMa,
        plots: [[], [], []],
        barColors: [],
        steps: [fast, slow, acMa],
        vars: { ao1: NaN, ac1: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const price = priceOf(b);
      const ao = s.fast.step(price, volume) - s.slow.step(price, volume);
      const ac = ao - s.acMa.step(ao, volume);
      const ao1 = i > 0 ? v.ao1 : NaN;
      const ac1 = i > 0 ? v.ac1 : NaN;
      const aoColor = gt(ao, ao1) ? color.aqua : color.navy;
      const acColor = gt(ac, ac1) ? color.fuchsia : color.purple;
      const zoneColor = gt(ao, ao1) && gt(ac, ac1) ? color.green : lt(ao, ao1) && lt(ac, ac1) ? color.red : color.gray;
      if (!cfg.hideZoneBarsColor)
        s.barColors.push({ time: t, color: zoneColor });
      s.plots[0][i] = { time: t, value: !cfg.hideAwesome ? ao : NaN, color: aoColor };
      s.plots[1][i] = { time: t, value: !cfg.hideAccelerator ? ac : NaN, color: acColor };
      s.plots[2][i] = { time: t, value: !cfg.hideZone ? ao : NaN, color: zoneColor };
      v.ao1 = ao;
      v.ac1 = ac;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dotted" } }],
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
var AwesomeAcceleratorZoneOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  AwesomeAcceleratorZoneOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

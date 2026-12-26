import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/iir-one-pole-price-filter.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  src: "hl2",
  mode: "EMA-Length",
  L: 20,
  HL: 20,
  Pc: 60,
  alphaScale: 1,
  showLine: true,
  paintCandles: true,
  longColor: "#33ff00",
  shortColor: "#ff0000",
  lineW: 4,
  transp: 40
};
var inputConfig = [
  { id: "src", type: "source", title: "Price Source", defval: "hl2" },
  { id: "mode", type: "string", title: "Alpha Mode", defval: "EMA-Length", options: ["EMA-Length", "Half-Life", "Cutoff-Period"] },
  { id: "L", type: "int", title: "Length (EMA-Style)", defval: 20, min: 1 },
  { id: "HL", type: "int", title: "Half-Life (bars)", defval: 20, min: 1 },
  { id: "Pc", type: "int", title: "Cutoff Period (bars)", defval: 60, min: 2 },
  { id: "alphaScale", type: "float", title: "Alpha Scale", defval: 1, min: 0.01, step: 0.01 },
  { id: "showLine", type: "bool", title: "Show Filter on chart?", defval: true },
  { id: "paintCandles", type: "bool", title: "Paint candles according to Trend?", defval: true },
  { id: "longColor", type: "color", title: "Long Color", defval: "#33ff00" },
  { id: "shortColor", type: "color", title: "Short Color", defval: "#ff0000" },
  { id: "lineW", type: "int", title: "Line Wdith", defval: 4 },
  { id: "transp", type: "int", title: "Line Transparency", defval: 40 }
];
var plotConfig = [
  { id: "plot0", title: "One-Pole", color: String(color.new("#33ff00", 40)), lineWidth: 4 }
];
var metadata = {
  title: "IIR One-Pole Price Filter [BackQuant]",
  shortTitle: "IIR One-Pole Price Filter [BackQuant]",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const alphaEma = 2 / (cfg.L + 1);
  const alphaHl = 1 - Math.exp(-Math.log(2) / cfg.HL);
  const alphaCut = 1 - Math.exp(-(2 * Math.PI) / cfg.Pc);
  const alphaRaw = cfg.mode === "EMA-Length" ? alphaEma : cfg.mode === "Half-Life" ? alphaHl : alphaCut;
  const alpha = Math.min(0.9999, Math.max(1e-4, alphaRaw * cfg.alphaScale));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        ys: [],
        plot0: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors, ...s.times];
      s.series = [s.ys, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = value(b);
      const yPrev = i > 0 ? s.ys[i - 1] : NaN;
      const prev = isNaN(yPrev) ? src : yPrev;
      const y = prev + alpha * (src - prev);
      s.ys[i] = y;
      const up = gt(y, isNaN(yPrev) ? y : yPrev);
      const barCol = up ? cfg.longColor : cfg.shortColor;
      if (cfg.paintCandles)
        s.barColors.push({ time: b.time, color: barCol });
      s.plot0[i] = { time: b.time, value: cfg.showLine ? y : NaN, color: String(color.new(barCol, cfg.transp)) };
      const y1 = i > 0 ? s.ys[i - 1] : NaN;
      const y2 = i > 1 ? s.ys[i - 2] : NaN;
      const flags = [y > yPrev && y1 <= y2, y < yPrev && y1 >= y2];
      flags.forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        barColors: s.barColors.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "IIR One-Pole Long", message: "IIR One-Pole Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "IIR One-Pole Short", message: "IIR One-Pole Short {{exchange}}:{{ticker}}" }
];
var IirOnePolePriceFilter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  IirOnePolePriceFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/carrier-volatility.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showOnPrice: false,
  mode: "Defaut (RSI)",
  source: "close",
  factor: 0.1,
  factor2: 0.1,
  rsiLength: 14,
  maLength: 14
};
var inputConfig = [
  { id: "showOnPrice", type: "bool", title: "Show on Main Chart?", defval: false },
  { id: "mode", type: "string", title: "Input Mode", defval: "Defaut (RSI)", options: ["Defaut (RSI)", "Diagnostic (RSI SMA)", "Price", "Custom"] },
  { id: "source", type: "source", title: "Custom Mode", defval: "close" },
  { id: "factor", type: "float", title: "factor", defval: 0.1, min: 0.1, step: 0.1 },
  { id: "factor2", type: "float", title: "factor2", defval: 0.1, min: 0.1, step: 0.1 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14 },
  { id: "maLength", type: "int", title: "MA Length", defval: 14 }
];
var SOURCE_COLOR = String(color.new(color.rgb(255, 235, 59), 75));
var plotConfig = [
  // display = showOnPrice ? display.none : display.all (result.visibility.showInPane)
  { id: "plot0", title: "EMA", color: color.purple, lineWidth: 1, visible: "showInPane" },
  { id: "plot1", title: "EMA offset", color: color.purple, lineWidth: 1, visible: "showInPane" },
  { id: "plot2", title: "source", color: SOURCE_COLOR, lineWidth: 1, visible: "showInPane" },
  // force_overlay = true, display = showOnPrice ? display.all : display.none
  { id: "plot3", title: "EMA", color: color.purple, lineWidth: 1, forceOverlay: true, visible: "showOnPrice" },
  { id: "plot4", title: "EMA offset", color: color.purple, lineWidth: 1, forceOverlay: true, visible: "showOnPrice" },
  { id: "plot5", title: "source", color: SOURCE_COLOR, lineWidth: 1, forceOverlay: true, visible: "showOnPrice" }
];
var metadata = {
  title: "Pumori",
  shortTitle: "Pumori",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const custom = barSource(cfg.source);
  const alpha1 = 2 / (cfg.factor + 1);
  const alpha2 = 2 / (cfg.factor2 + 1);
  return {
    fullRunReason: () => cfg.mode !== "Custom" || isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const rsi = taStep.rsi(cfg.rsiLength);
      const rsiMa = new WindowSma(cfg.maLength);
      const s = {
        rsi,
        rsiMa,
        ln1: [],
        ln2: [],
        line: [],
        shifted: [],
        source: [],
        steps: [rsi, rsiMa],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.ln1, s.ln2, s.line, s.source];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rsi = s.rsi.step(b.close);
      const rsiMa = s.rsiMa.step(rsi);
      const seriesP = cfg.mode === "Defaut (RSI)" ? rsi : cfg.mode === "Diagnostic (RSI SMA)" ? rsiMa : cfg.mode === "Price" ? b.close : custom(b);
      const p1 = i > 0 && !isNaN(s.ln1[i - 1]) ? s.ln1[i - 1] : 0;
      const ln1 = alpha1 * seriesP + (1 - alpha1) * p1;
      const p2 = i > 0 && !isNaN(s.ln2[i - 1]) ? s.ln2[i - 1] : 0;
      const ln2 = alpha2 * ln1 + (1 - alpha2) * p2;
      s.ln1[i] = ln1;
      s.ln2[i] = ln2;
      const time = b.time;
      s.line[i] = { time, value: ln2, color: color.purple };
      s.source[i] = { time, value: seriesP, color: SOURCE_COLOR };
      if (i > 0)
        s.shifted[i - 1] = { time: bars[i - 1].time, value: ln2, color: color.purple };
    },
    result(s, bars) {
      const n = bars.length;
      const shifted = s.shifted.slice(0, Math.max(0, n - 1));
      const shade = String(color.new("#69359C", 70));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.line.slice(),
          plot1: shifted,
          plot2: s.source.slice(),
          plot3: s.line.slice(),
          plot4: shifted.slice(),
          plot5: s.source.slice()
        },
        fills: [
          {
            plot1: "plot0",
            plot2: "plot1",
            options: { title: "Lag Shading" },
            colors: new Array(n).fill(cfg.showOnPrice ? "transparent" : shade)
          },
          {
            plot1: "plot3",
            plot2: "plot4",
            options: { title: "Lag Shading" },
            colors: new Array(n).fill(cfg.showOnPrice ? shade : "transparent")
          }
        ],
        visibility: { showInPane: !cfg.showOnPrice, showOnPrice: cfg.showOnPrice }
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
var CarrierVolatility = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  CarrierVolatility,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

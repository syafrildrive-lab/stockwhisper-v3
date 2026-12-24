import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smooth-rsi.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  length: 28,
  lengthc: 28,
  showRsi: true,
  showRoc: false
};
var inputConfig = [
  { id: "length", type: "int", title: "RSI", defval: 28 },
  { id: "lengthc", type: "int", title: "RoC Length", defval: 28 },
  { id: "showRsi", type: "bool", title: "Show RSI", defval: true },
  { id: "showRoc", type: "bool", title: "Show RoC", defval: false }
];
var ROC_UP = color.rgb(117, 186, 255, 50);
var ROC_DOWN = color.rgb(255, 183, 75, 48);
var plotConfig = [
  { id: "plot0", title: "RoC Plot", color: ROC_UP, lineWidth: 2, visible: "showRoc" },
  { id: "plot1", title: "Mid Threshold", color: "#2962ff", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_low", price: 30, title: "Low Threshold", color: "#08b60e67", linestyle: "dashed" },
  { id: "hline_high", price: 70, title: "High Threshold", color: "#ea00006d", linestyle: "dashed" },
  { id: "hline_mid", price: 50, title: "Mid Threshold", color: "#eb61048b", linestyle: "dashed" }
];
var metadata = {
  title: "Smooth RSI [MarktQuant]",
  shortTitle: "Smooth RSI [MarktQuant]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const rsi = [0, 1, 2, 3].map(() => taStep.rsi(cfg.length));
      const roc = [0, 1, 2, 3].map(() => taStep.roc(cfg.lengthc));
      const s = {
        rsi,
        roc,
        rsiCandles: [],
        chartCandles: [],
        barColors: [],
        rocPlot: [],
        midPlot: [],
        fillColors: [],
        steps: [...rsi, ...roc],
        vars: { colss: color.white },
        lists: [],
        series: []
      };
      s.lists = [s.rsiCandles];
      s.series = [s.chartCandles, s.barColors, s.rocPlot, s.midPlot, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const c1 = s.rsi[0].step(b.high);
      const c2 = s.rsi[1].step(b.open);
      const c3 = s.rsi[2].step(b.low);
      const c4 = s.rsi[3].step(b.close);
      const c1c = s.roc[0].step(b.high);
      const c2c = s.roc[1].step(b.open);
      const c3c = s.roc[2].step(b.low);
      const c4c = s.roc[3].step(b.close);
      const sum = (c1 + c2 + c3 + c4) / 4;
      const sumc = (c1c + c2c + c3c + c4c) / 4;
      const rocc = gt(sumc, 0) ? ROC_UP : lt(sumc, 0) ? ROC_DOWN : null;
      const bul = gt(sum, 50) && gt(sumc, 0);
      const ber = lt(sum, 50) && lt(sumc, 0);
      if (bul)
        s.vars.colss = color.rgb(0, 197, 89);
      if (ber)
        s.vars.colss = color.rgb(225, 15, 0);
      const colss = s.vars.colss;
      s.barColors[i] = { time: t, color: colss };
      if (cfg.showRsi && !isNaN(c1) && !isNaN(c2) && !isNaN(c3) && !isNaN(c4)) {
        s.rsiCandles.push({
          time: t,
          open: c2,
          high: c1,
          low: c3,
          close: c4,
          color: colss,
          wickColor: colss,
          borderColor: colss
        });
      }
      s.chartCandles[i] = {
        time: t,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: colss,
        wickColor: colss,
        borderColor: colss,
        forceOverlay: true
      };
      s.rocPlot[i] = { time: t, value: sumc + 50, color: rocc ?? "transparent" };
      s.midPlot[i] = { time: t, value: 50 };
      s.fillColors[i] = String(color.new(rocc ?? "#000000", 90));
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.rocPlot.slice(), plot1: s.midPlot.slice() },
        hlines: [
          { value: 30, options: { title: "Low Threshold", color: "#08b60e67", linestyle: "dashed" } },
          { value: 70, options: { title: "High Threshold", color: "#ea00006d", linestyle: "dashed" } },
          { value: 50, options: { title: "Mid Threshold", color: "#eb61048b", linestyle: "dashed" } }
        ],
        // fill(l1, mid, color.new(rocc, 90), display = d3 ? display.all : display.none), untitled ("Plots Background"):
        // FillData has no display option, so the hidden fill is given with transparent colours (listed, draws nothing)
        fills: [{
          plot1: "plot0",
          plot2: "plot1",
          options: { title: "Plots Background" },
          colors: cfg.showRoc ? s.fillColors.slice() : s.fillColors.map(() => "transparent")
        }],
        markers: [],
        barColors: s.barColors.slice(),
        plotCandles: { rsiCandles: s.rsiCandles.slice(), chartCandles: s.chartCandles.slice() }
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
var SmoothRSI = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig
};
export {
  SmoothRSI,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

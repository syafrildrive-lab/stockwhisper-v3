import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pulsewave-divergence.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 20,
  maLen: 20,
  rsiSrc: "close",
  overbought: 12,
  oversold: -12,
  calculateDivergence: true,
  pivotLength: 5,
  signalType: "Overbought/Oversold",
  oscColorPositive: "rgb(6, 162, 47)",
  oscColorNegative: "rgb(207, 23, 23)",
  zeroLineColor: color.gray,
  overboughtColor: color.red,
  oversoldColor: color.green,
  bullDivColor: color.green,
  bearDivColor: color.red,
  textColor: color.white,
  showZeroLineGradient: true,
  showOverboughtGradient: true,
  showOversoldGradient: true,
  showOscillatorGradient: true,
  fillEnabled: true
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 20 },
  { id: "maLen", type: "int", title: "RSI MA Length", defval: 20 },
  { id: "rsiSrc", type: "source", title: "Source", defval: "close" },
  { id: "overbought", type: "float", title: "Overbought Level (Oscillator)", defval: 12, step: 0.1 },
  { id: "oversold", type: "float", title: "Oversold Level (Oscillator)", defval: -12, step: 0.1 },
  { id: "calculateDivergence", type: "bool", title: "Calculate Divergence", defval: true },
  { id: "pivotLength", type: "int", title: "Pivot Length (Left/Right)", defval: 5, min: 1 },
  { id: "signalType", type: "string", title: "Signal Type", defval: "Overbought/Oversold", options: ["None", "Overbought/Oversold", "Zero Line", "Both"] },
  { id: "oscColorPositive", type: "color", title: "Oscillator Color (Positive)", defval: "rgb(6, 162, 47)" },
  { id: "oscColorNegative", type: "color", title: "Oscillator Color (Negative)", defval: "rgb(207, 23, 23)" },
  { id: "zeroLineColor", type: "color", title: "Zero Line Color", defval: color.gray },
  { id: "overboughtColor", type: "color", title: "Overbought Line Color", defval: color.red },
  { id: "oversoldColor", type: "color", title: "Oversold Line Color", defval: color.green },
  { id: "bullDivColor", type: "color", title: "Bullish Divergence Color", defval: color.green },
  { id: "bearDivColor", type: "color", title: "Bearish Divergence Color", defval: color.red },
  { id: "textColor", type: "color", title: "Label Text Color", defval: color.white },
  { id: "showZeroLineGradient", type: "bool", title: "Show Zero Line Gradient", defval: true },
  { id: "showOverboughtGradient", type: "bool", title: "Show Overbought Gradient", defval: true },
  { id: "showOversoldGradient", type: "bool", title: "Show Oversold Gradient", defval: true },
  { id: "showOscillatorGradient", type: "bool", title: "Show Oscillator Gradient", defval: true },
  { id: "fillEnabled", type: "bool", title: "Enable Gradient Fill", defval: true }
];
var GRADIENT_TRANSPARENCY = 85;
var FILL_TRANSPARENCY = 60;
var plotConfig = [
  { id: "plot0", title: "PulseWave Oscillator", color: "rgb(6, 162, 47)", lineWidth: 2 },
  { id: "plot1", title: "Oscillator Gradient", color: String(color.new("rgb(6, 162, 47)", GRADIENT_TRANSPARENCY)), lineWidth: 10, display: "pane" },
  { id: "plot2", title: "Zero Line", color: color.gray, lineWidth: 1 },
  { id: "plot3", title: "Zero Line Gradient", color: String(color.new(color.gray, GRADIENT_TRANSPARENCY)), lineWidth: 10, display: "pane" },
  { id: "plot4", title: "Mid Layer 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Mid Layer 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Mid Layer 3", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot7", title: "Mid Layer 4", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot8", title: "Bullish Divergence", color: color.green, lineWidth: 2 },
  { id: "plot9", title: "Bearish Divergence", color: color.red, lineWidth: 2 },
  { id: "plot10", title: "Overbought Gradient", color: String(color.new(color.red, GRADIENT_TRANSPARENCY)), lineWidth: 10, display: "pane" },
  { id: "plot11", title: "Oversold Gradient", color: String(color.new(color.green, GRADIENT_TRANSPARENCY)), lineWidth: 10, display: "pane" }
];
var metadata = {
  title: "PulseWave + Divergence",
  shortTitle: "PulseWave + Divergence",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length === 2 ? h[0] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.rsiSrc);
  const rangeUpper = 60;
  const rangeLower = 5;
  const lb = cfg.pivotLength;
  const zeroGrad = String(color.new(cfg.zeroLineColor, GRADIENT_TRANSPARENCY));
  const obGrad = String(color.new(cfg.overboughtColor, GRADIENT_TRANSPARENCY));
  const osGrad = String(color.new(cfg.oversoldColor, GRADIENT_TRANSPARENCY));
  const noDiv = String(color.new(color.white, 100));
  const posGrad = String(color.new(cfg.oscColorPositive, GRADIENT_TRANSPARENCY));
  const negGrad = String(color.new(cfg.oscColorNegative, GRADIENT_TRANSPARENCY));
  const LAYER_STEPS = [0, 5, 5, 10, 15];
  const layerPos = LAYER_STEPS.map((k) => cfg.fillEnabled ? String(color.new(cfg.oscColorPositive, FILL_TRANSPARENCY + k)) : "transparent");
  const layerNeg = LAYER_STEPS.map((k) => cfg.fillEnabled ? String(color.new(cfg.oscColorNegative, FILL_TRANSPARENCY + k)) : "transparent");
  const showObos = cfg.signalType === "Overbought/Oversold" || cfg.signalType === "Both";
  const showZero = cfg.signalType === "Zero Line" || cfg.signalType === "Both";
  return {
    fullRunReason: () => isBarSource(cfg.rsiSrc) ? null : "source of another study",
    init() {
      const s = {
        rsi: taStep.rsi(cfg.rsiLen),
        rsiMa: taStep.sma(),
        ph: new PivotStep(lb, lb, true),
        pl: new PivotStep(lb, lb, false),
        osc: [],
        plots: Array.from({ length: 10 }, () => []),
        divPlots: [[], []],
        layers: LAYER_STEPS.map(() => []),
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [],
        vars: { plOsc: [], plLow: [], phOsc: [], phHigh: [], plCalls: NaN, phCalls: NaN, plFound: false, phFound: false },
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.rsiMa, ...cfg.calculateDivergence ? [s.ph, s.pl] : []];
      s.lists = [s.markers, ...s.times];
      s.series = [s.osc, ...s.plots, ...s.divPlots, ...s.layers, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const rsi = s.rsi.step(value(b));
      const osc = rsi - s.rsiMa.step(rsi, cfg.maLen);
      s.osc[i] = osc;
      const o = i - lb >= 0 ? s.osc[i - lb] : NaN;
      let bullCond = false;
      let bearCond = false;
      let plFound = false;
      let phFound = false;
      if (cfg.calculateDivergence) {
        const v = s.vars;
        const lowLbr = i - lb >= 0 ? bars[i - lb].low : NaN;
        const highLbr = i - lb >= 0 ? bars[i - lb].high : NaN;
        const pivotHighOsc = s.ph.step(i, osc);
        const pivotLowOsc = s.pl.step(i, osc);
        const prevPlFound = v.plFound;
        v.plFound = !isNaN(pivotLowOsc);
        if (v.plFound) {
          v.plOsc = pushed(v.plOsc, o);
          v.plLow = pushed(v.plLow, lowLbr);
        }
        let oscHl = false;
        if (gt(o, second(v.plOsc))) {
          if (prevPlFound)
            v.plCalls = 0;
          else if (!isNaN(v.plCalls))
            v.plCalls++;
          oscHl = rangeLower <= v.plCalls && v.plCalls <= rangeUpper;
        }
        const priceLl = lt(lowLbr, second(v.plLow));
        bullCond = priceLl && oscHl && v.plFound;
        plFound = v.plFound;
        const prevPhFound = v.phFound;
        v.phFound = !isNaN(pivotHighOsc);
        if (v.phFound) {
          v.phOsc = pushed(v.phOsc, o);
          v.phHigh = pushed(v.phHigh, highLbr);
        }
        let oscLh = false;
        if (lt(o, second(v.phOsc))) {
          if (prevPhFound)
            v.phCalls = 0;
          else if (!isNaN(v.phCalls))
            v.phCalls++;
          oscLh = rangeLower <= v.phCalls && v.phCalls <= rangeUpper;
        }
        const priceHh = gt(highLbr, second(v.phHigh));
        bearCond = priceHh && oscLh && v.phFound;
        phFound = v.phFound;
      }
      s.flags[0][i] = bullCond;
      s.flags[1][i] = bearCond;
      if (bullCond)
        s.times[0].push(time);
      if (bearCond)
        s.times[1].push(time);
      const pos = ge(osc, 0);
      const p = s.plots;
      p[0][i] = { time, value: osc, color: pos ? cfg.oscColorPositive : cfg.oscColorNegative };
      p[1][i] = { time, value: cfg.showOscillatorGradient ? osc : NaN, color: pos ? posGrad : negGrad };
      p[2][i] = { time, value: 0, color: cfg.zeroLineColor };
      p[3][i] = { time, value: cfg.showZeroLineGradient ? 0 : NaN, color: zeroGrad };
      p[4][i] = { time, value: osc * 0.8 };
      p[5][i] = { time, value: osc * 0.6 };
      p[6][i] = { time, value: osc * 0.4 };
      p[7][i] = { time, value: osc * 0.2 };
      p[8][i] = { time, value: cfg.showOverboughtGradient ? cfg.overbought : NaN, color: obGrad };
      p[9][i] = { time, value: cfg.showOversoldGradient ? cfg.oversold : NaN, color: osGrad };
      if (i - lb >= 0) {
        const at = barTime(bars, i - lb);
        s.divPlots[0][i - lb] = { time: at, value: cfg.calculateDivergence && plFound ? o : NaN, color: bullCond ? cfg.bullDivColor : noDiv };
        s.divPlots[1][i - lb] = { time: at, value: cfg.calculateDivergence && phFound ? o : NaN, color: bearCond ? cfg.bearDivColor : noDiv };
      }
      for (let k = 0; k < LAYER_STEPS.length; k++)
        s.layers[k][i] = pos ? layerPos[k] : layerNeg[k];
      const markers = s.markers;
      if (cfg.calculateDivergence && i - lb >= 0) {
        if (bullCond && !isNaN(o)) {
          markers.push({
            time: barTime(bars, i - lb),
            position: "atPriceBottom",
            price: o,
            shape: "labelUp",
            color: cfg.bullDivColor,
            text: " Bull ",
            textColor: cfg.textColor,
            id: "shape0"
          });
        }
        if (bearCond && !isNaN(o)) {
          markers.push({
            time: barTime(bars, i - lb),
            position: "atPriceTop",
            price: o,
            shape: "labelDown",
            color: cfg.bearDivColor,
            text: " Bear ",
            textColor: cfg.textColor,
            id: "shape1"
          });
        }
      }
      if (!isNaN(osc) && i > 0) {
        const prev = s.osc[i - 1];
        if (showObos && osc > cfg.oversold && prev <= cfg.oversold) {
          markers.push({ time, position: "bottom", shape: "triangleUp", color: cfg.oversoldColor, size: "tiny", id: "shape2" });
        }
        if (showObos && osc < cfg.overbought && prev >= cfg.overbought) {
          markers.push({ time, position: "top", shape: "triangleDown", color: cfg.overboughtColor, size: "tiny", id: "shape3" });
        }
        if (showZero && osc > 0 && prev <= 0) {
          markers.push({ time, position: "bottom", shape: "triangleUp", color: cfg.oversoldColor, size: "tiny", id: "shape4" });
        }
        if (showZero && osc < 0 && prev >= 0) {
          markers.push({ time, position: "top", shape: "triangleDown", color: cfg.overboughtColor, size: "tiny", id: "shape5" });
        }
      }
    },
    copyVars: (v) => ({ ...v }),
    result(s, bars) {
      const n = bars.length;
      const divCount = Math.max(0, n - lb);
      const plots = {};
      for (let k = 0; k < 8; k++)
        plots[`plot${k}`] = s.plots[k].slice();
      plots.plot8 = s.divPlots[0].slice(0, divCount);
      plots.plot9 = s.divPlots[1].slice(0, divCount);
      plots.plot10 = s.plots[8].slice();
      plots.plot11 = s.plots[9].slice();
      const titles = ["Fill Layer 1", "Fill Layer 2", "Fill Layer 3", "Fill Layer 4", "Fill Layer 5"];
      const pairs = [["plot0", "plot4"], ["plot4", "plot5"], ["plot5", "plot6"], ["plot6", "plot7"], ["plot7", "plot2"]];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: cfg.overbought, options: { title: "Overbought", color: cfg.overboughtColor, linestyle: "dashed" } },
          { value: cfg.oversold, options: { title: "Oversold", color: cfg.oversoldColor, linestyle: "dashed" } }
        ],
        fills: pairs.map(([plot1, plot2], k) => ({ plot1, plot2, options: { title: titles[k] }, colors: s.layers[k].slice() })),
        markers: s.markers.slice(),
        // alertcondition(bullCond, "Bullish Divergence") / alertcondition(bearCond, "Bearish Divergence")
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
  { id: "alert0", title: "Bullish Divergence", message: "New bullish divergence detected, Pivot Lookback Right bars to the left of current bar." },
  { id: "alert1", title: "Bearish Divergence", message: "New bearish divergence detected, Pivot Lookback Right bars to the left of current bar." }
];
var PulsewaveDivergence = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PulsewaveDivergence,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

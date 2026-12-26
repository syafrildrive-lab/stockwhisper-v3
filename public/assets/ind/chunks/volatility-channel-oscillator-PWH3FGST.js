import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volatility-channel-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 30,
  scale: 200,
  signalLength: 20,
  overbought: 50,
  oversold: -50,
  maOverbought: 30,
  maOversold: -30,
  pivotLength: 2,
  calculateDivergence: true,
  signalType: "Overbought/Oversold",
  oscColorPositive: "rgb(6, 162, 47)",
  oscColorNegative: "rgb(207, 23, 23)",
  signalColor: color.yellow,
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
  showMaGradient: true,
  fillEnabled: true,
  fillTransparency: 70,
  bandTransparency: 40
};
var inputConfig = [
  { id: "length", type: "int", title: "SMA Length / Volatility Window", defval: 30 },
  { id: "scale", type: "float", title: "Band Scaling (%)", defval: 200, min: 100 },
  { id: "signalLength", type: "int", title: "SMA Length for Signal", defval: 20 },
  { id: "overbought", type: "float", title: "Overbought Threshold", defval: 50, step: 0.1 },
  { id: "oversold", type: "float", title: "Oversold Threshold", defval: -50, step: 0.1 },
  { id: "maOverbought", type: "float", title: "MA Overbought Threshold", defval: 30, step: 0.1 },
  { id: "maOversold", type: "float", title: "MA Oversold Threshold", defval: -30, step: 0.1 },
  { id: "pivotLength", type: "int", title: "Pivot Length (Left/Right)", defval: 2, min: 1 },
  { id: "calculateDivergence", type: "bool", title: "Enable Divergence Detection", defval: true },
  { id: "signalType", type: "string", title: "Signal Type", defval: "Overbought/Oversold", options: ["None", "Overbought/Oversold", "Zero Line", "MA Zero Line", "All"] },
  { id: "oscColorPositive", type: "color", title: "Bullish Oscillator Color", defval: "rgb(6, 162, 47)" },
  { id: "oscColorNegative", type: "color", title: "Bearish Oscillator Color", defval: "rgb(207, 23, 23)" },
  { id: "signalColor", type: "color", title: "Signal SMA Color", defval: color.yellow },
  { id: "zeroLineColor", type: "color", title: "Zero Line Color", defval: color.gray },
  { id: "overboughtColor", type: "color", title: "Overbought Line Color", defval: color.red },
  { id: "oversoldColor", type: "color", title: "Oversold Line Color", defval: color.green },
  { id: "bullDivColor", type: "color", title: "Bullish Divergence Color", defval: color.green },
  { id: "bearDivColor", type: "color", title: "Bearish Divergence Color", defval: color.red },
  { id: "textColor", type: "color", title: "Text Color", defval: color.white },
  { id: "showZeroLineGradient", type: "bool", title: "Show Zero Line Gradient", defval: true },
  { id: "showOverboughtGradient", type: "bool", title: "Show Overbought Gradient", defval: true },
  { id: "showOversoldGradient", type: "bool", title: "Show Oversold Gradient", defval: true },
  { id: "showOscillatorGradient", type: "bool", title: "Show Oscillator Gradient", defval: true },
  { id: "showMaGradient", type: "bool", title: "Show Moving Average Gradient", defval: true },
  { id: "fillEnabled", type: "bool", title: "Enable Gradient Fill", defval: true },
  { id: "fillTransparency", type: "int", title: "Gradient Fill Transparency", defval: 70, min: 0, max: 100 },
  { id: "bandTransparency", type: "int", title: "Band and Label Gradient Transparency", defval: 40, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Zero Line Gradient", color: color.gray, lineWidth: 10 },
  { id: "plot1", title: "Overbought Gradient", color: color.gray, lineWidth: 10 },
  { id: "plot2", title: "Oversold Gradient", color: color.gray, lineWidth: 10 },
  { id: "plot3", title: "Oscillator", color: "rgb(6, 162, 47)", lineWidth: 2 },
  { id: "plot4", title: "Oscillator Gradient", color: "rgb(6, 162, 47)", lineWidth: 10 },
  { id: "plot5", title: "Signal SMA", color: color.yellow, lineWidth: 2 },
  { id: "plot6", title: "Moving Average Gradient", color: color.yellow, lineWidth: 6 },
  { id: "plot7", title: "Mid Layer 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot8", title: "Mid Layer 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot9", title: "Mid Layer 3", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot10", title: "Mid Layer 4", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot11", title: "Zero Line for Fill", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot12", title: "Bullish Divergence", color: color.green, lineWidth: 2 },
  { id: "plot13", title: "Bearish Divergence", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "Volatility Channel Oscillator",
  shortTitle: "VCO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var pushed = (h, v) => h.length < 2 ? [...h, v] : [h[1], v];
var second = (h) => h.length === 2 ? h[0] : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const rangeUpper = 60;
  const rangeLower = 5;
  const gradientTransparency = 85;
  const lb = cfg.pivotLength;
  const zeroGrad = String(color.new(cfg.zeroLineColor, gradientTransparency));
  const signalGrad = String(color.new(cfg.signalColor, gradientTransparency));
  const noDiv = String(color.new(color.white, 100));
  const bullLabel = String(color.new(cfg.bullDivColor, cfg.bandTransparency));
  const bearLabel = String(color.new(cfg.bearDivColor, cfg.bandTransparency));
  const showObos = cfg.signalType === "Overbought/Oversold" || cfg.signalType === "All";
  const showZero = cfg.signalType === "Zero Line" || cfg.signalType === "All";
  const showMaZero = cfg.signalType === "MA Zero Line" || cfg.signalType === "All";
  const LAYER_STEPS = [0, 5, 10, 15, 20];
  return {
    init() {
      const s = {
        midSma: taStep.sma(),
        avgRange: taStep.sma(),
        avgBody: taStep.sma(),
        signalSma: taStep.sma(),
        ph: new PivotStep(lb, lb, true),
        pl: new PivotStep(lb, lb, false),
        osc: [],
        oscSignal: [],
        plots: Array.from({ length: 12 }, () => []),
        divBull: [],
        divBear: [],
        layers: LAYER_STEPS.map(() => []),
        markers: [],
        flags: Array.from({ length: 8 }, () => []),
        times: Array.from({ length: 8 }, () => []),
        steps: [],
        vars: { plOsc: [], plLow: [], phOsc: [], phHigh: [], plCalls: NaN, phCalls: NaN, plFoundVar: false, phFoundVar: false },
        lists: [],
        series: []
      };
      s.steps = [s.midSma, s.avgRange, s.avgBody, s.signalSma, ...cfg.calculateDivergence ? [s.ph, s.pl] : []];
      s.lists = [s.markers, ...s.times];
      s.series = [s.osc, s.oscSignal, ...s.plots, s.divBull, s.divBear, ...s.layers, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const midSma = s.midSma.step((b.high + b.low) / 2, cfg.length);
      const avgRange = s.avgRange.step(b.high - b.low, cfg.length);
      const avgBody = s.avgBody.step(Math.abs(b.close - b.open), cfg.length);
      const off = avgRange * cfg.scale / 100 * (1 + avgBody / Math.max(avgRange, 1e-10));
      const upperBand = midSma + off;
      const lowerBand = midSma - off;
      const bandWidth = Math.max(upperBand - lowerBand, 1e-10);
      const rawBaseOsc = 100 * (b.close - lowerBand) / bandWidth - 50;
      const osc = Math.max(Math.min(rawBaseOsc, 100), -100);
      s.osc[i] = osc;
      const oscSignal = s.signalSma.step(osc, cfg.signalLength);
      s.oscSignal[i] = oscSignal;
      const o = i - lb >= 0 ? s.osc[i - lb] : NaN;
      let bullCond = false;
      let bearCond = false;
      let plFound = false;
      let phFound = false;
      if (cfg.calculateDivergence) {
        const v = s.vars;
        const pivotHighOsc = s.ph.step(i, osc);
        const pivotLowOsc = s.pl.step(i, osc);
        const lowLbr = i - lb >= 0 ? bars[i - lb].low : NaN;
        const highLbr = i - lb >= 0 ? bars[i - lb].high : NaN;
        const prevPlFound = v.plFoundVar;
        v.plFoundVar = !isNaN(pivotLowOsc);
        if (v.plFoundVar) {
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
        bullCond = priceLl && oscHl && v.plFoundVar;
        plFound = v.plFoundVar;
        const prevPhFound = v.phFoundVar;
        v.phFoundVar = !isNaN(pivotHighOsc);
        if (v.phFoundVar) {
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
        bearCond = priceHh && oscLh && v.phFoundVar;
        phFound = v.phFoundVar;
      }
      const oscColor = ge(osc, 0) ? cfg.oscColorPositive : cfg.oscColorNegative;
      const p = s.plots;
      p[0][i] = { time, value: cfg.showZeroLineGradient ? 0 : NaN, color: zeroGrad };
      p[1][i] = {
        time,
        value: cfg.showOverboughtGradient ? cfg.overbought : NaN,
        color: String(color.new(ge(oscSignal, cfg.maOverbought) ? cfg.overboughtColor : cfg.zeroLineColor, cfg.bandTransparency))
      };
      p[2][i] = {
        time,
        value: cfg.showOversoldGradient ? cfg.oversold : NaN,
        color: String(color.new(le(oscSignal, cfg.maOversold) ? cfg.oversoldColor : cfg.zeroLineColor, cfg.bandTransparency))
      };
      p[3][i] = { time, value: osc, color: oscColor };
      p[4][i] = { time, value: cfg.showOscillatorGradient ? osc : NaN, color: String(color.new(oscColor, gradientTransparency)) };
      p[5][i] = { time, value: oscSignal, color: cfg.signalColor };
      p[6][i] = { time, value: cfg.showMaGradient ? oscSignal : NaN, color: signalGrad };
      p[7][i] = { time, value: osc * 0.8 };
      p[8][i] = { time, value: osc * 0.6 };
      p[9][i] = { time, value: osc * 0.4 };
      p[10][i] = { time, value: osc * 0.2 };
      p[11][i] = { time, value: 0 };
      if (i - lb >= 0) {
        const backTime = bars[i - lb].time;
        s.divBull[i] = { time: backTime, value: cfg.calculateDivergence && plFound ? o : NaN, color: bullCond ? cfg.bullDivColor : noDiv };
        s.divBear[i] = { time: backTime, value: cfg.calculateDivergence && phFound ? o : NaN, color: bearCond ? cfg.bearDivColor : noDiv };
      }
      for (let k = 0; k < LAYER_STEPS.length; k++) {
        s.layers[k][i] = cfg.fillEnabled ? String(color.new(oscColor, cfg.fillTransparency + LAYER_STEPS[k])) : "transparent";
      }
      if (cfg.calculateDivergence && i - lb >= 0) {
        const price = o;
        if (bullCond && !isNaN(price)) {
          s.markers.push({
            time: bars[i - lb].time,
            position: "atPriceBottom",
            price,
            shape: "labelUp",
            color: bullLabel,
            text: " Bull ",
            textColor: cfg.textColor,
            id: "shape0"
          });
        }
        if (bearCond && !isNaN(price)) {
          s.markers.push({
            time: bars[i - lb].time,
            position: "atPriceTop",
            price,
            shape: "labelDown",
            color: bearLabel,
            text: " Bear ",
            textColor: cfg.textColor,
            id: "shape1"
          });
        }
      }
      const po = i > 0 ? s.osc[i - 1] : NaN;
      const ps = i > 0 ? s.oscSignal[i - 1] : NaN;
      const sig = [
        i > 0 && osc > cfg.oversold && po <= cfg.oversold,
        i > 0 && osc < cfg.overbought && po >= cfg.overbought,
        i > 0 && osc > 0 && po <= 0,
        i > 0 && osc < 0 && po >= 0,
        i > 0 && oscSignal > 0 && ps <= 0,
        i > 0 && oscSignal < 0 && ps >= 0
      ];
      const buy = (on, val, id) => {
        if (on && !isNaN(val))
          s.markers.push({ time, position: "bottom", shape: "triangleUp", color: cfg.oversoldColor, size: "tiny", id });
      };
      const sell = (on, val, id) => {
        if (on && !isNaN(val))
          s.markers.push({ time, position: "top", shape: "triangleDown", color: cfg.overboughtColor, size: "tiny", id });
      };
      buy(showObos && sig[0], osc, "shape2");
      sell(showObos && sig[1], osc, "shape3");
      buy(showZero && sig[2], osc, "shape4");
      sell(showZero && sig[3], osc, "shape5");
      buy(showMaZero && sig[4], oscSignal, "shape6");
      sell(showMaZero && sig[5], oscSignal, "shape7");
      for (let k = 0; k < 8; k++) {
        const f = k === 0 ? bullCond : k === 1 ? bearCond : sig[k - 2];
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      }
    },
    copyVars: (v) => ({ ...v }),
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      plots.plot12 = s.divBull.slice(lb);
      plots.plot13 = s.divBear.slice(lb);
      const fills = [
        { plot1: "plot3", plot2: "plot7", colors: s.layers[0].slice() },
        { plot1: "plot7", plot2: "plot8", colors: s.layers[1].slice() },
        { plot1: "plot8", plot2: "plot9", colors: s.layers[2].slice() },
        { plot1: "plot9", plot2: "plot10", colors: s.layers[3].slice() },
        { plot1: "plot10", plot2: "plot11", colors: s.layers[4].slice() }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [
          { value: 0, options: { title: "Zero Line", color: cfg.zeroLineColor, linestyle: "dashed" } },
          { value: cfg.overbought, options: { title: "Overbought Level", color: cfg.overboughtColor, linestyle: "dashed" } },
          { value: cfg.oversold, options: { title: "Oversold Level", color: cfg.oversoldColor, linestyle: "dashed" } }
        ],
        fills,
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Bullish Divergence Detected", message: "Bullish divergence detected at pivot, lookback right bars ago." },
  { id: "alert1", title: "Bearish Divergence Detected", message: "Bearish divergence detected at pivot, lookback right bars ago." },
  { id: "alert2", title: "Buy Signal (Oversold)", message: "Oscillator crossed above the oversold threshold." },
  { id: "alert3", title: "Sell Signal (Overbought)", message: "Oscillator crossed below the overbought threshold." },
  { id: "alert4", title: "Buy Signal (Zero Line)", message: "Oscillator crossed above the zero line." },
  { id: "alert5", title: "Sell Signal (Zero Line)", message: "Oscillator crossed below the zero line." },
  { id: "alert6", title: "Buy Signal (MA Zero Line)", message: "Moving Average crossed above the zero line." },
  { id: "alert7", title: "Sell Signal (MA Zero Line)", message: "Moving Average crossed below the zero line." }
];
var VolatilityChannelOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolatilityChannelOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

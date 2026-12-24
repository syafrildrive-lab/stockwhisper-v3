import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mpo4-lines-modal-engine.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  slowColorMode: "Direction",
  showLine1: true,
  showLine2: true,
  showLine3: true,
  showLine4: false,
  len1: 20,
  smoothLen1: 5,
  extraSmoothLen: 5,
  len2: 6,
  smoothLen2: 7,
  len3: 6,
  smoothLen3: 10,
  len4: 14,
  smoothLen4: 1,
  overbought: 30,
  oversold: -30,
  showObosSignals: true,
  calculateDivergence: true,
  pivotLength: 2,
  line1ColorPositive: "rgb(6, 162, 47)",
  line1ColorNegative: "rgb(207, 23, 23)",
  line2ColorPositive: "rgb(163, 231, 172)",
  line2ColorNegative: "rgb(237, 121, 121)",
  line3ColorPositive: "rgb(6, 162, 47)",
  line3ColorNegative: "rgb(207, 23, 23)",
  line4ColorPositive: "rgb(6, 162, 47)",
  line4ColorNegative: "rgb(207, 23, 23)",
  zeroLineColor: color.gray,
  overboughtLineColor: color.red,
  oversoldLineColor: color.green,
  bullDivColor: color.green,
  bearDivColor: color.red,
  textColor: color.white,
  gradientTransparency: 75,
  line2Line3GradientTransparency: 50,
  bandTransparency: 40,
  showOverboughtGradient: true,
  showOversoldGradient: true,
  showFastBToZeroGradient: true
};
var inputConfig = [
  { id: "slowColorMode", type: "string", title: "Slow Line Coloring Mode", defval: "Direction", options: ["Direction", "Position vs Zero"] },
  { id: "showLine1", type: "bool", title: "Show Slow Line", defval: true },
  { id: "showLine2", type: "bool", title: "Show Fast Line A", defval: true },
  { id: "showLine3", type: "bool", title: "Show Fast Line B", defval: true },
  { id: "showLine4", type: "bool", title: "Show Line 4", defval: false },
  { id: "len1", type: "int", title: "Slow Line Lookback (Base)", defval: 20 },
  { id: "smoothLen1", type: "int", title: "Slow Line Primary Smoothing (EMA)", defval: 5 },
  { id: "extraSmoothLen", type: "int", title: "Slow Line Extra Smoothing (EMA)", defval: 5, min: 1 },
  { id: "len2", type: "int", title: "Fast Line A Lookback", defval: 6 },
  { id: "smoothLen2", type: "int", title: "Fast Line A Smoothing (EMA)", defval: 7 },
  { id: "len3", type: "int", title: "Fast Line B Lookback", defval: 6 },
  { id: "smoothLen3", type: "int", title: "Fast Line B Smoothing (EMA)", defval: 10 },
  { id: "len4", type: "int", title: "Line 4 Lookback", defval: 14 },
  { id: "smoothLen4", type: "int", title: "Line 4 Smoothing (EMA)", defval: 1 },
  { id: "overbought", type: "float", title: "Overbought Threshold", defval: 30, step: 0.1 },
  { id: "oversold", type: "float", title: "Oversold Threshold", defval: -30, step: 0.1 },
  { id: "showObosSignals", type: "bool", title: "Show Fast A OB/OS Return Signals", defval: true },
  { id: "calculateDivergence", type: "bool", title: "Enable Divergence (on Fast Line A)", defval: true },
  { id: "pivotLength", type: "int", title: "Pivot Length (Left/Right)", defval: 2, min: 1 },
  { id: "line1ColorPositive", type: "color", title: "Slow Line Bullish", defval: "rgb(6, 162, 47)" },
  { id: "line1ColorNegative", type: "color", title: "Slow Line Bearish", defval: "rgb(207, 23, 23)" },
  { id: "line2ColorPositive", type: "color", title: "Fast Line A Bullish", defval: "rgb(163, 231, 172)" },
  { id: "line2ColorNegative", type: "color", title: "Fast Line A Bearish", defval: "rgb(237, 121, 121)" },
  { id: "line3ColorPositive", type: "color", title: "Fast Line B Bullish", defval: "rgb(6, 162, 47)" },
  { id: "line3ColorNegative", type: "color", title: "Fast Line B Bearish", defval: "rgb(207, 23, 23)" },
  { id: "line4ColorPositive", type: "color", title: "Line 4 Bullish", defval: "rgb(6, 162, 47)" },
  { id: "line4ColorNegative", type: "color", title: "Line 4 Bearish", defval: "rgb(207, 23, 23)" },
  { id: "zeroLineColor", type: "color", title: "Zero Line Color", defval: color.gray },
  { id: "overboughtLineColor", type: "color", title: "Overbought Line Color", defval: color.red },
  { id: "oversoldLineColor", type: "color", title: "Oversold Line Color", defval: color.green },
  { id: "bullDivColor", type: "color", title: "Bullish Divergence Color", defval: color.green },
  { id: "bearDivColor", type: "color", title: "Bearish Divergence Color", defval: color.red },
  { id: "textColor", type: "color", title: "Divergence Text Color", defval: color.white },
  { id: "gradientTransparency", type: "int", title: "Fast B to Zero Gradient Transparency", defval: 75, min: 0, max: 100 },
  { id: "line2Line3GradientTransparency", type: "int", title: "Fast A to B Fill Transparency", defval: 50, min: 0, max: 100 },
  { id: "bandTransparency", type: "int", title: "Band Gradient Transparency", defval: 40, min: 0, max: 100 },
  { id: "showOverboughtGradient", type: "bool", title: "Show Overbought Gradient", defval: true },
  { id: "showOversoldGradient", type: "bool", title: "Show Oversold Gradient", defval: true },
  { id: "showFastBToZeroGradient", type: "bool", title: "Show Fast B to Zero Gradient", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Slow Line", color: "rgb(6, 162, 47)", lineWidth: 3 },
  { id: "plot1", title: "Fast Line A", color: "rgb(163, 231, 172)", lineWidth: 2 },
  { id: "plot2", title: "Fast Line B", color: "rgb(6, 162, 47)", lineWidth: 2 },
  { id: "plot3", title: "Line 4", color: "rgb(6, 162, 47)", lineWidth: 2 },
  { id: "plot4", title: "Intermediate Layer 1", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot5", title: "Intermediate Layer 2", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot6", title: "Intermediate Layer 3", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot7", title: "Intermediate Layer 4", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot8", title: "Zero Line for Fill", color: "transparent", lineWidth: 1, display: "none" },
  { id: "plot9", title: "Overbought Gradient", color: String(color.new(color.gray, 40)), lineWidth: 10 },
  { id: "plot10", title: "Oversold Gradient", color: String(color.new(color.gray, 40)), lineWidth: 10 },
  { id: "plot11", title: "Bullish Divergence", color: color.green, lineWidth: 2 },
  { id: "plot12", title: "Bearish Divergence", color: color.red, lineWidth: 2 }
];
var metadata = {
  title: "MPO4 Lines \u2013 Modal Engine",
  shortTitle: "MPO4",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const rangeUpper = 60;
  const rangeLower = 5;
  const lb = cfg.pivotLength;
  const showMid = cfg.showLine3 && cfg.showFastBToZeroGradient;
  const noDiv = String(color.new(color.white, 100));
  const gT = cfg.gradientTransparency;
  const buyColor = String(color.new(cfg.oversoldLineColor, 60));
  const sellColor = String(color.new(cfg.overboughtLineColor, 60));
  const bullLabel = String(color.new(cfg.bullDivColor, 40));
  const bearLabel = String(color.new(cfg.bearDivColor, 40));
  const c0 = (c) => String(color.new(c, 0));
  const cpo = (len, smooth) => ({ len, avgBody: taStep.sma(), ema: taStep.ema(smooth), contrib: [] });
  const cpoStep = (c, i, bd, direction) => {
    const avgBody = c.avgBody.step(bd, c.len);
    c.contrib[i] = direction * (!isNaN(avgBody) && Math.abs(avgBody) > EPS ? bd / avgBody : 1);
    const len = c.len;
    let rolling = 0;
    for (let k = 0; k <= len - 1; k++)
      rolling += i - k >= 0 ? c.contrib[i - k] : NaN;
    return c.ema.step(rolling / (len * 2) * 100);
  };
  return {
    init() {
      const s = {
        cpo: [cpo(cfg.len1, cfg.smoothLen1), cpo(cfg.len2, cfg.smoothLen2), cpo(cfg.len3, cfg.smoothLen3), cpo(cfg.len4, cfg.smoothLen4)],
        line1Ema: taStep.ema(cfg.extraSmoothLen),
        pl: new PivotStep(lb, lb, false),
        ph: new PivotStep(lb, lb, true),
        line1: [],
        line2: [],
        line3: [],
        line4: [],
        plots: Array.from({ length: 11 }, () => []),
        bullLine: [],
        bearLine: [],
        layers: Array.from({ length: 5 }, () => []),
        fastAB: [],
        plOsc: [],
        plLow: [],
        phOsc: [],
        phHigh: [],
        markers: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [],
        vars: { plCalls: NaN, phCalls: NaN, plFoundVar: false, phFoundVar: false, bullVar: false, bearVar: false },
        lists: [],
        series: []
      };
      s.steps = [...s.cpo.flatMap((c) => [c.avgBody, c.ema]), s.line1Ema, s.pl, s.ph];
      s.lists = [s.plOsc, s.plLow, s.phOsc, s.phHigh, s.markers, ...s.times];
      s.series = [
        ...s.cpo.map((c) => c.contrib),
        s.line1,
        s.line2,
        s.line3,
        s.line4,
        ...s.plots,
        ...s.layers,
        s.fastAB,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const time = b.time;
      const bd = Math.abs(b.close - b.open);
      const direction = gt(b.close, b.open) ? 1 : lt(b.close, b.open) ? -1 : 0;
      const line1Raw = cpoStep(s.cpo[0], i, bd, direction);
      const l1 = s.line1Ema.step(line1Raw);
      const l2 = cpoStep(s.cpo[1], i, bd, direction);
      const l3 = cpoStep(s.cpo[2], i, bd, direction);
      const l4 = cpoStep(s.cpo[3], i, bd, direction);
      s.line1[i] = l1;
      s.line2[i] = l2;
      s.line3[i] = l3;
      s.line4[i] = l4;
      const line1 = s.line1;
      const line2 = s.line2;
      const line1Color = cfg.slowColorMode === "Position vs Zero" ? ge(l1, 0) ? c0(cfg.line1ColorPositive) : c0(cfg.line1ColorNegative) : gt(l1, i > 0 ? line1[i - 1] : NaN) ? c0(cfg.line1ColorPositive) : c0(cfg.line1ColorNegative);
      const line2Color = ge(l2, 0) ? c0(cfg.line2ColorPositive) : c0(cfg.line2ColorNegative);
      const line3Color = ge(l3, 0) ? c0(cfg.line3ColorPositive) : c0(cfg.line3ColorNegative);
      const line4Color = ge(l4, 0) ? c0(cfg.line4ColorPositive) : c0(cfg.line4ColorNegative);
      const o = i - lb >= 0 ? line2[i - lb] : NaN;
      if (cfg.calculateDivergence) {
        const pivotLowOsc = s.pl.step(i, l2);
        const pivotHighOsc = s.ph.step(i, l2);
        const lowLbr = i - lb >= 0 ? bars[i - lb].low : NaN;
        const highLbr = i - lb >= 0 ? bars[i - lb].high : NaN;
        const prevPlFound = v.plFoundVar;
        v.plFoundVar = !isNaN(pivotLowOsc);
        if (v.plFoundVar) {
          s.plOsc.push(o);
          s.plLow.push(lowLbr);
        }
        const vwPlOsc = s.plOsc.length >= 2 ? s.plOsc[s.plOsc.length - 2] : NaN;
        const vwPlLow = s.plLow.length >= 2 ? s.plLow[s.plLow.length - 2] : NaN;
        let oscHl = false;
        if (gt(o, vwPlOsc)) {
          if (prevPlFound)
            v.plCalls = 0;
          else if (!isNaN(v.plCalls))
            v.plCalls++;
          oscHl = rangeLower <= v.plCalls && v.plCalls <= rangeUpper;
        }
        const priceLl = lt(lowLbr, vwPlLow);
        v.bullVar = priceLl && oscHl && v.plFoundVar;
        const prevPhFound = v.phFoundVar;
        v.phFoundVar = !isNaN(pivotHighOsc);
        if (v.phFoundVar) {
          s.phOsc.push(o);
          s.phHigh.push(highLbr);
        }
        const vwPhOsc = s.phOsc.length >= 2 ? s.phOsc[s.phOsc.length - 2] : NaN;
        const vwPhHigh = s.phHigh.length >= 2 ? s.phHigh[s.phHigh.length - 2] : NaN;
        let oscLh = false;
        if (lt(o, vwPhOsc)) {
          if (prevPhFound)
            v.phCalls = 0;
          else if (!isNaN(v.phCalls))
            v.phCalls++;
          oscLh = rangeLower <= v.phCalls && v.phCalls <= rangeUpper;
        }
        const priceHh = gt(highLbr, vwPhHigh);
        v.bearVar = priceHh && oscLh && v.phFoundVar;
      }
      const plFound = v.plFoundVar;
      const phFound = v.phFoundVar;
      const bullCond = v.bullVar;
      const bearCond = v.bearVar;
      const p = s.plots;
      p[0][i] = { time, value: cfg.showLine1 ? l1 : NaN, color: line1Color };
      p[1][i] = { time, value: cfg.showLine2 ? l2 : NaN, color: line2Color };
      p[2][i] = { time, value: cfg.showLine3 ? l3 : NaN, color: line3Color };
      p[3][i] = { time, value: cfg.showLine4 ? l4 : NaN, color: line4Color };
      p[4][i] = { time, value: showMid ? l3 * 0.8 : NaN };
      p[5][i] = { time, value: showMid ? l3 * 0.6 : NaN };
      p[6][i] = { time, value: showMid ? l3 * 0.4 : NaN };
      p[7][i] = { time, value: showMid ? l3 * 0.2 : NaN };
      p[8][i] = { time, value: 0 };
      p[9][i] = {
        time,
        value: cfg.showOverboughtGradient ? cfg.overbought : NaN,
        color: String(color.new(le(l2, l3) ? cfg.overboughtLineColor : cfg.zeroLineColor, cfg.bandTransparency))
      };
      p[10][i] = {
        time,
        value: cfg.showOversoldGradient ? cfg.oversold : NaN,
        color: String(color.new(gt(l2, l3) ? cfg.oversoldLineColor : cfg.zeroLineColor, cfg.bandTransparency))
      };
      if (i - lb >= 0) {
        const at = bars[i - lb].time;
        s.bullLine[i - lb] = { time: at, value: cfg.calculateDivergence && plFound ? o : NaN, color: bullCond ? cfg.bullDivColor : noDiv };
        s.bearLine[i - lb] = { time: at, value: cfg.calculateDivergence && phFound ? o : NaN, color: bearCond ? cfg.bearDivColor : noDiv };
      }
      for (let k = 0; k < 5; k++) {
        s.layers[k][i] = !showMid ? "transparent" : k === 0 ? String(color.new(ge(l3, 0) ? cfg.line3ColorPositive : cfg.line3ColorNegative, gT)) : String(color.new(line3Color, gT + k * 5));
      }
      s.fastAB[i] = cfg.showLine2 && cfg.showLine3 ? String(color.new(line2Color, cfg.line2Line3GradientTransparency)) : "transparent";
      const longSignal = i > 0 && l2 > cfg.oversold && line2[i - 1] <= cfg.oversold;
      const shortSignal = i > 0 && l2 < cfg.overbought && line2[i - 1] >= cfg.overbought;
      const L1 = (j) => j >= 0 ? line1[j] : NaN;
      const f = s.flags;
      f[0][i] = cfg.showObosSignals && longSignal;
      f[1][i] = cfg.showObosSignals && shortSignal;
      f[2][i] = cfg.slowColorMode === "Direction" && gt(L1(i), L1(i - 1)) !== gt(L1(i - 1), L1(i - 2));
      f[3][i] = cfg.slowColorMode === "Position vs Zero" && ge(L1(i), 0) !== ge(L1(i - 1), 0);
      f[4][i] = bullCond;
      f[5][i] = bearCond;
      for (let k = 0; k < 6; k++)
        if (f[k][i])
          s.times[k].push(time);
      if (cfg.showObosSignals && longSignal) {
        s.markers.push({ time, position: "bottom", shape: "circle", color: buyColor, size: "tiny" });
      }
      if (cfg.showObosSignals && shortSignal) {
        s.markers.push({ time, position: "top", shape: "circle", color: sellColor, size: "tiny" });
      }
      if (i - lb >= 0) {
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
            size: "small"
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
            size: "small"
          });
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      const shifted = Math.max(0, n - lb);
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      plots.plot11 = s.bullLine.slice(0, shifted);
      plots.plot12 = s.bearLine.slice(0, shifted);
      const fills = [
        { plot1: "plot2", plot2: "plot4", options: { title: "Fill Layer 1" }, colors: s.layers[0].slice() },
        { plot1: "plot4", plot2: "plot5", options: { title: "Fill Layer 2" }, colors: s.layers[1].slice() },
        { plot1: "plot5", plot2: "plot6", options: { title: "Fill Layer 3" }, colors: s.layers[2].slice() },
        { plot1: "plot6", plot2: "plot7", options: { title: "Fill Layer 4" }, colors: s.layers[3].slice() },
        { plot1: "plot7", plot2: "plot8", options: { title: "Fill Layer 5" }, colors: s.layers[4].slice() },
        { plot1: "plot1", plot2: "plot2", options: { title: "Fast A to B Fill" }, colors: s.fastAB.slice() }
      ];
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots,
        hlines: [
          { value: 0, options: { title: "Zero Line", color: cfg.zeroLineColor, linestyle: "dashed" } },
          { value: cfg.overbought, options: { title: "Overbought", color: cfg.overboughtLineColor, linestyle: "dashed" } },
          { value: cfg.oversold, options: { title: "Oversold", color: cfg.oversoldLineColor, linestyle: "dashed" } }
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
  { id: "alert0", title: "Buy: Fast A Return from Oversold", message: "Fast Line A crossed above oversold level." },
  { id: "alert1", title: "Sell: Fast A Return from Overbought", message: "Fast Line A crossed below overbought level." },
  { id: "alert2", title: "Slow Line Color Change (Direction Mode)", message: "Slow Line changed direction." },
  { id: "alert3", title: "Slow Line Color Change (Position vs Zero Mode)", message: "Slow Line crossed zero level." },
  { id: "alert4", title: "Bullish Divergence (Fast A)", message: "Bullish divergence detected on Fast Line A." },
  { id: "alert5", title: "Bearish Divergence (Fast A)", message: "Bearish divergence detected on Fast Line A." }
];
var Mpo4LinesModalEngine = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Mpo4LinesModalEngine,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

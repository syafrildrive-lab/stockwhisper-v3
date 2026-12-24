import {
  PivotStep,
  WindowSma,
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cci-hash-capital.ts
import { taCore, taStep, math, color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  src: "hlc3",
  smoothing: 5,
  calculateDivergence: false,
  colorIntensity: 7,
  showGlowEffect: true,
  glowIntensity: 5,
  signalSensitivity: 6
};
var inputConfig = [
  { id: "length", type: "int", title: "CCI Period", defval: 20, min: 1 },
  { id: "src", type: "source", title: "Source", defval: "hlc3" },
  { id: "smoothing", type: "int", title: "Smoothing", defval: 5, min: 1, max: 10 },
  { id: "calculateDivergence", type: "bool", title: "Calculate Divergence", defval: false },
  { id: "colorIntensity", type: "float", title: "Color Intensity", defval: 7, min: 1, max: 10, step: 1 },
  { id: "showGlowEffect", type: "bool", title: "Glow Effect", defval: true },
  { id: "glowIntensity", type: "float", title: "Glow Intensity", defval: 5, min: 1, max: 10, step: 1 },
  { id: "signalSensitivity", type: "float", title: "Signal Sensitivity", defval: 6, min: 1, max: 10, step: 1 }
];
var WHITE_100 = String(color.new(color.white, 100));
var plotConfig = [
  { id: "plot0", title: "CCI Main Line", color: "#00FF00", lineWidth: 2 },
  { id: "plot1", title: "CCI Glow Effect", color: "#00FF00", lineWidth: 5 },
  { id: "plot2", title: "Zero Reference", color: WHITE_100 },
  { id: "plot3", title: "Upper Extreme Area", color: WHITE_100, display: "none" },
  { id: "plot4", title: "Lower Extreme Area", color: WHITE_100, display: "none" },
  { id: "plot5", title: "Regular Bullish", color: "#00FF00", lineWidth: 2, display: "pane" },
  { id: "plot6", title: "Regular Bearish", color: "#FF0000", lineWidth: 2, display: "pane" }
];
var metadata = {
  title: "CCI Pro [Hash Capital Research]",
  shortTitle: "CCI Pro",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const colorScale = cfg.colorIntensity / 10;
  const adaptiveColor = (c) => {
    const normalizedCci = Math.max(-1, Math.min(1, c / 150));
    if (ge(normalizedCci, 0)) {
      const intensity2 = math.pow(normalizedCci, 0.5) * colorScale;
      const redVal = math.round(100 * (1 - intensity2));
      const blueVal2 = math.round(100 * (1 - intensity2 * 0.7));
      const alpha2 = Math.max(0, math.round(30 * (1 - intensity2)));
      return String(color.rgb(redVal, 255, blueVal2, alpha2));
    }
    const intensity = math.pow(Math.abs(normalizedCci), 0.5) * colorScale;
    const greenVal = math.round(100 * (1 - intensity));
    const blueVal = math.round(100 * (1 - intensity * 0.7));
    const alpha = Math.max(0, math.round(30 * (1 - intensity)));
    return String(color.rgb(255, greenVal, blueVal, alpha));
  };
  const glowScale = cfg.glowIntensity / 10;
  const glowColor = (c) => {
    if (!cfg.showGlowEffect)
      return "transparent";
    const baseIntensity = Math.abs(c) / 120;
    const isExtreme = gt(c, 100) || lt(c, -100);
    const intensityBoost = isExtreme ? 1.5 : 1;
    const glowAlpha = math.round(100 - baseIntensity * 60 * glowScale * intensityBoost);
    return String(color.new(ge(c, 0) ? "#00FF00" : "#FF0000", Math.max(30, glowAlpha)));
  };
  const lookbackRight = 5;
  const lookbackLeft = 5;
  const rangeUpper = 60;
  const rangeLower = 5;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const bullColor = String(color.new("#00FF00", 0));
  const bearColor = String(color.new("#FF0000", 0));
  const overColor = String(color.new("#00FF00", 90));
  const underColor = String(color.new("#FF0000", 90));
  const signalMultiplier = cfg.signalSensitivity / 10;
  const devLen = Math.floor(cfg.length);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const ma = new WindowSma(cfg.length);
      taCore.dev([], cfg.length);
      const ema1 = taStep.ema(cfg.smoothing);
      const ema2 = taStep.ema(2);
      const vol = new WindowStdev(30);
      const pl = new PivotStep(lookbackLeft, lookbackRight, false);
      const ph = new PivotStep(lookbackLeft, lookbackRight, true);
      const barsBull = taStep.barssince();
      const barsBear = taStep.barssince();
      const vwBullCci = taStep.valuewhen(1);
      const vwBullLow = taStep.valuewhen(1);
      const vwBearCci = taStep.valuewhen(1);
      const vwBearHigh = taStep.valuewhen(1);
      const div = cfg.calculateDivergence ? [pl, ph, barsBull, barsBear, vwBullCci, vwBullLow, vwBearCci, vwBearHigh] : [];
      const s = {
        ma,
        src: [],
        ema1,
        ema2,
        vol,
        pl,
        ph,
        barsBull,
        barsBear,
        vwBullCci,
        vwBullLow,
        vwBearCci,
        vwBearHigh,
        cci: [],
        momentum: [],
        plFound: [],
        phFound: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        plot5: [],
        plot6: [],
        fill0: [],
        fill1: [],
        fill2: [],
        markers: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [ma, ema1, ema2, vol, ...div],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [
        s.src,
        s.cci,
        s.momentum,
        s.plFound,
        s.phFound,
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3,
        s.plot4,
        s.plot5,
        s.plot6,
        s.fill0,
        s.fill1,
        s.fill2,
        ...s.flags
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const sv = value(b);
      const ma = s.ma.step(sv);
      const srcs = s.src;
      srcs[i] = sv;
      let deviation = NaN;
      if (i >= devLen - 1 && !Number.isNaN(ma)) {
        let sum = 0;
        for (let k = 0; k < devLen; k++)
          sum += Math.abs(srcs[i - k] - ma);
        deviation = sum / devLen;
      }
      const rawCci = (sv - ma) / (0.015 * deviation);
      const cci1 = s.ema1.step(rawCci);
      const cci = s.ema2.step(cci1);
      s.cci[i] = cci;
      const cciLbr = i >= lookbackRight ? s.cci[i - lookbackRight] : NaN;
      let plFound = false;
      let phFound = false;
      let bullCond = false;
      let bearCond = false;
      if (cfg.calculateDivergence) {
        const lowLbr = i >= lookbackRight ? bars[i - lookbackRight].low : NaN;
        const highLbr = i >= lookbackRight ? bars[i - lookbackRight].high : NaN;
        plFound = !isNaN(s.pl.step(i, cci));
        phFound = !isNaN(s.ph.step(i, cci));
        const barsBull = s.barsBull.step(i > 0 && s.plFound[i - 1]);
        const barsBear = s.barsBear.step(i > 0 && s.phFound[i - 1]);
        const vwBullCci = s.vwBullCci.step(plFound, cciLbr);
        const vwBullLow = s.vwBullLow.step(plFound, lowLbr);
        const vwBearCci = s.vwBearCci.step(phFound, cciLbr);
        const vwBearHigh = s.vwBearHigh.step(phFound, highLbr);
        const inRangeBull = rangeLower <= barsBull && barsBull <= rangeUpper;
        const cciHl = gt(cciLbr, vwBullCci) && inRangeBull;
        const priceLl = lt(lowLbr, vwBullLow);
        bullCond = priceLl && cciHl && plFound;
        const inRangeBear = rangeLower <= barsBear && barsBear <= rangeUpper;
        const cciLh = lt(cciLbr, vwBearCci) && inRangeBear;
        const priceHh = gt(highLbr, vwBearHigh);
        bearCond = priceHh && cciLh && phFound;
      }
      s.plFound[i] = plFound;
      s.phFound[i] = phFound;
      const c = fin(cci);
      const adaptive = adaptiveColor(cci);
      s.plot0[i] = { time, value: c, color: adaptive };
      s.plot1[i] = { time, value: c, color: glowColor(cci) };
      s.plot2[i] = { time, value: 0 };
      s.plot3[i] = { time, value: gt(cci, 100) ? c : 100 };
      s.plot4[i] = { time, value: lt(cci, -100) ? c : -100 };
      if (i >= lookbackRight) {
        const at = bars[i - lookbackRight].time;
        const v = fin(cciLbr);
        s.plot5[i - lookbackRight] = { time: at, value: plFound ? v : NaN, color: bullCond ? bullColor : WHITE_100 };
        s.plot6[i - lookbackRight] = { time: at, value: phFound ? v : NaN, color: bearCond ? bearColor : WHITE_100 };
        if (bullCond && !isNaN(v)) {
          s.markers.push({
            time: at,
            position: "atPriceBottom",
            price: v,
            shape: "labelUp",
            color: bullColor,
            text: " Bull ",
            textColor: color.black
          });
        }
        if (bearCond && !isNaN(v)) {
          s.markers.push({
            time: at,
            position: "atPriceTop",
            price: v,
            shape: "labelDown",
            color: bearColor,
            text: " Bear ",
            textColor: color.white
          });
        }
      }
      s.fill0[i] = String(color.new(adaptive, 85));
      s.fill1[i] = gt(cci, 100) ? overColor : "transparent";
      s.fill2[i] = lt(cci, -100) ? underColor : "transparent";
      const momentum = i > 0 ? cci - s.cci[i - 1] : NaN;
      s.momentum[i] = momentum;
      const prevMomentum = i > 0 ? s.momentum[i - 1] : NaN;
      const velocity = i > 0 ? momentum - prevMomentum : NaN;
      const volatility = s.vol.step(cci);
      const momentumCrossUp = momentum > 0 && prevMomentum <= 0;
      const momentumCrossDown = momentum < 0 && prevMomentum >= 0;
      const upperLevel = 100 + volatility * 0.3;
      const lowerLevel = -100 - volatility * 0.3;
      const extremeUpper = upperLevel * 1.3;
      const extremeLower = lowerLevel * 1.3;
      const f0 = lt(cci, extremeLower * 0.8) && momentumCrossUp;
      const f1 = gt(cci, extremeUpper * 0.8) && momentumCrossDown;
      const f2 = lt(cci, lowerLevel * signalMultiplier) && gt(momentum, 0) && gt(velocity, 0);
      const f3 = gt(cci, upperLevel * signalMultiplier) && lt(momentum, 0) && lt(velocity, 0);
      s.flags[0][i] = f0;
      s.flags[1][i] = f1;
      s.flags[2][i] = f2;
      s.flags[3][i] = f3;
      s.flags[4][i] = bullCond;
      s.flags[5][i] = bearCond;
      if (f0)
        s.times[0].push(time);
      if (f1)
        s.times[1].push(time);
      if (f2)
        s.times[2].push(time);
      if (f3)
        s.times[3].push(time);
      if (bullCond)
        s.times[4].push(time);
      if (bearCond)
        s.times[5].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const shifted = Math.max(0, n - lookbackRight);
      const lineColor = String(color.new(color.white, 50));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: s.plot2.slice(),
          plot3: s.plot3.slice(),
          plot4: s.plot4.slice(),
          plot5: s.plot5.slice(0, shifted),
          plot6: s.plot6.slice(0, shifted)
        },
        hlines: [
          { value: 0, options: { title: "Zero", color: lineColor, linestyle: "solid", linewidth: 1 } },
          { value: 100, options: { title: "Extreme Overbought", color: lineColor, linestyle: "dotted", linewidth: 2 } },
          { value: -100, options: { title: "Extreme Oversold", color: lineColor, linestyle: "dotted", linewidth: 2 } }
        ],
        fills: [
          // fill(cciMainLine, zeroLinePlot, color.new(getAdaptiveColor(), 85))
          { plot1: "plot0", plot2: "plot2", options: { title: "CCI Area Fill" }, colors: s.fill0.slice() },
          { plot1: "plot0", plot2: "plot3", options: { title: "Overbought Extreme Zone" }, colors: s.fill1.slice() },
          { plot1: "plot0", plot2: "plot4", options: { title: "Oversold Extreme Zone" }, colors: s.fill2.slice() }
        ],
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
  { id: "alert0", title: "Strong Buy", message: "Extreme oversold reversal signal" },
  { id: "alert1", title: "Strong Sell", message: "Extreme overbought reversal signal" },
  { id: "alert2", title: "Buy Signal", message: "Oversold reversal detected" },
  { id: "alert3", title: "Sell Signal", message: "Overbought reversal detected" },
  { id: "alert4", title: "Bullish Divergence", message: "Bullish Divergence detected on CCI - Potential reversal UP" },
  { id: "alert5", title: "Bearish Divergence", message: "Bearish Divergence detected on CCI - Potential reversal DOWN" }
];
var CciHashCapital = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CciHashCapital,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

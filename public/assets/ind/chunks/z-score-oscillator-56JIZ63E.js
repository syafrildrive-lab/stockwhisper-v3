import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/z-score-oscillator.ts
import { ta, Series, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  themeChoice: "Modern",
  useGradient: true,
  showObOsFill: true,
  showGlow: true,
  showBgTint: false,
  displayMode: "Oscillator",
  extremeClip: 150,
  calcMethod: "Mean / StDev",
  rollingWindow: 80,
  pctLookback: 200,
  pctUpper: 95,
  pctLower: 5,
  mpEnabled: true,
  mpPeriodS: 50,
  mpPeriodM: 100,
  mpPeriodL: 200,
  mpWeightS: 1,
  mpWeightM: 1,
  mpWeightL: 1,
  smthEnabled: true,
  smthType: "Hull MA",
  smthLength: 5,
  almaOffset: 0.85,
  almaSigma: 6,
  divEnabled: false,
  divLbR: 5,
  divLbL: 5,
  divRangeUpper: 60,
  divRangeLower: 5,
  divPlotBull: true,
  divPlotBear: true,
  divPlotHidBull: false,
  divPlotHidBear: false,
  divNoRepaint: false,
  src: "close"
};
var inputConfig = [
  { id: "themeChoice", type: "string", title: "Theme", defval: "Modern", options: ["Modern", "Classic", "Neon", "Monochrome", "Sunset", "Ocean"] },
  { id: "useGradient", type: "bool", title: "Gradient Line Coloring", defval: true },
  { id: "showObOsFill", type: "bool", title: "OB/OS Color Fill", defval: true },
  { id: "showGlow", type: "bool", title: "Glow Effect on Extremes", defval: true },
  { id: "showBgTint", type: "bool", title: "Background Tint on Extremes", defval: false },
  { id: "displayMode", type: "string", title: "Mode", defval: "Oscillator", options: ["Oscillator", "Z-Score", "Percentile Rank"] },
  { id: "extremeClip", type: "float", title: "Extreme Clip", defval: 150, min: 100, max: 300, step: 10 },
  { id: "calcMethod", type: "string", title: "Calculation Method", defval: "Mean / StDev", options: ["Mean / StDev", "Median / MAD"] },
  { id: "rollingWindow", type: "int", title: "Rolling Window", defval: 80, min: 10, max: 500, step: 1 },
  { id: "pctLookback", type: "int", title: "Percentile Lookback", defval: 200, min: 20, max: 2e3, step: 10 },
  { id: "pctUpper", type: "float", title: "Upper Percentile", defval: 95, min: 50, max: 99, step: 0.5 },
  { id: "pctLower", type: "float", title: "Lower Percentile", defval: 5, min: 1, max: 50, step: 0.5 },
  { id: "mpEnabled", type: "bool", title: "Enable Multi-Period Blend", defval: true },
  { id: "mpPeriodS", type: "int", title: "Short Period", defval: 50, min: 10, max: 500, step: 5 },
  { id: "mpPeriodM", type: "int", title: "Medium Period", defval: 100, min: 10, max: 1e3, step: 10 },
  { id: "mpPeriodL", type: "int", title: "Long Period", defval: 200, min: 20, max: 2e3, step: 10 },
  { id: "mpWeightS", type: "float", title: "Short Weight", defval: 1, min: 0, max: 5, step: 0.1 },
  { id: "mpWeightM", type: "float", title: "Medium Weight", defval: 1, min: 0, max: 5, step: 0.1 },
  { id: "mpWeightL", type: "float", title: "Long Weight", defval: 1, min: 0, max: 5, step: 0.1 },
  { id: "smthEnabled", type: "bool", title: "Enable Smoothing", defval: true },
  { id: "smthType", type: "string", title: "Smoothing Type", defval: "Hull MA", options: ["ALMA", "LinReg", "Hull MA", "Super Smoother", "Two-Pole Gaussian"] },
  { id: "smthLength", type: "int", title: "Smoothing Length", defval: 5, min: 2, max: 50, step: 1 },
  { id: "almaOffset", type: "float", title: "ALMA Offset", defval: 0.85, min: 0, max: 1, step: 0.05 },
  { id: "almaSigma", type: "float", title: "ALMA Sigma", defval: 6, min: 1, max: 20, step: 0.5 },
  { id: "divEnabled", type: "bool", title: "Enable Divergence Detection", defval: false },
  { id: "divLbR", type: "int", title: "Pivot Lookback Right", defval: 5, min: 1, max: 20, step: 1 },
  { id: "divLbL", type: "int", title: "Pivot Lookback Left", defval: 5, min: 1, max: 20, step: 1 },
  { id: "divRangeUpper", type: "int", title: "Max of Lookback Range", defval: 60, min: 10, max: 200, step: 5 },
  { id: "divRangeLower", type: "int", title: "Min of Lookback Range", defval: 5, min: 1, max: 50, step: 1 },
  { id: "divPlotBull", type: "bool", title: "Plot Regular Bullish", defval: true },
  { id: "divPlotBear", type: "bool", title: "Plot Regular Bearish", defval: true },
  { id: "divPlotHidBull", type: "bool", title: "Plot Hidden Bullish", defval: false },
  { id: "divPlotHidBear", type: "bool", title: "Plot Hidden Bearish", defval: false },
  { id: "divNoRepaint", type: "bool", title: "Delay Plot Until Candle Closes (No Repaint)", defval: false },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var THEMES = {
  Modern: { bull: color.rgb(0, 255, 255), bear: color.rgb(255, 0, 0), neutral: color.rgb(180, 180, 180), accent: color.rgb(17, 99, 246) },
  Classic: { bull: color.rgb(0, 230, 118), bear: color.rgb(244, 67, 54), neutral: color.rgb(160, 160, 160), accent: color.rgb(255, 235, 59) },
  Neon: { bull: color.rgb(57, 255, 20), bear: color.rgb(255, 20, 147), neutral: color.rgb(120, 120, 200), accent: color.rgb(0, 191, 255) },
  Monochrome: { bull: color.rgb(240, 240, 240), bear: color.rgb(90, 90, 90), neutral: color.rgb(160, 160, 160), accent: color.rgb(200, 200, 200) },
  Sunset: { bull: color.rgb(255, 200, 87), bear: color.rgb(199, 62, 89), neutral: color.rgb(180, 140, 140), accent: color.rgb(255, 87, 51) },
  Ocean: { bull: color.rgb(100, 220, 255), bear: color.rgb(20, 80, 180), neutral: color.rgb(140, 160, 200), accent: color.rgb(0, 191, 255) }
};
var D = THEMES.Modern;
var NONE = "transparent";
var plotConfig = [
  { id: "plot0", title: "Regular Bullish", color: D.bull, lineWidth: 2 },
  { id: "plot1", title: "Hidden Bullish", color: String(color.new(D.bull, 70)), lineWidth: 2 },
  { id: "plot2", title: "Regular Bearish", color: D.bear, lineWidth: 2 },
  { id: "plot3", title: "Hidden Bearish", color: String(color.new(D.bear, 70)), lineWidth: 2 },
  { id: "plot4", title: "Zero Line", color: D.accent, lineWidth: 1 },
  { id: "plot5", title: "Upper Band (+100)", color: String(color.new(D.bear, 30)), lineWidth: 1 },
  { id: "plot6", title: "Lower Band (-100)", color: String(color.new(D.bull, 30)), lineWidth: 1 },
  { id: "plot7", title: "Extreme Upper", color: String(color.new(D.bear, 70)), lineWidth: 1, style: "circles" },
  { id: "plot8", title: "Extreme Lower", color: String(color.new(D.bull, 70)), lineWidth: 1, style: "circles" },
  { id: "plot9", title: "Rank Upper Band", color: String(color.new(D.bear, 30)), lineWidth: 1 },
  { id: "plot10", title: "Rank Lower Band", color: String(color.new(D.bull, 30)), lineWidth: 1 },
  { id: "plot11", title: "Rank Max (+50)", color: String(color.new(D.bear, 70)), lineWidth: 1, style: "circles" },
  { id: "plot12", title: "Rank Min (-50)", color: String(color.new(D.bull, 70)), lineWidth: 1, style: "circles" },
  { id: "plot13", title: "Upper Threshold", color: D.bear, lineWidth: 2 },
  { id: "plot14", title: "Lower Threshold", color: D.bull, lineWidth: 2 },
  { id: "plot15", title: "Active Overbought", color: NONE, lineWidth: 1 },
  { id: "plot16", title: "Active Oversold", color: NONE, lineWidth: 1 },
  { id: "plot17", title: "Upper Level", color: NONE, lineWidth: 1 },
  { id: "plot18", title: "Lower Level", color: NONE, lineWidth: 1 },
  { id: "plot19", title: "Glow Outer", color: String(color.new(D.bear, 92)), lineWidth: 12, style: "linebr" },
  { id: "plot20", title: "Glow Middle", color: String(color.new(D.bear, 85)), lineWidth: 8, style: "linebr" },
  { id: "plot21", title: "Glow Inner", color: String(color.new(D.bear, 70)), lineWidth: 5, style: "linebr" },
  { id: "plot22", title: "Value", color: D.bull, lineWidth: 3 }
];
var fillConfig = [
  { id: "fill_ob", plot1: "plot15", plot2: "plot17", color: String(color.new(D.bear, 70)), title: "Overbought Zone Fill" },
  { id: "fill_os", plot1: "plot16", plot2: "plot18", color: String(color.new(D.bull, 70)), title: "Oversold Zone Fill" }
];
var metadata = {
  title: "Z-Score Oscillator",
  shortTitle: "Z-Score",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const th = THEMES[cfg.themeChoice] ?? THEMES.Modern;
  const srcSeries = getSourceSeries(bars, cfg.src);
  const src = A(srcSeries);
  let location;
  let dispersion;
  if (cfg.calcMethod === "Mean / StDev") {
    location = A(ta.sma(srcSeries, cfg.rollingWindow));
    dispersion = A(ta.stdev(srcSeries, cfg.rollingWindow, false));
  } else {
    location = A(ta.percentile_linear_interpolation(srcSeries, cfg.rollingWindow, 50));
    const absDev = src.map((s, i) => Math.abs(s - location[i]));
    dispersion = A(ta.percentile_linear_interpolation(S(absDev), cfg.rollingWindow, 50)).map((v) => v * 1.4826);
  }
  const zRaw = src.map((s, i) => gt(dispersion[i], 0) ? (s - location[i]) / dispersion[i] : 0);
  const len = cfg.smthLength;
  let zScore;
  if (!cfg.smthEnabled) {
    zScore = zRaw;
  } else if (cfg.smthType === "ALMA") {
    zScore = A(ta.alma(S(zRaw), len, cfg.almaOffset, cfg.almaSigma));
  } else if (cfg.smthType === "LinReg") {
    zScore = A(ta.linreg(S(zRaw), len, 0));
  } else if (cfg.smthType === "Hull MA") {
    zScore = A(ta.hma(S(zRaw), len));
  } else if (cfg.smthType === "Super Smoother") {
    const a1 = Math.exp(-Math.sqrt(2) * Math.PI / len);
    const b1 = 2 * a1 * Math.cos(Math.sqrt(2) * Math.PI / len);
    const c2 = b1;
    const c3 = -a1 * a1;
    const c1 = 1 - c2 - c3;
    zScore = new Array(n);
    for (let i = 0; i < n; i++) {
      const s1 = i >= 1 ? zRaw[i - 1] : 0;
      const ss1 = i >= 1 ? zScore[i - 1] : 0;
      const ss2 = i >= 2 ? zScore[i - 2] : 0;
      zScore[i] = c1 * (zRaw[i] + nz(s1)) / 2 + c2 * nz(ss1) + c3 * nz(ss2);
    }
  } else if (cfg.smthType === "Two-Pole Gaussian") {
    const beta = (1 - Math.cos(2 * Math.PI / len)) / (Math.pow(Math.sqrt(2), 2 / 2) - 1);
    const alpha = -beta + Math.sqrt(beta * beta + 2 * beta);
    zScore = new Array(n);
    for (let i = 0; i < n; i++) {
      const g1 = i >= 1 ? zScore[i - 1] : 0;
      const g2 = i >= 2 ? zScore[i - 2] : 0;
      zScore[i] = Math.pow(alpha, 2) * zRaw[i] + 2 * (1 - alpha) * nz(g1) - Math.pow(1 - alpha, 2) * nz(g2);
    }
  } else {
    zScore = zRaw;
  }
  const zSeries = S(zScore);
  const pct = (length, p) => A(ta.percentile_linear_interpolation(zSeries, length, p));
  const upSingle = pct(cfg.pctLookback, cfg.pctUpper);
  const loSingle = pct(cfg.pctLookback, cfg.pctLower);
  const upS = pct(cfg.mpPeriodS, cfg.pctUpper);
  const upM = pct(cfg.mpPeriodM, cfg.pctUpper);
  const upL = pct(cfg.mpPeriodL, cfg.pctUpper);
  const loS = pct(cfg.mpPeriodS, cfg.pctLower);
  const loM = pct(cfg.mpPeriodM, cfg.pctLower);
  const loL = pct(cfg.mpPeriodL, cfg.pctLower);
  const wS = cfg.mpWeightS;
  const wM = cfg.mpWeightM;
  const wL = cfg.mpWeightL;
  const weightSum = wS + wM + wL;
  const zUpper = zScore.map((_z, i) => {
    const blend = gt(weightSum, 0) ? (upS[i] * wS + upM[i] * wM + upL[i] * wL) / weightSum : upSingle[i];
    return cfg.mpEnabled ? blend : upSingle[i];
  });
  const zLower = zScore.map((_z, i) => {
    const blend = gt(weightSum, 0) ? (loS[i] * wS + loM[i] * wM + loL[i] * wL) / weightSum : loSingle[i];
    return cfg.mpEnabled ? blend : loSingle[i];
  });
  const oscillator = zScore.map((z, i) => {
    let oscRaw = 0;
    if (ge(z, 0) && gt(zUpper[i], 0))
      oscRaw = z / zUpper[i] * 100;
    else if (lt(z, 0) && lt(zLower[i], 0))
      oscRaw = z / Math.abs(zLower[i]) * 100;
    return Math.max(Math.min(oscRaw, cfg.extremeClip), -cfg.extremeClip);
  });
  const pctRank = A(ta.percentrank(zSeries, cfg.pctLookback)).map((v) => v - 50);
  const pctRankUpper = cfg.pctUpper - 50;
  const pctRankLower = cfg.pctLower - 50;
  const isOsc = cfg.displayMode === "Oscillator";
  const isPct = cfg.displayMode === "Percentile Rank";
  const isZsc = cfg.displayMode === "Z-Score";
  const main = isOsc ? oscillator : isPct ? pctRank : zScore;
  const upperLevel = zScore.map((_z, i) => isOsc ? 100 : isPct ? pctRankUpper : zUpper[i]);
  const lowerLevel = zScore.map((_z, i) => isOsc ? -100 : isPct ? pctRankLower : zLower[i]);
  const inOb = main.map((m, i) => ge(m, upperLevel[i]));
  const inOs = main.map((m, i) => le(m, lowerLevel[i]));
  const lbR = cfg.divLbR;
  const pivotLow = A(ta.pivotlow(S(main), cfg.divLbL, lbR));
  const pivotHigh = A(ta.pivothigh(S(main), cfg.divLbL, lbR));
  const plFound = pivotLow.map((v) => !isNaN(v));
  const phFound = pivotHigh.map((v) => !isNaN(v));
  const mainR = (i) => i - lbR >= 0 ? main[i - lbR] : NaN;
  const bullCond = new Array(n).fill(false);
  const hidBullCond = new Array(n).fill(false);
  const bearCond = new Array(n).fill(false);
  const hidBearCond = new Array(n).fill(false);
  {
    let sincePl = NaN;
    let sincePh = NaN;
    const plMain = [];
    const plPrice = [];
    const phMain = [];
    const phPrice = [];
    for (let i = 0; i < n; i++) {
      const repaint = !cfg.divNoRepaint || barIsConfirmed(i);
      const prevPl = i > 0 && plFound[i - 1];
      const prevPh = i > 0 && phFound[i - 1];
      sincePl = prevPl ? 0 : isNaN(sincePl) ? NaN : sincePl + 1;
      sincePh = prevPh ? 0 : isNaN(sincePh) ? NaN : sincePh + 1;
      const inRangePl = cfg.divRangeLower <= sincePl && sincePl <= cfg.divRangeUpper;
      const inRangePh = cfg.divRangeLower <= sincePh && sincePh <= cfg.divRangeUpper;
      const m = mainR(i);
      const lowR = i - lbR >= 0 ? bars[i - lbR].low : NaN;
      const highR = i - lbR >= 0 ? bars[i - lbR].high : NaN;
      if (plFound[i]) {
        plMain.push(m);
        plPrice.push(lowR);
      }
      if (phFound[i]) {
        phMain.push(m);
        phPrice.push(highR);
      }
      const prevPlMain = plMain.length >= 2 ? plMain[plMain.length - 2] : NaN;
      const prevPlPrice = plPrice.length >= 2 ? plPrice[plPrice.length - 2] : NaN;
      const prevPhMain = phMain.length >= 2 ? phMain[phMain.length - 2] : NaN;
      const prevPhPrice = phPrice.length >= 2 ? phPrice[phPrice.length - 2] : NaN;
      const oscHL = gt(m, prevPlMain) && inRangePl;
      const priceLL = lt(lowR, prevPlPrice);
      bullCond[i] = cfg.divEnabled && cfg.divPlotBull && priceLL && oscHL && plFound[i] && repaint;
      const oscLL = lt(m, prevPlMain) && inRangePl;
      const priceHL = gt(lowR, prevPlPrice);
      hidBullCond[i] = cfg.divEnabled && cfg.divPlotHidBull && priceHL && oscLL && plFound[i] && repaint;
      const oscLH = lt(m, prevPhMain) && inRangePh;
      const priceHH = gt(highR, prevPhPrice);
      bearCond[i] = cfg.divEnabled && cfg.divPlotBear && priceHH && oscLH && phFound[i] && repaint;
      const oscHH = gt(m, prevPhMain) && inRangePh;
      const priceLH = lt(highR, prevPhPrice);
      hidBearCond[i] = cfg.divEnabled && cfg.divPlotHidBear && priceLH && oscHH && phFound[i] && repaint;
    }
  }
  const interval = barInterval(bars);
  const t = (i) => bars[i].time;
  const P = (f) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = f(i);
      if (p)
        out.push(p);
    }
    return out;
  };
  const hidBull = String(color.new(th.bull, 70));
  const hidBear = String(color.new(th.bear, 70));
  const divNone = String(color.new(color.white, 100));
  const divPlot = (found, cond, col) => P((i) => i - lbR < 0 ? null : {
    time: barTime(bars, i - lbR, interval),
    value: cfg.divEnabled && found[i] ? mainR(i) : NaN,
    color: cond[i] ? col : divNone
  });
  const markers = [];
  const textColor = color.white;
  for (let i = lbR; i < n; i++) {
    const price = mainR(i);
    if (isNaN(price))
      continue;
    const time = barTime(bars, i - lbR, interval);
    if (bullCond[i])
      markers.push({ id: "shape0", time, position: "atPriceBottom", price, shape: "labelUp", color: th.bull, text: " Bull ", textColor });
    if (hidBullCond[i])
      markers.push({ id: "shape1", time, position: "atPriceBottom", price, shape: "labelUp", color: th.bull, text: " H Bull ", textColor });
    if (bearCond[i])
      markers.push({ id: "shape2", time, position: "atPriceTop", price, shape: "labelDown", color: th.bear, text: " Bear ", textColor });
    if (hidBearCond[i])
      markers.push({ id: "shape3", time, position: "atPriceTop", price, shape: "labelDown", color: th.bear, text: " H Bear ", textColor });
  }
  const bgColors = [];
  if (cfg.showBgTint) {
    const obTint = String(color.new(th.bear, 92));
    const osTint = String(color.new(th.bull, 92));
    for (let i = 0; i < n; i++) {
      if (inOb[i])
        bgColors.push({ time: t(i), color: obTint });
      else if (inOs[i])
        bgColors.push({ time: t(i), color: osTint });
    }
  }
  const constant = (v, col) => P((i) => ({ time: t(i), value: v, color: col }));
  const grayLine = String(color.new(color.gray, 70));
  const bearSolid = String(color.new(th.bear, 0));
  const bullSolid = String(color.new(th.bull, 0));
  const glowBase = (i) => inOb[i] ? th.bear : inOs[i] ? th.bull : "#000000";
  const glowValue = (i) => cfg.showGlow && (inOb[i] || inOs[i]) ? main[i] : NaN;
  const glow = (transp) => P((i) => ({ time: t(i), value: glowValue(i), color: String(color.new(glowBase(i), transp)) }));
  const plots = {
    plot0: divPlot(plFound, bullCond, th.bull),
    plot1: divPlot(plFound, hidBullCond, hidBull),
    plot2: divPlot(phFound, bearCond, th.bear),
    plot3: divPlot(phFound, hidBearCond, hidBear),
    plot4: constant(0, String(color.new(th.accent, 0))),
    plot5: constant(isOsc ? 100 : NaN, String(color.new(th.bear, 30))),
    plot6: constant(isOsc ? -100 : NaN, String(color.new(th.bull, 30))),
    plot7: constant(isOsc ? cfg.extremeClip : NaN, String(color.new(th.bear, 70))),
    plot8: constant(isOsc ? -cfg.extremeClip : NaN, String(color.new(th.bull, 70))),
    plot9: constant(isPct ? pctRankUpper : NaN, String(color.new(th.bear, 30))),
    plot10: constant(isPct ? pctRankLower : NaN, String(color.new(th.bull, 30))),
    plot11: constant(isPct ? 50 : NaN, String(color.new(th.bear, 70))),
    plot12: constant(isPct ? -50 : NaN, String(color.new(th.bull, 70))),
    // color.from_gradient(z_score, 0, z_thresh_upper, color.new(color.gray, 70), color.new(theme_bear, 0))
    plot13: P((i) => ({
      time: t(i),
      value: isZsc ? zUpper[i] : NaN,
      color: isZsc ? color.from_gradient(zScore[i], 0, zUpper[i], grayLine, bearSolid) : NONE
    })),
    // color.from_gradient(z_score, z_thresh_lower, 0, color.new(theme_bull, 0), color.new(color.gray, 70))
    plot14: P((i) => ({
      time: t(i),
      value: isZsc ? zLower[i] : NaN,
      color: isZsc ? color.from_gradient(zScore[i], zLower[i], 0, bullSolid, grayLine) : NONE
    })),
    plot15: P((i) => ({ time: t(i), value: inOb[i] ? main[i] : NaN, color: NONE })),
    plot16: P((i) => ({ time: t(i), value: inOs[i] ? main[i] : NaN, color: NONE })),
    plot17: P((i) => ({ time: t(i), value: upperLevel[i], color: NONE })),
    plot18: P((i) => ({ time: t(i), value: lowerLevel[i], color: NONE })),
    plot19: glow(92),
    plot20: glow(85),
    plot21: glow(70),
    plot22: P((i) => {
      const m = main[i];
      const lineBase = cfg.useGradient ? ge(m, 0) ? color.from_gradient(m, 0, upperLevel[i], th.neutral, th.bull) : color.from_gradient(m, lowerLevel[i], 0, th.bear, th.neutral) : ge(m, 0) ? th.bull : th.accent;
      const prev = i > 0 ? main[i - 1] : NaN;
      const opacity = gt(m, 0) && gt(m, prev) || lt(m, 0) && lt(m, prev) ? 20 : 60;
      return { time: t(i), value: m, color: String(color.new(lineBase, opacity)) };
    })
  };
  const alerts = alertStates(alertConditions, bars, [
    crossedOver(main, upperLevel),
    crossedUnder(main, lowerLevel),
    crossedUnder(main, upperLevel),
    crossedOver(main, lowerLevel),
    crossedOver(main, 0),
    crossedUnder(main, 0),
    bullCond,
    bearCond,
    hidBullCond,
    hidBearCond
  ]);
  const obFill = String(color.new(th.bear, cfg.showObOsFill ? 70 : 100));
  const osFill = String(color.new(th.bull, cfg.showObOsFill ? 70 : 100));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    fills: [
      { plot1: "plot15", plot2: "plot17", options: { title: "Overbought Zone Fill" }, colors: new Array(n).fill(obFill) },
      { plot1: "plot16", plot2: "plot18", options: { title: "Oversold Zone Fill" }, colors: new Array(n).fill(osFill) }
    ],
    markers,
    bgColors,
    alerts
  };
}
var alertConditions = [
  { id: "alert0", title: "Cross Above Upper Band", message: "Crossed above upper band" },
  { id: "alert1", title: "Cross Below Lower Band", message: "Crossed below lower band" },
  { id: "alert2", title: "Return From Overbought", message: "Returning from overbought" },
  { id: "alert3", title: "Return From Oversold", message: "Returning from oversold" },
  { id: "alert4", title: "Zero Cross Up", message: "Crossed above zero" },
  { id: "alert5", title: "Zero Cross Down", message: "Crossed below zero" },
  { id: "alert6", title: "Regular Bullish Divergence", message: "Regular bullish divergence detected" },
  { id: "alert7", title: "Regular Bearish Divergence", message: "Regular bearish divergence detected" },
  { id: "alert8", title: "Hidden Bullish Divergence", message: "Hidden bullish divergence detected" },
  { id: "alert9", title: "Hidden Bearish Divergence", message: "Hidden bearish divergence detected" }
];
function nz(v) {
  return Number.isFinite(v) ? v : 0;
}
var ZScoreOscillator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  fillConfig,
  alertConditions
};
export {
  ZScoreOscillator,
  alertConditions,
  calculate,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};

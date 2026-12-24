import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trendshift.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  swingLen: 5,
  useAtrFilter: true,
  atrLen: 14,
  atrMultBreak: 1,
  enableFramework: true,
  persistLastBand: true,
  minBandAtrMult: 0.5,
  regimeTimeoutBars: 500,
  invertColors: true,
  showZoneTint: true,
  showStructureMarks: true
};
var inputConfig = [
  { id: "swingLen", type: "int", title: "Swing length", defval: 5, min: 1 },
  { id: "useAtrFilter", type: "bool", title: "Use ATR filter", defval: true },
  { id: "atrLen", type: "int", title: "ATR length", defval: 14, min: 1 },
  { id: "atrMultBreak", type: "float", title: "Break ATR mult", defval: 1, min: 0, step: 0.1 },
  { id: "enableFramework", type: "bool", title: "Enable framework", defval: true },
  { id: "persistLastBand", type: "bool", title: "Persist band on timeout", defval: true },
  { id: "minBandAtrMult", type: "float", title: "Min band size ATR mult", defval: 0.5, min: 0, step: 0.1 },
  { id: "regimeTimeoutBars", type: "int", title: "Regime timeout bars", defval: 500, min: 0 },
  { id: "invertColors", type: "bool", title: "Invert colors", defval: true },
  { id: "showZoneTint", type: "bool", title: "Show zone tint", defval: true },
  { id: "showStructureMarks", type: "bool", title: "Show shift markers", defval: true }
];
var plotConfig = [];
var metadata = {
  title: "Trendshift [CHE]",
  shortTitle: "TrShift",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const discountZone = cfg.invertColors ? String(color.new(color.red, 30)) : String(color.new(color.green, 30));
  const premiumZone = cfg.invertColors ? String(color.new(color.green, 30)) : String(color.new(color.red, 30));
  const discountBg = String(color.new(discountZone, 85));
  const premiumBg = String(color.new(premiumZone, 85));
  const bullColor = String(color.new(color.lime, 0));
  const bearColor = String(color.new(color.red, 0));
  return {
    init() {
      const ph = new PivotStep(cfg.swingLen, cfg.swingLen, true);
      const pl = new PivotStep(cfg.swingLen, cfg.swingLen, false);
      const atr = taStep.atr(cfg.atrLen);
      const s = {
        ph,
        pl,
        atr,
        markers: [],
        bgColors: [],
        steps: [ph, pl, atr],
        vars: {
          lastSwingHigh: NaN,
          lastSwingLow: NaN,
          regime: 0,
          bandLow: NaN,
          bandHigh: NaN,
          lastShiftBar: NaN,
          isLastShiftBullish: false
        },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const pivotHigh = s.ph.step(i, b.high);
      const pivotLow = s.pl.step(i, b.low);
      const atrValue = s.atr.step(b.high, b.low, b.close);
      if (!isNaN(pivotHigh))
        v.lastSwingHigh = pivotHigh;
      if (!isNaN(pivotLow))
        v.lastSwingLow = pivotLow;
      const hasMajorHigh = !isNaN(v.lastSwingHigh);
      const hasMajorLow = !isNaN(v.lastSwingLow);
      const bullBase = hasMajorHigh && gt(b.close, v.lastSwingHigh);
      const bearBase = hasMajorLow && lt(b.close, v.lastSwingLow);
      let bullBreak = bullBase;
      let bearBreak = bearBase;
      if (cfg.useAtrFilter && gt(atrValue, 0)) {
        bullBreak = bullBase && ge(b.close - v.lastSwingHigh, cfg.atrMultBreak * atrValue);
        bearBreak = bearBase && ge(v.lastSwingLow - b.close, cfg.atrMultBreak * atrValue);
      }
      let bullShift = bullBreak && hasMajorLow;
      let bearShift = bearBreak && hasMajorHigh;
      if (bullShift && bearShift) {
        bullShift = ge(b.close, b.open);
        bearShift = !bullShift;
      }
      const bullFirst = bullShift && (isNaN(v.lastShiftBar) || !v.isLastShiftBullish);
      const bearFirst = bearShift && (isNaN(v.lastShiftBar) || v.isLastShiftBullish);
      if (bullShift) {
        v.regime = 1;
        v.bandLow = v.lastSwingLow;
        v.bandHigh = b.high;
        v.lastShiftBar = i;
        v.isLastShiftBullish = true;
      }
      if (bearShift) {
        v.regime = -1;
        v.bandLow = b.low;
        v.bandHigh = v.lastSwingHigh;
        v.lastShiftBar = i;
        v.isLastShiftBullish = false;
      }
      if (cfg.regimeTimeoutBars > 0 && v.regime !== 0 && !bullShift && !bearShift && !isNaN(v.lastShiftBar) && i - v.lastShiftBar > cfg.regimeTimeoutBars) {
        v.regime = 0;
        if (!cfg.persistLastBand) {
          v.bandLow = NaN;
          v.bandHigh = NaN;
        }
      }
      const bandLow = v.bandLow;
      const bandHigh = v.bandHigh;
      const baseValid = cfg.enableFramework && !isNaN(bandLow) && !isNaN(bandHigh) && gt(bandHigh, bandLow);
      const span = baseValid ? bandHigh - bandLow : NaN;
      const notTiny = baseValid && gt(atrValue, 0) && gt(cfg.minBandAtrMult, 0) && ge(span, cfg.minBandAtrMult * atrValue) || baseValid && (eq(cfg.minBandAtrMult, 0) || le(atrValue, 0));
      const valid = baseValid && notTiny;
      const discountThreshold = valid ? bandLow + 0.25 * span : NaN;
      const premiumThreshold = valid ? bandLow + 0.75 * span : NaN;
      const inDiscount = valid && le(b.close, discountThreshold);
      const inPremium = valid && ge(b.close, premiumThreshold);
      const t = b.time;
      if (cfg.showZoneTint && inDiscount)
        s.bgColors.push({ id: "bgcolor0", time: t, color: discountBg });
      if (cfg.showZoneTint && inPremium)
        s.bgColors.push({ id: "bgcolor1", time: t, color: premiumBg });
      if (cfg.showStructureMarks && bullFirst) {
        s.markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: bullColor, text: "Shift\u2191", textColor: color.white, size: "small" });
      }
      if (cfg.showStructureMarks && bearFirst) {
        s.markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: bearColor, text: "Shift\u2193", textColor: color.white, size: "small" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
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
var Trendshift = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  Trendshift,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/peak-reversal-v2.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  keltnerEMAlength: 21,
  tightKeltnerMultiplier: 1.125,
  keltnerMultiplier: 2.25,
  extremePeakMultiplier: 3.375,
  showMeanEMA: false,
  showTightBand: false,
  showNormalBand: true,
  showExtremeBand: true,
  showDeviations: true,
  showBandCross: true,
  showFreeBars: false,
  advancedMode: false,
  bandsToUse: "Normal"
};
var inputConfig = [
  { id: "keltnerEMAlength", type: "int", title: "Keltner Channel EMA Length", defval: 21, min: 1 },
  { id: "tightKeltnerMultiplier", type: "float", title: "Keltner Bands Normal Multiplier", defval: 1.125, min: 1 },
  { id: "keltnerMultiplier", type: "float", title: "Keltner Bands Normal Multiplier", defval: 2.25, min: 1 },
  { id: "extremePeakMultiplier", type: "float", title: "Keltner Extreme Multiplier", defval: 3.375, min: 1 },
  { id: "showMeanEMA", type: "bool", title: "Show Mean EMA?", defval: false },
  { id: "showTightBand", type: "bool", title: "Show Tight Band?", defval: false },
  { id: "showNormalBand", type: "bool", title: "Show Normal Band?", defval: true },
  { id: "showExtremeBand", type: "bool", title: "Show Extreme Band?", defval: true },
  { id: "showDeviations", type: "bool", title: "Show Mean Deviations?", defval: true },
  { id: "showBandCross", type: "bool", title: "Show Band Crosses?", defval: true },
  { id: "showFreeBars", type: "bool", title: "Show Free Bars?", defval: false },
  { id: "advancedMode", type: "bool", title: "Advanced Mode", defval: false },
  { id: "bandsToUse", type: "string", title: "Bands to Use For Crosses and Free Bars:", defval: "Normal", options: ["Tight", "Normal", "Extreme"] }
];
var MEAN_COLOR = String(color.new("#BB6083", 40));
var TIGHT_COLOR = String(color.new("#DD8EAD", 30));
var NORMAL_COLOR = String(color.new("#DD8EAD", 40));
var EXTREME_COLOR = String(color.new("#DD8EAD", 50));
var plotConfig = [
  { id: "plot0", title: "Keltner Channel EMA (Mean)", color: MEAN_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Tight Upper Band", color: TIGHT_COLOR, lineWidth: 1 },
  { id: "plot2", title: "Tight Lower Band", color: TIGHT_COLOR, lineWidth: 1 },
  { id: "plot3", title: "Normal Upper Band", color: NORMAL_COLOR, lineWidth: 1 },
  { id: "plot4", title: "Normal Lower Band", color: NORMAL_COLOR, lineWidth: 1 },
  { id: "plot5", title: "Extreme Upper Band", color: EXTREME_COLOR, lineWidth: 1 },
  { id: "plot6", title: "Extreme Lower Band", color: EXTREME_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "Peak Reversal v2",
  shortTitle: "Peak Reversal v2",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const adv = cfg.advancedMode;
  const shade = (k, strong, mid, weak) => k > 5 ? strong : k > 2 ? mid : k > 0 ? weak : null;
  const upTriangleShape = adv ? "triangleUp" : "triangleDown";
  const upTriangleColor = adv ? "#81c784" : "#e57373";
  const downTriangleShape = adv ? "triangleDown" : "triangleUp";
  const downTriangleColor = adv ? "#e57373" : "#81c784";
  const upStarColor = adv ? "#81c784" : "#e57373";
  const downStarColor = adv ? "#e57373" : "#81c784";
  const use = cfg.bandsToUse === "Tight" ? 0 : cfg.bandsToUse === "Normal" ? 1 : cfg.bandsToUse === "Extreme" ? 2 : -1;
  const mults = [cfg.tightKeltnerMultiplier, cfg.keltnerMultiplier, cfg.extremePeakMultiplier];
  const shown = [
    cfg.showMeanEMA,
    cfg.showTightBand,
    cfg.showTightBand,
    cfg.showNormalBand,
    cfg.showNormalBand,
    cfg.showExtremeBand,
    cfg.showExtremeBand
  ];
  const colors = [MEAN_COLOR, TIGHT_COLOR, TIGHT_COLOR, NORMAL_COLOR, NORMAL_COLOR, EXTREME_COLOR, EXTREME_COLOR];
  return {
    init() {
      const s = {
        ma: taStep.ema(cfg.keltnerEMAlength),
        tr: taStep.tr(false),
        rangeEma: taStep.ema(cfg.keltnerEMAlength),
        plots: colors.map(() => []),
        markers: [],
        barColors: [],
        steps: [],
        vars: { sinceUp: NaN, sinceDown: NaN, prevLongCross: false, prevShortCross: false },
        lists: [],
        series: []
      };
      s.steps = [s.ma, s.tr, s.rangeEma];
      s.lists = [s.markers, s.barColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const middle = s.ma.step(b.close);
      const rangeEma = s.rangeEma.step(s.tr.step(b.high, b.low, b.close));
      const upTight = middle + rangeEma * mults[0];
      const downTight = middle - rangeEma * mults[0];
      const upNormal = middle + rangeEma * mults[1];
      const downNormal = middle - rangeEma * mults[1];
      const upExtreme = middle + rangeEma * mults[2];
      const downExtreme = middle - rangeEma * mults[2];
      const u = use === 0 ? upTight : use === 1 ? upNormal : use === 2 ? upExtreme : NaN;
      const d = use === 0 ? downTight : use === 1 ? downNormal : use === 2 ? downExtreme : NaN;
      const firstFreeBarUp = le(b.high, u) && le(b.close, u);
      v.sinceUp = firstFreeBarUp ? 0 : isNaN(v.sinceUp) ? NaN : v.sinceUp + 1;
      const firstFreeBarDown = ge(b.low, d) && ge(b.close, d);
      v.sinceDown = firstFreeBarDown ? 0 : isNaN(v.sinceDown) ? NaN : v.sinceDown + 1;
      const colorBarUp = shade(v.sinceUp, adv ? "#1b5e20" : "#b71c1c", adv ? "#66bb6a" : "#ef5350", adv ? "#a5d6a7" : "#ef9a9a");
      const colorBarDown = shade(v.sinceDown, adv ? "#b71c1c" : "#1b5e20", adv ? "#ef5350" : "#66bb6a", adv ? "#ef9a9a" : "#a5d6a7");
      if (cfg.showDeviations && colorBarUp)
        s.barColors.push({ id: "barcolor0", time: b.time, color: colorBarUp });
      if (cfg.showDeviations && colorBarDown)
        s.barColors.push({ id: "barcolor1", time: b.time, color: colorBarDown });
      const longCross = ge(b.high, u);
      const shortCross = le(b.close, d);
      if (cfg.showBandCross && longCross && !v.prevLongCross) {
        s.markers.push({ id: "shape0", time: b.time, position: "aboveBar", shape: upTriangleShape, color: upTriangleColor, size: "tiny" });
      }
      if (cfg.showBandCross && shortCross && !v.prevShortCross) {
        s.markers.push({ id: "shape1", time: b.time, position: "belowBar", shape: downTriangleShape, color: downTriangleColor, size: "tiny" });
      }
      v.prevLongCross = longCross;
      v.prevShortCross = shortCross;
      if (cfg.showFreeBars && ge(b.low, u)) {
        s.markers.push({
          id: "char2",
          time: b.time,
          position: "aboveBar",
          shape: "circle",
          color: "transparent",
          text: "\u2605",
          textColor: upStarColor,
          size: "tiny"
        });
      }
      if (cfg.showFreeBars && le(b.high, d)) {
        s.markers.push({
          id: "char3",
          time: b.time,
          position: "belowBar",
          shape: "circle",
          color: "transparent",
          text: "\u2605",
          textColor: downStarColor,
          size: "tiny"
        });
      }
      const values = s.plots;
      const time = b.time;
      values[0][i] = { time, value: shown[0] ? middle : NaN, color: colors[0] };
      values[1][i] = { time, value: shown[1] ? upTight : NaN, color: colors[1] };
      values[2][i] = { time, value: shown[2] ? downTight : NaN, color: colors[2] };
      values[3][i] = { time, value: shown[3] ? upNormal : NaN, color: colors[3] };
      values[4][i] = { time, value: shown[4] ? downNormal : NaN, color: colors[4] };
      values[5][i] = { time, value: shown[5] ? upExtreme : NaN, color: colors[5] };
      values[6][i] = { time, value: shown[6] ? downExtreme : NaN, color: colors[6] };
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        markers: s.markers.slice(),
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
var PeakReversalV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PeakReversalV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

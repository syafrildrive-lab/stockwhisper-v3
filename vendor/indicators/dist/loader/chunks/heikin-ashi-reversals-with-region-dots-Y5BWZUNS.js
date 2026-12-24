import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/heikin-ashi-reversals-with-region-dots.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Heikin-Ashi Reversals with Region & Dots",
  shortTitle: "Heikin-Ashi Reversals with Region & Dots",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study() {
  return {
    init() {
      const s = {
        markers: [],
        bgColors: [],
        steps: [],
        vars: { haOpenPrev: NaN, haClosePrev: NaN, setupPrev: false, regionStart: NaN, regionColor: null, greenCountPrev: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { haOpenPrev, haClosePrev, setupPrev } = v;
      const markers = s.markers;
      const b = bars[i];
      const t = b.time;
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      const haOpen = isNaN(haOpenPrev) ? (b.open + b.close) / 2 : (haOpenPrev + haClosePrev) / 2;
      const haHigh = Math.max(b.high, Math.max(haOpen, haClose));
      const haBody = Math.abs(haClose - haOpen);
      const haUpperWick = haHigh - Math.max(haOpen, haClose);
      const isRed = lt(haClose, haOpen);
      const hasSmallUpperWick = lt(haUpperWick, haBody * 0.5);
      const largeBearishSetup = isRed && hasSmallUpperWick;
      const bullishReversal = setupPrev && ge(haClose, haClosePrev);
      const bearishReversal = setupPrev && lt(haClose, haClosePrev);
      if (largeBearishSetup) {
        markers.push({ time: t, position: "belowBar", shape: "circle", color: color.yellow, size: "tiny", id: "shape0" });
      }
      if (bullishReversal) {
        markers.push({ time: bars[i - 1].time, position: "belowBar", shape: "circle", color: color.green, size: "small", id: "shape1" });
      }
      if (bearishReversal) {
        markers.push({ time: bars[i - 1].time, position: "belowBar", shape: "circle", color: color.red, size: "small", id: "shape2" });
      }
      if (largeBearishSetup) {
        v.regionStart = i;
        v.regionColor = null;
      }
      if (setupPrev) {
        v.regionColor = ge(haClose, haClosePrev) ? color.green : color.red;
      }
      const greenCount = ge(haClose, haOpen) ? (isNaN(v.greenCountPrev) ? 0 : v.greenCountPrev) + 1 : 0;
      if (greenCount >= 3)
        v.regionColor = color.green;
      if (!isNaN(v.regionStart) && i >= v.regionStart) {
        const bg = color.new(v.regionColor, 85);
        if (bg !== null)
          s.bgColors.push({ time: t, color: bg });
      }
      v.haOpenPrev = haOpen;
      v.haClosePrev = haClose;
      v.setupPrev = largeBearishSetup;
      v.greenCountPrev = greenCount;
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
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var HeikinAshiReversalsWithRegionDots = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  HeikinAshiReversalsWithRegionDots,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

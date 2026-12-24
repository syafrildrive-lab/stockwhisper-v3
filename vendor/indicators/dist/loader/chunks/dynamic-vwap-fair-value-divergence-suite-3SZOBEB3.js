import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-vwap-fair-value-divergence-suite.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  detect: true,
  stdevLength: 20,
  showExtendedBands: true,
  showFills: true,
  swingLength: 50,
  slopeLength: 20
};
var inputConfig = [
  { id: "detect", type: "bool", title: "Detect Divergence", defval: true, group: "Divergence Detection" },
  { id: "stdevLength", type: "int", title: "Standard Deviation Length", defval: 20, min: 1, group: "Standard Deviation" },
  { id: "showExtendedBands", type: "bool", title: "Show \xB13\u03C3 to \xB15\u03C3 Bands", defval: true, group: "Standard Deviation" },
  { id: "showFills", type: "bool", title: "Show Zone Fills", defval: true, group: "Standard Deviation" },
  { id: "swingLength", type: "int", title: "Swing Low Lookback Bars", defval: 50, min: 1, group: "Volume Weighted Moving Average (VWAP)" },
  { id: "slopeLength", type: "int", title: "VWAP Slope Length", defval: 20, min: 1, group: "Volume Weighted Moving Average (VWAP)" }
];
var hidden = (id, title) => ({ id, title, color: "transparent", lineWidth: 1, display: "none" });
var plotConfig = [
  { id: "plot0", title: "Anchored VWAP", color: String(color.new(color.white, 0)), lineWidth: 1 },
  { id: "plot1", title: "+1\u03C3", color: String(color.new(color.lime, 30)), lineWidth: 1 },
  { id: "plot2", title: "-1\u03C3", color: String(color.new(color.lime, 30)), lineWidth: 1 },
  { id: "plot3", title: "+2\u03C3", color: String(color.new(color.yellow, 40)), lineWidth: 1 },
  { id: "plot4", title: "+3\u03C3", color: String(color.new(color.orange, 50)), lineWidth: 1 },
  { id: "plot5", title: "+4\u03C3", color: String(color.new(color.red, 60)), lineWidth: 1 },
  { id: "plot6", title: "+5\u03C3", color: String(color.new(color.fuchsia, 70)), lineWidth: 1 },
  // Hidden plots of the fills (display = display.none), two per fill in the Pine order
  hidden("plot7", "Fair Value Fill +1\u03C3"),
  hidden("plot8", "Fair Value Fill -1\u03C3"),
  hidden("plot9", "+1\u03C3 to +2\u03C3 Fill +2\u03C3"),
  hidden("plot10", "+1\u03C3 to +2\u03C3 Fill +1\u03C3"),
  hidden("plot11", "-1\u03C3 to -2\u03C3 Fill -1\u03C3"),
  hidden("plot12", "-1\u03C3 to -2\u03C3 Fill -2\u03C3"),
  hidden("plot13", "+2\u03C3 to +3\u03C3 Fill +3\u03C3"),
  hidden("plot14", "+2\u03C3 to +3\u03C3 Fill +2\u03C3"),
  hidden("plot15", "+3\u03C3 to +4\u03C3 Fill +4\u03C3"),
  hidden("plot16", "+3\u03C3 to +4\u03C3 Fill +3\u03C3"),
  hidden("plot17", "+4\u03C3 to +5\u03C3 Fill +5\u03C3"),
  hidden("plot18", "+4\u03C3 to +5\u03C3 Fill +4\u03C3")
];
var metadata = {
  title: "Dynamic VWAP: Fair Value & Divergence Suite",
  shortTitle: "Dynamic VWAP: Fair Value & Divergence Suite",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function linregAt(source, i, shift, length) {
  const len = Math.floor(length);
  if (i < len - 1 || i - shift - (len - 1) < 0)
    return NaN;
  const end = i - shift;
  for (let j = 0; j < len; j++)
    if (isNaN(source[end - j]))
      return NaN;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  for (let j = 0; j < len; j++) {
    const x = j + 1;
    const y = source[end - (len - 1 - j)];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
  }
  const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
  const intercept = sumY / len - slope * sumX / len + slope;
  return intercept + slope * (len - 1 - 0);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = cfg.slopeLength;
  const fillColor = (on, c) => cfg.showFills && on ? c : "transparent";
  const green85 = String(color.new(color.green, 85));
  const yellow80 = String(color.new(color.yellow, 80));
  const orange70 = String(color.new(color.orange, 70));
  const red70 = String(color.new(color.red, 70));
  const fuchsia70 = String(color.new(color.fuchsia, 70));
  const slopeColor = String(color.new(color.fuchsia, 40));
  const retestColor = String(color.new(color.aqua, 40));
  const failColor = String(color.new(color.red, 40));
  const lineColors = [
    String(color.new(color.white, 0)),
    String(color.new(color.lime, 30)),
    String(color.new(color.lime, 30)),
    String(color.new(color.yellow, 40)),
    String(color.new(color.orange, 50)),
    String(color.new(color.red, 60)),
    String(color.new(color.fuchsia, 70))
  ];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const ext = (x) => cfg.showExtendedBands ? x : NaN;
  const fillTitles = [
    "Fair Value Zone Fill",
    "+1\u03C3 to +2\u03C3 Fill",
    "-1\u03C3 to -2\u03C3 Fill",
    "+2\u03C3 to +3\u03C3 Fill",
    "+3\u03C3 to +4\u03C3 Fill",
    "+4\u03C3 to +5\u03C3 Fill"
  ];
  return {
    init() {
      const lowest = taStep.lowest();
      const dev = taStep.stdev();
      taStep.linreg(L, 0);
      const hh = taStep.highest();
      const volMa = taStep.sma();
      const cross = taStep.crossover();
      const s = {
        lowest,
        dev,
        hh,
        volMa,
        cross,
        vwap: [],
        up: [[], [], [], [], [], [], []],
        slope: [],
        highestHigh: [],
        plots: Array.from({ length: 19 }, () => []),
        fills: Array.from({ length: 6 }, () => []),
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [lowest, dev, hh, volMa, cross],
        vars: { anchorTime: NaN, prevAnchorTime: NaN, cumPV: NaN, cumVolume: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.vwap, ...s.up, s.slope, s.highestHigh, ...s.plots, ...s.fills, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const t = b.time;
      const close = b.close;
      const high = b.high;
      const low = b.low;
      const volume = b.volume ?? NaN;
      const lowestLow = s.lowest.step(low, cfg.swingLength);
      const stdDev = s.dev.step(close, cfg.stdevLength);
      if (eq(low, lowestLow))
        v.anchorTime = t;
      const newAnchor = !isNaN(v.anchorTime) && !isNaN(v.prevAnchorTime) && v.anchorTime - v.prevAnchorTime !== 0;
      v.prevAnchorTime = v.anchorTime;
      const afterAnchor = !isNaN(v.anchorTime) && t >= v.anchorTime;
      let vwapValue = NaN;
      let stdevValue = NaN;
      if (afterAnchor) {
        if (newAnchor) {
          v.cumPV = 0;
          v.cumVolume = 0;
        }
        const barVolume = isNaN(volume) ? high - low : volume;
        v.cumPV += close * barVolume;
        v.cumVolume += barVolume;
        vwapValue = v.cumPV / v.cumVolume;
        stdevValue = stdDev;
      }
      s.vwap[i] = vwapValue;
      const bands = afterAnchor && !isNaN(stdevValue);
      for (let k = 0; k < 5; k++)
        s.up[k][i] = bands ? vwapValue + (k + 1) * stdevValue : NaN;
      s.up[5][i] = bands ? vwapValue - 1 * stdevValue : NaN;
      s.up[6][i] = bands ? vwapValue - 2 * stdevValue : NaN;
      const u1 = s.up[0][i], u2 = s.up[1][i], u3 = s.up[2][i], u4 = s.up[3][i], u5 = s.up[4][i];
      const l1 = s.up[5][i], l2 = s.up[6][i];
      const linregNow = linregAt(s.vwap, i, 0, L);
      const linregPrev = linregAt(s.vwap, i, L, L);
      const vwapSlope = (linregNow - linregPrev) / L;
      s.slope[i] = vwapSlope;
      s.highestHigh[i] = s.hh.step(high, L);
      const volMA = s.volMa.step(volume, 20);
      const crossAboveVWAP = s.cross.step(close, vwapValue);
      const priceHigherHigh = i > 0 && gt(high, s.highestHigh[i - 1]);
      const slopeDivergence = priceHigherHigh && i > 0 && lt(vwapSlope, s.slope[i - 1]);
      const lowVolumeRetest = crossAboveVWAP && lt(volume, volMA);
      const sigmaFail = i > 0 && gt(bars[i - 1].close, s.up[2][i - 1]) && lt(close, u1);
      s.flags[0][i] = slopeDivergence;
      s.flags[1][i] = lowVolumeRetest;
      s.flags[2][i] = sigmaFail;
      if (slopeDivergence)
        s.times[0].push(t);
      if (lowVolumeRetest)
        s.times[1].push(t);
      if (sigmaFail)
        s.times[2].push(t);
      if (cfg.detect && slopeDivergence) {
        s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: slopeColor, size: "tiny" });
      }
      if (cfg.detect && lowVolumeRetest) {
        s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: retestColor, size: "tiny" });
      }
      if (cfg.detect && sigmaFail) {
        s.markers.push({ time: t, position: "aboveBar", shape: "cross", color: failColor, size: "tiny" });
      }
      const c = close;
      const o = b.open;
      const inside1sigma = le(c, u1) && ge(c, l1) || le(o, u1) && ge(o, l1);
      const insidePlus2sigma = le(c, u2) && gt(c, u1) || le(o, u2) && gt(o, u1);
      const insideMinus2sigma = ge(c, l2) && lt(c, l1) || ge(o, l2) && lt(o, l1);
      const insidePlus3sigma = le(c, u3) && gt(c, u2) || le(o, u3) && gt(o, u2);
      const insidePlus4sigma = le(c, u4) && gt(c, u3) || le(o, u4) && gt(o, u3);
      const insidePlus5sigma = le(c, u5) && gt(c, u4) || le(o, u5) && gt(o, u4);
      s.fills[0][i] = fillColor(inside1sigma, green85);
      s.fills[1][i] = fillColor(insidePlus2sigma, yellow80);
      s.fills[2][i] = fillColor(insideMinus2sigma, yellow80);
      s.fills[3][i] = fillColor(insidePlus3sigma, orange70);
      s.fills[4][i] = fillColor(insidePlus4sigma, red70);
      s.fills[5][i] = fillColor(insidePlus5sigma, fuchsia70);
      const p = s.plots;
      p[0][i] = { time: t, value: fin(vwapValue), color: lineColors[0] };
      p[1][i] = { time: t, value: fin(u1), color: lineColors[1] };
      p[2][i] = { time: t, value: fin(l1), color: lineColors[2] };
      p[3][i] = { time: t, value: fin(u2), color: lineColors[3] };
      p[4][i] = { time: t, value: fin(ext(u3)), color: lineColors[4] };
      p[5][i] = { time: t, value: fin(ext(u4)), color: lineColors[5] };
      p[6][i] = { time: t, value: fin(ext(u5)), color: lineColors[6] };
      p[7][i] = { time: t, value: fin(u1) };
      p[8][i] = { time: t, value: fin(l1) };
      p[9][i] = { time: t, value: fin(u2) };
      p[10][i] = { time: t, value: fin(u1) };
      p[11][i] = { time: t, value: fin(l1) };
      p[12][i] = { time: t, value: fin(l2) };
      p[13][i] = { time: t, value: fin(u3) };
      p[14][i] = { time: t, value: fin(u2) };
      p[15][i] = { time: t, value: fin(u4) };
      p[16][i] = { time: t, value: fin(u3) };
      p[17][i] = { time: t, value: fin(u5) };
      p[18][i] = { time: t, value: fin(u4) };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((pl, k) => {
        plots[`plot${k}`] = pl.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: fillTitles.map((title, k) => ({ plot1: `plot${7 + 2 * k}`, plot2: `plot${8 + 2 * k}`, options: { title }, colors: s.fills[k].slice() })),
        markers: s.markers.slice(),
        // alertcondition(slopeDivergence) / alertcondition(lowVolumeRetest) / alertcondition(sigmaFail)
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
  { id: "alert0", title: "VWAP Slope Divergence", message: "VWAP slope divergence detected." },
  { id: "alert1", title: "Low Volume Retest", message: "Price crossed VWAP on low volume." },
  { id: "alert2", title: "Deviation Failure", message: "Deviation failure detected (mean reversion signal)." }
];
var DynamicVwapFairValueDivergenceSuite = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  createRun
};
export {
  DynamicVwapFairValueDivergenceSuite,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

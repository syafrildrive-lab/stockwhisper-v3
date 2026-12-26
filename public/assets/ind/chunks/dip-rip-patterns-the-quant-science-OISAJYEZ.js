import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/dip-rip-patterns-the-quant-science.ts
import { ta, Series } from "oakscriptjs";
var defaultInputs = {
  analysisPeriod: 2,
  dipThreshold: -5,
  ripThreshold: 5
};
var inputConfig = [
  { id: "analysisPeriod", type: "int", title: "Analysis Period [Bars]", defval: 2, min: 2, max: 100, group: "Settings" },
  { id: "dipThreshold", type: "float", title: "Dip Threshold [%]", defval: -5, step: 0.5, max: -0.01, group: "Settings" },
  { id: "ripThreshold", type: "float", title: "Rip Threshold [%]", defval: 5, step: 0.5, min: 0.01, group: "Settings" }
];
var plotConfig = [];
var metadata = {
  title: "Dip & Rip Patterns [The Quant Science]",
  shortTitle: "Dip & Rip Patterns [The Quant Science]",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var DIP_COLOR = "#FF0000";
var RIP_COLOR = "#03FF00";
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const { analysisPeriod, dipThreshold, ripThreshold } = { ...defaultInputs, ...inputs };
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const prevLow = Series.fromArray(bars, bars.map((_b, i) => i > 0 ? bars[i - 1].low : NaN));
  const prevHigh = Series.fromArray(bars, bars.map((_b, i) => i > 0 ? bars[i - 1].high : NaN));
  const pastLowest = A(ta.lowest(prevLow, analysisPeriod - 1));
  const pastHighest = A(ta.highest(prevHigh, analysisPeriod - 1));
  const markers = [];
  const barColors = [];
  bars.forEach((b, i) => {
    const ripPerf = (b.high - pastLowest[i]) / pastLowest[i] * 100;
    const dipPerf = (b.low - pastHighest[i]) / pastHighest[i] * 100;
    const dip = le(dipPerf, dipThreshold) && barIsConfirmed(i);
    const rip = ge(ripPerf, ripThreshold) && barIsConfirmed(i);
    const realDip = dip && !rip;
    const realRip = rip && !dip;
    if (realDip)
      barColors.push({ time: b.time, color: DIP_COLOR });
    else if (realRip)
      barColors.push({ time: b.time, color: RIP_COLOR });
    if (realDip)
      markers.push({ time: b.time, position: "belowBar", shape: "circle", color: DIP_COLOR, size: "small" });
    if (realRip)
      markers.push({ time: b.time, position: "aboveBar", shape: "circle", color: RIP_COLOR, size: "small" });
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    barColors
  };
}
var DipRipPatterns = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  DipRipPatterns,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/triple-doji-sequence.ts
import { ta, Series, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  doji1Enabled: true,
  doji2Enabled: false,
  doji3Enabled: false,
  dominantWickMultiple: 3,
  recessiveWickMultiple: 1,
  bodyMultiple: 0.6
};
var inputConfig = [
  { id: "doji1Enabled", type: "bool", title: "Doji 1", defval: true },
  { id: "doji2Enabled", type: "bool", title: "Doji 2", defval: false },
  { id: "doji3Enabled", type: "bool", title: "Doji 3", defval: false },
  { id: "dominantWickMultiple", type: "float", title: "Dominant Wick Multiple", defval: 3, min: 1, max: 10, step: 0.1 },
  { id: "recessiveWickMultiple", type: "float", title: "Recessive Wick Multiple", defval: 1, min: 0.1, max: 10, step: 0.1 },
  { id: "bodyMultiple", type: "float", title: "Body Multiple", defval: 0.6, min: 0.1, max: 10, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Triple Doji Sequence",
  shortTitle: "Trip Doji",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var STAR = "\u{1F31F}";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const body = bars.map((b) => Math.abs(b.close - b.open));
  const upperWick = bars.map((b) => Math.abs(Math.max(b.open, b.close) - b.high));
  const lowerWick = bars.map((b) => Math.abs(Math.min(b.open, b.close) - b.low));
  const atrUpper = A(ta.sma(Series.fromArray(bars, upperWick), 200));
  const atrLower = A(ta.sma(Series.fromArray(bars, lowerWick), 200));
  const atrBody = A(ta.sma(Series.fromArray(bars, body), 200));
  const upperDom = new Array(n);
  const lowerDom = new Array(n);
  for (let i = 0; i < n; i++) {
    upperDom[i] = gt(upperWick[i], body[i]) && gt(upperWick[i], atrUpper[i] * cfg.dominantWickMultiple) && lt(body[i], atrBody[i] * cfg.bodyMultiple) && lt(lowerWick[i], atrLower[i] * cfg.recessiveWickMultiple);
    lowerDom[i] = gt(lowerWick[i], body[i]) && gt(lowerWick[i], atrLower[i] * cfg.dominantWickMultiple) && lt(body[i], atrBody[i] * cfg.bodyMultiple) && lt(upperWick[i], atrUpper[i] * cfg.recessiveWickMultiple);
  }
  const markers = [];
  const alertCalls = [];
  const lastConfirmed = lastBarConfirmedOf(chart);
  const up = (k) => k >= 0 && upperDom[k];
  const lo = (k) => k >= 0 && lowerDom[k];
  const doji = (k) => up(k) || lo(k);
  for (let i = 0; i < n; i++) {
    const cur = doji(i);
    const prev1 = doji(i - 1);
    const prev2 = doji(i - 2);
    const prev1Same = up(i) && up(i - 1) || lo(i) && lo(i - 1);
    const prev2Same = up(i) && up(i - 1) && up(i - 2) || lo(i) && lo(i - 1) && lo(i - 2);
    const seq1 = cfg.doji1Enabled && cur;
    const seq2 = cfg.doji2Enabled && cur && prev1 && prev1Same;
    const seq3 = cfg.doji3Enabled && cur && prev1 && prev2 && prev2Same;
    const finalSignal = seq3 || seq2 && !cfg.doji3Enabled || seq1 && !cfg.doji2Enabled && !cfg.doji3Enabled;
    const time = bars[i].time;
    if (finalSignal && up(i)) {
      markers.push({ id: "char0", time, position: "aboveBar", shape: "circle", color: "transparent", text: STAR, textColor: color.red, size: "tiny" });
    }
    if (finalSignal && lo(i)) {
      markers.push({ id: "char1", time, position: "belowBar", shape: "circle", color: "transparent", text: STAR, textColor: color.green, size: "tiny" });
    }
    const confirmed = i < n - 1 || lastConfirmed;
    if (finalSignal && lo(i) && confirmed)
      alertCalls.push({ time, message: "Buy Doji Signal", freq: "once_per_bar_close" });
    if (finalSignal && up(i) && confirmed)
      alertCalls.push({ time, message: "Sell Doji Signal", freq: "once_per_bar_close" });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    alertCalls
  };
}
var TripleDojiSequence = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  TripleDojiSequence,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

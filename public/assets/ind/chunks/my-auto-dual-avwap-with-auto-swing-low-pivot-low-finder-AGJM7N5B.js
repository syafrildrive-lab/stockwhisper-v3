// src/community/my-auto-dual-avwap-with-auto-swing-low-pivot-low-finder.ts
import { callsite, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  startTime: Date.UTC(2022, 8, 30, 21, 0),
  endTime: Date.UTC(2023, 2, 31, 21, 0),
  inputData: "high",
  inputData2: "low",
  secondStartTime: Date.UTC(2023, 9, 31, 21, 0),
  secondEndTime: Date.UTC(2024, 7, 31, 21, 0),
  secondInputData: "high",
  secondInputData2: "low",
  isShowTheLastTouchArchoredVWAP: false
};
var G1 = "First vwap line";
var G2 = "Second vwap line";
var G3 = "The First Handoff";
var inputConfig = [
  { id: "startTime", type: "time", title: "Start Time (First VWAP)", defval: defaultInputs.startTime, group: G1 },
  { id: "endTime", type: "time", title: "End Time (First VWAP)", defval: defaultInputs.endTime, group: G1 },
  { id: "inputData", type: "source", title: "Source Low (First VWAP)", defval: "high", group: G1 },
  { id: "inputData2", type: "source", title: "Source High (First VWAP)", defval: "low", group: G1 },
  { id: "secondStartTime", type: "time", title: "Start Time (Second VWAP)", defval: defaultInputs.secondStartTime, group: G2 },
  { id: "secondEndTime", type: "time", title: "End Time (Second VWAP)", defval: defaultInputs.secondEndTime, group: G2 },
  { id: "secondInputData", type: "source", title: "Source Low (Second VWAP)", defval: "high", group: G2 },
  { id: "secondInputData2", type: "source", title: "Source High (Second VWAP)", defval: "low", group: G2 },
  {
    id: "isShowTheLastTouchArchoredVWAP",
    type: "bool",
    title: "Show the VWAP anchored to the last TOUCH, aka The first handoff",
    defval: false,
    group: G3
  }
];
var FIRST_COLOR = "#DF40FB80";
var SECOND_COLOR = String(color.rgb(188, 29, 8, 80));
var plotConfig = [
  { id: "plot0", title: "AVWAP Low (First)", color: FIRST_COLOR, lineWidth: 12 },
  { id: "plot1", title: "AVWAP High (First)", color: FIRST_COLOR, lineWidth: 12 },
  { id: "plot2", title: "AVWAP Low (Second)", color: SECOND_COLOR, lineWidth: 12 },
  { id: "plot3", title: "AVWAP High (Second)", color: SECOND_COLOR, lineWidth: 12 },
  { id: "plot4", title: "First Handoff AVWAP (First Pair)", color: color.red, lineWidth: 6, style: "linebr" },
  { id: "plot5", title: "First Handoff AVWAP (First Pair)", color: color.red, lineWidth: 6, style: "linebr" },
  { id: "plot6", title: "First Handoff AVWAP (Second Pair)", color: color.blue, lineWidth: 6, style: "linebr" },
  { id: "plot7", title: "First Handoff AVWAP (Second Pair)", color: color.blue, lineWidth: 6, style: "linebr" }
];
var metadata = {
  title: "My dual avwap swing low/pivot low finder",
  shortTitle: "Dual avwap with auto swing finder",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function swingVwap(bars, src1, src2, start, end) {
  const n = bars.length;
  const out1 = new Array(n);
  const out2 = new Array(n);
  let low1 = 1e11;
  let low2 = 1e11;
  let sumpv1 = NaN;
  let sumv1 = NaN;
  let sumpv2 = NaN;
  let sumv2 = NaN;
  for (let i = 0; i < n; i++) {
    const t = bars[i].time * 1e3;
    const v = bars[i].volume ?? NaN;
    const inTimeRange = t >= start && t <= end;
    const startTimeRange = t >= start && i > 0 && bars[i - 1].time * 1e3 < start;
    if (lt(src1[i], low1) && inTimeRange)
      low1 = src1[i];
    if (lt(src2[i], low2) && inTimeRange)
      low2 = src2[i];
    const prev1 = i > 0 ? src1[i - 1] : NaN;
    if (lt(src1[i], prev1) && eq(src1[i], low1) && (inTimeRange || startTimeRange)) {
      sumpv1 = src1[i] * v;
      sumv1 = v;
    } else {
      sumpv1 = startTimeRange ? src1[i] * v : sumpv1 + src1[i] * v;
      sumv1 = startTimeRange ? v : sumv1 + v;
    }
    out1[i] = sumpv1 / sumv1;
    const prev2 = i > 0 ? src2[i - 1] : NaN;
    if (lt(src2[i], prev2) && eq(src2[i], low2) && (inTimeRange || startTimeRange)) {
      sumpv2 = src2[i] * v;
      sumv2 = v;
    } else {
      sumpv2 = startTimeRange ? src2[i] * v : sumpv2 + src2[i] * v;
      sumv2 = startTimeRange ? v : sumv2 + v;
    }
    out2[i] = sumpv2 / sumv2;
  }
  return [out1, out2];
}
function handoffVwap(bars, src1, src2, price, avwapLow, avwapHigh) {
  const n = bars.length;
  const r1 = new Array(n);
  const r2 = new Array(n);
  const ct1 = new Array(n);
  const ct2 = new Array(n);
  const crossLow = callsite.crossunder();
  const crossHigh = callsite.crossunder();
  let crossTime1 = NaN;
  let crossTime2 = NaN;
  let avwap1 = NaN;
  let avwap2 = NaN;
  let sumpv1 = NaN;
  let sumv1 = NaN;
  let sumpv2 = NaN;
  let sumv2 = NaN;
  for (let i = 0; i < n; i++) {
    const t = bars[i].time * 1e3;
    const v = bars[i].volume ?? NaN;
    const crossUnderLow = crossLow(price[i], avwapLow[i]);
    const crossUnderHigh = crossHigh(price[i], avwapHigh[i]);
    if (crossUnderLow)
      crossTime1 = t;
    if (crossUnderHigh)
      crossTime2 = t;
    if (!isNaN(crossTime1)) {
      if (crossUnderLow) {
        sumpv1 = src1[i] * v;
        sumv1 = v;
      } else {
        sumpv1 = sumpv1 + src1[i] * v;
        sumv1 = sumv1 + v;
      }
      if (gt(sumv1, 0))
        avwap1 = sumpv1 / sumv1;
    }
    if (!isNaN(crossTime2)) {
      if (crossUnderHigh) {
        sumpv2 = src2[i] * v;
        sumv2 = v;
      } else {
        sumpv2 = sumpv2 + src2[i] * v;
        sumv2 = sumv2 + v;
      }
      if (gt(sumv2, 0))
        avwap2 = sumpv2 / sumv2;
    }
    r1[i] = avwap1;
    r2[i] = avwap2;
    ct1[i] = crossTime1;
    ct2[i] = crossTime2;
  }
  return [r1, r2, ct1, ct2];
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const src = (s) => getSourceSeries(bars, s).toArray().map((v) => v ?? NaN);
  const low = bars.map((b) => b.low);
  let { startTime, endTime, secondStartTime, secondEndTime } = cfg;
  if (endTime <= startTime)
    [startTime, endTime] = [endTime, startTime];
  if (secondEndTime <= secondStartTime)
    [secondStartTime, secondEndTime] = [secondEndTime, secondStartTime];
  const in1 = src(cfg.inputData);
  const in2 = src(cfg.inputData2);
  const sin1 = src(cfg.secondInputData);
  const sin2 = src(cfg.secondInputData2);
  const [avwapLow, avwapHigh] = swingVwap(bars, in1, in2, startTime, endTime);
  const [secAvwapLow, secAvwapHigh] = swingVwap(bars, sin1, sin2, secondStartTime, secondEndTime);
  const [aFirstLow, aFirstHigh, tFirst1, tFirst2] = handoffVwap(bars, in1, in2, low, avwapLow, avwapHigh);
  const [aSecLow, aSecHigh, tSec1, tSec2] = handoffVwap(bars, sin1, sin2, low, secAvwapLow, secAvwapHigh);
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  const line = (vals, c) => bars.map((b, i) => ({ time: b.time, value: fin(vals[i]), color: c }));
  const handoff = (vals, anchor, c) => bars.map((b, i) => {
    const a = vals[i];
    const shown = cfg.isShowTheLastTouchArchoredVWAP && Number.isFinite(a) && b.time * 1e3 > anchor[i] && gt(b.high, a);
    return { time: b.time, value: shown ? a : NaN, color: c };
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: line(avwapLow, FIRST_COLOR),
      plot1: line(avwapHigh, FIRST_COLOR),
      plot2: line(secAvwapLow, SECOND_COLOR),
      plot3: line(secAvwapHigh, SECOND_COLOR),
      plot4: handoff(aFirstLow, tFirst1, color.red),
      plot5: handoff(aFirstHigh, tFirst2, color.red),
      plot6: handoff(aSecLow, tSec1, color.blue),
      plot7: handoff(aSecHigh, tSec2, color.blue)
    }
  };
}
var MyAutoDualAvwapWithAutoSwingLowPivotLowFinder = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MyAutoDualAvwapWithAutoSwingLowPivotLowFinder,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

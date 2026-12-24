import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/support-resistance-v2-indicator.ts
import {
  ta,
  math,
  Series,
  timeframe,
  resample,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  srTf: ""
};
var inputConfig = [
  { id: "srTf", type: "timeframe", title: "S/R Timeframe", defval: "" }
];
var plotConfig = [];
var metadata = {
  title: "Support/Resistance",
  shortTitle: "S/R",
  overlay: true
};
var MAX_LINES = 500;
var LINE_WIDTH = 3;
var GREEN = "#4CAF50";
var ORANGE = "#FF9800";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => gt(a, b) || Math.abs(a - b) <= EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, group: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, group: exchange.group };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { htf, group };
}
function levels(bars) {
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (values) => Series.fromArray(bars, values);
  const open = S(bars.map((b) => b.open));
  const close = S(bars.map((b) => b.close));
  const hmaOpen = A(ta.hma(open, 5));
  const src2 = A(ta.hma(close, 12));
  const src1 = hmaOpen.map((_v, i) => i >= 1 ? hmaOpen[i - 1] : NaN);
  const m1 = [];
  const m2 = [];
  for (let i = 0; i < n; i++) {
    const momm1 = i >= 1 ? src1[i] - src1[i - 1] : NaN;
    const momm2 = i >= 1 ? src2[i] - src2[i - 1] : NaN;
    const larger = ge(momm1, momm2);
    m1.push(larger ? momm1 : 0);
    m2.push(larger ? 0 : -momm1);
  }
  const sm1 = A(math.sum(S(m1), 1));
  const sm2 = A(math.sum(S(m2), 1));
  const cmo = sm1.map((v, i) => 100 * (v - sm2[i]) / (v + sm2[i]));
  const pivot = (extreme) => {
    const dev = A(ta.dev(S(extreme), 2));
    let last = NaN;
    return extreme.map((v, i) => {
      const value = truthy(dev[i]) ? NaN : v;
      if (!isNaN(value))
        last = value;
      return last;
    });
  };
  const hpivot = pivot(A(ta.highest(S(bars.map((b) => b.high)), 2)));
  const lpivot = pivot(A(ta.lowest(S(bars.map((b) => b.low)), 2)));
  const rsi = A(ta.rsi(close, 9));
  const xup = [];
  const xdown = [];
  for (let i = 0; i < n; i++) {
    const sup = lt(rsi[i], 25) && gt(cmo[i], 50) && truthy(lpivot[i]);
    const res = gt(rsi[i], 75) && lt(cmo[i], -50) && truthy(hpivot[i]);
    xup.push(sup ? bars[i].low : i > 0 ? xup[i - 1] : NaN);
    xdown.push(res ? bars[i].high : i > 0 ? xdown[i - 1] : NaN);
  }
  return { xup, xdown };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { htf, group } = timeframeBars(bars, cfg.srTf, chart);
  const { xup, xdown } = levels(htf);
  resetDrawings({ line: MAX_LINES });
  const tf1Line = varDrawing();
  const tf2Line = varDrawing();
  let tf1Prev = NaN;
  let tf2Prev = NaN;
  const newLine = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const tf1 = xup[group[i]];
    const tf2 = xdown[group[i]];
    if (i === 0)
      tf1Line.value = line.new(0, 0, 0, 0);
    if (truthy(tf1 - tf1Prev))
      tf1Line.value = line.new(i, tf1, i, tf1, "bar_index", void 0, GREEN, void 0, LINE_WIDTH);
    line.set_x2(tf1Line.value, i);
    if (i === 0)
      tf2Line.value = line.new(0, 0, 0, 0);
    if (truthy(tf2 - tf2Prev))
      tf2Line.value = line.new(i, tf2, i, tf2, "bar_index", void 0, ORANGE, void 0, LINE_WIDTH);
    line.set_x2(tf2Line.value, i);
    newLine.push(truthy(tf1 - tf1Prev) || truthy(tf2 - tf2Prev));
    tf1Prev = tf1;
    tf2Prev = tf2;
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: drawingOutputs(bars).lines ?? [],
    alerts: alertStates(alertConditions, bars, [newLine])
  };
}
var alertConditions = [
  { id: "alert0", title: "New S/R line", message: "New S/R line" }
];
var SupportResistanceV2Indicator = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  SupportResistanceV2Indicator,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

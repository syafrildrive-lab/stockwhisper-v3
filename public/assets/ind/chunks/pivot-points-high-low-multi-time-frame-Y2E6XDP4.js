import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/pivot-points-high-low-multi-time-frame.ts
import {
  ta,
  Series,
  str,
  math,
  timeframe,
  resample,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  timeframe: "240",
  leftBars: 2,
  rightBars: 2,
  phlinecol: "#00E676",
  pllinecol: "#FF5252",
  phbgcol: "#00E676",
  phtextcol: "#363A45",
  plbgcol: "#FF5252",
  pltextcol: "#FFFFFF"
};
var inputConfig = [
  { id: "timeframe", type: "timeframe", title: "timeframe", defval: "240" },
  { id: "leftBars", type: "int", title: "Left Bars", defval: 2, min: 1 },
  { id: "rightBars", type: "int", title: "Right Bars", defval: 2, min: 1 },
  { id: "phlinecol", type: "color", title: "Pivot High/Low Line Colors", defval: "#00E676", inline: "lc" },
  { id: "pllinecol", type: "color", title: "", defval: "#FF5252", inline: "lc" },
  { id: "phbgcol", type: "color", title: "Pivot High BG/Text Colors", defval: "#00E676", inline: "ph" },
  { id: "phtextcol", type: "color", title: "", defval: "#363A45", inline: "ph" },
  { id: "plbgcol", type: "color", title: "Pivot Low BG/Text Colors", defval: "#FF5252", inline: "pl" },
  { id: "pltextcol", type: "color", title: "", defval: "#FFFFFF", inline: "pl" }
];
var plotConfig = [];
var metadata = {
  title: "Pivot Points High Low Multi Time Frame",
  shortTitle: "Pivot Points High Low Multi Time Frame",
  overlay: true
};
var MAX_OBJECTS = 500;
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chartTf = chartTimeframe(bars, context);
  if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
    return { htf: bars, group: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, group: exchange.group };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { htf, group };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { leftBars, rightBars } = cfg;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const { htf, group } = timeframeBars(bars, cfg.timeframe, chart);
  const phH = A(ta.pivothigh(Series.fromArray(htf, htf.map((b) => b.high)), leftBars, rightBars));
  const plH = A(ta.pivotlow(Series.fromArray(htf, htf.map((b) => b.low)), leftBars, rightBars));
  const htfTime = (k) => k >= 0 ? htf[k].time : NaN;
  const highest = A(ta.highest(Series.fromArray(bars, bars.map((b) => b.high)), 300));
  const lowest = A(ta.lowest(Series.fromArray(bars, bars.map((b) => b.low)), 300));
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const ms = n > 0 && bars[0].time >= 1e12;
  const toMs = (t) => ms ? t : t * 1e3;
  const newLine = (time1, price1, time2, price2, color) => {
    line.new(toMs(time1), price1, toMs(time2), price2, "bar_time", void 0, color, void 0, 2);
  };
  const mintick = mintickOf(chart);
  const text = (price) => str.tostring(math.round_to_mintick(price, mintick));
  const indexOfTime = /* @__PURE__ */ new Map();
  let ph1 = NaN;
  let pl1 = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const g = group[i];
    const ph = phH[g];
    const pl = plH[g];
    indexOfTime.set(bars[i].time, i);
    const endOf = (timeEnd) => {
      const at = indexOfTime.get(timeEnd);
      const back = at === void 0 ? -1 : i - at;
      return bars[i - Math.min(back + 1, i)].time;
    };
    const width = (highest[i] - lowest[i]) / 50;
    if (isNaN(ph1) && truthy(ph)) {
      const start = htfTime(g - rightBars);
      const end = endOf(htfTime(g - rightBars + 1));
      newLine(start, ph, end, ph, cfg.phlinecol);
      newLine(start, ph, start, ph + width, cfg.phlinecol);
      newLine(end, ph, end, ph + width, cfg.phlinecol);
      label.new(toMs((start + end) / 2), ph + width, text(ph), "bar_time", void 0, cfg.phbgcol, void 0, cfg.phtextcol);
    }
    if (isNaN(pl1) && truthy(pl)) {
      const start = htfTime(g - rightBars);
      const end = endOf(htfTime(g - rightBars + 1));
      newLine(start, pl, end, pl, cfg.pllinecol);
      newLine(start, pl, start, pl - width, cfg.pllinecol);
      newLine(end, pl, end, pl - width, cfg.pllinecol);
      label.new(toMs((start + end) / 2), pl - width, text(pl), "bar_time", void 0, cfg.plbgcol, "label_up", cfg.pltextcol);
    }
    ph1 = ph;
    pl1 = pl;
  }
  setDrawingBar(null);
  const onBar = (time) => {
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (bars[mid].time < time)
        lo = mid + 1;
      else
        hi = mid;
    }
    return lo < n ? bars[lo].time : time;
  };
  const out = drawingOutputs(bars, ms ? "ms" : "s");
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: out.lines ?? [],
    labels: (out.labels ?? []).map((l) => ({ ...l, time: onBar(l.time) }))
  };
}
var PivotPointsHighLowMultiTimeFrame = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PivotPointsHighLowMultiTimeFrame,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

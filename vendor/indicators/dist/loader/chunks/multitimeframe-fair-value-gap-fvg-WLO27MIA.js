import {
  foregroundColorOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/multitimeframe-fair-value-gap-fvg.ts
import {
  ta,
  str,
  math,
  color,
  timeframe,
  Series,
  resample,
  box,
  line,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  tf: "",
  bodySens: 1,
  mit: true,
  showActive: false,
  tableLeft: 5,
  tableRight: 10,
  extendLength: 10,
  upCol: "#00ffbb80",
  dnCol: "#ff110080",
  col: "#787B8626",
  showTrend: true,
  rp: 10,
  fc: 0.1,
  trendUpCol: "#00E676",
  trendDnCol: "#F23645"
};
var inputConfig = [
  { id: "tf", type: "timeframe", title: "Timeframe", defval: "", group: "FVG Timeframe" },
  { id: "bodySens", type: "float", title: "Sensativity", defval: 1, min: 0, step: 0.1, group: "FVG Timeframe" },
  { id: "mit", type: "bool", title: "Mitigated on mid", defval: true, group: "FVG Mitigation" },
  { id: "showActive", type: "bool", title: "Show FVG table", defval: false, group: "FVG Table" },
  { id: "tableLeft", type: "int", title: "Table Left", defval: 5, min: 0, max: 30, group: "FVG Table" },
  { id: "tableRight", type: "int", title: "Right", defval: 10, min: 10, max: 50, group: "FVG Table" },
  { id: "extendLength", type: "int", title: "Extend Boxes", defval: 10, group: "FVG Style" },
  { id: "upCol", type: "color", title: "", defval: "#00ffbb80", group: "FVG Style" },
  { id: "dnCol", type: "color", title: "", defval: "#ff110080", group: "FVG Style" },
  { id: "col", type: "color", title: "", defval: "#787B8626", group: "FVG Style" },
  { id: "showTrend", type: "bool", title: "Show FVG Trend", defval: true, group: "Trend" },
  { id: "rp", type: "float", title: "Passband Ripple (dB)", defval: 10, min: 0.1, step: 0.1, group: "Trend" },
  { id: "fc", type: "float", title: "Cutoff Frequency (0 to 0.5)", defval: 0.1, min: 1e-3, max: 0.5, step: 0.01, group: "Trend" },
  { id: "trendUpCol", type: "color", title: "", defval: "#00E676", group: "Trend" },
  { id: "trendDnCol", type: "color", title: "", defval: "#F23645", group: "Trend" }
];
var plotConfig = [
  { id: "plot0", title: "FVG Trend Filter", color: "#2962FF", lineWidth: 1 },
  { id: "plot1", title: "visualtrend", color: String(color.new(color.blue, 100)), lineWidth: 1 }
];
var metadata = {
  title: "Multitimeframe Fair Value Gap \u2013 FVG (Zeiierman)",
  shortTitle: "MTF FVG (Zeiierman)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => gt(a, b) || eq(a, b);
var le = (a, b) => lt(a, b) || eq(a, b);
var MAX_BOXES = 500;
var MAX_LINES = 50;
var MAX_BARS_BACK = 5e3;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, group: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`MTF FVG: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, group: exchange.group };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf, context));
  return { htf, group };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tableLeft = cfg.tableLeft * 10;
  const tableRight = cfg.tableRight * 10;
  const tMs = (i) => bars[i].time * 1e3;
  const { htf, group } = timeframeBars(bars, cfg.tf, chart);
  const body = new Array(htf.length);
  const avgBody = new Array(htf.length);
  let bodySum = 0;
  htf.forEach((b, k) => {
    body[k] = Math.max(b.close, b.open) - Math.min(b.close, b.open);
    bodySum += body[k];
    avgBody[k] = bodySum / (k + 1);
  });
  const chartTf = chartTimeframe(bars, chart);
  const barMs = chartTf === "" ? NaN : timeframe.in_seconds(chartTf) * 1e3;
  resetDrawings({ box: MAX_BOXES, line: MAX_LINES });
  const bv = { fvg: [], bv: [], sv: [], mid: [] };
  const sv = { fvg: [], bv: [], sv: [], mid: [] };
  let tableBoxes = [];
  let frame;
  let tLine = 0;
  const barsBack = (val, low, i) => {
    if (isNaN(val))
      return tMs(i);
    const stop = Math.max(0, i - (MAX_BARS_BACK - 1));
    for (let j = i; j >= stop; j--)
      if (eq(val, low ? bars[j].low : bars[j].high))
        return tMs(j);
    return tMs(i);
  };
  const volumePower = (v, c2, l, h, buy) => math.round(math.round(v * (buy ? c2 - l : h - c2) / (h - l)) / v * 100);
  const top = (e) => box.get_top(e);
  const bottom = (e) => box.get_bottom(e);
  const left = (e) => box.get_left(e);
  const cleaner = (d2, cond, low, high) => {
    for (let i = 0; i < d2.fvg.length; i++) {
      const e = d2.fvg[i];
      const t = top(e);
      const b = bottom(e);
      const mid = (t + b) / 2;
      const hit = cfg.mit ? cond ? le(low, mid) : ge(high, mid) : cond ? le(low, b) : ge(high, t);
      if (hit) {
        box.delete(e);
        line.delete(d2.mid[i]);
        box.delete(d2.bv[i]);
        box.delete(d2.sv[i]);
        d2.fvg.splice(i, 1);
        d2.mid.splice(i, 1);
        d2.bv.splice(i, 1);
        d2.sv.splice(i, 1);
      }
    }
  };
  const trendMean = new Array(n);
  const hSec = new Array(n);
  const lSec = new Array(n);
  let prevBull = false;
  let prevBear = false;
  let cumHigh = NaN;
  let cumLow = NaN;
  const zone = timezoneOf(chart);
  const textColor = foregroundColorOf(chart);
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const bar = bars[i];
      const g = group[i];
      const c1 = htf[g].close;
      const h = htf[g].high;
      const l = htf[g].low;
      const h2 = g >= 2 ? htf[g - 2].high : NaN;
      const l2 = g >= 2 ? htf[g - 2].low : NaN;
      const v = htf[g].volume ?? NaN;
      const wick = body[g];
      const avgFVG = avgBody[g];
      hSec[i] = h;
      lSec[i] = l;
      const hBack = barsBack(h, false, i);
      const lBack = barsBack(l, true, i);
      const h2Back = barsBack(h2, false, i);
      const l2Back = barsBack(l2, true, i);
      const buyVol = volumePower(v, c1, l, h, true);
      const sellVol = volumePower(v, c1, l, h, false);
      const bullFVG = gt(l, h2) && gt(c1, h2);
      const bearFVG = lt(h, l2) && lt(c1, l2);
      const strong = ge(wick, avgFVG * cfg.bodySens);
      const ohlc4 = (bar.open + bar.high + bar.low + bar.close) / 4;
      const gap = (d2, start, end, boxTop, boxBottom) => {
        tLine = (ohlc4 + tLine) / 2;
        const future = end + cfg.extendLength * barMs;
        d2.fvg.unshift(box.new(start, boxTop, future, boxBottom, cfg.col, void 0, void 0, "none", "bar_time", cfg.col));
        const mid = (boxTop + boxBottom) / 2;
        d2.mid.unshift(line.new(start, mid, future, mid, "bar_time", "none", String(color.white), "dashed"));
        const dist = future - start;
        d2.bv.unshift(box.new(
          start,
          mid,
          Math.trunc(start + dist * (buyVol / 100)),
          boxTop,
          cfg.upCol,
          void 0,
          void 0,
          "none",
          "bar_time",
          cfg.upCol
        ));
        d2.sv.unshift(box.new(
          start,
          boxBottom,
          Math.trunc(start + dist * (sellVol / 100)),
          mid,
          cfg.dnCol,
          void 0,
          void 0,
          "none",
          "bar_time",
          cfg.dnCol
        ));
      };
      if (bullFVG && !prevBull && strong)
        gap(bv, h2Back, hBack, l, h2);
      if (bearFVG && !prevBear && strong)
        gap(sv, l2Back, lBack, l2, h);
      prevBull = bullFVG;
      prevBear = bearFVG;
      cleaner(bv, true, bar.low, bar.high);
      cleaner(sv, false, bar.low, bar.high);
      cumHigh = isNaN(cumHigh) ? bar.high : Math.max(cumHigh, bar.high);
      cumLow = isNaN(cumLow) ? bar.low : Math.min(cumLow, bar.low);
      if (cfg.showActive) {
        const b = box.new(
          i + tableLeft,
          cumHigh,
          i + tableRight,
          cumLow,
          String(color.gray),
          void 0,
          void 0,
          "none",
          "bar_index",
          String(color.new(color.gray, 100))
        );
        if (frame)
          box.delete(frame);
        frame = b;
        for (const e of tableBoxes)
          box.delete(e);
        tableBoxes = [];
        for (const d2 of [bv, sv]) {
          for (const e of d2.fvg) {
            const date = str.format_time(left(e), "yyyy-MM-dd HH:mm", zone);
            tableBoxes.push(box.new(
              i + tableLeft,
              top(e),
              i + tableRight,
              bottom(e),
              "transparent",
              void 0,
              void 0,
              "none",
              "bar_index",
              lt(bar.close, bottom(e)) ? cfg.dnCol : cfg.upCol,
              date,
              void 0,
              textColor
            ));
          }
        }
      }
      trendMean[i] = tLine;
    }
  } finally {
    setDrawingBar(null);
  }
  const epsilon = Math.sqrt(Math.pow(10, cfg.rp / 10) - 1);
  const d = Math.sqrt(1 + epsilon * epsilon);
  const c = 1 / Math.tan(Math.PI * cfg.fc);
  const norm = 1 / (1 + d * c + c * c);
  const b0 = norm;
  const b1 = 2 * norm;
  const b2 = norm;
  const a1 = 2 * norm * (1 - c * c);
  const a2 = norm * (1 - d * c + c * c);
  const nz = (x2) => isNaN(x2) ? 0 : x2;
  const src = trendMean.map((t, i) => (hSec[i] + lSec[i] + t) / 3);
  const trend = new Array(n);
  const visual = ta.ema(Series.fromArray(bars, trendMean), 10).toArray().map((x2) => x2 ?? NaN);
  const plot0 = [];
  const topColor = [];
  let tCol = String(color.gray);
  for (let i = 0; i < n; i++) {
    const prev = i > 0 ? trendMean[i - 1] : NaN;
    tCol = gt(trendMean[i], prev) ? cfg.trendUpCol : lt(trendMean[i], prev) ? cfg.trendDnCol : i > 0 ? tCol : null;
    trend[i] = i < 2 ? src[i] : b0 * src[i] + b1 * src[i - 1] + b2 * src[i - 2] - a1 * nz(trend[i - 1]) - a2 * nz(trend[i - 2]);
    plot0.push({ time: bars[i].time, value: cfg.showTrend ? trend[i] : NaN, color: tCol ?? "transparent" });
    topColor.push(String(color.new(tCol, 70)));
  }
  const step = barInterval(bars);
  const drawnTime = (tm) => {
    if (n === 0 || tm > tMs(n - 1))
      return tm / 1e3;
    let lo = 0;
    let hi = n - 1;
    while (lo < hi) {
      const m = lo + hi >> 1;
      if (tMs(m) >= tm)
        hi = m;
      else
        lo = m + 1;
    }
    return bars[lo].time;
  };
  const x = (e, value) => e.xloc === "bar_index" ? barTime(bars, value, step) : drawnTime(value);
  const outBoxes = [];
  for (const e of box.all()) {
    if ([e.left, e.right, e.top, e.bottom].some((value) => isNaN(value)))
      continue;
    outBoxes.push({
      time1: x(e, e.left),
      price1: e.top,
      time2: x(e, e.right),
      price2: e.bottom,
      bgColor: String(e.bgcolor),
      borderColor: String(e.border_color),
      ...e.text !== void 0 ? { text: e.text, textColor: String(e.text_color) } : {}
    });
  }
  const outLines = [];
  for (const e of line.all()) {
    if ([e.x1, e.x2, e.y1].some((value) => isNaN(value)))
      continue;
    outLines.push({ time1: drawnTime(e.x1), price1: e.y1, time2: drawnTime(e.x2), price2: e.y2, color: String(e.color), style: "dashed" });
  }
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0,
      plot1: bars.map((b, i) => ({ time: b.time, value: visual[i] }))
    },
    fills: [
      // fill(Trend_, visualclose_, trend, visualclose, color.new(TCol, 70), na, title = "Fill")
      {
        plot1: "plot0",
        plot2: "plot1",
        gradient: {
          topValue: trend.map((value) => Number.isFinite(value) ? value : NaN),
          bottomValue: visual,
          topColor,
          bottomColor: bars.map(() => null)
        }
      }
    ],
    boxes: outBoxes,
    lines: outLines
  };
}
var MultitimeframeFairValueGap = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MultitimeframeFairValueGap,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

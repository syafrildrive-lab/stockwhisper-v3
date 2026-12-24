import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/rsi-trendlines-with-breakouts.ts
import {
  ta,
  line,
  label,
  color,
  Series,
  timeframe,
  getSourceSeries,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  timeframe: "",
  pLen: 4,
  rLen: 14,
  rSrc: "close",
  repaint: "On",
  rsiDiff: 3,
  rsiCol: "#2962FF",
  width: 2,
  lblType: "Simple",
  lblSize: "small",
  pLowCol: "#FF5252",
  pHighCol: "#089981",
  override: false,
  overCol: "#FFFFFF"
};
var inputConfig = [
  { id: "timeframe", type: "timeframe", title: "Timeframe", defval: "", group: "Timeframe" },
  {
    id: "pLen",
    type: "int",
    title: "Lookback Range",
    defval: 4,
    min: 1,
    group: "Trendline Settings",
    tooltip: "How many bars to determine when a swing high/low is detected."
  },
  { id: "rLen", type: "int", title: "RSI Length", defval: 14, min: 1, group: "Trendline Settings" },
  { id: "rSrc", type: "source", title: "RSI Source", defval: "close", group: "Trendline Settings" },
  {
    id: "repaint",
    type: "string",
    title: "Repainting",
    defval: "On",
    options: ["On", "Off: Bar Confirmation"],
    group: "Conditions",
    tooltip: "Bar Confirmation: Generates alerts when candle closes. (1 Candle Later)"
  },
  {
    id: "rsiDiff",
    type: "int",
    title: "RSI Difference",
    defval: 3,
    group: "Conditions",
    tooltip: "The difference between the current RSI value and the breakout value.\n\nHow much higher in value should the current RSI be compared to the breakout value in order to detect a breakout?"
  },
  { id: "rsiCol", type: "color", title: "RSI Color", defval: "#2962FF", group: "Styling" },
  { id: "width", type: "int", title: "Line Width", defval: 2, min: 1, group: "Styling" },
  { id: "lblType", type: "string", title: "Label Type", defval: "Simple", options: ["Full", "Simple"], group: "Styling" },
  {
    id: "lblSize",
    type: "string",
    title: "Label Size",
    defval: "small",
    options: ["huge", "large", "normal", "small", "tiny"],
    group: "Styling"
  },
  { id: "pLowCol", type: "color", title: "Pivot Low", defval: "#FF5252", group: "Styling", inline: "col" },
  { id: "pHighCol", type: "color", title: "Pivot High", defval: "#089981", group: "Styling", inline: "col" },
  { id: "override", type: "bool", title: "Override Text Color", defval: false, group: "Styling", inline: "override" },
  { id: "overCol", type: "color", title: " ", defval: "#FFFFFF", group: "Styling", inline: "override" }
];
var plotConfig = [
  { id: "plot0", title: "Relative Strength Index", color: "#2962FF", lineWidth: 2 }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "RSI Trendlines with Breakouts [HG]",
  shortTitle: "RSI Trendlines with Breakouts [HG]",
  overlay: false
};
var MAX_LINES = 500;
var MAX_LABELS = 500;
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !lt(a, b);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !gt(a, b);
var truthy = (x) => !Number.isNaN(x) && x !== 0;
var Change = class {
  prev = NaN;
  next(x) {
    const d = x - this.prev;
    this.prev = x;
    return d;
  }
};
var BarsSince = class {
  last = NaN;
  next(i, cond) {
    if (cond)
      this.last = i;
    return i - this.last;
  }
};
var Trendline = class {
  start = varDrawing();
  trend = varDrawing();
  savedSlope = NaN;
  savedY1 = NaN;
  savedY2 = NaN;
  y1Change = new Change();
  y1Since = new BarsSince();
  constructor() {
    this.start.value = line.new(NaN, NaN, NaN, NaN);
    this.trend.value = line.new(NaN, NaN, NaN, NaN);
  }
  get startline() {
    return this.start.value;
  }
  get trendline() {
    return this.trend.value;
  }
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const pLen = Math.trunc(cfg.pLen);
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const close = bars.map((b) => b.close);
  const lblText = cfg.lblType === "Simple" ? "Br" : "Break";
  const repaint = cfg.repaint === "On";
  let rsi = A(ta.rsi(getSourceSeries(bars, cfg.rSrc), cfg.rLen));
  const tf = cfg.timeframe.trim();
  if (tf !== "") {
    const chartTf = chartTimeframe(bars, chart);
    const secs = timeframe.in_seconds(tf);
    const chartSecs = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
    if (secs < chartSecs) {
      throw new Error("RSI Trendlines with Breakouts: a timeframe below the chart timeframe needs lower-timeframe bars, which this port does not have.");
    }
    if (secs !== chartSecs) {
      const sec = higherTimeframeBars(bars, tf, chart);
      const htfRsi = A(ta.rsi(getSourceSeries(sec.htf, cfg.rSrc), cfg.rLen));
      rsi = sec.group.map((g) => htfRsi[g]);
    }
  }
  const fixnan = (v) => {
    let last = NaN;
    return v.map((x) => Number.isNaN(x) ? last : last = x);
  };
  const rsiSeries = Series.fromArray(bars, rsi);
  const pl = fixnan(A(ta.pivotlow(rsiSeries, 1, pLen)));
  const ph = fixnan(A(ta.pivothigh(rsiSeries, 1, pLen)));
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS });
  const newTrendline = (tl, i, xAxis, offset, strictType) => {
    if (gt(strictType, 1) || lt(strictType, 0))
      throw new Error("strictType must be a value of 0 or 1.");
    if (offset < 1)
      throw new Error("Offset must be over 0 in order to use strictMode.");
    return {
      tl,
      xAxis,
      offset,
      strictMode: true,
      strictType,
      slope: NaN,
      x1: i - (xAxis + offset),
      x2: i - offset,
      changeInX: NaN
    };
  };
  const drawLine = (t, i, condition, y1, y2) => {
    const { tl } = t;
    if (condition) {
      t.slope = (y2 - y1) / t.xAxis;
      let valid = false;
      const useClose = Number.isNaN(rsi[i]);
      for (let k = 0; k <= t.offset; k++) {
        const j = t.offset - k;
        const v = i - j >= 0 ? useClose ? close[i - j] : rsi[i - j] : NaN;
        const level = y2 + t.slope * k;
        if (t.strictType === 0 ? ge(v, level) : le(v, level)) {
          valid = true;
        } else {
          valid = false;
          break;
        }
      }
      if (valid) {
        line.set_xy1(tl.startline, t.x1, y1);
        line.set_xy2(tl.startline, t.x2, y2);
        tl.savedSlope = (line.get_y2(tl.startline) - line.get_y1(tl.startline)) / t.xAxis;
        tl.savedY1 = line.get_y1(tl.startline);
        tl.savedY2 = line.get_y2(tl.startline);
      }
    }
    t.slope = tl.savedSlope;
    t.changeInX = tl.y1Since.next(i, truthy(tl.y1Change.next(line.get_y1(tl.startline)))) + t.offset;
  };
  const drawTrendline = (t, i, condition) => {
    if (!condition)
      return;
    const { startline, trendline } = t.tl;
    line.set_xy1(trendline, line.get_x2(startline), line.get_y2(startline));
    line.set_xy2(trendline, i, line.get_y2(startline) + t.slope * t.changeInX);
  };
  const pivotSite = () => ({ tl: new Trendline(), change: new Change(), changes: [] });
  const breakoutSite = () => ({ hasCrossed: false, y1Change: new Change() });
  const pivot = (site, i, pType) => {
    const isPl = eq(pType, pl[i]);
    const p = isPl ? pl[i] : ph[i];
    const changed = truthy(site.change.next(p));
    if (changed)
      site.changes.unshift({ bar: i, pivot: p });
    const at = (k) => site.changes[k];
    const xAxis = at(0) && at(1) ? at(0).bar - at(1).bar : NaN;
    const prevPivot = at(1) ? at(1).pivot : NaN;
    const pivotCond = changed && (isPl ? gt(p, prevPivot) : lt(p, prevPivot));
    const data = newTrendline(site.tl, i, xAxis, pLen, isPl ? 0 : 1);
    drawLine(data, i, pivotCond, prevPivot, p);
    return data;
  };
  const lowLabelColor = String(color.new(cfg.pLowCol, 50));
  const highLabelColor = String(color.new(cfg.pHighCol, 50));
  const lowTextColor = cfg.override ? cfg.overCol : cfg.pLowCol;
  const highTextColor = cfg.override ? cfg.overCol : cfg.pHighCol;
  const breakout = (site, t, i, pType) => {
    const { startline, trendline } = t.tl;
    if (truthy(site.y1Change.next(line.get_y1(startline))))
      site.hasCrossed = false;
    drawTrendline(t, i, !site.hasCrossed);
    const isPl = eq(pType, pl[i]);
    const y2 = line.get_y2(trendline);
    const condType = (isPl ? lt(rsi[i], y2 - cfg.rsiDiff) : gt(rsi[i], y2 + cfg.rsiDiff)) && !site.hasCrossed;
    const confirmed = i < n - 1 || lastBarConfirmedOf(chart);
    const condition = repaint ? condType : condType && confirmed;
    if (condition) {
      site.hasCrossed = true;
      line.set_xy2(startline, line.get_x2(trendline), line.get_y2(trendline));
      line.set_xy2(trendline, NaN, NaN);
      line.copy(startline);
      label.new(
        i,
        line.get_y2(startline),
        lblText,
        "bar_index",
        "price",
        isPl ? lowLabelColor : highLabelColor,
        isPl ? "label_lower_left" : "label_upper_left",
        isPl ? lowTextColor : highTextColor,
        cfg.lblSize
      );
    }
    return site.hasCrossed;
  };
  const style = (t, col) => {
    const { startline, trendline } = t.tl;
    line.set_color(startline, col);
    line.set_width(startline, cfg.width);
    line.set_color(trendline, col);
    line.set_width(trendline, cfg.width);
    line.set_style(trendline, "dashed");
  };
  const newLowFlags = [], lowBreakFlags = [];
  const newHighFlags = [], highBreakFlags = [];
  try {
    setDrawingBar(0, n === 1);
    const plSite = pivotSite();
    const phSite = pivotSite();
    const cuSite = breakoutSite();
    const coSite = breakoutSite();
    let cuPrev = false;
    let coPrev = false;
    const plY1Change = new Change();
    const phY1Change = new Change();
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const plData = pivot(plSite, i, pl[i]);
      const phData = pivot(phSite, i, ph[i]);
      style(plData, cfg.pLowCol);
      style(phData, cfg.pHighCol);
      const cu = breakout(cuSite, plData, i, pl[i]);
      const co = breakout(coSite, phData, i, ph[i]);
      newLowFlags.push(truthy(plY1Change.next(line.get_y1(plData.tl.startline))));
      lowBreakFlags.push(cu && !cuPrev);
      newHighFlags.push(truthy(phY1Change.next(line.get_y1(phData.tl.startline))));
      highBreakFlags.push(co && !coPrev);
      cuPrev = cu;
      coPrev = co;
    }
  } finally {
    setDrawingBar(null);
  }
  const T = (x) => barTime(bars, x);
  const lines = line.all().filter((l) => [l.x1, l.y1, l.x2, l.y2].every((v) => !Number.isNaN(v))).map((l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: l.width,
    ...l.style && l.style !== "solid" ? { style: l.style } : {}
  }));
  const labels = label.all().filter((l) => !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    color: String(l.color),
    textColor: String(l.textcolor),
    style: l.style,
    size: l.size
  }));
  resetDrawings();
  const value = rsi.map((v, i) => ({ time: bars[i].time, value: Number.isFinite(v) ? v : NaN }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
    plots: { plot0: value.map((p) => ({ ...p, color: cfg.rsiCol })) },
    hlines: [
      { id: "hline0", value: 70, options: { title: "Overbought", color: cfg.pHighCol, linestyle: "dotted", linewidth: 1 } },
      { id: "hline1", value: 30, options: { title: "Oversold", color: cfg.pLowCol, linestyle: "dotted", linewidth: 1 } }
    ],
    lines,
    labels,
    alerts: alertStates(alertConditions, bars, [newLowFlags, lowBreakFlags, newHighFlags, highBreakFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "New Pivot Low Trendline", message: "Alert Fired!" },
  { id: "alert1", title: "Pivot Low Breakout", message: "Alert Fired!" },
  { id: "alert2", title: "New Pivot High Trendline", message: "Alert Fired!" },
  { id: "alert3", title: "Pivot High Breakout", message: "Alert Fired!" }
];
var RsiTrendlinesWithBreakouts = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  drawingKinds
};
export {
  RsiTrendlinesWithBreakouts,
  alertConditions,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};

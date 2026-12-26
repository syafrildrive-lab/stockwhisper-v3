import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/pivot-trendlines-with-breaks.ts
import {
  ta,
  line,
  Series,
  getSourceSeries,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  len: 20,
  pivotType: "Normal",
  repaint: true,
  targets: false,
  bearC: "#FF5252",
  bullC: "#4CAF50",
  extend: "n",
  style: "dot",
  tstyle: "dsh",
  override: false,
  useSrc: true,
  source: "low"
};
var inputConfig = [
  { id: "len", type: "int", title: "Pivot Length", defval: 20, min: 1 },
  {
    id: "pivotType",
    type: "string",
    title: "Pivot Type",
    defval: "Normal",
    options: ["Normal", "Fast"],
    tooltip: "Normal: Uses Pine's built-in pivot system.\n\nFast: Uses a custom pivot system that tracks every reversal."
  },
  {
    id: "repaint",
    type: "bool",
    title: "Repainting",
    defval: true,
    tooltip: "If disabled, it will wait for bar confirmation to avoid printing false alerts."
  },
  { id: "targets", type: "bool", title: "Target Levels", defval: false },
  { id: "bearC", type: "color", title: "Bear Breakout", defval: "#FF5252", group: "Styling" },
  { id: "bullC", type: "color", title: "Bull Breakout", defval: "#4CAF50", group: "Styling" },
  { id: "extend", type: "string", title: "Extend", defval: "n", options: ["n", "r", "l", "b"], group: "Styling" },
  { id: "style", type: "string", title: "Trendline Style", defval: "dot", options: ["dot", "dsh", "sol"], group: "Styling" },
  { id: "tstyle", type: "string", title: "Target Style", defval: "dsh", options: ["dot", "dsh", "sol"], group: "Styling" },
  {
    id: "override",
    type: "bool",
    title: "Override Source",
    defval: false,
    group: "Override",
    tooltip: "Overriding the source will allow the script to create trendlines on any specified source."
  },
  {
    id: "useSrc",
    type: "bool",
    title: "Use Source for Cross Detection",
    defval: true,
    group: "Override",
    tooltip: "Instead of checking if the close value crossed trendline, check for the specified source."
  },
  { id: "source", type: "source", title: "Source", defval: "low", group: "Override" }
];
var plotConfig = [];
var metadata = {
  title: "Pivot Trendlines with Breaks [HG]",
  shortTitle: "Pivot Trendlines with Breaks [HG]",
  overlay: true
};
var MAX_LINES = 500;
var EPS = 1e-10;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !lt(a, b);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !gt(a, b);
var truthy = (x) => !Number.isNaN(x) && x !== 0;
var STYLE = { dot: "dotted", dsh: "dashed", sol: "solid" };
var EXTEND = { n: "none", r: "right", l: "left", b: "both" };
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
  const len = Math.trunc(cfg.len);
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const close = bars.map((b) => b.close);
  const source = A(getSourceSeries(bars, cfg.source));
  const sourceOr = (k) => cfg.override ? source : bars.map((b) => b[k]);
  const strictSrc = cfg.override ? source : null;
  const crossSrc = cfg.override && cfg.useSrc ? source : close;
  const left = cfg.pivotType === "Normal" ? len : 1;
  const fixnan = (v) => {
    let last = NaN;
    return v.map((x) => Number.isNaN(x) ? last : last = x);
  };
  const pl = fixnan(A(ta.pivotlow(Series.fromArray(bars, sourceOr("low")), left, len)));
  const ph = fixnan(A(ta.pivothigh(Series.fromArray(bars, sourceOr("high")), left, len)));
  resetDrawings({ line: MAX_LINES });
  const trendStyle = STYLE[cfg.style];
  const targetStyle = STYLE[cfg.tstyle];
  const extend = EXTEND[cfg.extend];
  const newTrendline = (tl, i, xAxis, offset, strictMode, strictType) => {
    if (gt(strictType, 1) || lt(strictType, 0))
      throw new Error("strictType must be a value of 0 or 1.");
    if (gt(strictType, 0) && strictMode !== true) {
      throw new Error("strictType can't have an assigned value without strictMode being true.");
    }
    if (strictMode === true && offset < 1)
      throw new Error("Offset must be over 0 in order to use strictMode.");
    return {
      tl,
      xAxis,
      offset,
      strictMode,
      strictType,
      slope: NaN,
      x1: i - (xAxis + offset),
      x2: i - offset,
      y1: NaN,
      y2: NaN,
      changeInX: NaN
    };
  };
  const drawLine = (t, i, condition, y1, y2, src) => {
    const { tl } = t;
    const setStart = () => {
      line.set_xy1(tl.startline, t.x1, y1);
      line.set_xy2(tl.startline, t.x2, y2);
      tl.savedSlope = (line.get_y2(tl.startline) - line.get_y1(tl.startline)) / t.xAxis;
      tl.savedY1 = line.get_y1(tl.startline);
      tl.savedY2 = line.get_y2(tl.startline);
    };
    if (condition && t.strictMode !== true)
      setStart();
    if (condition && t.strictMode === true) {
      t.slope = (y2 - y1) / t.xAxis;
      let valid = false;
      const useClose = src === null || Number.isNaN(src[i]);
      for (let k = 0; k <= t.offset; k++) {
        const j = t.offset - k;
        const v = i - j >= 0 ? useClose ? close[i - j] : src[i - j] : NaN;
        const level = y2 + t.slope * k;
        if (t.strictType === 0 ? ge(v, level) : le(v, level)) {
          valid = true;
        } else {
          valid = false;
          break;
        }
      }
      if (valid)
        setStart();
    }
    t.slope = tl.savedSlope;
    t.y1 = tl.savedY1;
    t.y2 = tl.savedY2;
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
    const data = newTrendline(site.tl, i, xAxis, len, true, isPl ? 0 : 1);
    drawLine(data, i, pivotCond, prevPivot, p, strictSrc);
    return data;
  };
  const breakout = (site, t, i, pType) => {
    const { startline, trendline } = t.tl;
    if (truthy(site.y1Change.next(line.get_y1(startline))))
      site.hasCrossed = false;
    drawTrendline(t, i, !site.hasCrossed);
    const confirmed = i < n - 1 || lastBarConfirmedOf(chart);
    const confirmation = !site.hasCrossed && (cfg.repaint ? !site.hasCrossed : confirmed);
    const y2 = line.get_y2(trendline);
    const crossed = eq(pType, pl[i]) ? lt(crossSrc[i], y2) : gt(crossSrc[i], y2);
    if (crossed && confirmation) {
      site.hasCrossed = true;
      line.set_xy2(startline, line.get_x2(trendline), line.get_y2(trendline));
      line.set_xy2(trendline, NaN, NaN);
      line.copy(startline);
    }
    return site.hasCrossed;
  };
  const style = (t, col) => {
    const { startline, trendline } = t.tl;
    line.set_color(startline, col);
    line.set_color(trendline, col);
    line.set_width(startline, 2);
    line.set_width(trendline, 2);
    line.set_style(trendline, trendStyle);
    line.set_extend(trendline, extend);
  };
  const targetStyleOf = (t, col) => {
    const { startline, trendline } = t.tl;
    line.set_style(startline, targetStyle);
    line.set_style(trendline, targetStyle);
    line.set_color(startline, col);
    line.set_color(trendline, col);
  };
  const markers = [];
  const bearFlags = [], bullFlags = [];
  try {
    setDrawingBar(0, n === 1);
    const plSite = pivotSite();
    const phSite = pivotSite();
    const phTarget = new Trendline();
    const plTarget = new Trendline();
    const cuSite = breakoutSite();
    const coSite = breakoutSite();
    const phTargetBreak = breakoutSite();
    const plTargetBreak = breakoutSite();
    let cuPrev = false;
    let coPrev = false;
    const phY1Change = new Change();
    const plY1Change = new Change();
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const plData = pivot(plSite, i, pl[i]);
      const phData = pivot(phSite, i, ph[i]);
      style(plData, cfg.bearC);
      style(phData, cfg.bullC);
      const cu = breakout(cuSite, plData, i, pl[i]);
      const co = breakout(coSite, phData, i, ph[i]);
      const time = bars[i].time;
      bearFlags.push(cu && !cuPrev);
      bullFlags.push(co && !coPrev);
      if (cu && !cuPrev) {
        const price = line.get_y2(plData.tl.startline);
        if (!Number.isNaN(price)) {
          markers.push({
            time,
            position: "atPriceTop",
            price,
            shape: "labelDown",
            color: cfg.bearC,
            text: "Br",
            textColor: "#FFFFFF"
          });
        }
      }
      if (co && !coPrev) {
        const price = line.get_y2(phData.tl.startline);
        if (!Number.isNaN(price)) {
          markers.push({
            time,
            position: "atPriceBottom",
            price,
            shape: "labelUp",
            color: cfg.bullC,
            text: "Br",
            textColor: "#FFFFFF"
          });
        }
      }
      cuPrev = cu;
      coPrev = co;
      const phTargetData = newTrendline(phTarget, i, phData.changeInX, 0, null, NaN);
      const plTargetData = newTrendline(plTarget, i, plData.changeInX, 0, null, NaN);
      const phNew = truthy(phY1Change.next(phData.y1));
      const plNew = truthy(plY1Change.next(plData.y1));
      drawLine(phTargetData, i, phNew && cfg.targets, phData.y2, phData.y2, null);
      drawLine(plTargetData, i, plNew && cfg.targets, plData.y2, plData.y2, null);
      targetStyleOf(plTargetData, cfg.bearC);
      targetStyleOf(phTargetData, cfg.bullC);
      breakout(phTargetBreak, phTargetData, i, ph[i]);
      breakout(plTargetBreak, plTargetData, i, pl[i]);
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
    ...l.style && l.style !== "solid" ? { style: l.style } : {},
    ...l.extend && l.extend !== "none" ? { extend: l.extend } : {}
  }));
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines,
    alerts: alertStates(alertConditions, bars, [bearFlags, bullFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Bearish Breakout", message: "Alert Fired!" },
  { id: "alert1", title: "Bullish Breakout", message: "Alert Fired!" }
];
var PivotTrendlinesWithBreaks = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PivotTrendlinesWithBreaks,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

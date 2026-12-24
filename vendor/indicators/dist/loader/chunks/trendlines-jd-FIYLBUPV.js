import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/trendlines-jd.ts
import {
  ta,
  math,
  line,
  Series,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  len: 30,
  wicks: true,
  dispSelect: true,
  doMono: false,
  limitExtension: 2,
  doAlerts: true,
  limitTrendlineNr: false,
  trendlineNr: 5,
  trendlineCheckNr: 1,
  selectBreaks: true,
  logChart: false
};
var inputConfig = [
  { id: "len", type: "int", title: "loockback length pivots", defval: 30 },
  { id: "wicks", type: "bool", title: "Draw lines from wicks (checked) or real bodies (unchecked)?", defval: true },
  { id: "dispSelect", type: "bool", title: "Display only falling 'high' and rising 'low' trendlines?", defval: true },
  { id: "doMono", type: "bool", title: "checked = monochrome lines, unchecked = direction colored lines?", defval: false },
  { id: "limitExtension", type: "int", title: "Limit extensions of the lines? 0 = infinite, other values x 50 bars", defval: 2, min: 0 },
  { id: "doAlerts", type: "bool", title: "show trendline breaks", defval: true },
  { id: "limitTrendlineNr", type: "bool", title: "limit number of trendlines shown (value in next setting calculates the lookback period)", defval: false },
  { id: "trendlineNr", type: "int", title: "number of trendlines to show (select true above to limit)", defval: 5, min: 1, max: 50 },
  { id: "trendlineCheckNr", type: "int", title: "number of past trendlines to check for breaks", defval: 1, min: 1, max: 50 },
  { id: "selectBreaks", type: "bool", title: "only display 'long' breaks on trendlines connecting 'highs' and 'short' for 'lows'", defval: true },
  { id: "logChart", type: "bool", title: "USING A LOG CHART? MAKE SURE TO CHECK THIS BOX!!", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "High Pivot", color: "#2196F3", lineWidth: 1 },
  { id: "plot1", title: "Low Pivot", color: "#2196F3", lineWidth: 1 }
];
var metadata = {
  title: "Trendlines - JD",
  shortTitle: "Trendlines",
  overlay: true
};
var TEAL = "#00897B";
var LIME = "#00E676";
var FUCHSIA = "#E040FB";
var MAX_LINES = 50;
var ROWS = 42;
var MAX_BARS_BACK = 5e3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const len = Math.trunc(cfg.len);
  const half = Math.trunc(len / 2);
  const checkNr = Math.trunc(cfg.trendlineCheckNr);
  const trendlineNr = Math.trunc(cfg.trendlineNr);
  const log = cfg.logChart;
  const colorRising = cfg.doMono ? TEAL : LIME;
  const colorFalling = cfg.doMono ? TEAL : FUCHSIA;
  const xtend = cfg.limitExtension === 0;
  const unit = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const timeOf = (i) => bars[i].time * unit;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const highPivot = A(ta.pivothigh(new Series(bars, (b) => cfg.wicks ? b.high : Math.max(b.open, b.close)), len, half));
  const lowPivot = A(ta.pivotlow(new Series(bars, (b) => cfg.wicks ? b.low : Math.min(b.open, b.close)), len, half));
  const sheets = [0, 1].map(() => Array.from({ length: ROWS }, () => ({ x: 0, y: 0, slope: 0 })));
  const row = (sheet, index) => sheets[sheet][Math.min(ROWS - 1, index)];
  const addRecord = (sheet, x, y) => {
    sheets[sheet].unshift({ x, y, slope: 0 });
    sheets[sheet].pop();
  };
  const slopeOf = (x1, y1, x2, y2) => log ? (math.log(y2) - math.log(y1)) / (x2 - x1) : (y2 - y1) / (x2 - x1);
  const project = (y, dt, slope) => log ? y * math.exp(dt * slope) : y + dt * slope;
  resetDrawings({ line: MAX_LINES });
  const lookbackLineHigh = varDrawing();
  const trendlineHigh = varDrawing();
  const lookbackLineLow = varDrawing();
  const trendlineLow = varDrawing();
  const newLine = (x1, y1, x2, y2, css, dotted) => line.new(
    x1,
    y1,
    x2,
    y2,
    "bar_time",
    xtend && dotted ? "right" : "none",
    css,
    dotted ? "dotted" : "solid",
    1
  );
  const deleteLine = (l) => {
    if (l)
      line.delete(l);
  };
  const trendlineLowHistory = new Array(n).fill(void 0);
  const deleteOlder = (i, pivotTime, barTime) => {
    const offset = (timeOf(i) - pivotTime) / barTime;
    const k = Number.isNaN(offset) ? 0 : Math.trunc(offset);
    if (k > MAX_BARS_BACK) {
      throw new Error(
        `Error on bar ${i}: The script attempts to reference historical data that is too far from the current bar (${k} bars back). The history-referencing length for the expression must be a value between 0 and ${MAX_BARS_BACK}.`
      );
    }
    deleteLine(k === 0 ? trendlineLow.value : i - k >= 0 ? trendlineLowHistory[i - k] : void 0);
  };
  const lineCross = (i, site, barTime, x, y, slope) => {
    const close = bars[i].close;
    if (site.bar !== i) {
      site.previous = site.value;
      site.bar = i;
    }
    site.value = close;
    const elapsed = timeOf(i) - x;
    const current = project(y, elapsed - 0 * barTime, slope);
    const previous = project(y, elapsed - 1 * barTime, slope);
    return lt(site.previous, previous) && gt(close, current) ? 1 : gt(site.previous, previous) && lt(close, current) ? -1 : 0;
  };
  const highSite = { bar: -1, value: NaN, previous: NaN };
  const lowSite = { bar: -1, value: NaN, previous: NaN };
  const colorHigh = new Array(n).fill(null);
  const colorLow = new Array(n).fill(null);
  const markers = [];
  const barColors = [];
  const breakFlags = [], upFlags = [], downFlags = [];
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const time = timeOf(i);
      const barTime = i > 0 ? time - timeOf(i - 1) : NaN;
      const hp = highPivot[i];
      const lp = lowPivot[i];
      if (!Number.isNaN(hp))
        addRecord(0, timeOf(i - half), hp);
      const phx1 = Math.trunc(row(0, 1).x);
      const phy1 = row(0, 1).y;
      const phx2 = Math.trunc(row(0, 0).x);
      const phy2 = row(0, 0).y;
      const slopeHigh = slopeOf(phx1, phy1, phx2, phy2);
      row(0, 0).slope = slopeHigh;
      if (!Number.isNaN(lp))
        addRecord(1, timeOf(i - half), lp);
      const plx1 = Math.trunc(row(1, 1).x);
      const ply1 = row(1, 1).y;
      const plx2 = Math.trunc(row(1, 0).x);
      const ply2 = row(1, 0).y;
      const slopeLow = slopeOf(plx1, ply1, plx2, ply2);
      row(1, 0).slope = slopeLow;
      const lookbackTime = barTime * (len / 2);
      const phx2Lb = phx2 + lookbackTime;
      const phy2Lb = project(phy2, lookbackTime, slopeHigh);
      const plx2Lb = plx2 + lookbackTime;
      const ply2Lb = project(ply2, lookbackTime, slopeLow);
      const extensionTime = cfg.limitExtension * barTime * 100;
      const phx2Adj = xtend ? phx2 : phx2 + extensionTime;
      const phy2Adj = xtend ? phy2 : project(phy2, extensionTime, slopeHigh);
      const plx2Adj = xtend ? plx2 : plx2 + extensionTime;
      const ply2Adj = xtend ? ply2 : project(ply2, extensionTime, slopeLow);
      const highsFall = lt(slopeHigh * time, 0);
      if (!Number.isNaN(hp)) {
        const css = highsFall ? colorRising : cfg.dispSelect ? null : colorFalling;
        if (css !== null) {
          lookbackLineHigh.value = newLine(phx1, phy1, phx2Lb, phy2Lb, css, false);
          trendlineHigh.value = newLine(phx1, phy1, phx2Adj, phy2Adj, css, true);
        }
      }
      if (cfg.limitTrendlineNr)
        deleteOlder(i, row(0, trendlineNr).x, barTime);
      if (!Number.isNaN(lp)) {
        const css = highsFall ? cfg.dispSelect ? null : colorRising : colorFalling;
        if (css !== null) {
          lookbackLineLow.value = newLine(plx1, ply1, plx2Lb, ply2Lb, css, false);
          trendlineLow.value = newLine(plx1, ply1, plx2Adj, ply2Adj, css, true);
        }
      }
      if (cfg.limitTrendlineNr)
        deleteOlder(i, row(1, trendlineNr).x, barTime);
      trendlineLowHistory[i] = trendlineLow.value;
      let longBreak = false;
      let shortBreak = false;
      for (let k = 0; k <= checkNr; k++) {
        const h = row(0, k);
        const crossHigh = cfg.dispSelect && gt(h.slope * time, 0) ? 0 : lineCross(i, highSite, barTime, Math.trunc(h.x), h.y, h.slope);
        if (crossHigh === 1)
          longBreak = true;
        const l = row(1, k);
        const crossLow = cfg.dispSelect && gt(l.slope * time, 0) ? 0 : lineCross(i, lowSite, barTime, Math.trunc(l.x), l.y, l.slope);
        if (crossLow === 1)
          shortBreak = true;
      }
      colorHigh[i] = highsFall ? colorRising : cfg.dispSelect ? null : colorFalling;
      colorLow[i] = gt(slopeLow * time, 0) ? colorFalling : cfg.dispSelect ? null : colorRising;
      breakFlags.push(longBreak || shortBreak);
      upFlags.push(longBreak);
      downFlags.push(shortBreak);
      if (cfg.doAlerts) {
        const t = bars[i].time;
        const shown = !Number.isNaN(bars[i].close) && bars[i].close !== 0;
        if (longBreak && shown)
          markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: LIME, size: "small" });
        if (shortBreak && shown)
          markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: FUCHSIA, size: "small" });
        if (longBreak || shortBreak)
          barColors.push({ time: t, color: longBreak ? LIME : FUCHSIA });
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const shifted = (values, colors) => bars.map((b, i) => {
    const j = i + half;
    const value = j < n ? values[j] : NaN;
    const css = j < n ? colors[j] : null;
    return { time: b.time, value: Number.isFinite(value) ? value : NaN, color: css ?? "transparent" };
  });
  const finite = (l) => [l.x1, l.y1, l.x2, l.y2].every((v) => !Number.isNaN(v));
  const lines = line.all().filter(finite).map((l) => ({
    time1: l.x1 / unit,
    price1: l.y1,
    time2: l.x2 / unit,
    price2: l.y2,
    color: String(l.color),
    ...l.style === "dotted" ? { style: "dotted" } : {},
    ...l.extend === "right" ? { extend: "right" } : {}
  }));
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: shifted(highPivot, colorHigh), plot1: shifted(lowPivot, colorLow) },
    markers,
    barColors,
    lines,
    alerts: alertStates(alertConditions, bars, [breakFlags, upFlags, downFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "trendline break", message: "trendline break: {{close}}" },
  { id: "alert1", title: "trendline break up", message: "trendline break up: {{close}}" },
  { id: "alert2", title: "trendline break down", message: "trendline break down: {{close}}" }
];
var TrendlinesJd = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendlinesJd,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

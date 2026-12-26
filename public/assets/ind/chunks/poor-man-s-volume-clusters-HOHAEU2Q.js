import {
  otherSymbolChart,
  securityOtherValues
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";

// src/community/poor-man-s-volume-clusters.ts
import {
  ta,
  callsite,
  Series,
  timeframe,
  periodClose,
  line,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  blockSize: 15,
  visualRowWidth: 10,
  showVpoc: true,
  filterSize: 200,
  useCustomVolumeSource: false,
  volumeSourceSymbol: ""
};
var inputConfig = [
  { id: "blockSize", type: "int", title: "Bars in profile block", defval: 15, min: 10, max: 166 },
  { id: "visualRowWidth", type: "float", title: "Visual row width", defval: 10, min: 10 },
  { id: "showVpoc", type: "bool", title: "Show volume point of control", defval: true },
  { id: "filterSize", type: "int", title: "Profile maximum high pass filter size in bars", defval: 200 },
  { id: "useCustomVolumeSource", type: "bool", title: "Use custom volume source", defval: false },
  { id: "volumeSourceSymbol", type: "symbol", title: "Custom volume source symbol", defval: "" }
];
var BOUNDARY_COLOR = "#2196F3";
var PROFILE1_COLOR = "#9C27B0";
var PROFILE2_COLOR = "#00897B";
var VPOC_COLOR = "#FF9800";
var LABEL_TEXT = "#363A45";
var ROWS = 15;
var plotConfig = [
  { id: "plot0", title: "History block high", color: BOUNDARY_COLOR, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "History block low", color: BOUNDARY_COLOR, lineWidth: 1, style: "linebr" },
  ...Array.from({ length: ROWS }, (_, r) => ({
    id: `plot${2 + r}`,
    title: `History 1 row ${r}`,
    color: PROFILE1_COLOR,
    lineWidth: 2,
    style: "linebr"
  })),
  ...Array.from({ length: ROWS }, (_, r) => ({
    id: `plot${2 + ROWS + r}`,
    title: `History 2 row ${r}`,
    color: PROFILE2_COLOR,
    lineWidth: 2,
    style: "linebr"
  }))
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "VPoC", style: "diamond", location: "absolute", color: VPOC_COLOR }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Poor man's volume clusters",
  shortTitle: "PMVolClust",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  if (!cfg.useCustomVolumeSource || cfg.volumeSourceSymbol.trim() === "")
    return [];
  return [{ symbol: cfg.volumeSourceSymbol, timeframe: chartTimeframe([], chart) }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { blockSize: bs, visualRowWidth, showVpoc, filterSize, useCustomVolumeSource, volumeSourceSymbol } = cfg;
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const at = (arr, i) => i >= 0 && i < n ? arr[i] : NaN;
  let volume = bars.map((b) => b.volume ?? NaN);
  if (useCustomVolumeSource && volumeSourceSymbol.trim() !== "") {
    const tf = chartTimeframe(bars, chart);
    const [other] = symbolBarsOf([{ symbol: volumeSourceSymbol, timeframe: tf }], chart);
    volume = securityOtherValues(
      bars,
      other,
      "",
      other.map((b) => b.volume ?? NaN),
      otherSymbolChart(bars, chart),
      { lookahead: true, other: chart?.symbolInfo?.(volumeSourceSymbol) }
    );
  }
  const blockIndex = bars.map((_, i) => Math.floor(i / bs));
  const blockBar = bars.map((_, i) => i % bs);
  const hiSite = callsite.highest();
  const loSite = callsite.lowest();
  const rollingHigh = bars.map((_, i) => hiSite(high[i], blockBar[i] + 1));
  const rollingLow = bars.map((_, i) => loSite(low[i], blockBar[i] + 1));
  const blockHigh = bars.map((_, i) => at(rollingHigh, i - blockBar[i] - 1));
  const blockLow = bars.map((_, i) => at(rollingLow, i - blockBar[i] - 1));
  const rowHeight = bars.map((_, i) => (blockHigh[i] - blockLow[i]) / ROWS);
  const rowLow = (r, i) => blockLow[i] + rowHeight[i] * r;
  const rowHigh = (r, i) => blockLow[i] + rowHeight[i] * (r + 1);
  const rowPrice = Array.from({ length: ROWS }, (_, r) => bars.map((_b, i) => (rowLow(r, i) + rowHigh(r, i)) / 2));
  const rowValue = Array.from({ length: ROWS }, () => new Array(n).fill(NaN));
  const vpocPrice = new Array(n).fill(NaN);
  const highestRow = new Array(n).fill(NaN);
  for (let i = 0; i < n; i++) {
    const j = i - bs;
    const hj = at(high, j);
    const lj = at(low, j);
    const vj = at(volume, j);
    let affected = 0;
    const v = new Array(ROWS).fill(0);
    for (let r = 0; r < ROWS; r++) {
      if (gt(hj, rowLow(r, i)) && lt(lj, rowHigh(r, i))) {
        v[r] = vj;
        affected++;
      }
    }
    for (let r = 0; r < ROWS; r++) {
      let x = v[r] / affected / rowHeight[i];
      if (blockBar[i] !== 0)
        x = x + rowValue[r][i - 1];
      rowValue[r][i] = x;
    }
    if (blockBar[i] === bs - 1) {
      let hv = 0;
      for (let r = 0; r < ROWS; r++) {
        if (lt(hv, rowValue[r][i])) {
          hv = rowValue[r][i];
          vpocPrice[i] = rowPrice[r][i];
        }
      }
      highestRow[i] = hv;
    } else {
      highestRow[i] = at(highestRow, i - 1);
    }
  }
  const highestAvg = A(ta.ema(Series.fromArray(bars, highestRow), filterSize));
  const rowWidth = rowValue.map((vals) => vals.map((x, i) => Math.floor(visualRowWidth * x / at(highestAvg, i - blockBar[i] - 1))));
  const shift = 2 * bs;
  const series = (f, c) => {
    const out = [];
    for (let i = shift; i < n; i++)
      out.push({ time: bars[i - shift].time, value: f(i), color: c });
    return out;
  };
  const plots = {};
  plots.plot0 = series((i) => blockBar[i] !== bs - 1 ? at(blockHigh, i - blockBar[i] - 1) : NaN, BOUNDARY_COLOR);
  plots.plot1 = series((i) => blockBar[i] !== bs - 1 ? at(blockLow, i - blockBar[i] - 1) : NaN, BOUNDARY_COLOR);
  const history = (k, r) => (i) => {
    const hb = (blockIndex[i] + k) % 2 * bs + blockBar[i];
    const price = at(rowPrice[r], i - hb - 1);
    const width = Math.min(28, at(rowWidth[r], i - hb - 1));
    return le(hb, width) ? price : NaN;
  };
  for (let r = 0; r < ROWS; r++)
    plots[`plot${2 + r}`] = series(history(1, r), PROFILE1_COLOR);
  for (let r = 0; r < ROWS; r++)
    plots[`plot${2 + ROWS + r}`] = series(history(2, r), PROFILE2_COLOR);
  const markers = [];
  if (showVpoc) {
    for (let i = shift; i < n; i++) {
      if (Number.isNaN(vpocPrice[i]))
        continue;
      markers.push({
        time: bars[i - shift].time,
        position: "atPriceMiddle",
        price: vpocPrice[i],
        shape: "diamond",
        color: VPOC_COLOR,
        size: "tiny",
        id: "shape0"
      });
    }
  }
  resetDrawings({ line: 50, label: 50 });
  const isMs = n > 0 && bars[0].time >= 1e12;
  const toMs = (t) => isMs ? t : t * 1e3;
  const chartTf = chartTimeframe(bars, chart);
  const tfMs = (timeframe.in_seconds(chartTf) || 0) * 1e3;
  const context = chart && hasCalendar(chart) ? { timeframe: chartTf, timezone: chart.timezone, session: chart.session, regularSession: chart.regularSession, timeUnit: "ms" } : null;
  const timeClose = (back) => {
    const t = toMs(bars[n - 1 - back].time);
    if (context) {
      try {
        const c = periodClose(t, chartTf, context);
        if (!Number.isNaN(c))
          return c;
      } catch {
      }
    }
    return t + tfMs;
  };
  const time = (back) => back >= 0 && back < n ? toMs(bars[n - 1 - back].time) : NaN;
  if (n > 0) {
    const last = n - 1;
    setDrawingBar(last, true);
    const bb = blockBar[last];
    for (let k = 0; k < 3; k++) {
      const startI = bs * k + bb;
      const endI = Math.max(bs * k - (bs - bb) + 1, 0);
      const colorN = (at(blockIndex, last - endI) + 3) % 2;
      const blockColor = colorN === 0 ? PROFILE1_COLOR : colorN === 1 ? PROFILE2_COLOR : "transparent";
      if (Number.isNaN(time(startI)) || !(startI - endI > 5))
        continue;
      const lowLine = line.new(last, high[last], last, high[last], "bar_index", "none", BOUNDARY_COLOR);
      const highLine = line.new(last, low[last], last, low[last], "bar_index", "none", BOUNDARY_COLOR);
      const bHigh = at(rollingHigh, last - endI);
      const bLow = at(rollingLow, last - endI);
      line.set_xloc(lowLine, time(startI), time(endI), "bar_time");
      line.set_y1(lowLine, bLow);
      line.set_y2(lowLine, bLow);
      line.set_xloc(highLine, time(startI), time(endI), "bar_time");
      line.set_y1(highLine, bHigh);
      line.set_y2(highLine, bHigh);
      const rh = (bHigh - bLow) / ROWS;
      const lo = Array.from({ length: ROWS }, (_, r) => bLow + rh * r);
      const hi = Array.from({ length: ROWS }, (_, r) => bLow + rh * (r + 1));
      const value = new Array(ROWS).fill(0);
      const to = endI + 1;
      const step = startI >= to ? -1 : 1;
      for (let b = startI; step < 0 ? b >= to : b <= to; b += step) {
        const j = last - b;
        let affected = 0;
        const bv = new Array(ROWS).fill(0);
        for (let r = 0; r < ROWS; r++) {
          if (lt(at(low, j), hi[r]) && gt(at(high, j), lo[r])) {
            bv[r] = at(volume, j);
            affected++;
          }
        }
        for (let r = 0; r < ROWS; r++)
          value[r] = value[r] + bv[r] / affected / rh;
      }
      const avgI = Math.min(startI + 1 + bs * (k + 2), last);
      const avg = at(highestAvg, last - avgI);
      const price = lo.map((l, r) => (l + hi[r]) / 2);
      const width = value.map((x) => Math.floor(visualRowWidth * x / avg));
      let vpoc = NaN;
      let hv = 0;
      for (let r = 0; r < ROWS; r++) {
        if (lt(hv, value[r])) {
          hv = value[r];
          vpoc = price[r];
        }
      }
      for (let r = 0; r < ROWS; r++) {
        const row = line.new(last, bars[last].close, last, bars[last].close, "bar_index", "none", void 0, void 0, 2);
        const back = Math.max(startI - width[r], 0);
        line.set_xloc(row, time(startI), timeClose(Number.isNaN(back) ? 0 : back), "bar_time");
        line.set_y1(row, price[r]);
        line.set_y2(row, price[r]);
        line.set_color(row, blockColor);
      }
      if (k < 2 && showVpoc) {
        const lab = label.new(last, bars[last].close, "", "bar_index", "price", VPOC_COLOR, "diamond", LABEL_TEXT, "tiny");
        label.set_xloc(lab, time(startI + 1), "bar_time");
        label.set_y(lab, vpoc);
      }
    }
    setDrawingBar(null);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers,
    ...drawingOutputs(bars, isMs ? "ms" : "s")
  };
}
var PoorManSVolumeClusters = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  drawingKinds,
  requiredSymbols
};
export {
  PoorManSVolumeClusters,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols,
  shapeConfig
};

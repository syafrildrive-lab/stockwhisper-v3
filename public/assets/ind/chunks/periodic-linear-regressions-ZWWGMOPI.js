import {
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/periodic-linear-regressions.ts
import {
  array,
  color,
  line,
  resetDrawings,
  setDrawingBar,
  getSourceSeries
} from "oakscriptjs";
var defaultInputs = {
  choice: "Rolling",
  anchor: "Periodic",
  res: "W",
  src: "close",
  mult: 1,
  bands: true,
  col: "#FF5D00",
  bicolor: true,
  colA: "#089981",
  colB: "#F23645",
  grad: true,
  grade: 15,
  showDash: true,
  dashLoc: "Top Right",
  textSize: "Normal"
};
var inputConfig = [
  { id: "choice", type: "string", title: "Method", defval: "Rolling", options: ["Static", "Rolling"] },
  {
    id: "anchor",
    type: "string",
    title: "Anchor Type",
    defval: "Periodic",
    options: ["Periodic", "First Bar"],
    tooltip: "'First Bar' -> Choice: 'Rolling' "
  },
  { id: "res", type: "timeframe", title: "Anchor Period", defval: "W" },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "mult", type: "float", title: "Multiple", defval: 1, step: 0.1, min: 0.1 },
  { id: "bands", type: "bool", title: "Show Extremities", defval: true },
  { id: "col", type: "color", title: "Mono color\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0", defval: "#FF5D00", group: "Color Settings", inline: "1" },
  { id: "bicolor", type: "bool", title: "Bicolor\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0", defval: true, group: "Color Settings", inline: "a" },
  { id: "colA", type: "color", title: "", defval: "#089981", group: "Color Settings", inline: "a" },
  { id: "colB", type: "color", title: "", defval: "#F23645", group: "Color Settings", inline: "a" },
  { id: "grad", type: "bool", title: "Gradient", defval: true, group: "Color Settings", inline: "c" },
  { id: "grade", type: "int", title: "\xA0\xA0\xA0\xA0", defval: 15, min: 0, max: 50, group: "Color Settings", inline: "c" },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: "Dashboard" },
  {
    id: "dashLoc",
    type: "string",
    title: "Location",
    defval: "Top Right",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    group: "Dashboard"
  },
  { id: "textSize", type: "string", title: "Size", defval: "Normal", options: ["Tiny", "Small", "Normal"], group: "Dashboard" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "#FF5D00", lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Plot", color: "#FF5D00", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Plot", color: "#FF5D00", lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Periodic Linear Regressions [LuxAlgo]",
  shortTitle: "LuxAlgo - Periodic Linear Regressions",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { choice, anchor, res, mult, bands, col, bicolor, colA, colB, grad, grade, showDash } = cfg;
  const nBars = bars.length;
  const srcArr = getSourceSeries(bars, cfg.src).toArray().map((v) => v ?? NaN);
  const changes = periodChanges(bars, res, chart);
  resetDrawings({ line: 500 });
  let ln;
  let lnU;
  let lnD;
  const aX = array.new_float();
  const aY = array.new_float();
  let Ex = 0;
  let Ey = 0;
  let Ex2 = 0;
  let Exy = 0;
  let N = 0;
  const yMxArr = new Array(nBars).fill(NaN);
  const posArr = new Array(nBars).fill(NaN);
  const minArr = new Array(nBars).fill(NaN);
  const rArr = new Array(nBars).fill(NaN);
  const getX1 = (l) => l ? line.get_x1(l) : NaN;
  for (let n = 0; n < nBars; n++) {
    setDrawingBar(n, n === nBars - 1);
    const src = srcArr[n];
    const ch = changes[n];
    Ex += n;
    Ey += src;
    Ex2 += Math.pow(n, 2);
    Exy += n * src;
    N += 1;
    array.unshift(aX, n);
    array.unshift(aY, src);
    const cov = array.covariance(aY, aX);
    const r2 = Math.pow(cov / (array.stdev(aY) * array.stdev(aX)), 2);
    const rss = array.variance(aY) - r2 * array.variance(aY);
    const dist = Math.sqrt(rss) * mult;
    const m = (N * Exy - Ex * Ey) / (N * Ex2 - Math.pow(Ex, 2));
    const b = (Ey - m * Ex) / N;
    const yMx = m * n + b;
    if (choice === "Static") {
      const cl = bicolor ? ln && gt(line.get_y2(ln), line.get_y1(ln)) ? colA : colB : col;
      const x1 = getX1(ln);
      if (ln) {
        line.set_xy2(ln, n, yMx);
        line.set_y1(ln, m * x1 + b);
        if (bicolor)
          line.set_color(ln, cl);
      }
      if (bands) {
        if (lnU) {
          line.set_xy2(lnU, n, yMx + dist);
          line.set_y1(lnU, m * x1 + b + dist);
          line.set_color(lnU, cl);
        }
        if (lnD) {
          line.set_xy2(lnD, n, yMx - dist);
          line.set_y1(lnD, m * x1 + b - dist);
          line.set_color(lnD, cl);
        }
      }
    }
    if (ch) {
      if (anchor === "Periodic" || choice === "Static") {
        Ex = 0;
        Ey = 0;
        Ex2 = 0;
        Exy = 0;
        array.clear(aX);
        array.clear(aY);
      }
      N = 0;
      if (choice === "Static") {
        ln = line.new(n, src, n, src, "bar_index", "none", col);
        if (bands) {
          lnU = line.new(n, src + dist, n, src + dist, "bar_index", "none", col);
          lnD = line.new(n, src - dist, n, src - dist, "bar_index", "none", col);
        }
      }
    }
    rArr[n] = cov / (array.stdev(aX) * array.stdev(aY));
    if (choice === "Rolling") {
      yMxArr[n] = yMx;
      if (bands) {
        posArr[n] = yMx + dist;
        minArr[n] = yMx - dist;
      }
    }
  }
  setDrawingBar(null);
  const rolling = bicolor && choice === "Rolling";
  const num = (v) => Number.isFinite(v) ? v : NaN;
  const gradient = rArr.map((R) => color.from_gradient(R, -1, 1, colB, colA));
  const topColor = gradient.map((c) => grad ? String(color.new(c, 100)) : null);
  const bottomColor = gradient.map((c) => grad ? String(color.new(c, 100 - grade)) : null);
  const tables = [];
  if (nBars > 0) {
    const textSize = cfg.textSize.toLowerCase();
    tables.push({
      position: cfg.dashLoc.toLowerCase().replace(" ", "_"),
      columns: 2,
      rows: 3,
      bgColor: "#1e222d",
      borderColor: "#373a46",
      borderWidth: 1,
      frameColor: "#373a46",
      frameWidth: 1,
      cells: showDash ? [
        { column: 0, row: 0, text: "HTF", textColor: "#FFFFFF", textSize },
        { column: 1, row: 0, text: res, textColor: "#FFFFFF", textSize }
      ] : []
    });
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((bar, i) => ({
        time: bar.time,
        value: num(yMxArr[i]),
        color: rolling ? String(gradient[i]) : col
      })),
      plot1: bars.map((bar, i) => ({ time: bar.time, value: num(minArr[i]), color: rolling ? "transparent" : col })),
      plot2: bars.map((bar, i) => ({ time: bar.time, value: num(posArr[i]), color: rolling ? "transparent" : col }))
    },
    fills: [
      // fill(m, t, yMx, yMx_pos, top colour, bottom colour)
      { plot1: "plot0", plot2: "plot2", gradient: { topValue: yMxArr, bottomValue: posArr, topColor, bottomColor } },
      // fill(m, b, yMx, yMx_min, top colour, bottom colour)
      { plot1: "plot0", plot2: "plot1", gradient: { topValue: yMxArr, bottomValue: minArr, topColor, bottomColor } }
    ],
    lines: line.all().map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color)
    })),
    tables
  };
}
var PeriodicLinearRegressions = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PeriodicLinearRegressions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/high-volume-points.ts
import {
  ta,
  str,
  math,
  color,
  Series,
  line,
  label,
  polyline,
  chartPoint,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  step: 1,
  filterVol: 2,
  leftBars: 15,
  rightBars: 15,
  showLvl: true,
  upperCol: "#fda05e",
  lowerCol: "#2fd68e"
};
var inputConfig = [
  { id: "step", type: "float", title: "Diameter Of Circles", defval: 1, step: 0.1, group: "Settings" },
  { id: "filterVol", type: "float", title: "Filter Points by Volume", defval: 2, step: 0.1, min: 0, max: 6, group: "Settings" },
  { id: "leftBars", type: "int", title: "Left Bars", defval: 15, group: "Points" },
  { id: "rightBars", type: "int", title: "Right Bars", defval: 15, group: "Points" },
  { id: "showLvl", type: "bool", title: "Show Levels", defval: true, group: "Visual" },
  { id: "upperCol", type: "color", title: "", defval: "#fda05e", inline: "1" },
  { id: "lowerCol", type: "color", title: "", defval: "#2fd68e", inline: "1" }
];
var plotConfig = [];
var metadata = {
  title: "High Volume Points [BigBeluga]",
  shortTitle: "High Volume Points [BigBeluga]",
  overlay: true
};
var MAX_POLYLINES = 100;
var MAX_LINES = 17;
var MAX_LABELS = 500;
var X_SCALE = 2;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fg = foregroundColorOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const rightBars = cfg.rightBars;
  const upperCol = cfg.upperCol;
  const lowerCol = cfg.lowerCol;
  const yScale = ta.atr(bars, 500).toArray().map((v) => 0.5 * (v ?? NaN));
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), cfg.leftBars, rightBars).toArray().map((v) => v ?? NaN);
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), cfg.leftBars, rightBars).toArray().map((v) => v ?? NaN);
  const volumeSum = math.sum(new Series(bars, (b) => b.volume ?? NaN), cfg.leftBars * 2);
  const vol = volumeSum.toArray().map((v) => v ?? NaN);
  const refVol = ta.percentile_nearest_rank(volumeSum, 1e3, 95).toArray().map((v) => v ?? NaN);
  const normVol = vol.map((v, i) => v / refVol[i] * 5);
  resetDrawings({ polyline: MAX_POLYLINES, line: MAX_LINES, label: MAX_LABELS });
  const levels = [];
  const drawCircle = (i, up, multX, multY) => {
    const p = bars[i - rightBars];
    const source = up ? p.high : p.low;
    const c = up ? upperCol : lowerCol;
    const points = [];
    let angle = 0;
    for (let k = 1; k <= 11; k++) {
      const xValue = math.round(X_SCALE * multX * Math.sin(angle)) + i - rightBars;
      const yValue = yScale[i] * multY * Math.cos(angle) + source;
      angle = angle + Math.PI / 5;
      points.push(chartPoint.from_index(xValue, yValue));
    }
    polyline.new(points, false, false, "bar_index", c, String(color.new(c, 90)), "solid", 1);
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const confirmed = i < n - 1 || lastConfirmed;
    let width1 = 0;
    let width2 = 0;
    if (n - 1 - i < 300) {
      for (let k = 0; k <= 10; k++) {
        const condition = !isNaN(ph[i]) && gt(normVol[i], k) && gt(normVol[i], cfg.filterVol);
        if (condition && confirmed) {
          drawCircle(i, true, math.round(k * cfg.step), math.round(k * cfg.step));
          width1 = width1 + 1;
        }
      }
      if (!isNaN(ph[i]) && gt(normVol[i], cfg.filterVol) && confirmed) {
        const x = i - rightBars;
        const src = bars[x].high;
        levels.push(line.new(x, src, x, src, "bar_index", "none", upperCol, "solid", math.round(width1 / 3)));
        label.new(x, src, "", "bar_index", "price", String(color.new(upperCol, 30)), "circle", fg, "tiny");
        label.new(x, src, str.tostring(vol[i], "volume"), "bar_index", "price", "transparent", "label_down", fg);
      }
      for (let k = 10; k >= 0; k--) {
        const condition = !isNaN(pl[i]) && gt(normVol[i], k) && gt(normVol[i], cfg.filterVol);
        if (condition && gt(normVol[i], cfg.filterVol) && confirmed) {
          drawCircle(i, false, math.round(k * cfg.step), math.round(k * cfg.step));
          width2 = width2 + 1;
        }
      }
      if (!isNaN(pl[i]) && gt(normVol[i], cfg.filterVol) && confirmed) {
        const x = i - rightBars;
        const src = bars[x].low;
        levels.push(line.new(x, src, x, src, "bar_index", "none", lowerCol, "solid", math.round(width2 / 3)));
        label.new(x, src, "", "bar_index", "price", String(color.new(lowerCol, 30)), "circle", fg, "tiny");
        label.new(x, src, str.tostring(vol[i], "volume"), "bar_index", "price", "transparent", "label_up", fg);
      }
    }
    const qty = levels.length;
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    for (let lineNo = 0; lineNo <= qty - 1; lineNo++) {
      if (lineNo < levels.length) {
        const current = levels[lineNo];
        const level = line.get_price(current, i);
        const s1 = math.sign(prevClose - level);
        const s2 = math.sign(b.close - level);
        const crossed = !isNaN(s1) && !isNaN(s2) && s1 !== s2;
        if (crossed) {
          line.set_style(current, "dotted");
          levels.splice(lineNo, 1);
        } else {
          line.set_x2(current, i);
        }
      }
    }
    if (!cfg.showLvl) {
      for (const l of line.all())
        line.delete(l);
    }
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: drawn.lines ?? [],
    labels: drawn.labels ?? [],
    polylines: drawn.polylines ?? []
  };
}
var HighVolumePoints = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  HighVolumePoints,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

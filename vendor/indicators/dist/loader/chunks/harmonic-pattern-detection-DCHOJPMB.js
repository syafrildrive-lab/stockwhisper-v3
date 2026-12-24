import {
  alertStates,
  crossedOver,
  crossedUnder
} from "./chunk-JJ5JHFUC.js";

// src/community/harmonic-pattern-detection.ts
import { str, color } from "oakscriptjs";
var defaultInputs = {
  precision: 0.01,
  bullish: "#0cb51a",
  bearish: "#ff1100",
  x: 0,
  a: 0,
  b: 0,
  c: 0,
  d: 0
};
var inputConfig = [
  { id: "precision", type: "float", title: "XA Precision", defval: 0.01, step: 0.01, group: "Precision" },
  { id: "bullish", type: "color", title: "Bullish", defval: "#0cb51a", group: "style" },
  { id: "bearish", type: "color", title: "Bullish", defval: "#ff1100", group: "style" },
  { id: "x", type: "time", title: "X", defval: 0, group: "Anchor Points" },
  { id: "a", type: "time", title: "A", defval: 0, group: "Anchor Points" },
  { id: "b", type: "time", title: "B", defval: 0, group: "Anchor Points" },
  { id: "c", type: "time", title: "C", defval: 0, group: "Anchor Points" },
  { id: "d", type: "time", title: "D", defval: 0, group: "Anchor Points" }
];
var plotConfig = [
  { id: "plot0", title: "Upper PRZ", color: "transparent", lineWidth: 1 },
  { id: "plot1", title: "Lower PRZ", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Harmonic Pattern Detection [LuxAlgo]",
  shortTitle: "Harmonic Pattern Detection [LuxAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var AB_TOOLTIP = "\u{1F987} 0.382-0.5 \n\u{1F4CF} \u2248 0.618 \n\u{1F98B} \u2248 0.786 \n\u{1F980} 0.382-0.618";
var BC_TOOLTIP = "\u{1F987} 0.382-0.886 \n\u{1F4CF} 0.382-0.886 \n\u{1F98B} 0.382-0.886 \n\u{1F980} 0.382-0.886";
var CD_TOOLTIP = "\u{1F987} 1.618-2.618 \n\u{1F4CF} 1.130-1.618 \n\u{1F98B} 1.618-2.240 \n\u{1F980} 2.618-3.618";
var PATTERNS = ["\u{1F987} Bat", "\u{1F4CF} Gartley", "\u{1F98B} Butterfly", "\u{1F980} Crab"];
var CELL_TEXT = "#363A45";
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { x, a, b, c, d, precision } = cfg;
  const tMs = (i) => bars[i].time * 1e3;
  const drawnTime = (tm) => {
    if (n === 0 || tm > tMs(n - 1))
      return tm / 1e3;
    let lo = 0;
    let hi = n - 1;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (tMs(mid) >= tm)
        hi = mid;
      else
        lo = mid + 1;
    }
    return bars[lo].time;
  };
  const lines = [];
  const labels = [];
  const boxes = [];
  const cells = [];
  const setCell = (cell) => {
    const k = cells.findIndex((e) => e.column === cell.column && e.row === cell.row);
    if (k >= 0)
      cells[k] = cell;
    else
      cells.push(cell);
  };
  const newLine = (t1, y1, t2, y2, css, thick) => {
    if (isNaN(y1) || isNaN(y2))
      return;
    lines.push({
      time1: drawnTime(t1),
      price1: y1,
      time2: drawnTime(t2),
      price2: y2,
      color: css,
      ...thick ? { width: 2 } : { style: "dotted" }
    });
  };
  const newLabel = (tm, y, text, css, style, tooltip) => {
    if (isNaN(y))
      return;
    labels.push({
      time: drawnTime(tm),
      price: y,
      text,
      color: css,
      style,
      textColor: String(color.white),
      size: "small",
      ...tooltip ? { tooltip } : {}
    });
  };
  const avg = (p, q) => (p + q) / 2;
  let xy = NaN;
  let ay = NaN;
  let by = NaN;
  let cy = NaN;
  let upperPrz = NaN;
  let lowerPrz = NaN;
  let dy = NaN;
  const last = Math.max(x, a, b, c);
  const plot0 = [];
  const plot1 = [];
  const closes = [];
  const dys = [];
  for (let i = 0; i < n; i++) {
    const time = tMs(i);
    const close = bars[i].close;
    if (time === x)
      xy = close;
    if (time === a)
      ay = close;
    if (time === b)
      by = close;
    if (time === c)
      cy = close;
    const project = (fib) => ay + fib * (xy - ay);
    const dist = (fib) => Math.abs(project(fib) - cy) / Math.abs(cy - by);
    const ab = Math.abs(ay - by) / Math.abs(ay - xy);
    const bc = Math.abs(cy - by) / Math.abs(ay - by);
    if (time === last) {
      const bear = gt(xy, ay);
      const css = bear ? cfg.bearish : cfg.bullish;
      const high = bear ? "label_down" : "label_up";
      const low = bear ? "label_up" : "label_down";
      newLine(x, xy, a, ay, css, true);
      newLine(a, ay, b, by, css, true);
      newLine(b, by, c, cy, css, true);
      newLine(x, xy, b, by, css, false);
      newLine(x, xy, b, by, css, false);
      newLine(a, ay, c, cy, css, false);
      newLabel(x, xy, "X", css, high);
      newLabel(a, ay, "A", css, low);
      newLabel(b, by, "B", css, high);
      newLabel(c, cy, "C", css, low);
      newLabel(Math.trunc(avg(x, b)), avg(xy, by), str.tostring(ab, "#.###"), css, "label_center", AB_TOOLTIP);
      newLabel(Math.trunc(avg(a, c)), avg(ay, cy), str.tostring(bc, "#.###"), css, "label_center", BC_TOOLTIP);
      PATTERNS.forEach((text, row) => setCell({
        column: 0,
        row,
        text,
        textColor: String(color.white),
        textHAlign: "left",
        textSize: "auto"
      }));
      const bcOk = gt(bc, 0.382) && lt(bc, 0.886);
      let found = -1;
      let fib = 0.886;
      if (gt(ab, 0.382) && lt(ab, 0.5) && bcOk && gt(dist(0.886), 1.618) && lt(dist(0.886), 2.618)) {
        found = 0;
      } else if (gt(ab, 0.618 - precision) && lt(ab, 0.618 + precision) && bcOk && gt(dist(0.786), 1.13) && lt(dist(0.786), 1.618)) {
        found = 1;
        fib = 0.786;
      } else if (gt(ab, 0.786 - precision) && lt(ab, 0.786 + precision) && bcOk && gt(dist(1.27), 1.618) && lt(dist(1.27), 2.24)) {
        found = 2;
        fib = 1.27;
      } else if (gt(ab, 0.382) && lt(ab, 0.618) && bcOk && gt(dist(1.618), 2.224) && lt(dist(1.618), 3.618)) {
        found = 3;
        fib = 1.618;
      }
      for (let row = 0; row < 4; row++)
        setCell({ column: 1, row, text: row === found ? "\u2714\uFE0F" : "\u274C", textColor: CELL_TEXT, textSize: "auto" });
      dy = project(fib);
      const cd = Math.abs(dy - cy) / Math.abs(cy - by);
      newLine(c, cy, d, dy, css, true);
      newLine(b, by, d, dy, css, false);
      newLabel(d, dy, "D", css, high);
      newLabel(Math.trunc(avg(d, b)), avg(dy, by), str.tostring(cd, "#.###"), css, "label_center", CD_TOOLTIP);
      upperPrz = dy + 0.382 * Math.abs(dy - xy);
      lowerPrz = dy - 0.382 * Math.abs(dy - xy);
      if (!isNaN(upperPrz) && !isNaN(lowerPrz)) {
        boxes.push({
          time1: drawnTime(x),
          price1: upperPrz,
          time2: drawnTime(d),
          price2: lowerPrz,
          borderColor: "transparent",
          bgColor: String(color.new(css, 80)),
          extend: "both"
        });
      }
      newLine(x, xy, d, dy, css, false);
    }
    plot0.push({ time: bars[i].time, value: upperPrz, color: "transparent" });
    plot1.push({ time: bars[i].time, value: lowerPrz, color: "transparent" });
    closes.push(close);
    dys.push(dy);
  }
  const tables = [{ position: "top_right", columns: 2, rows: 4, bgColor: String(color.gray), cells }];
  const overLower = crossedOver(closes, plot1.map((p) => p.value));
  const underUpper = crossedUnder(closes, plot0.map((p) => p.value));
  const enterPrz = overLower.map((v, i) => v || underUpper[i]);
  const overD = crossedOver(closes, dys);
  const underD = crossedUnder(closes, dys);
  const crossD = overD.map((v, i) => v || underD[i]);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    lines,
    labels,
    boxes,
    tables,
    alerts: alertStates(alertConditions, bars, [enterPrz, crossD])
  };
}
var alertConditions = [
  { id: "alert0", title: "Price Enter PRZ", message: "Price entered the PRZ" },
  { id: "alert1", title: "Price Cross D", message: "Price crossed point D" }
];
var HarmonicPatternDetection = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  HarmonicPatternDetection,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

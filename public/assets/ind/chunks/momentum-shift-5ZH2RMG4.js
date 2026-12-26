import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/momentum-shift.ts
import { ta, color, Series } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  smooth: 50,
  multDist: 1,
  colU: "#3AD79B",
  colD: "#FB6B2E"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 50, group: "Momentum", inline: "mom" },
  { id: "smooth", type: "int", title: "Smooth", defval: 50, group: "Momentum", inline: "mom" },
  { id: "multDist", type: "float", title: "Shift Zone Size", defval: 1, step: 0.1 },
  { id: "colU", type: "color", title: "", defval: "#3AD79B", inline: "ccc" },
  { id: "colD", type: "color", title: "", defval: "#FB6B2E", inline: "ccc" }
];
var plotConfig = [
  { id: "plot0", title: "Momentum", color: "#DBDBDB", lineWidth: 1 },
  { id: "plot1", title: "Zero", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Momentum Shift [Bigbeluga]",
  shortTitle: "Momentum Shift [Bigbeluga]",
  overlay: false
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { colU, colD } = cfg;
  const length = Math.trunc(cfg.length);
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const change = Series.fromArray(bars, bars.map((b, i) => i >= length && length >= 0 ? b.close - bars[i - length].close : NaN));
  const momSeries = ta.hma(change, cfg.smooth);
  const mom = A(momSeries);
  const high_ = A(ta.highest(momSeries, 150));
  const low_ = A(ta.lowest(momSeries, 150));
  const mom2 = Series.fromArray(bars, mom.map((_, i) => i >= 2 ? mom[i - 2] : NaN));
  const rising = ta.crossover(momSeries, mom2).toArray();
  const falling = ta.crossunder(momSeries, mom2).toArray();
  const range = new Series(bars, (b) => b.high - b.low);
  const dist = A(ta.sma(range, 100)).map((v) => v * cfg.multDist);
  const lines = [];
  const labels = [];
  const fills = [];
  const limit = (list, drop) => {
    if (list.length <= MAX_OBJECTS + 5)
      return;
    for (const o of list.splice(0, list.length - MAX_OBJECTS))
      drop(o);
  };
  const newLine = (x1, y, x2, c) => {
    const o = { x1, x2, y, color: c, deleted: false };
    lines.push(o);
    limit(lines, (l) => {
      l.deleted = true;
    });
    return o;
  };
  const deleteLine = (l) => {
    if (!l || l.deleted)
      return;
    l.deleted = true;
    lines.splice(lines.indexOf(l), 1);
    for (let k = fills.length - 1; k >= 0; k--) {
      if (fills[k].line1 === l || fills[k].line2 === l)
        fills.splice(k, 1);
    }
  };
  const newLabel = (x, y, text, textColor, style, overlay) => {
    const o = { x, y, text, textColor, style, overlay, deleted: false };
    labels.push(o);
    limit(labels, (l) => {
      l.deleted = true;
    });
    return o;
  };
  const deleteLabel = (l) => {
    if (!l || l.deleted)
      return;
    l.deleted = true;
    labels.splice(labels.indexOf(l), 1);
  };
  const newFill = (line1, line2, c) => {
    if (!line1 || !line2 || line1.deleted || line2.deleted)
      return;
    const has = (f, l) => f.line1 === l || f.line2 === l;
    const old = fills.find((f) => has(f, line1) && has(f, line2));
    if (old) {
      old.color = c;
      return;
    }
    if (line1 === line2)
      return;
    fills.push({ line1, line2, color: c });
    limit(fills, () => void 0);
  };
  let linesUp = [];
  let linesDn = [];
  const numbered = [];
  const sites = { up: { now: null, before: null }, dn: { now: null, before: null } };
  const drawLbl = (site, x, y, text, c) => {
    site.now = newLabel(x, y, text, c, "label_right", true);
    deleteLabel(site.before);
    numbered.push(site.now);
  };
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    sites.up.before = sites.up.now;
    sites.dn.before = sites.dn.now;
    if (rising[i]) {
      newLabel(i, b.low, "\u25B2", String(color.new(colU, 50)), "label_up", true);
      if (lt(mom[i], 0)) {
        newLabel(i, mom[i], "\u25B2", colU, "label_up", false);
        newLabel(i, b.low, "\u25B3", colU, "label_up", true);
      }
      for (const l of linesDn)
        deleteLine(l);
      linesDn = [];
      for (let k = 0; k <= 5; k++) {
        const y = b.high + dist[i] * k;
        const c = String(color.new(colU, 60 - 10 * k));
        linesUp.push(newLine(i + k * 3, y, i + 15 + k * 3, c));
        if (k > 0)
          drawLbl(sites.up, i + k * 3, y, String(k), c);
      }
    }
    if (falling[i]) {
      newLabel(i, b.high, "\u25BC", String(color.new(colD, 50)), "label_down", true);
      if (gt(mom[i], 0)) {
        newLabel(i, mom[i], "\u25BC", colD, "label_down", false);
        newLabel(i, b.high, "\u25BD", colD, "label_down", true);
      }
      for (const l of linesUp)
        deleteLine(l);
      linesUp = [];
      for (let k = 0; k <= 5; k++) {
        const y = b.low - dist[i] * k;
        const c = String(color.new(colD, 60 - 10 * k));
        linesDn.push(newLine(i + k * 3, y, i + 15 + k * 3, c));
        if (k > 0)
          drawLbl(sites.dn, i + k * 3, y, String(k), c);
      }
    }
    const manage = (arr, col, reached) => {
      for (let k = 0; k < arr.length; k++) {
        const line = arr[k];
        const next = arr[k < arr.length - 1 ? k + 1 : k];
        if (line && !line.deleted)
          line.x2 = i + 5 + k * 3;
        newFill(line, next, String(color.new(col, 90 - k * 5)));
        if (line && !line.deleted && reached(line.y)) {
          line.x2 = i;
          arr[k] = null;
        }
      }
    };
    manage(linesUp, colU, (y) => ge(b.high, y));
    manage(linesDn, colD, (y) => le(b.low, y));
    if (numbered.length > 5)
      deleteLabel(numbered.shift());
  }
  const fg = foregroundColorOf(chart);
  const plot0 = bars.map((b, i) => ({ time: b.time, value: mom[i], color: fg }));
  const plot1 = bars.map((b) => ({ time: b.time, value: 0 }));
  const colorM = mom.map((m, i) => {
    if (isNaN(m) || isNaN(low_[i]) || isNaN(high_[i]))
      return null;
    return String(color.from_gradient(m, low_[i], high_[i], colD, colU));
  });
  const none = mom.map(() => null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lineData = (l) => ({
    time1: T(l.x1),
    price1: l.y,
    time2: T(l.x2),
    price2: l.y,
    color: l.color,
    forceOverlay: true
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    hlines: [{ value: 0, options: { color: "#787B86", linestyle: "dashed" } }],
    // fill(pm, p0, high_, low_, mom > 0 ? colorM : na, na), then fill(pm, p0, high_, low_, na, mom < 0 ? colorM : na)
    fills: [
      { plot1: "plot0", plot2: "plot1", gradient: {
        topValue: high_.slice(),
        bottomValue: low_.slice(),
        topColor: mom.map((m, i) => gt(m, 0) ? colorM[i] : null),
        bottomColor: none
      } },
      { plot1: "plot0", plot2: "plot1", gradient: {
        topValue: high_.slice(),
        bottomValue: low_.slice(),
        topColor: none,
        bottomColor: mom.map((m, i) => lt(m, 0) ? colorM[i] : null)
      } }
    ],
    // an object with an na coordinate is not drawn
    lines: lines.filter((l) => !isNaN(l.y)).map(lineData),
    linefills: fills.filter((f) => !f.line1.deleted && !f.line2.deleted && !isNaN(f.line1.y) && !isNaN(f.line2.y)).map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: f.color })),
    labels: labels.filter((l) => !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      color: "transparent",
      textColor: l.textColor,
      style: l.style,
      ...l.overlay ? { forceOverlay: true } : {}
    }))
  };
}
var MomentumShift = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MomentumShift,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

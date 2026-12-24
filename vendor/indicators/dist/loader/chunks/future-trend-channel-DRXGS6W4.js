import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/future-trend-channel.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  line,
  label,
  linefill,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 100,
  multi: 3,
  extend: 50,
  colorUp: "#16d897",
  colorDn: "#da853f"
};
var inputConfig = [
  { id: "length", type: "int", title: "Trend Length", defval: 100 },
  { id: "multi", type: "float", title: "Channel Width", defval: 3, step: 0.1 },
  { id: "extend", type: "int", title: "Index of future price", defval: 50 },
  { id: "colorUp", type: "color", title: "Up", defval: "#16d897", inline: "Colors" },
  { id: "colorDn", type: "color", title: "Dn", defval: "#da853f", inline: "Colors" }
];
var plotConfig = [];
var metadata = {
  title: "Future Trend Channel [ChartPrime]",
  shortTitle: "Future Trend Channel [ChartPrime]",
  overlay: true
};
var MAX_LINES = 500;
var MAX_LABELS = 50;
var LABEL_TEXT = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var colorKey = (c) => String(color.new(c, 0));
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fg = foregroundColorOf(chart);
  const close = new Series(bars, (b) => b.close);
  const atr = ta.highest(ta.atr(bars, 200), 100).toArray().map((v) => v ?? NaN);
  const sma = ta.sma(close, cfg.length);
  const upper = sma.add(Series.fromArray(bars, atr));
  const lower = sma.sub(Series.fromArray(bars, atr));
  const signalUp = ta.crossover(close, upper).toArray();
  const signalDn = ta.crossunder(close, lower).toArray();
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS });
  const labelUp = varDrawing();
  const labelDn = varDrawing();
  const labelM = varDrawing();
  const c1 = {};
  const c2 = {};
  const smaUp = [callsite.sma(), callsite.sma(), callsite.sma()];
  const smaDn = [callsite.sma(), callsite.sma(), callsite.sma()];
  const lineColor = [cfg.colorUp, cfg.colorDn];
  const upKey = colorKey(cfg.colorUp);
  const yOf = (l, end) => l ? end === 1 ? line.get_y1(l) : line.get_y2(l) : NaN;
  const futurePrice = (ch, index) => {
    const m = ch.mid;
    const x1 = m ? line.get_x1(m) : NaN;
    const x2 = m ? line.get_x2(m) : NaN;
    const y1 = yOf(m, 1);
    const y2 = yOf(m, 2);
    const slope = (y2 - y1) / (x2 - x1);
    const price = y1 + slope * (index - x1);
    const style = gt(y1, y2) ? "label_lower_left" : "label_upper_left";
    return label.new(
      index,
      price,
      str.tostring(price, "Future Price: \n #.#"),
      "bar_index",
      "price",
      String(color.new(fg, 80)),
      style,
      fg
    );
  };
  const colorLines = (ch, col, lab, k) => {
    const y1 = yOf(ch.mid, 1);
    const y2 = yOf(ch.mid, 2);
    const isUp = colorKey(col) === upKey;
    const set = (c, style) => {
      for (const l of [ch.mid, ch.low, ch.top]) {
        if (!l)
          continue;
        line.set_color(l, c);
        line.set_style(l, style);
      }
    };
    if (isUp ? le(y1, y2) : ge(y1, y2)) {
      lineColor[k] = col;
      set(col, "solid");
      if (lab)
        label.set_color(lab, col);
    }
    if (isUp ? ge(y1, y2) : le(y1, y2)) {
      lineColor[k] = fg;
      set(fg, "dashed");
      if (lab)
        label.set_color(lab, String(color.new(fg, 100)));
    }
    if (lab)
      label.set_size(lab, "tiny");
    if (ch.low && ch.top)
      linefill.new(ch.low, ch.top, String(color.new(lineColor[k], 90)));
  };
  let trend = false;
  let prevTrend = false;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    prevTrend = trend;
    if (signalUp[i])
      trend = true;
    if (signalDn[i])
      trend = false;
    const b = bars[i];
    const src = (b.high + b.low) / 2;
    const lowSrc = src - atr[i] * cfg.multi;
    const highSrc = src + atr[i] * cfg.multi;
    const turnUp = trend && !prevTrend;
    const turnDn = !trend && prevTrend;
    if (turnUp) {
      labelUp.value = label.new(i, lowSrc, "", "bar_index", "price", void 0, "diamond", LABEL_TEXT);
      c1.mid = line.new(i, src, i, src);
      c1.top = line.new(i, highSrc, i, highSrc);
      c1.low = line.new(i, lowSrc, i, lowSrc);
      if (c2.mid)
        line.set_xy2(c2.mid, i, src);
      if (c2.top)
        line.set_xy2(c2.top, i, highSrc);
      if (c2.low)
        line.set_xy2(c2.low, i, lowSrc);
    }
    if (turnDn) {
      labelDn.value = label.new(i, highSrc, "", "bar_index", "price", void 0, "diamond", LABEL_TEXT);
      c2.mid = line.new(i, src, i + 2, src);
      c2.top = line.new(i, highSrc, i, highSrc);
      c2.low = line.new(i, lowSrc, i, lowSrc);
      if (c1.mid)
        line.set_xy2(c1.mid, i, src);
      if (c1.top)
        line.set_xy2(c1.top, i, highSrc);
      if (c1.low)
        line.set_xy2(c1.low, i, lowSrc);
    }
    const [cur, other, sites] = trend ? [c1, c2, smaUp] : [c2, c1, smaDn];
    if (labelM.value)
      label.delete(labelM.value);
    for (const l of [other.mid, other.top, other.low])
      if (l)
        line.set_extend(l, "none");
    for (const l of [cur.mid, cur.top, cur.low])
      if (l)
        line.set_extend(l, "right");
    const mid = sites[0](i, src, 20);
    const top = sites[1](i, highSrc, 20);
    const low = sites[2](i, lowSrc, 20);
    if (cur.mid)
      line.set_xy2(cur.mid, i, mid);
    if (cur.top)
      line.set_xy2(cur.top, i, top);
    if (cur.low)
      line.set_xy2(cur.low, i, low);
    labelM.value = futurePrice(cur, i + cfg.extend);
    colorLines(c1, cfg.colorUp, labelUp.value, 0);
    colorLines(c2, cfg.colorDn, labelDn.value, 1);
    if (turnUp) {
      c2.mid = void 0;
      c2.top = void 0;
      c2.low = void 0;
    }
    if (turnDn) {
      c1.mid = void 0;
      c1.top = void 0;
      c1.low = void 0;
    }
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    linefills: out.linefills ?? []
  };
}
var FutureTrendChannel = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FutureTrendChannel,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

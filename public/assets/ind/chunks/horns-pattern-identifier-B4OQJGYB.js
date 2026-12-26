// src/community/horns-pattern-identifier.ts
import {
  ta,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs,
  Series
} from "oakscriptjs";
var defaultInputs = {
  threshold: 0.05,
  bull_css: "#0cb51a",
  bear_css: "#ff1100"
};
var inputConfig = [
  { id: "threshold", type: "float", title: "threshold", defval: 0.05, min: 0, step: 0.01 },
  { id: "bull_css", type: "color", title: "Bullish Horn Levels", defval: "#0cb51a", group: "Style" },
  { id: "bear_css", type: "color", title: "Bearish Horn Levels", defval: "#ff1100", group: "Style" }
];
var plotConfig = [];
var BUY = "#0cb51a";
var SELL = "#ff1100";
var WHITE = "#FFFFFF";
var shapeConfig = [
  {
    id: "shape0",
    kind: "shape",
    title: "Buy Label",
    style: "labelup",
    location: "absolute",
    color: BUY,
    text: "B",
    textcolor: WHITE,
    size: "tiny"
  },
  {
    id: "shape1",
    kind: "shape",
    title: "Sell Label",
    style: "labeldown",
    location: "absolute",
    color: SELL,
    text: "S",
    textcolor: WHITE,
    size: "tiny"
  }
];
var drawingKinds = ["line"];
var metadata = {
  title: "Horns Pattern Identifier [LuxAlgo]",
  shortTitle: "Horns Pattern Identifier [LuxAlgo]",
  overlay: true
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var gt = (a, b) => a - b > EPS;
var neq = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a - b) > EPS;
var max3 = (a, b, c) => Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c) ? NaN : Math.max(a, b, c);
var min3 = (a, b, c) => Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(c) ? NaN : Math.min(a, b, c);
var min2 = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b);
var max2 = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b);
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const close = bars.map((b) => b.close);
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const mx = high.map((_h, i) => max3(high[i], at(high, i - 1), at(high, i - 2)));
  const mn = low.map((_l, i) => min3(low[i], at(low, i - 1), at(low, i - 2)));
  const top = high.map((h, i) => Math.abs(h - at(high, i - 2)) / (mx[i] - mn[i]));
  const btm = low.map((l, i) => Math.abs(l - at(low, i - 2)) / (mx[i] - mn[i]));
  const thr = bars.map(() => cfg.threshold);
  const S = (v) => Series.fromArray(bars, v);
  const topCross = ta.crossunder(S(top), S(thr)).toArray();
  const btmCross = ta.crossunder(S(btm), S(thr)).toArray();
  resetDrawings({ line: 500 });
  const conf = varDrawing();
  const tp = varDrawing();
  let target = 0;
  let lvl = 0;
  let os = 0;
  let cross = NaN;
  const lvlHist = [];
  const markers = [];
  let prevClose = NaN;
  let prevLvl = NaN;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    if (conf.value)
      line.set_x2(conf.value, i);
    if (tp.value)
      line.set_x2(tp.value, i);
    if (topCross[i] && lt(at(high, i - 1), min2(high[i], at(high, i - 2)))) {
      os = 0;
      if (conf.value)
        line.set_x2(conf.value, i - 2);
      if (tp.value)
        line.set_x2(tp.value, i - 2);
      line.new(i, high[i], i - 2, at(high, i - 2), "bar_index", "none", cfg.bear_css);
      lvl = mn[i];
      target = mn[i] - (mx[i] - mn[i]);
      conf.value = line.new(i, lvl, i + 1, lvl, "bar_index", "none", cfg.bear_css, "dotted");
      tp.value = line.new(i, target, i + 1, target, "bar_index", "none", cfg.bear_css, "dashed");
    }
    if (btmCross[i] && gt(at(low, i - 1), max2(low[i], at(low, i - 2)))) {
      os = 1;
      if (conf.value)
        line.set_x2(conf.value, i - 2);
      if (tp.value)
        line.set_x2(tp.value, i - 2);
      line.new(i, low[i], i - 2, at(low, i - 2), "bar_index", "none", cfg.bull_css);
      lvl = mx[i];
      target = mx[i] + (mx[i] - mn[i]);
      conf.value = line.new(i, lvl, i + 1, lvl, "bar_index", "none", cfg.bull_css, "dotted");
      tp.value = line.new(i, target, i + 1, target, "bar_index", "none", cfg.bull_css, "dashed");
    }
    lvlHist.push(lvl);
    const up = i > 0 && close[i] > lvl && prevClose <= prevLvl;
    const dn = i > 0 && close[i] < lvl && prevClose >= prevLvl;
    const buy = up && os === 1 && cross === 1;
    const sell = dn && os === 0 && cross === 1;
    cross = neq(lvl, i > 0 ? lvlHist[i - 1] : NaN) ? 1 : buy || sell ? 0 : cross;
    prevClose = close[i];
    prevLvl = lvl;
    if (buy && !Number.isNaN(low[i])) {
      markers.push({
        id: "shape0",
        time: bars[i].time,
        position: "atPriceBottom",
        price: low[i],
        shape: "labelUp",
        color: BUY,
        text: "B",
        textColor: WHITE,
        size: "tiny"
      });
    }
    if (sell && !Number.isNaN(high[i])) {
      markers.push({
        id: "shape1",
        time: bars[i].time,
        position: "atPriceTop",
        price: high[i],
        shape: "labelDown",
        color: SELL,
        text: "S",
        textColor: WHITE,
        size: "tiny"
      });
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    ...drawingOutputs(bars)
  };
}
var HornsPatternIdentifier = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  drawingKinds
};
export {
  HornsPatternIdentifier,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};

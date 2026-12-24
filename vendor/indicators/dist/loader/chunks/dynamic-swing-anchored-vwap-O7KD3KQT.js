// src/community/dynamic-swing-anchored-vwap.ts
import {
  ta,
  color,
  label,
  polyline,
  chartPoint,
  Series,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  prd: 50,
  baseAPT: 20,
  useAdapt: false,
  volBias: 10,
  highS: "#00E676",
  lowS: "#F23645",
  S: "#00E676",
  R: "#F23645",
  xx: 2
};
var inputConfig = [
  { id: "prd", type: "int", title: "Swing Period", defval: 50, min: 2, group: "Swing Points" },
  { id: "baseAPT", type: "float", title: "Adaptive Price Tracking", defval: 20, min: 1, step: 1, group: "Swing Points" },
  { id: "useAdapt", type: "bool", title: "Adapt APT by ATR ratio", defval: false, group: "Swing Points" },
  { id: "volBias", type: "float", title: "Volatility Bias", defval: 10, min: 0.1, step: 0.1, group: "Swing Points" },
  { id: "highS", type: "color", title: "Swing Labels", defval: "#00E676", group: "Style", inline: "Swing" },
  { id: "lowS", type: "color", title: "", defval: "#F23645", group: "Style", inline: "Swing" },
  { id: "S", type: "color", title: "VWAP Lines", defval: "#00E676", group: "Style", inline: "VWAP" },
  { id: "R", type: "color", title: "", defval: "#F23645", group: "Style", inline: "VWAP" },
  { id: "xx", type: "int", title: "", defval: 2, min: 1, group: "Style", inline: "VWAP" }
];
var plotConfig = [];
var metadata = {
  title: "Dynamic Swing Anchored VWAP (Zeiierman)",
  shortTitle: "Dynamic Swing Anchored VWAP (Zeiierman)",
  overlay: true
};
var MAX_LABELS = 500;
var MAX_POLYLINES = 100;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v2) => v2 ?? NaN);
  const hiBars = A(ta.highestbars(new Series(bars, (b) => b.high), cfg.prd));
  const loBars = A(ta.lowestbars(new Series(bars, (b) => b.low), cfg.prd));
  const atrSeries = ta.atr(bars, 50);
  const atr = A(atrSeries);
  const atrAvg = A(ta.rma(atrSeries, 50));
  const vol = (i) => bars[i].volume ?? NaN;
  const hlc3 = (i) => (bars[i].high + bars[i].low + bars[i].close) / 3;
  const alphaAt = new Array(n);
  for (let i = 0; i < n; i++) {
    const ratio = gt(atrAvg[i], 0) ? atr[i] / atrAvg[i] : 1;
    const aptRaw = cfg.useAdapt ? cfg.baseAPT / Math.pow(ratio, cfg.volBias) : cfg.baseAPT;
    const apt = Math.round(Math.max(5, Math.min(300, aptRaw)));
    alphaAt[i] = 1 - Math.exp(-Math.log(2) / Math.max(1, apt));
  }
  let ph = NaN;
  let pl = NaN;
  let phL = 0;
  let plL = 0;
  let prev = NaN;
  let dirPrev = NaN;
  let p = n > 0 ? hlc3(0) * vol(0) : NaN;
  let v = n > 0 ? vol(0) : NaN;
  let points = [];
  let live;
  resetDrawings({ label: MAX_LABELS, polyline: MAX_POLYLINES });
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const phPrev = ph;
    const plPrev = pl;
    if (hiBars[i] === 0) {
      ph = bars[i].high;
      phL = i;
    }
    if (loBars[i] === 0) {
      pl = bars[i].low;
      plL = i;
    }
    const dir = phL > plL ? 1 : -1;
    if (i > 0 && dir !== dirPrev) {
      const up = dir > 0;
      const x = up ? plL : phL;
      const y = up ? pl : ph;
      const txt = up && lt(pl, prev) ? "LL" : up && gt(pl, prev) ? "HL" : !up && lt(ph, prev) ? "LH" : !up && gt(ph, prev) ? "HH" : "";
      label.new(x, y, txt, "bar_index", "price", color.new(up ? cfg.highS : cfg.lowS, 20), up ? "label_up" : "label_down", "#FFFFFF");
      prev = up ? phPrev : plPrev;
      const barsback = i - x;
      p = y * vol(i - barsback);
      v = vol(i - barsback);
      if (live)
        polyline.delete(live);
      polyline.new(points, false, false, "bar_index", dir < 0 ? cfg.R : cfg.S, null, "solid", cfg.xx);
      points = [];
      for (let k = barsback; k >= 0; k--) {
        const alpha = alphaAt[i - k];
        p = (1 - alpha) * p + alpha * (hlc3(i - k) * vol(i - k));
        v = (1 - alpha) * v + alpha * vol(i - k);
        points.push(chartPoint.from_index(i - k, gt(v, 0) ? p / v : NaN));
      }
      live = polyline.new(points, false, false, "bar_index", dir < 0 ? cfg.R : cfg.S, null, "solid", cfg.xx);
    } else {
      const alpha = alphaAt[i];
      p = (1 - alpha) * p + alpha * (hlc3(i) * vol(i));
      v = (1 - alpha) * v + alpha * vol(i);
      if (live)
        polyline.delete(live);
      points.push(chartPoint.from_index(i, gt(v, 0) ? p / v : NaN));
      live = polyline.new(points, false, false, "bar_index", dir > 0 ? cfg.R : cfg.S, null, "solid", cfg.xx);
    }
    dirPrev = dir;
  }
  setDrawingBar(null);
  const T = (index) => bars[index ?? 0].time;
  const polylines = polyline.all().map((poly) => ({
    points: poly.points.map((pt) => ({ time: T(pt.index), price: pt.price })),
    lineColor: String(poly.line_color),
    lineWidth: poly.line_width
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a label with an na price (a swing point that does not exist yet) is not drawn
    labels: label.all().filter((l) => !Number.isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      style: l.style === "label_up" ? "label_up" : "label_down",
      color: String(l.color),
      textColor: "#FFFFFF"
    })),
    polylines
  };
}
var DynamicSwingAnchoredVwap = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DynamicSwingAnchoredVwap,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

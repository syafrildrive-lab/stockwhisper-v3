import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/liquidity-location-detector.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  box,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  boxAmount: 100,
  colorHighSup: "rgba(34, 139, 171, 0.7)",
  colorHighRes: "rgba(236, 64, 121, 0.7)",
  ema1: false,
  lenEma1: 20,
  ema1Col: "#00BCD4",
  ema2: false,
  lenEma2: 35,
  ema2Col: "#d40047"
};
var inputConfig = [
  { id: "boxAmount", type: "int", title: "Amount", defval: 100, step: 10, tooltip: "Set the displayed amount of liquidity zones" },
  { id: "colorHighSup", type: "color", title: "\u2191", defval: "rgba(34, 139, 171, 0.7)", inline: "sup", group: "Color" },
  { id: "colorHighRes", type: "color", title: "\u2193", defval: "rgba(236, 64, 121, 0.7)", inline: "sup", group: "Color" },
  { id: "ema1", type: "bool", title: "Fast", defval: false, group: "EMA", inline: "1" },
  { id: "lenEma1", type: "int", title: "", defval: 20, group: "EMA", inline: "1" },
  { id: "ema1Col", type: "color", title: "", defval: "#00BCD4", group: "EMA", inline: "1" },
  { id: "ema2", type: "bool", title: "Slow", defval: false, group: "EMA", inline: "2" },
  { id: "lenEma2", type: "int", title: "", defval: 35, group: "EMA", inline: "2" },
  { id: "ema2Col", type: "color", title: "", defval: "#d40047", group: "EMA", inline: "2" }
];
var plotConfig = [
  { id: "plot0", title: "Ema Fast", color: "#00BCD4", lineWidth: 2 },
  { id: "plot1", title: "Ema Slow", color: "#d40047", lineWidth: 2 }
];
var metadata = {
  title: "Liquidity Location Detector [BigBeluga]",
  shortTitle: "Liquidity Location Detector [BigBeluga]",
  overlay: true
};
var MAX_BOXES = 500;
var BOX_TEXT = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && a - b >= -EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const fg = foregroundColorOf(chart);
  const colorHighSup = cfg.colorHighSup;
  const colorLowSup = String(color.new(colorHighSup, 80));
  const colorHighRes = cfg.colorHighRes;
  const colorLowRes = String(color.new(colorHighRes, 80));
  const close = new Series(bars, (b) => b.close);
  const nanArr = () => new Array(n).fill(NaN);
  const emaF = cfg.ema1 ? ta.ema(close, cfg.lenEma1).toArray().map((v) => v ?? NaN) : nanArr();
  const emaS = cfg.ema2 ? ta.ema(close, cfg.lenEma2).toArray().map((v) => v ?? NaN) : nanArr();
  const vol = bars.map((b) => ((b.volume ?? NaN) + 10) / 2 / 10);
  const refVol = ta.percentile_nearest_rank(Series.fromArray(bars, vol), 1e3, 99).toArray().map((v) => v ?? NaN);
  const normVol = vol.map((v, i) => {
    const x = v / refVol[i] * 5;
    return ge(x, 10) ? 10 : x;
  });
  const h = ta.highest(new Series(bars, (b) => b.high), 15).toArray().map((v) => v ?? NaN);
  const l = ta.lowest(new Series(bars, (b) => b.low), 15).toArray().map((v) => v ?? NaN);
  resetDrawings({ box: MAX_BOXES, label: 1 });
  const boxes1 = [];
  const boxes2 = [];
  const checkLiquidity = (boxes, up, i) => {
    const b = bars[i];
    for (let k = 0; k < boxes.length; k++) {
      const id = boxes[k];
      box.set_right(id, i + 20);
      box.set_border_color(id, "transparent");
      if (up ? gt(b.high, box.get_top(id)) : lt(b.low, box.get_bottom(id))) {
        box.set_right(id, i);
        box.set_text(id, "");
        boxes.splice(boxes.indexOf(id), 1);
      }
    }
  };
  const crossUp = callsite.crossover();
  const crossDn = callsite.crossunder();
  const markers = [];
  const plot0 = [];
  const plot1 = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const t = b.time;
    plot0.push({ time: t, value: emaF[i], color: cfg.ema1Col });
    plot1.push({ time: t, value: emaS[i], color: cfg.ema2Col });
    if (crossUp(emaF[i], emaS[i]) && cfg.ema1) {
      markers.push({ id: "shape0", time: t, position: "atPriceMiddle", price: emaF[i], shape: "circle", color: cfg.ema1Col, size: "tiny" });
    }
    if (crossDn(emaF[i], emaS[i]) && cfg.ema2) {
      markers.push({ id: "shape1", time: t, position: "atPriceMiddle", price: emaF[i], shape: "circle", color: cfg.ema2Col, size: "tiny" });
    }
    const volume_ = i > 0 ? normVol[i - 1] : NaN;
    const p = i > 0 ? bars[i - 1] : null;
    const size1 = p ? (p.high - p.low) / 2 : NaN;
    const colorUpper = String(color.from_gradient(volume_, 1, 10, colorLowSup, colorHighSup));
    const colorLower = String(color.from_gradient(volume_, 1, 10, colorLowRes, colorHighRes));
    const textCol = String(color.new(fg, 100 - volume_ * 10));
    const txt = str.tostring(volume_, "##");
    if (p && eq(h[i - 1], p.high) && lt(b.high, h[i])) {
      const box1 = box.new(
        i - 1,
        p.high + size1,
        i,
        p.high,
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        colorLower,
        void 0,
        void 0,
        BOX_TEXT,
        void 0,
        void 0,
        void 0,
        void 0,
        ge(volume_, 7)
      );
      boxes1.push(box1);
      if (ge(volume_, 1)) {
        box.set_text(box1, txt);
        box.set_text_size(box1, ge(volume_, 7) ? "large" : ge(volume_, 5) ? "normal" : "small");
        box.set_text_halign(box1, "right");
        box.set_text_color(box1, textCol);
      }
    }
    if (p && eq(l[i - 1], p.low) && gt(b.low, l[i])) {
      const box2 = box.new(
        i - 1,
        p.low,
        i,
        p.low - size1,
        void 0,
        void 0,
        void 0,
        void 0,
        void 0,
        colorUpper,
        void 0,
        void 0,
        BOX_TEXT,
        void 0,
        void 0,
        void 0,
        void 0,
        ge(volume_, 7)
      );
      boxes2.push(box2);
      if (ge(volume_, 1)) {
        box.set_text(box2, txt);
        box.set_text_size(box2, ge(volume_, 8) ? "large" : ge(volume_, 5) ? "normal" : "small");
        box.set_text_halign(box2, "right");
        box.set_text_color(box2, textCol);
      }
    }
    checkLiquidity(boxes1, true, i);
    checkLiquidity(boxes2, false, i);
    if (i === n - 1) {
      const dash = table.new("middle_right", 100, 100);
      for (let k = 0; k <= 10; k++) {
        table.cell(
          dash,
          0,
          10 - k + 1,
          str.tostring(k),
          3,
          void 0,
          fg,
          void 0,
          void 0,
          void 0,
          String(color.from_gradient(k, 0, 10, colorLowSup, colorHighSup))
        );
        table.cell(
          dash,
          1,
          10 - k + 1,
          str.tostring(k),
          3,
          void 0,
          fg,
          void 0,
          void 0,
          void 0,
          String(color.from_gradient(k, 0, 10, colorLowRes, colorHighRes))
        );
      }
      table.merge_cells(dash, 0, 0, 1, 0);
      table.cell(dash, 0, 0, "Volume\nStrength", void 0, void 0, "#787B86");
    }
    const all = box.all();
    if (all.length > cfg.boxAmount)
      box.delete(all[0]);
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    markers,
    boxes: drawn.boxes ?? [],
    tables: drawn.tables ?? []
  };
}
var LiquidityLocationDetector = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  LiquidityLocationDetector,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

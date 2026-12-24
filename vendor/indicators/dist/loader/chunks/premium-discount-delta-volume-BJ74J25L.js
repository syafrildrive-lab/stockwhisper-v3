import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/premium-discount-delta-volume.ts
import {
  ta,
  str,
  math,
  array,
  color,
  box,
  line,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  showSR: true,
  srPeriod: 50,
  showMacro: true,
  macroPeriod: 200,
  upColor: "#79c1f1",
  downColor: "#f19579"
};
var inputConfig = [
  { id: "showSR", type: "bool", title: "", defval: true, inline: "0" },
  { id: "srPeriod", type: "int", title: "Premium & Discount Lookback Period", defval: 50, min: 10, step: 10, inline: "0" },
  { id: "showMacro", type: "bool", title: "", defval: true, inline: "1" },
  { id: "macroPeriod", type: "int", title: "Macro Lookback Period", defval: 200, min: 10, step: 10, inline: "1" },
  { id: "upColor", type: "color", title: "Discount", defval: "#79c1f1", inline: "col", group: "Color" },
  { id: "downColor", type: "color", title: "Premium", defval: "#f19579", inline: "col", group: "Color" }
];
var plotConfig = [];
var metadata = {
  title: "Premium & Discount Delta Volume [BigBeluga]",
  shortTitle: "Premium & Discount Delta Volume [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const { showSR, showMacro, upColor, downColor } = cfg;
  const srPeriod = Math.trunc(cfg.srPeriod);
  const macroPeriod = Math.trunc(cfg.macroPeriod);
  const fg = foregroundColorOf(chart);
  const atr = ta.atr(bars, 200).toArray().map((v) => (v ?? NaN) * 0.8);
  resetDrawings({ line: 2, box: 3 });
  const empty = { metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay }, plots: {} };
  if (n === 0)
    return { ...empty, boxes: [], lines: [], tables: [] };
  const last = n - 1;
  setDrawingBar(last, true);
  const atrValue = atr[last];
  const highAt = (k) => last - k >= 0 ? bars[last - k].high : NaN;
  const lowAt = (k) => last - k >= 0 ? bars[last - k].low : NaN;
  const period = (len) => {
    const highs = array.new_float(0);
    const lows = array.new_float(0);
    const pos = array.new_float(len, 0);
    const neg = array.new_float(len, 0);
    for (let k = 0; k <= len - 1; k++) {
      array.push(highs, highAt(k));
      array.push(lows, lowAt(k));
      const b = last - k >= 0 ? bars[last - k] : null;
      if (b && gt(b.close, b.open))
        array.set(pos, k, b.volume ?? NaN);
      if (b && lt(b.close, b.open))
        array.set(neg, k, -(b.volume ?? NaN));
    }
    let delta = (array.avg(neg) / array.avg(pos) + 1) * 100;
    delta = math.min(math.max(delta, -100), 100);
    return { highs, lows, pos, neg, delta };
  };
  const sr = showSR ? period(srPeriod) : null;
  const macro = showMacro ? period(macroPeriod) : null;
  const srStart = last - srPeriod;
  const srEnd = last + 50;
  const macroStart = last - macroPeriod;
  const macroEnd = last + 70;
  let srLower;
  let srUpper;
  let macroUpper;
  let macroLower;
  if (sr) {
    const lo = array.min(sr.lows);
    srLower = box.new(
      srStart,
      lo,
      srEnd,
      lo - atrValue,
      upColor,
      1,
      "solid",
      "none",
      "bar_index",
      String(color.new(upColor, 100)),
      "DISCOUNT: " + str.tostring(array.sum(sr.pos), "volume"),
      "small",
      fg,
      void 0,
      void 0,
      void 0,
      void 0,
      true
    );
    const hi = array.max(sr.highs);
    srUpper = box.new(
      srStart,
      hi + atrValue,
      srEnd,
      hi,
      downColor,
      1,
      "solid",
      "none",
      "bar_index",
      String(color.new(downColor, 100)),
      "PREMIUM: " + str.tostring(array.sum(sr.neg), "volume"),
      "small",
      fg,
      void 0,
      void 0,
      void 0,
      void 0,
      true
    );
  }
  if (macro) {
    const halign = showSR ? "right" : "center";
    const hi = array.max(macro.highs);
    macroUpper = box.new(
      macroStart,
      hi + atrValue,
      macroEnd,
      hi,
      downColor,
      0,
      "solid",
      "none",
      "bar_index",
      String(color.new(downColor, 60)),
      str.tostring(array.sum(macro.neg), "volume"),
      "small",
      fg,
      halign
    );
    const lo = array.min(macro.lows);
    macroLower = box.new(
      macroStart,
      lo,
      macroEnd,
      lo - atrValue,
      upColor,
      0,
      "solid",
      "none",
      "bar_index",
      String(color.new(upColor, 60)),
      str.tostring(array.sum(macro.pos), "volume"),
      "small",
      fg,
      halign
    );
  }
  if (sr && srLower && srUpper) {
    const mid = math.avg(box.get_top(srLower), box.get_bottom(srUpper));
    line.new(srStart, mid, srEnd, mid, "bar_index", "none", fg, "dashed");
    const deltaCol = gt(sr.delta, 0) ? upColor : downColor;
    box.new(
      srStart,
      box.get_bottom(srUpper),
      srEnd,
      box.get_top(srLower),
      "transparent",
      0,
      "solid",
      "none",
      "bar_index",
      String(color.new(deltaCol, 93)),
      "Delta Volume\n" + str.tostring(sr.delta, "percent"),
      "normal",
      deltaCol,
      "right",
      "bottom"
    );
  }
  if (!showSR && macro && macroLower && macroUpper) {
    const midMacro = math.avg(box.get_top(macroLower), box.get_bottom(macroUpper));
    line.new(macroStart, midMacro, macroEnd, midMacro, "bar_index", "none", fg, "dashed");
  }
  if (macro) {
    const deltaTable = table.new("top_right", 5, 5);
    table.cell(
      deltaTable,
      0,
      0,
      "Macro\n Delta Volume:\n" + str.tostring(macro.delta, "percent"),
      0,
      0,
      gt(macro.delta, 0) ? upColor : downColor,
      "center",
      "center",
      "large"
    );
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars);
  return { ...empty, boxes: drawn.boxes ?? [], lines: drawn.lines ?? [], tables: drawn.tables ?? [] };
}
var PremiumDiscountDeltaVolume = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PremiumDiscountDeltaVolume,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

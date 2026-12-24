import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/breakout-boxes.ts
import {
  ta,
  str,
  color,
  callsite,
  Series,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  pivotLen: 5,
  boxWidth1: 5,
  boxUpCol: "#ce1c7b",
  boxWidth2: 5,
  boxDnCol: "#1ed87e"
};
var inputConfig = [
  { id: "pivotLen", type: "int", title: "Pivot Detection Length", defval: 5 },
  { id: "boxWidth1", type: "int", title: "Upper Box Width", defval: 5, inline: "up" },
  { id: "boxUpCol", type: "color", title: "", defval: "#ce1c7b", inline: "up" },
  { id: "boxWidth2", type: "int", title: "Lower Box Width", defval: 5, inline: "lw" },
  { id: "boxDnCol", type: "color", title: "", defval: "#1ed87e", inline: "lw" }
];
var plotConfig = [];
var drawingKinds = ["box", "label"];
var metadata = {
  title: "Breakout Boxes [ChartPrime]",
  shortTitle: "Breakout Boxes [ChartPrime]",
  overlay: true
};
var MAX_OBJECTS = 500;
var CALC_BARS = 5e3;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(allBars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const start = Math.max(0, allBars.length - CALC_BARS);
  const bars = allBars.slice(start);
  const n = bars.length;
  const pivotLen = Math.trunc(cfg.pivotLen);
  const boxWidth1 = Math.trunc(cfg.boxWidth1) / 10;
  const boxWidth2 = Math.trunc(cfg.boxWidth2) / 10;
  const { boxUpCol, boxDnCol } = cfg;
  const ph = ta.pivothigh(new Series(bars, (b) => b.high), pivotLen, pivotLen).toArray();
  const pl = ta.pivotlow(new Series(bars, (b) => b.low), pivotLen, pivotLen).toArray();
  const atr = ta.atr(bars, 200).toArray();
  resetDrawings({ box: MAX_OBJECTS, label: MAX_OBJECTS });
  const side = (isUpper) => {
    const col = isUpper ? boxUpCol : boxDnCol;
    const width = isUpper ? boxWidth1 : boxWidth2;
    const pivots = isUpper ? ph : pl;
    const fill = String(color.new(col, 90));
    let pivotVal = NaN;
    let pivotIndex = NaN;
    const body = varDrawing();
    const buy = varDrawing();
    const sell = varDrawing();
    const cross = isUpper ? callsite.crossover() : callsite.crossunder();
    const detect = (i) => {
      const p = pivots[i] ?? NaN;
      if (isNaN(p))
        return;
      const atr0 = atr[i] * 0.2;
      if (lt(Math.abs(pivotVal - p), atr0)) {
        const old = body.value;
        if (old && old.right > i - pivotLen) {
          for (const b of [buy.value, sell.value]) {
            if (!b)
              continue;
            box.set_right(b, old.left);
            box.set_border_color(b, "transparent");
          }
          box.set_right(old, old.left);
          box.set_border_color(old, "transparent");
        }
        const far = isUpper ? pivotVal + atr[i] * width : pivotVal - atr[i] * width;
        const mid = (far + pivotVal) / 2;
        const top = isUpper ? far : pivotVal;
        const bottom = isUpper ? pivotVal : far;
        body.value = box.new(
          pivotIndex,
          top,
          i,
          bottom,
          col,
          2,
          void 0,
          void 0,
          void 0,
          "transparent",
          void 0,
          void 0,
          "#FFFFFF",
          "right"
        );
        buy.value = box.new(
          pivotIndex,
          mid,
          pivotIndex,
          isUpper ? pivotVal : far,
          col,
          void 0,
          void 0,
          void 0,
          void 0,
          fill,
          void 0,
          void 0,
          "#FFFFFF",
          "left"
        );
        sell.value = box.new(
          pivotIndex,
          mid,
          pivotIndex,
          isUpper ? far : pivotVal,
          col,
          void 0,
          void 0,
          void 0,
          void 0,
          fill,
          void 0,
          void 0,
          "#FFFFFF",
          "left"
        );
      }
      pivotVal = p;
      pivotIndex = i - pivotLen;
    };
    const draw = (i) => {
      const b = body.value;
      if (!b)
        return;
      let up = 0;
      let down = 0;
      box.set_right(b, i);
      const last = i - (b.left - 5);
      for (let k = 0; k <= last; k++) {
        const bar = i - k >= 0 ? bars[i - k] : void 0;
        const v = bar ? bar.volume ?? NaN : NaN;
        if (bar && gt(bar.close, bar.open))
          up += v;
        else
          down += v;
      }
      const tot = up + down;
      box.set_text(b, "Total " + str.tostring(tot, "volume"));
      const size = Math.trunc(b.right - b.left);
      if (buy.value) {
        box.set_right(buy.value, b.left + Math.trunc(size * (up / tot)));
        box.set_text(buy.value, "+Volume " + str.tostring(up / tot * 100, "percent"));
      }
      if (sell.value) {
        box.set_right(sell.value, b.left + Math.trunc(size * (down / tot)));
        box.set_text(sell.value, "-Volume " + str.tostring(down / tot * 100, "percent"));
      }
    };
    const breakout = (i) => {
      const b = body.value;
      const level = b ? isUpper ? b.top : b.bottom : NaN;
      if (!cross(bars[i].close, level))
        return;
      body.value = void 0;
      buy.value = void 0;
      sell.value = void 0;
      const bar = bars[i];
      if (isUpper) {
        label.new(i, bar.low - atr[i], "\u2BC1\nBreakUp", "bar_index", "price", String(color.new(col, 80)), "label_up", col);
      } else {
        label.new(i, bar.high + atr[i], "BreakDn\n\u2BC1", "bar_index", "price", String(color.new(col, 80)), "label_down", col);
      }
    };
    return { detect, draw, breakout };
  };
  const upper = side(true);
  const lower = side(false);
  const lastConfirmed = lastBarConfirmedOf(chart);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    upper.detect(i);
    lower.detect(i);
    upper.draw(i);
    lower.draw(i);
    if (i < n - 1 || lastConfirmed) {
      upper.breakout(i);
      lower.breakout(i);
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const css = (c) => c === void 0 || c === null ? "transparent" : String(c);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // a box with an na coordinate is not drawn
    boxes: box.all().filter((b) => ![b.left, b.right, b.top, b.bottom].some((v) => isNaN(v))).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: css(b.bgcolor),
      borderColor: css(b.border_color),
      borderWidth: b.border_width ?? 1,
      text: b.text ?? "",
      textSize: "auto",
      textColor: "#FFFFFF",
      textHAlign: b.text_halign ?? "center"
    })),
    labels: label.all().map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: css(l.color),
      textColor: css(l.textcolor),
      style: l.style,
      size: "normal"
    }))
  };
}
var BreakoutBoxes = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  BreakoutBoxes,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};

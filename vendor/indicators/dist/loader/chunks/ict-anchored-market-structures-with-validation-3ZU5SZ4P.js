import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ict-anchored-market-structures-with-validation.ts
import {
  ta,
  color,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  stSwings: "Disabled",
  stSwingsSize: "Tiny",
  stMarketStructures: true,
  stValidation: "Enabled",
  stLabels: "Enabled",
  stLineStyle: "Dotted",
  stLineWidth: 1,
  stBullColor: "#089981",
  stBearColor: "#f23645",
  itSwings: "Disabled",
  itSwingsSize: "Small",
  itMarketStructures: true,
  itValidation: "Enabled",
  itLabels: "Enabled",
  itLineStyle: "Dashed",
  itLineWidth: 1,
  itBullColor: "#089981",
  itBearColor: "#f23645",
  ltSwings: "\u25C9",
  ltSwingsSize: "Small",
  ltMarketStructures: true,
  ltValidation: "Enabled",
  ltLabels: "Enabled",
  ltLineStyle: "Solid",
  ltLineWidth: 1,
  ltBullColor: "#089981",
  ltBearColor: "#f23645"
};
var SIZES = ["Tiny", "Small", "Normal", "Large"];
var STYLES = ["Solid", "Dashed", "Dotted"];
var TOGGLE = ["Enabled", "Disabled"];
var term = (k, group, swings) => {
  const d = defaultInputs;
  return [
    { id: `${k}Swings`, type: "string", title: "Swings", defval: d[`${k}Swings`], options: swings, inline: "NA", group },
    { id: `${k}SwingsSize`, type: "string", title: "Size", defval: d[`${k}SwingsSize`], options: SIZES, inline: "NA", group },
    { id: `${k}MarketStructures`, type: "bool", title: "Market Structures", defval: true, group },
    { id: `${k}Validation`, type: "string", title: "\u2003\u2003Market Structure Validation", defval: "Enabled", options: TOGGLE, group },
    { id: `${k}Labels`, type: "string", title: "\u2003\u2003Market Structure Labels", defval: "Enabled", options: TOGGLE, group },
    { id: `${k}LineStyle`, type: "string", title: "\u2003\u2003Line Style", defval: d[`${k}LineStyle`], options: STYLES, inline: "LN", group },
    { id: `${k}LineWidth`, type: "int", title: "Width", defval: 1, min: 1, inline: "LN", group },
    { id: `${k}BullColor`, type: "color", title: "Swing and Line Colors, Bullish", defval: "#089981", inline: "MS", group },
    { id: `${k}BearColor`, type: "color", title: "Bearish", defval: "#f23645", inline: "MS", group }
  ];
};
var inputConfig = [
  ...term("st", "Short Term Structures", ["\u2981", "ST(H/L)", "Disabled"]),
  ...term("it", "Intermediate Term Structures", ["\u25C8", "\u25B3\u25BD", "IT(H/L)", "Disabled"]),
  ...term("lt", "Long Term Structures", ["\u25C9", "\u25B2\u25BC", "LT(H/L)", "Disabled"])
];
var plotConfig = [];
var metadata = {
  title: "ICT Anchored Market Structures with Validation [LuxAlgo]",
  shortTitle: "LuxAlgo - ICT AMS",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var textSize = (s) => s === "Tiny" ? "tiny" : s === "Small" ? "small" : s === "Normal" ? "normal" : "large";
var lineStyle = (s) => s === "Dotted" ? "dotted" : s === "Dashed" ? "dashed" : "solid";
var newIctms = () => ({
  lastPrice: NaN,
  midPrice: NaN,
  prevPrice: NaN,
  lastIndex: NaN,
  midIndex: NaN,
  prevIndex: NaN,
  isCrossed: null,
  isConfirmed: null
});
var queryPatterns = (last, mid, prev, isSwingHigh) => isSwingHigh ? lt(prev, mid) && le(last, mid) : gt(prev, mid) && le(mid, last);
function updatePattern(t, price, index) {
  t.isCrossed = false;
  t.prevPrice = t.midPrice;
  t.midPrice = t.lastPrice;
  t.lastPrice = price;
  t.prevIndex = t.midIndex;
  t.midIndex = t.lastIndex;
  t.lastIndex = index;
  t.prevLabel = t.midLabel;
  t.midLabel = t.lastLabel;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const atr = ta.atr(bars, 17).toArray().map((v) => v === null || v === void 0 ? NaN : v);
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  let i = 0;
  const bar = () => bars[i];
  const ms = { st: 0, it: 0, lt: 0 };
  function renderStructures(t, isBullish, msKey, termText, css, style, width, labelEnabled) {
    const close = bar().close;
    const condition = isBullish ? gt(close, t.lastPrice) : lt(close, t.lastPrice);
    if (condition && t.isCrossed === false) {
      t.isCrossed = true;
      t.isConfirmed = false;
      t.msLine = line.new(t.lastIndex, t.lastPrice, i, t.lastPrice, "bar_index", "none", css, lineStyle(style), width);
      const c73 = String(color.new(css, 73));
      t.swpBox = box.new(i, t.lastPrice, i, t.lastPrice, c73, void 0, void 0, void 0, void 0, c73);
      if (labelEnabled) {
        t.msLabel = box.new(
          t.lastIndex,
          t.lastPrice,
          i,
          t.lastPrice,
          "transparent",
          void 0,
          void 0,
          void 0,
          void 0,
          "transparent",
          ms[msKey] === (isBullish ? -1 : 1) ? `${termText}-CHoCH` : `${termText}-BoS`,
          "tiny",
          String(color.new(css, 17)),
          "left",
          isBullish ? "bottom" : "top"
        );
      }
      ms[msKey] = isBullish ? 1 : -1;
    }
  }
  function validateStructures(t, isBullish, deviation, termText, labelEnabled) {
    const b = bar();
    const up = t.lastPrice + deviation;
    const dn = t.lastPrice - deviation;
    if ((gt(b.close, up) || lt(b.close, dn)) && t.isConfirmed === false) {
      t.isConfirmed = true;
      if (t.swpBox)
        box.set_right(t.swpBox, i);
      if (isBullish) {
        if (lt(b.close, dn) && labelEnabled && t.msLabel)
          box.set_text(t.msLabel, `${termText}-SWEEP`);
      } else if (gt(b.close, up) && labelEnabled && t.msLabel) {
        box.set_text(t.msLabel, `${termText}-SWEEP`);
      }
    } else if (gt(b.close, dn) && lt(b.close, up) && t.isCrossed === true && t.isConfirmed === false && t.swpBox) {
      if (isBullish) {
        box.set_right(t.swpBox, i);
        box.set_top(t.swpBox, Math.max(Math.min(b.high, up), box.get_top(t.swpBox)));
      } else {
        box.set_rightbottom(t.swpBox, i, Math.min(Math.max(b.low, dn), box.get_bottom(t.swpBox)));
      }
    }
  }
  const stLow = newIctms();
  const stHigh = newIctms();
  const itLow = newIctms();
  const itHigh = newIctms();
  const ltLow = newIctms();
  const ltHigh = newIctms();
  let prevCITL = false;
  let prevCITH = false;
  let prevCLTL = false;
  let prevCLTH = false;
  const stShow = cfg.stSwings !== "Disabled";
  for (i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const b1 = i >= 1 ? bars[i - 1] : void 0;
    const b2 = i >= 2 ? bars[i - 2] : void 0;
    const sweep = atr[i];
    if (queryPatterns(b.low, b1?.low ?? NaN, b2?.low ?? NaN, false)) {
      updatePattern(stLow, b1.low, i - 1);
      const tx = cfg.stSwings === "\u2981" ? "\u2981" : gt(stLow.midPrice, stLow.lastPrice) ? "ST-LL" : "ST-LH";
      stLow.lastLabel = label.new(
        stLow.lastIndex,
        stLow.lastPrice,
        tx,
        "bar_index",
        "price",
        "transparent",
        "label_up",
        stShow ? cfg.stBearColor : "transparent",
        textSize(cfg.stSwingsSize)
      );
    }
    if (queryPatterns(b.high, b1?.high ?? NaN, b2?.high ?? NaN, true)) {
      updatePattern(stHigh, b1.high, i - 1);
      const tx = cfg.stSwings === "\u2981" ? "\u2981" : gt(stHigh.midPrice, stHigh.lastPrice) ? "ST-HL" : "ST-HH";
      stHigh.lastLabel = label.new(
        i - 1,
        b1.high,
        tx,
        "bar_index",
        "price",
        "transparent",
        "label_down",
        stShow ? cfg.stBullColor : "transparent",
        textSize(cfg.stSwingsSize)
      );
    }
    if (cfg.stMarketStructures) {
      renderStructures(stLow, false, "st", "ST", cfg.stBearColor, cfg.stLineStyle, cfg.stLineWidth, cfg.stLabels === "Enabled");
      renderStructures(stHigh, true, "st", "ST", cfg.stBullColor, cfg.stLineStyle, cfg.stLineWidth, cfg.stLabels === "Enabled");
    }
    if (cfg.stValidation === "Enabled") {
      validateStructures(stLow, false, sweep, "STL", cfg.stLabels === "Enabled");
      validateStructures(stHigh, true, sweep, "STH", cfg.stLabels === "Enabled");
    }
    const cITL = queryPatterns(stLow.lastPrice, stLow.midPrice, stLow.prevPrice, false);
    if (cITL && cITL !== prevCITL) {
      updatePattern(itLow, stLow.midPrice, stLow.midIndex);
      itLow.lastLabel = stLow.midLabel;
      if (cfg.itSwings !== "Disabled" && stLow.midLabel) {
        const tx = cfg.itSwings === "\u25B3\u25BD" ? "\u25B3" : cfg.itSwings === "\u25C8" ? "\u25C8" : gt(itLow.lastPrice, itLow.midPrice) ? "IT-LH" : "IT-LL";
        label.set_text(stLow.midLabel, tx);
        label.set_size(stLow.midLabel, textSize(cfg.itSwingsSize));
        label.set_textcolor(stLow.midLabel, cfg.itBearColor);
      }
    }
    prevCITL = cITL;
    const cITH = queryPatterns(stHigh.lastPrice, stHigh.midPrice, stHigh.prevPrice, true);
    if (cITH && cITH !== prevCITH) {
      updatePattern(itHigh, stHigh.midPrice, stHigh.midIndex);
      itHigh.lastLabel = stHigh.midLabel;
      if (cfg.itSwings !== "Disabled" && stHigh.midLabel) {
        const tx = cfg.itSwings === "\u25B3\u25BD" ? "\u25BD" : cfg.itSwings === "\u25C8" ? "\u25C8" : gt(itHigh.lastPrice, itHigh.midPrice) ? "IT-HH" : "IT-HL";
        label.set_text(stHigh.midLabel, tx);
        label.set_size(stHigh.midLabel, textSize(cfg.itSwingsSize));
        label.set_textcolor(stHigh.midLabel, cfg.itBullColor);
      }
    }
    prevCITH = cITH;
    if (cfg.itMarketStructures) {
      renderStructures(itLow, false, "it", "IT", cfg.itBearColor, cfg.itLineStyle, cfg.itLineWidth, cfg.itLabels === "Enabled");
      renderStructures(itHigh, true, "it", "IT", cfg.itBullColor, cfg.itLineStyle, cfg.itLineWidth, cfg.itLabels === "Enabled");
    }
    if (cfg.itValidation === "Enabled") {
      validateStructures(itLow, false, sweep, "ITL", cfg.itLabels === "Enabled");
      validateStructures(itHigh, true, sweep, "ITH", cfg.itLabels === "Enabled");
    }
    const cLTL = queryPatterns(itLow.lastPrice, itLow.midPrice, itLow.prevPrice, false);
    if (cLTL && cLTL !== prevCLTL) {
      ltLow.isCrossed = false;
      const tx = cfg.ltSwings === "\u25B2\u25BC" ? "\u25B2" : cfg.ltSwings === "\u25C9" ? "\u25C9" : gt(ltLow.lastPrice, itLow.midPrice) ? "LT-LL" : "LT-LH";
      ltLow.lastPrice = itLow.midPrice;
      ltLow.lastIndex = itLow.midIndex;
      if (cfg.ltSwings !== "Disabled" && itLow.midLabel) {
        label.set_text(itLow.midLabel, tx);
        label.set_size(itLow.midLabel, textSize(cfg.ltSwingsSize));
        label.set_textcolor(itLow.midLabel, cfg.ltBearColor);
      }
    }
    prevCLTL = cLTL;
    const cLTH = queryPatterns(itHigh.lastPrice, itHigh.midPrice, itHigh.prevPrice, true);
    if (cLTH && cLTH !== prevCLTH) {
      ltHigh.isCrossed = false;
      const tx = cfg.ltSwings === "\u25B2\u25BC" ? "\u25BC" : cfg.ltSwings === "\u25C9" ? "\u25C9" : gt(ltHigh.lastPrice, itHigh.midPrice) ? "LT-HL" : "LT-HH";
      ltHigh.lastPrice = itHigh.midPrice;
      ltHigh.lastIndex = itHigh.midIndex;
      if (cfg.ltSwings !== "Disabled" && itHigh.midLabel) {
        label.set_text(itHigh.midLabel, tx);
        label.set_size(itHigh.midLabel, textSize(cfg.ltSwingsSize));
        label.set_textcolor(itHigh.midLabel, cfg.ltBullColor);
      }
    }
    prevCLTH = cLTH;
    if (cfg.ltMarketStructures) {
      renderStructures(ltLow, false, "lt", "LT", cfg.ltBearColor, cfg.ltLineStyle, cfg.ltLineWidth, cfg.ltLabels === "Enabled");
      renderStructures(ltHigh, true, "lt", "LT", cfg.ltBullColor, cfg.ltLineStyle, cfg.ltLineWidth, cfg.ltLabels === "Enabled");
    }
    if (cfg.ltValidation === "Enabled") {
      validateStructures(ltLow, false, sweep, "LTL", cfg.ltLabels === "Enabled");
      validateStructures(ltHigh, true, sweep, "LTH", cfg.ltLabels === "Enabled");
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const col = (c) => c === null || c === void 0 || c === "" ? "transparent" : String(c);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: line.all().filter((l) => !isNaN(l.x1) && !isNaN(l.y1) && !isNaN(l.x2) && !isNaN(l.y2)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: col(l.color),
      width: l.width ?? 1,
      ...l.style && l.style !== "solid" ? { style: l.style } : {}
    })),
    boxes: box.all().filter((b) => ![b.left, b.right, b.top, b.bottom].some((v) => isNaN(v))).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: col(b.bgcolor),
      borderColor: col(b.border_color),
      ...b.text ? {
        text: b.text,
        textSize: b.text_size,
        textColor: col(b.text_color),
        textHAlign: b.text_halign,
        textVAlign: b.text_valign
      } : {}
    })),
    labels: label.all().filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: col(l.color),
      textColor: col(l.textcolor),
      style: l.style,
      size: l.size
    }))
  };
}
var IctAnchoredMarketStructuresWithValidation = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IctAnchoredMarketStructuresWithValidation,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

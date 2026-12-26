import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pure-price-action-structures.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  stSwings: "Disabled",
  stSwingsSZ: "Tiny",
  stMarketStructures: true,
  stMSTextT: "Disabled",
  stMSLineStyle: "Dotted",
  stMSLineWidth: 1,
  stBullMSColor: "#089981",
  stBearMSColor: "#f23645",
  itSwings: "Disabled",
  itSwingsSZ: "Small",
  itMarketStructures: true,
  itMSTextT: "Disabled",
  itMSLineStyle: "Dashed",
  itMSLineWidth: 1,
  itBullMSColor: "#089981",
  itBearMSColor: "#f23645",
  ltSwings: "\u25C9",
  ltSwingsSZ: "Normal",
  ltMarketStructures: true,
  ltMSTextT: "Enabled",
  ltMSLineStyle: "Solid",
  ltMSLineWidth: 1,
  ltBullMSColor: "#089981",
  ltBearMSColor: "#f23645"
};
var stGroup = "Short Term Structures";
var itGroup = "Intermediate Term Structures";
var ltGroup = "Long Term Structures";
var SIZES = ["Tiny", "Small", "Normal", "Large"];
var STYLES = ["Solid", "Dashed", "Dotted"];
var TOGGLE = ["Enabled", "Disabled"];
var LABELS_TITLE = "\u2003\u2003Market Structure Labels";
var STYLE_TITLE = "\u2003\u2003Line Style";
var inputConfig = [
  { id: "stSwings", type: "string", title: "Swings", defval: "Disabled", options: ["\u2981", "ST(H/L)", "Disabled"], inline: "NA", group: stGroup },
  { id: "stSwingsSZ", type: "string", title: "Size", defval: "Tiny", options: SIZES, inline: "NA", group: stGroup },
  { id: "stMarketStructures", type: "bool", title: "Market Structures", defval: true, group: stGroup },
  { id: "stMSTextT", type: "string", title: LABELS_TITLE, defval: "Disabled", options: TOGGLE, group: stGroup },
  { id: "stMSLineStyle", type: "string", title: STYLE_TITLE, defval: "Dotted", options: STYLES, inline: "LN", group: stGroup },
  { id: "stMSLineWidth", type: "int", title: "Width", defval: 1, min: 1, inline: "LN", group: stGroup },
  { id: "stBullMSColor", type: "color", title: "Swing and Line Colors, Bullish", defval: "#089981", inline: "MS", group: stGroup },
  { id: "stBearMSColor", type: "color", title: "Bearish", defval: "#f23645", inline: "MS", group: stGroup },
  { id: "itSwings", type: "string", title: "Swings", defval: "Disabled", options: ["\u25C8", "\u25B3\u25BD", "IT(H/L)", "Disabled"], inline: "NA", group: itGroup },
  { id: "itSwingsSZ", type: "string", title: "Size", defval: "Small", options: SIZES, inline: "NA", group: itGroup },
  { id: "itMarketStructures", type: "bool", title: "Market Structures", defval: true, group: itGroup },
  { id: "itMSTextT", type: "string", title: LABELS_TITLE, defval: "Disabled", options: TOGGLE, group: itGroup },
  { id: "itMSLineStyle", type: "string", title: STYLE_TITLE, defval: "Dashed", options: STYLES, inline: "LN", group: itGroup },
  { id: "itMSLineWidth", type: "int", title: "Width", defval: 1, min: 1, inline: "LN", group: itGroup },
  { id: "itBullMSColor", type: "color", title: "Swing and Line Colors, Bullish", defval: "#089981", inline: "MS", group: itGroup },
  { id: "itBearMSColor", type: "color", title: "Bearish", defval: "#f23645", inline: "MS", group: itGroup },
  { id: "ltSwings", type: "string", title: "Swings", defval: "\u25C9", options: ["\u25C9", "\u25B2\u25BC", "LT(H/L)", "Disabled"], inline: "NA", group: ltGroup },
  { id: "ltSwingsSZ", type: "string", title: "Size", defval: "Normal", options: SIZES, inline: "NA", group: ltGroup },
  { id: "ltMarketStructures", type: "bool", title: "Market Structures", defval: true, group: ltGroup },
  { id: "ltMSTextT", type: "string", title: LABELS_TITLE, defval: "Enabled", options: TOGGLE, group: ltGroup },
  { id: "ltMSLineStyle", type: "string", title: STYLE_TITLE, defval: "Solid", options: STYLES, inline: "LN", group: ltGroup },
  { id: "ltMSLineWidth", type: "int", title: "Width", defval: 1, min: 1, inline: "LN", group: ltGroup },
  { id: "ltBullMSColor", type: "color", title: "Swing and Line Colors, Bullish", defval: "#089981", inline: "MS", group: ltGroup },
  { id: "ltBearMSColor", type: "color", title: "Bearish", defval: "#f23645", inline: "MS", group: ltGroup }
];
var plotConfig = [];
var metadata = {
  title: "Pure Price Action Structures [LuxAlgo]",
  shortTitle: "LuxAlgo - Pure Price Action Structures",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var newSwings = () => ({
  lastPrice: NaN,
  midPrice: NaN,
  prevPrice: NaN,
  lastIndex: NaN,
  midIndex: NaN,
  prevIndex: NaN,
  lastLabel: null,
  midLabel: null,
  isCrossed: false
});
var textSize = (s) => s === "Tiny" ? "tiny" : s === "Small" ? "small" : s === "Normal" ? "normal" : "large";
var lineStyle = (s) => s === "Solid" ? "solid" : s === "Dotted" ? "dotted" : "dashed";
var queryPatterns = (last, mid, prev, isSwingHigh) => isSwingHigh ? lt(prev, mid) && ge(mid, last) : gt(prev, mid) && le(mid, last);
var updatePattern = (s, price, index) => {
  s.isCrossed = false;
  s.prevPrice = s.midPrice;
  s.midPrice = s.lastPrice;
  s.lastPrice = price;
  s.prevIndex = s.midIndex;
  s.midIndex = s.lastIndex;
  s.lastIndex = index;
  s.midLabel = s.lastLabel;
};
function copyPpasVars(v) {
  const map = /* @__PURE__ */ new Map();
  const lb = (l) => {
    if (!l)
      return null;
    let c = map.get(l);
    if (!c) {
      c = { ...l };
      map.set(l, c);
    }
    return c;
  };
  const labels = v.labels.map((l) => lb(l));
  const sw = (s) => ({ ...s, lastLabel: lb(s.lastLabel), midLabel: lb(s.midLabel) });
  return {
    labels,
    lines: v.lines.slice(),
    boxes: v.boxes.slice(),
    stMS: { ...v.stMS },
    itMS: { ...v.itMS },
    ltMS: { ...v.ltMS },
    stLow: sw(v.stLow),
    stHigh: sw(v.stHigh),
    itLow: sw(v.itLow),
    itHigh: sw(v.itHigh),
    ltLow: sw(v.ltLow),
    ltHigh: sw(v.ltHigh),
    cITL1: v.cITL1,
    cITH1: v.cITH1,
    cLTL1: v.cLTL1,
    cLTH1: v.cLTH1
  };
}
var trim = (list, onDelete) => {
  if (list.length > MAX_OBJECTS + 5)
    for (const old of list.splice(0, list.length - MAX_OBJECTS))
      onDelete?.(old);
};
var promote = (lb, text, size, css) => {
  if (!lb || lb.deleted)
    return;
  lb.text = text;
  lb.size = textSize(size);
  lb.textColor = css;
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      return {
        steps: [],
        vars: {
          labels: [],
          lines: [],
          boxes: [],
          stMS: { type: 0 },
          itMS: { type: 0 },
          ltMS: { type: 0 },
          stLow: newSwings(),
          stHigh: newSwings(),
          itLow: newSwings(),
          itHigh: newSwings(),
          ltLow: newSwings(),
          ltHigh: newSwings(),
          cITL1: false,
          cITH1: false,
          cLTL1: false,
          cLTH1: false
        },
        lists: [],
        series: []
      };
    },
    copyVars: copyPpasVars,
    bar(s, i, bars) {
      const v = s.vars;
      const { labels, lines, boxes, stMS, itMS, ltMS, stLow, stHigh, itLow, itHigh, ltLow, ltHigh } = v;
      const newLabel = (l) => {
        const o = { ...l, deleted: false };
        labels.push(o);
        trim(labels, (old) => {
          old.deleted = true;
        });
        return o;
      };
      const renderStructures = (sw, isBullish, ms, termText, css, style, width, labelEnabled) => {
        const close = bars[i].close;
        const condition = isBullish ? gt(close, sw.lastPrice) : lt(close, sw.lastPrice);
        if (!condition || sw.isCrossed)
          return;
        sw.isCrossed = true;
        lines.push({ x1: sw.lastIndex, x2: i, y: sw.lastPrice, color: css, style: lineStyle(style), width });
        trim(lines);
        if (labelEnabled) {
          boxes.push({
            x1: sw.lastIndex,
            x2: i,
            y: sw.lastPrice,
            text: ms.type === (isBullish ? -1 : 1) ? `${termText}-MSS` : `${termText}-BOS`,
            textColor: String(color.new(css, 17)),
            vAlign: isBullish ? "bottom" : "top"
          });
          trim(boxes);
        }
        ms.type = isBullish ? 1 : -1;
      };
      const b = bars[i];
      const b1 = i >= 1 ? bars[i - 1] : null;
      const b2 = i >= 2 ? bars[i - 2] : null;
      if (queryPatterns(b.low, b1 ? b1.low : NaN, b2 ? b2.low : NaN, false)) {
        updatePattern(stLow, b1.low, i - 1);
        const TX = cfg.stSwings === "\u2981" ? "\u2981" : gt(stLow.midPrice, stLow.lastPrice) ? "ST-LL" : "ST-LH";
        stLow.lastLabel = newLabel({
          x: stLow.lastIndex,
          y: stLow.lastPrice,
          text: TX,
          textColor: cfg.stSwings !== "Disabled" ? cfg.stBearMSColor : null,
          style: "label_up",
          size: textSize(cfg.stSwingsSZ)
        });
      }
      if (queryPatterns(b.high, b1 ? b1.high : NaN, b2 ? b2.high : NaN, true)) {
        updatePattern(stHigh, b1.high, i - 1);
        const TX = cfg.stSwings === "\u2981" ? "\u2981" : gt(stHigh.midPrice, stHigh.lastPrice) ? "ST-HL" : "ST-HH";
        stHigh.lastLabel = newLabel({
          x: i - 1,
          y: b1.high,
          text: TX,
          textColor: cfg.stSwings !== "Disabled" ? cfg.stBullMSColor : null,
          style: "label_down",
          size: textSize(cfg.stSwingsSZ)
        });
      }
      if (cfg.stMarketStructures) {
        const on = cfg.stMSTextT === "Enabled";
        renderStructures(stLow, false, stMS, "ST", cfg.stBearMSColor, cfg.stMSLineStyle, cfg.stMSLineWidth, on);
        renderStructures(stHigh, true, stMS, "ST", cfg.stBullMSColor, cfg.stMSLineStyle, cfg.stMSLineWidth, on);
      }
      const cITL = queryPatterns(stLow.lastPrice, stLow.midPrice, stLow.prevPrice, false);
      if (cITL && cITL !== v.cITL1) {
        updatePattern(itLow, stLow.midPrice, stLow.midIndex);
        itLow.lastLabel = stLow.midLabel;
        if (cfg.itSwings !== "Disabled") {
          const TX = cfg.itSwings === "\u25B3\u25BD" ? "\u25B3" : cfg.itSwings === "\u25C8" ? "\u25C8" : gt(itLow.lastPrice, itLow.midPrice) ? "IT-LH" : "IT-LL";
          promote(stLow.midLabel, TX, cfg.itSwingsSZ, cfg.itBearMSColor);
        }
      }
      v.cITL1 = cITL;
      const cITH = queryPatterns(stHigh.lastPrice, stHigh.midPrice, stHigh.prevPrice, true);
      if (cITH && cITH !== v.cITH1) {
        updatePattern(itHigh, stHigh.midPrice, stHigh.midIndex);
        itHigh.lastLabel = stHigh.midLabel;
        if (cfg.itSwings !== "Disabled") {
          const TX = cfg.itSwings === "\u25B3\u25BD" ? "\u25BD" : cfg.itSwings === "\u25C8" ? "\u25C8" : gt(itHigh.lastPrice, itHigh.midPrice) ? "IT-HH" : "IT-HL";
          promote(stHigh.midLabel, TX, cfg.itSwingsSZ, cfg.itBullMSColor);
        }
      }
      v.cITH1 = cITH;
      if (cfg.itMarketStructures) {
        const on = cfg.itMSTextT === "Enabled";
        renderStructures(itLow, false, itMS, "IT", cfg.itBearMSColor, cfg.itMSLineStyle, cfg.itMSLineWidth, on);
        renderStructures(itHigh, true, itMS, "IT", cfg.itBullMSColor, cfg.itMSLineStyle, cfg.itMSLineWidth, on);
      }
      const cLTL = queryPatterns(itLow.lastPrice, itLow.midPrice, itLow.prevPrice, false);
      if (cLTL && cLTL !== v.cLTL1) {
        ltLow.isCrossed = false;
        const TX = cfg.ltSwings === "\u25B2\u25BC" ? "\u25B2" : cfg.ltSwings === "\u25C9" ? "\u25C9" : gt(ltLow.lastPrice, itLow.midPrice) ? "LT-LL" : "LT-LH";
        ltLow.lastPrice = itLow.midPrice;
        ltLow.lastIndex = itLow.midIndex;
        if (cfg.ltSwings !== "Disabled")
          promote(itLow.midLabel, TX, cfg.ltSwingsSZ, cfg.ltBearMSColor);
      }
      v.cLTL1 = cLTL;
      const cLTH = queryPatterns(itHigh.lastPrice, itHigh.midPrice, itHigh.prevPrice, true);
      if (cLTH && cLTH !== v.cLTH1) {
        ltHigh.isCrossed = false;
        const TX = cfg.ltSwings === "\u25B2\u25BC" ? "\u25BC" : cfg.ltSwings === "\u25C9" ? "\u25C9" : gt(ltHigh.lastPrice, itHigh.midPrice) ? "LT-HL" : "LT-HH";
        ltHigh.lastPrice = itHigh.midPrice;
        ltHigh.lastIndex = itHigh.midIndex;
        if (cfg.ltSwings !== "Disabled")
          promote(itHigh.midLabel, TX, cfg.ltSwingsSZ, cfg.ltBullMSColor);
      }
      v.cLTH1 = cLTH;
      if (cfg.ltMarketStructures) {
        const on = cfg.ltMSTextT === "Enabled";
        renderStructures(ltLow, false, ltMS, "LT", cfg.ltBearMSColor, cfg.ltMSLineStyle, cfg.ltMSLineWidth, on);
        renderStructures(ltHigh, true, ltMS, "LT", cfg.ltBullMSColor, cfg.ltMSLineStyle, cfg.ltMSLineWidth, on);
      }
    },
    result(s, bars) {
      const { labels, lines, boxes } = s.vars;
      const T = (index) => bars[index].time;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: lines.map((l) => ({
          time1: T(l.x1),
          price1: l.y,
          time2: T(l.x2),
          price2: l.y,
          color: l.color,
          width: l.width,
          ...l.style !== "solid" ? { style: l.style } : {}
        })),
        boxes: boxes.map((bx) => ({
          time1: T(bx.x1),
          price1: bx.y,
          time2: T(bx.x2),
          price2: bx.y,
          bgColor: "transparent",
          borderColor: "transparent",
          text: bx.text,
          textColor: bx.textColor,
          textSize: "tiny",
          textHAlign: "left",
          textVAlign: bx.vAlign
        })),
        labels: labels.map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.text,
          color: "transparent",
          textColor: l.textColor ?? "transparent",
          style: l.style,
          size: l.size
        }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var PurePriceActionStructures = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PurePriceActionStructures,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

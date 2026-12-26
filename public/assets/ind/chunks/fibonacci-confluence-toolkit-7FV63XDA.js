import {
  backgroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-confluence-toolkit.ts
import { taStep, str, color } from "oakscriptjs";
var defaultInputs = {
  bullCHoCHs: true,
  ltBullMSColor: "#089981",
  bearCHoCHs: true,
  ltBearMSColor: "#f23645",
  areaOfInt: "Enabled",
  ltMSLineStyle: "Solid",
  ltMSLineWidth: 2,
  show0: true,
  value0: 0,
  show0236: false,
  value0236: 0.236,
  show0382: true,
  value0382: 0.382,
  show05: true,
  value05: 0.5,
  show0618: true,
  value0618: 0.618,
  show065: false,
  value065: 0.65,
  show0786: true,
  value0786: 0.786,
  show1: true,
  value1: 1,
  ltSwings: "Disabled",
  ltSwingsSZ: "Tiny",
  engulf: "Structure Based",
  engulfSZ: "Tiny"
};
var G_MS = "Market Patterns";
var G_FIB = "Retracement Levels";
var G_SW = "Swing Levels & Engulfing Patterns";
var SIZES = ["Tiny", "Small", "Normal", "Large"];
var inputConfig = [
  { id: "bullCHoCHs", type: "bool", title: "Bullish Structures", defval: true, inline: "MS", group: G_MS },
  { id: "ltBullMSColor", type: "color", title: "", defval: "#089981", inline: "MS", group: G_MS },
  { id: "bearCHoCHs", type: "bool", title: "Bearish Structures", defval: true, inline: "MS1", group: G_MS },
  { id: "ltBearMSColor", type: "color", title: "", defval: "#f23645", inline: "MS1", group: G_MS },
  { id: "areaOfInt", type: "string", title: "Highlight Area of Interest", defval: "Enabled", options: ["Enabled", "Disabled"], group: G_MS },
  { id: "ltMSLineStyle", type: "string", title: "CHoCH Line", defval: "Solid", options: ["Solid", "Dashed", "Dotted"], inline: "LN", group: G_MS },
  { id: "ltMSLineWidth", type: "int", title: "Width", defval: 2, min: 1, inline: "LN", group: G_MS },
  { id: "show0", type: "bool", title: "", defval: true, inline: "Level0", group: G_FIB },
  { id: "value0", type: "float", title: "", defval: 0, inline: "Level0", group: G_FIB },
  { id: "show0236", type: "bool", title: "", defval: false, inline: "Level0", group: G_FIB },
  { id: "value0236", type: "float", title: "", defval: 0.236, inline: "Level0", group: G_FIB },
  { id: "show0382", type: "bool", title: "", defval: true, inline: "Level1", group: G_FIB },
  { id: "value0382", type: "float", title: "", defval: 0.382, inline: "Level1", group: G_FIB },
  { id: "show05", type: "bool", title: "", defval: true, inline: "Level1", group: G_FIB },
  { id: "value05", type: "float", title: "", defval: 0.5, inline: "Level1", group: G_FIB },
  { id: "show0618", type: "bool", title: "", defval: true, inline: "Level2", group: G_FIB },
  { id: "value0618", type: "float", title: "", defval: 0.618, inline: "Level2", group: G_FIB },
  { id: "show065", type: "bool", title: "", defval: false, inline: "Level2", group: G_FIB },
  { id: "value065", type: "float", title: "", defval: 0.65, inline: "Level2", group: G_FIB },
  { id: "show0786", type: "bool", title: "", defval: true, inline: "Level3", group: G_FIB },
  { id: "value0786", type: "float", title: "", defval: 0.786, inline: "Level3", group: G_FIB },
  { id: "show1", type: "bool", title: "", defval: true, inline: "Level3", group: G_FIB },
  { id: "value1", type: "float", title: "", defval: 1, inline: "Level3", group: G_FIB },
  { id: "ltSwings", type: "string", title: "Swing Levels", defval: "Disabled", options: ["\u25C9", "\u25B3\u25BD", "H/L", "Disabled"], inline: "NA", group: G_SW },
  { id: "ltSwingsSZ", type: "string", title: "Size", defval: "Tiny", options: SIZES, inline: "NA", group: G_SW },
  { id: "engulf", type: "string", title: "Engulfing Candle Patterns", defval: "Structure Based", options: ["All", "Structure Based", "Disabled"], inline: "NA1", group: G_SW },
  { id: "engulfSZ", type: "string", title: "", defval: "Tiny", options: SIZES, inline: "NA1", group: G_SW }
];
var plotConfig = [];
var metadata = {
  title: "Fibonacci Confluence Toolkit [LuxAlgo]",
  shortTitle: "LuxAlgo - Fibonacci Confluence Toolkit",
  overlay: true
};
var MAX_OBJECTS = 500;
var TT_BEAR = "A bearish engulfing pattern is a two-candle reversal pattern that often signals a potential shift from an uptrend to a downtrend.";
var TT_BULL = "A bullish engulfing pattern is a two-candle reversal pattern that typically signals a potential shift from a downtrend to an uptrend in price.";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var structure = () => ({
  lastPrice: NaN,
  midPrice: NaN,
  prevPrice: NaN,
  lastIndex: NaN,
  midIndex: NaN,
  prevIndex: NaN,
  lastLabel: null,
  midLabel: null,
  prevLabel: null,
  isCrossed: false,
  isCHoCH: false,
  measure: false,
  lwest: NaN,
  hghst: NaN,
  zone: null
});
var textSize = (s) => s === "Tiny" ? "tiny" : s === "Small" ? "small" : s === "Normal" ? "normal" : "large";
var lineStyle = (s) => s === "Dotted" ? "dotted" : s === "Dashed" ? "dashed" : "solid";
function copyToolkitVars(v) {
  const seen = /* @__PURE__ */ new Map();
  const dup = (o) => {
    if (o === null)
      return o;
    let c = seen.get(o);
    if (!c) {
      c = { ...o };
      seen.set(o, c);
    }
    return c;
  };
  const st = (x) => ({
    ...x,
    lastLabel: dup(x.lastLabel),
    midLabel: dup(x.midLabel),
    prevLabel: dup(x.prevLabel),
    zone: dup(x.zone)
  });
  const fibs = (f) => {
    const lines = {};
    const labels = {};
    for (const k of Object.keys(f.lines))
      lines[k] = dup(f.lines[k]);
    for (const k of Object.keys(f.labels))
      labels[k] = dup(f.labels[k]);
    return { lines, labels };
  };
  return {
    lines: v.lines.map(dup),
    labels: v.labels.map(dup),
    boxes: v.boxes.map(dup),
    stLow: st(v.stLow),
    stHigh: st(v.stHigh),
    itLow: st(v.itLow),
    itHigh: st(v.itHigh),
    ltLow: st(v.ltLow),
    ltHigh: st(v.ltHigh),
    ltMS: { ...v.ltMS },
    bullFibs: fibs(v.bullFibs),
    bearFibs: fibs(v.bearFibs),
    prevITL: v.prevITL,
    prevITH: v.prevITH,
    prevLTL: v.prevLTL,
    prevLTH: v.prevLTH
  };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let MINTICK = mintickOf(void 0);
  let bullColor = "";
  let bearColor = "";
  let bars = [];
  let v = null;
  const msStyle = lineStyle(cfg.ltMSLineStyle);
  const msWidth = Math.trunc(cfg.ltMSLineWidth);
  const middle = [
    ["0_786", cfg.show0786, cfg.value0786],
    ["0_65", cfg.show065, cfg.value065],
    ["0_618", cfg.show0618, cfg.value0618],
    ["0_5", cfg.show05, cfg.value05],
    ["0_382", cfg.show0382, cfg.value0382],
    ["0_236", cfg.show0236, cfg.value0236]
  ];
  const anyShown = cfg.show1 || cfg.show0 || middle.some(([, show]) => show);
  const limit = (list) => {
    if (list.length > MAX_OBJECTS + 5)
      for (const o of list.splice(0, list.length - MAX_OBJECTS))
        o.deleted = true;
  };
  const newLine = (x1, y1, x2, y2, lineColor, style = "solid", width = 1) => {
    const o = { x1, y1, x2, y2, color: lineColor, style, width, deleted: false };
    v.lines.push(o);
    limit(v.lines);
    return o;
  };
  const newLabel = (l) => {
    const o = { ...l, deleted: false };
    v.labels.push(o);
    limit(v.labels);
    return o;
  };
  const newBox = (b) => {
    const o = { ...b, deleted: false };
    v.boxes.push(o);
    limit(v.boxes);
    return o;
  };
  const priceLabel = (x, y, level) => {
    const text = str.tostring(level) + " \xB7 " + str.tostring(y, "mintick", MINTICK);
    return newLabel({ x, y, text, textColor: null, style: "label_left", size: "small", tooltip: text });
  };
  const setX2 = (l, x) => {
    if (l && !l.deleted)
      l.x2 = x;
  };
  const setX = (l, x) => {
    if (l && !l.deleted)
      l.x = x;
  };
  const query = (s, isSwingHigh) => isSwingHigh ? lt(s.prevPrice, s.midPrice) && ge(s.midPrice, s.lastPrice) : gt(s.prevPrice, s.midPrice) && le(s.midPrice, s.lastPrice);
  const update = (s, price, index) => {
    s.isCrossed = false;
    s.prevPrice = s.midPrice;
    s.midPrice = s.lastPrice;
    s.lastPrice = price;
    s.prevIndex = s.midIndex;
    s.midIndex = s.lastIndex;
    s.lastIndex = index;
    s.prevLabel = s.midLabel;
    s.midLabel = s.lastLabel;
  };
  const manageFibs = (f, render, isBullish, rHighI, rHighV, rLowI, rLowV, c, i) => {
    if (render) {
      const range = Math.abs(rHighV - rLowV);
      const m = (rHighV - rLowV) / (rHighI - rLowI);
      const b = rLowV - m * rLowI;
      if (anyShown)
        f.lines.ref = newLine(rLowI, rLowV, rHighI, rHighV, c, "dashed");
      if (cfg.show1) {
        const ln1 = f.lines["1"] ?? null;
        if (ln1 && !ln1.deleted)
          ln1.color = c;
        setX2(ln1, i + 1);
        setX(f.labels["1"] ?? null, i + 1);
      }
      for (const [key, show, level] of middle) {
        if (!show)
          continue;
        const value = isBullish ? rHighV - range * level : rLowV + range * level;
        f.lines[key] = newLine(Math.ceil((value - b) / m), value, i + 1, value, c, "dotted");
        f.labels[key] = priceLabel(i + 1, value, level);
      }
      if (cfg.show0) {
        const value = isBullish ? rHighV : rLowV;
        f.lines["0"] = newLine(isBullish ? rHighI : rLowI, value, i + 1, value, c);
        f.labels["0"] = priceLabel(i + 1, value, cfg.value0);
      }
    } else {
      const shown = [["1", cfg.show1], ...middle.map(([key, show]) => [key, show]), ["0", cfg.show0]];
      for (const [key, show] of shown) {
        if (!show)
          continue;
        setX2(f.lines[key] ?? null, i + 1);
        setX(f.labels[key] ?? null, i + 1);
      }
    }
  };
  const renderStructures = (s, isBullish, c, i) => {
    const bar = bars[i];
    const condition = isBullish ? gt(bar.close, s.lastPrice) : lt(bar.close, s.lastPrice);
    if (condition && !s.isCrossed) {
      s.isCrossed = true;
      if (v.ltMS.lastType === (isBullish ? -1 : 1)) {
        s.isCHoCH = true;
        s.measure = false;
        newLine(s.lastIndex, s.lastPrice, i, s.lastPrice, c, msStyle, msWidth);
        let value = isBullish ? bar.low : bar.high;
        let index = i;
        for (let k = 1; k <= i - s.lastIndex; k++) {
          const past = bars[i - k];
          if (isBullish ? lt(past.low, value) : gt(past.high, value)) {
            value = isBullish ? past.low : past.high;
            index = i - k;
          }
        }
        const f = isBullish ? v.bullFibs : v.bearFibs;
        f.lines["1"] = newLine(index, value, i, value, null);
        f.labels["1"] = priceLabel(i, value, 1);
        const text = "1 \xB7 " + str.tostring(value, "mintick", MINTICK);
        f.labels["1"].text = text;
        f.labels["1"].tooltip = text;
        s.lwest = isBullish ? value : bar.low;
        s.hghst = isBullish ? bar.high : value;
        s.zone = newBox({
          left: i,
          top: isBullish ? s.lastPrice : value,
          right: i + 1,
          bottom: isBullish ? value : s.lastPrice,
          bg: cfg.areaOfInt === "Enabled" ? String(color.new(c, 89)) : null,
          text: "",
          textColor: null,
          textVAlign: null
        });
        newBox({
          left: s.lastIndex,
          top: s.lastPrice,
          right: i,
          bottom: s.lastPrice,
          bg: null,
          text: "CHoCH",
          textColor: String(color.new(c, 17)),
          textVAlign: isBullish ? "bottom" : "top"
        });
      } else {
        s.isCHoCH = false;
      }
      v.ltMS.prevType = v.ltMS.lastType;
      v.ltMS.lastType = isBullish ? 1 : -1;
    } else if (s.isCHoCH) {
      if (isBullish ? gt(bar.low, s.lwest) : lt(bar.high, s.hghst)) {
        if (s.zone && !s.zone.deleted)
          s.zone.right = i + 1;
      } else {
        s.isCHoCH = false;
      }
    }
  };
  const longTerm = (lt_, it, isHigh, i) => {
    lt_.isCrossed = false;
    if (v.ltMS.lastType === (isHigh ? 1 : -1) && v.ltMS.prevType !== v.ltMS.lastType && !lt_.measure) {
      lt_.measure = true;
      const f = isHigh ? v.bullFibs : v.bearFibs;
      const ln1 = f.lines["1"] ?? null;
      const anchorX = ln1 && !ln1.deleted ? ln1.x1 : NaN;
      const zone = lt_.zone && !lt_.zone.deleted ? lt_.zone : null;
      if (isHigh)
        manageFibs(f, true, true, it.midIndex, it.midPrice, anchorX, zone ? Math.min(zone.top, zone.bottom) : NaN, bullColor, i);
      else
        manageFibs(f, true, false, anchorX, zone ? Math.max(zone.top, zone.bottom) : NaN, it.midIndex, it.midPrice, bearColor, i);
    }
    const tx = isHigh ? cfg.ltSwings === "\u25B3\u25BD" ? "\u25BD" : cfg.ltSwings === "\u25C9" ? "\u25C9" : gt(lt_.lastPrice, it.midPrice) ? "HL" : "HH" : cfg.ltSwings === "\u25B3\u25BD" ? "\u25B3" : cfg.ltSwings === "\u25C9" ? "\u25C9" : gt(lt_.lastPrice, it.midPrice) ? "LL" : "LH";
    lt_.lastPrice = it.midPrice;
    lt_.lastIndex = it.midIndex;
    if (cfg.ltSwings !== "Disabled" && it.midLabel && !it.midLabel.deleted) {
      it.midLabel.text = tx;
      it.midLabel.size = textSize(cfg.ltSwingsSZ);
      it.midLabel.textColor = isHigh ? bullColor : bearColor;
    }
  };
  const engulfOn = cfg.engulf !== "Disabled";
  return {
    init(_bars, chart) {
      const CHART_BG = backgroundColorOf(chart);
      MINTICK = mintickOf(chart);
      bullColor = cfg.bullCHoCHs ? cfg.ltBullMSColor : CHART_BG;
      bearColor = cfg.bearCHoCHs ? cfg.ltBearMSColor : CHART_BG;
      const bodyEma = taStep.ema(14);
      const s = {
        bodyEma,
        body: [],
        bodyAvg: [],
        steps: [bodyEma],
        vars: {
          lines: [],
          labels: [],
          boxes: [],
          stLow: structure(),
          stHigh: structure(),
          itLow: structure(),
          itHigh: structure(),
          ltLow: structure(),
          ltHigh: structure(),
          ltMS: { lastType: 0, prevType: 0 },
          bullFibs: { lines: {}, labels: {} },
          bearFibs: { lines: {}, labels: {} },
          prevITL: false,
          prevITH: false,
          prevLTL: false,
          prevLTH: false
        },
        lists: [],
        series: []
      };
      s.series = [s.body, s.bodyAvg];
      return s;
    },
    copyVars: copyToolkitVars,
    bar(s, i, allBars) {
      bars = allBars;
      v = s.vars;
      const bar = bars[i];
      const b = bar;
      s.body[i] = Math.max(b.close, b.open) - Math.min(b.close, b.open);
      s.bodyAvg[i] = s.bodyEma.step(s.body[i]);
      if (i >= 2) {
        const l1 = bars[i - 1].low;
        if (gt(bars[i - 2].low, l1) && le(l1, bar.low)) {
          update(v.stLow, l1, i - 1);
          v.stLow.lastLabel = newLabel({ x: i - 1, y: l1, text: "\u2981", textColor: null, style: "label_up", size: "normal", tooltip: "" });
        }
        const h1 = bars[i - 1].high;
        if (lt(bars[i - 2].high, h1) && ge(h1, bar.high)) {
          update(v.stHigh, h1, i - 1);
          v.stHigh.lastLabel = newLabel({ x: i - 1, y: h1, text: "\u2981", textColor: null, style: "label_down", size: "normal", tooltip: "" });
        }
      }
      const cITL = query(v.stLow, false);
      if (cITL && !v.prevITL && i > 0) {
        update(v.itLow, v.stLow.midPrice, v.stLow.midIndex);
        v.itLow.lastLabel = v.stLow.midLabel;
      }
      v.prevITL = cITL;
      const cITH = query(v.stHigh, true);
      if (cITH && !v.prevITH && i > 0) {
        update(v.itHigh, v.stHigh.midPrice, v.stHigh.midIndex);
        v.itHigh.lastLabel = v.stHigh.midLabel;
      }
      v.prevITH = cITH;
      const cLTL = query(v.itLow, false);
      if (cLTL && !v.prevLTL && i > 0)
        longTerm(v.ltLow, v.itLow, false, i);
      v.prevLTL = cLTL;
      if (v.ltLow.isCHoCH && v.ltLow.measure && lt(bar.high, v.ltLow.hghst))
        manageFibs(v.bearFibs, false, false, 0, 0, 0, 0, "", i);
      const cLTH = query(v.itHigh, true);
      if (cLTH && !v.prevLTH && i > 0)
        longTerm(v.ltHigh, v.itHigh, true, i);
      v.prevLTH = cLTH;
      if (v.ltHigh.isCHoCH && v.ltHigh.measure && gt(bar.low, v.ltHigh.lwest))
        manageFibs(v.bullFibs, false, true, 0, 0, 0, 0, "", i);
      renderStructures(v.ltLow, false, bearColor, i);
      renderStructures(v.ltHigh, true, bullColor, i);
      if (engulfOn && i > 0) {
        const p = bars[i - 1];
        const avg = s.bodyAvg[i] ?? NaN;
        const prevAvg = s.bodyAvg[i - 1] ?? NaN;
        const longBody = gt(s.body[i], avg);
        const prevSmall = lt(s.body[i - 1], prevAvg);
        const white = lt(bar.open, bar.close);
        const black = gt(bar.open, bar.close);
        const bearish = black && longBody && lt(p.open, p.close) && prevSmall && le(bar.close, p.open) && ge(bar.open, p.close) && (lt(bar.close, p.open) || gt(bar.open, p.close));
        const bullish = white && longBody && gt(p.open, p.close) && prevSmall && ge(bar.close, p.open) && le(bar.open, p.close) && (gt(bar.close, p.open) || lt(bar.open, p.close));
        const all = cfg.engulf === "All";
        const zoneEdge = (s2, top) => s2.zone && !s2.zone.deleted ? top ? Math.max(s2.zone.top, s2.zone.bottom) : Math.min(s2.zone.top, s2.zone.bottom) : NaN;
        if (bearish && (all || v.ltLow.isCHoCH && v.ltLow.measure && gt(bar.close, zoneEdge(v.ltLow, false)))) {
          newLabel({ x: i, y: bar.high, text: "\u25BC", textColor: bearColor, style: "label_down", size: textSize(cfg.engulfSZ), tooltip: TT_BEAR });
        }
        if (bullish && (all || v.ltHigh.isCHoCH && v.ltHigh.measure && lt(bar.close, zoneEdge(v.ltHigh, true)))) {
          newLabel({ x: i, y: bar.low, text: "\u25B2", textColor: bullColor, style: "label_up", size: textSize(cfg.engulfSZ), tooltip: TT_BULL });
        }
      }
    },
    result(s, bars2) {
      const v2 = s.vars;
      const interval = barInterval(bars2);
      const T = (index) => barTime(bars2, index, interval);
      const ok = (...v3) => v3.every((x) => Number.isFinite(x));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        // an object with an na coordinate is not drawn
        lines: v2.lines.filter((l) => ok(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
          time1: T(l.x1),
          price1: l.y1,
          time2: T(l.x2),
          price2: l.y2,
          color: l.color ?? "transparent",
          ...l.width !== 1 ? { width: l.width } : {},
          ...l.style !== "solid" ? { style: l.style } : {}
        })),
        labels: v2.labels.filter((l) => ok(l.x, l.y)).map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.text,
          color: "transparent",
          textColor: l.textColor ?? "transparent",
          ...l.style !== "label_down" ? { style: l.style } : {},
          ...l.size !== "normal" ? { size: l.size } : {},
          ...l.tooltip ? { tooltip: l.tooltip } : {}
        })),
        boxes: v2.boxes.filter((b) => ok(b.left, b.top, b.right, b.bottom)).map((b) => ({
          time1: T(b.left),
          price1: b.top,
          time2: T(b.right),
          price2: b.bottom,
          bgColor: b.bg ?? "transparent",
          borderColor: "transparent",
          ...b.text ? { text: b.text, textSize: "tiny", textHAlign: "left", textVAlign: b.textVAlign ?? void 0, textColor: b.textColor ?? void 0 } : {}
        }))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var FibonacciConfluenceToolkit = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FibonacciConfluenceToolkit,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-projection-with-volume-delta-profile.ts
import { color, math, str, barTime } from "oakscriptjs";
var defaultInputs = {
  prd: 100,
  lvl: 0.618,
  fibColor236: "#f23645",
  fibColor382: "#81c784",
  fibColor500: "#4caf50",
  fibColor618: "#089981",
  fibColor786: "#64b5f6",
  fibLineWidth: 2,
  showlab: false,
  fibLabelColor: "#FFFFFF",
  fibLabelSizeStr: "Small",
  loLineColor: "#4CAF50",
  hiLineColor: "#F23645",
  hiloLineWidth: 2,
  showFibProfile: true,
  rows: 10,
  flipOrder: false,
  bullColor: "#089981B3",
  bearColor: "#FF9800B3",
  showFibDelta: false,
  deltaMaxWidth: 30,
  deltaBullColor: "#00E67633",
  deltaBearColor: "#F2364533",
  projLineBullColor: "#4CAF50",
  projLineBearColor: "#F23645",
  projLineWidth: 2,
  projLineStyleStr: "Arrow Right",
  projPercBullColor: "#4CAF50",
  projPercBearColor: "#F23645",
  projPercTextColor: "#FFFFFF",
  projPercLabelSizeStr: "Small",
  projBoxBgOn: true,
  projBoxBgColor: "#2962FF33",
  projBoxBorderOn: true,
  projBoxBorderCol: "#FFFFFF",
  projBoxBorderW: 1,
  projBoxBorderStyleStr: "Solid",
  projBoxTextHAlignStr: "Center",
  projBoxTextVAlignStr: "Center",
  projBoxTextColor: "#FFFFFF",
  projBoxTextSizeStr: "Normal"
};
var SIZES = ["Tiny", "Small", "Normal", "Large", "Huge"];
var FIB_TIP = "0.236 Color:\nLine and label color for the 23.6% Fibonacci retracement level.\n\n0.382 Color:\nLine and label color for the 38.2% Fibonacci retracement level.\n\n0.500 Color:\nLine and label color for the 50.0% Fibonacci retracement level.\n\n0.618 Color:\nLine and label color for the 61.8% Fibonacci retracement level.\n\n0.786 Color:\nLine and label color for the 78.6% Fibonacci retracement level.\n\nFib Line Width:\nThickness of all horizontal Fibonacci retracement lines.";
var inputConfig = [
  {
    id: "prd",
    type: "int",
    title: "Period",
    defval: 100,
    group: "Fib Settings",
    inline: "fibColor",
    tooltip: "Period:\nNumber of bars used to detect swing highs and swing lows. Larger values give fewer but larger swings."
  },
  {
    id: "lvl",
    type: "float",
    title: "Projection Level",
    defval: 0.618,
    options: ["0.236", "0.382", "0.5", "0.618", "0.786"],
    group: "Fib Settings",
    tooltip: "Projection Level:\nFibonacci ratio used to calculate the projected future swing targets (e.g. 61.8%)."
  },
  { id: "fibColor236", type: "color", title: "0.236", defval: "#f23645", group: "Fib Levels Style", inline: "fibColor" },
  { id: "fibColor382", type: "color", title: "0.382", defval: "#81c784", group: "Fib Levels Style", inline: "fibColor" },
  { id: "fibColor500", type: "color", title: "0.500", defval: "#4caf50", group: "Fib Levels Style", inline: "fibColor" },
  { id: "fibColor618", type: "color", title: "0.618", defval: "#089981", group: "Fib Levels Style", inline: "fibColor" },
  { id: "fibColor786", type: "color", title: "0.786", defval: "#64b5f6", group: "Fib Levels Style", inline: "fibColor" },
  {
    id: "fibLineWidth",
    type: "int",
    title: "Fib Line Width",
    defval: 2,
    min: 1,
    max: 5,
    group: "Fib Levels Style",
    inline: "fibColor",
    tooltip: FIB_TIP
  },
  { id: "showlab", type: "bool", title: "Fib Labels", defval: false, group: "Fib Levels Style", inline: "fiblab" },
  { id: "fibLabelColor", type: "color", title: "", defval: "#FFFFFF", group: "Fib Levels Style", inline: "fiblab" },
  {
    id: "fibLabelSizeStr",
    type: "string",
    title: "",
    defval: "Small",
    options: SIZES,
    group: "Fib Levels Style",
    inline: "fiblab",
    tooltip: "Fib Labels:\nShow or hide percentage labels at each Fibonacci retracement line.\n\nFib Label Text Color:\nText color of Fibonacci retracement labels.\n\nFib Label Size:\nFont size of Fibonacci retracement labels."
  },
  { id: "loLineColor", type: "color", title: "Low Line", defval: "#4CAF50", group: "Swing High/Low Lines Style", inline: "hi" },
  { id: "hiLineColor", type: "color", title: "High Line", defval: "#F23645", group: "Swing High/Low Lines Style", inline: "hi" },
  {
    id: "hiloLineWidth",
    type: "int",
    title: "Width",
    defval: 2,
    min: 1,
    max: 5,
    group: "Swing High/Low Lines Style",
    inline: "hi",
    tooltip: "Low Line Color:\nColor for the most recent swing low horizontal guide line.\n\nHigh Line Color:\nColor for the most recent swing high horizontal guide line.\n\nSwing Line Width:\nThickness of both swing high and swing low guide lines."
  },
  { id: "showFibProfile", type: "bool", title: "Fib Volume Profile", defval: true, group: "Fib Volume Profile", inline: "fibprof" },
  { id: "rows", type: "int", title: "Rows", defval: 10, min: 2, max: 100, group: "Fib Volume Profile", inline: "fibprof" },
  {
    id: "flipOrder",
    type: "bool",
    title: "Flip Bull/Bear",
    defval: false,
    group: "Fib Volume Profile",
    inline: "fibprof",
    tooltip: "Fib Volume Profile:\nEnable or disable the main volume profile drawn between the last swing high and low.\n\nRows:\nNumber of price rows (bins) used in the Fib volume profile. More rows = finer detail.\n\nFlip Bull/Bear:\nSwap the horizontal position of bullish and bearish volume bars in the profile."
  },
  { id: "bullColor", type: "color", title: "Bull", defval: "#089981B3", group: "Fib Volume Profile", inline: "volColor" },
  {
    id: "bearColor",
    type: "color",
    title: "Bear",
    defval: "#FF9800B3",
    group: "Fib Volume Profile",
    inline: "volColor",
    tooltip: "Bull Volume Color:\nBase color used for bullish (up-bar) volume in the Fib volume profile.\n\nBear Volume Color:\nBase color used for bearish (down-bar) volume in the Fib volume profile."
  },
  { id: "showFibDelta", type: "bool", title: "Fib Volume Delta", defval: false, group: "Fib Volume Delta Profile", inline: "delta" },
  {
    id: "deltaMaxWidth",
    type: "int",
    title: "Max Width",
    defval: 30,
    min: 5,
    max: 200,
    group: "Fib Volume Delta Profile",
    inline: "delta",
    tooltip: "Fib Volume Delta:\nEnable or disable the separate volume delta profile between Fibonacci price bands.\n\nDelta Max Width:\nMaximum horizontal width (in bars) used to scale delta boxes from smallest to largest."
  },
  { id: "deltaBullColor", type: "color", title: "Bullish Delta", defval: "#00E67633", group: "Fib Volume Delta Profile", inline: "deltaColor" },
  {
    id: "deltaBearColor",
    type: "color",
    title: "Bearish Delta",
    defval: "#F2364533",
    group: "Fib Volume Delta Profile",
    inline: "deltaColor",
    tooltip: "Bullish Delta Color:\nFill color for bands where bullish volume exceeds bearish volume (positive delta).\n\nBearish Delta Color:\nFill color for bands where bearish volume exceeds bullish volume (negative delta)."
  },
  { id: "projLineBullColor", type: "color", title: "Bullish", defval: "#4CAF50", group: "Projection Lines Style", inline: "plc" },
  { id: "projLineBearColor", type: "color", title: "Bearish", defval: "#F23645", group: "Projection Lines Style", inline: "plc" },
  { id: "projLineWidth", type: "int", title: "Width", defval: 2, min: 1, max: 5, group: "Projection Lines Style", inline: "plc" },
  {
    id: "projLineStyleStr",
    type: "string",
    title: "",
    defval: "Arrow Right",
    options: ["Solid", "Dashed", "Dotted", "Arrow Left", "Arrow Right"],
    group: "Projection Lines Style",
    inline: "plc",
    tooltip: "Bullish Projection Line Color:\nColor of projected segments when price is projected upward.\n\nBearish Projection Line Color:\nColor of projected segments when price is projected downward.\n\nProjection Line Width:\nThickness of projected swing segments.\n\nProjection Line Style:\nVisual style of projected lines (solid, dashed, dotted, or arrows)."
  },
  { id: "projPercBullColor", type: "color", title: "Bullish Bg", defval: "#4CAF50", group: "Projection Labels Style", inline: "plc" },
  { id: "projPercBearColor", type: "color", title: "Bearish Bg", defval: "#F23645", group: "Projection Labels Style", inline: "plc" },
  { id: "projPercTextColor", type: "color", title: "Text", defval: "#FFFFFF", group: "Projection Labels Style", inline: "plc" },
  {
    id: "projPercLabelSizeStr",
    type: "string",
    title: "",
    defval: "Small",
    options: SIZES,
    group: "Projection Labels Style",
    inline: "plc",
    tooltip: "Bullish Label Background:\nBackground color for percentage labels on upward projection segments.\n\nBearish Label Background:\nBackground color for percentage labels on downward projection segments.\n\nProjection Label Text Color:\nText color of projection percentage labels.\n\nProjection Label Size:\nFont size of projection percentage labels."
  },
  { id: "projBoxBgOn", type: "bool", title: "Background", defval: true, group: "Projection Box Style", inline: "pbg" },
  { id: "projBoxBgColor", type: "color", title: "", defval: "#2962FF33", group: "Projection Box Style", inline: "pbg" },
  { id: "projBoxBorderOn", type: "bool", title: "Border", defval: true, group: "Projection Box Style", inline: "pbg" },
  { id: "projBoxBorderCol", type: "color", title: "", defval: "#FFFFFF", group: "Projection Box Style", inline: "pbg" },
  { id: "projBoxBorderW", type: "int", title: "", defval: 1, min: 1, max: 5, group: "Projection Box Style", inline: "pbg" },
  {
    id: "projBoxBorderStyleStr",
    type: "string",
    title: "",
    defval: "Solid",
    options: ["Solid", "Dashed", "Dotted"],
    group: "Projection Box Style",
    inline: "pbg",
    tooltip: "Projection Box Background:\nToggle the background fill of projection boxes on or off.\n\nProjection Box Background Color:\nFill color used for projection boxes (when background is enabled).\n\nProjection Box Border:\nToggle drawing a border around projection boxes.\n\nProjection Box Border Color:\nColor of the border around projection boxes.\n\nProjection Box Border Width:\nThickness of projection box borders.\n\nProjection Box Border Style:\nLine style for projection box borders (solid/dashed/dotted)."
  },
  {
    id: "projBoxTextHAlignStr",
    type: "string",
    title: "H Align",
    defval: "Center",
    options: ["Left", "Center", "Right"],
    group: "Projection Box Style",
    inline: "ptxt"
  },
  {
    id: "projBoxTextVAlignStr",
    type: "string",
    title: "V Align",
    defval: "Center",
    options: ["Top", "Center", "Bottom"],
    group: "Projection Box Style",
    inline: "ptxt",
    tooltip: "Projection Box Horizontal Align:\nHorizontal alignment of text inside projection boxes (left/center/right).\n\nProjection Box Vertical Align:\nVertical alignment of text inside projection boxes (top/center/bottom)."
  },
  { id: "projBoxTextColor", type: "color", title: "Text", defval: "#FFFFFF", group: "Projection Box Style", inline: "ptxt2" },
  {
    id: "projBoxTextSizeStr",
    type: "string",
    title: "",
    defval: "Normal",
    options: SIZES,
    group: "Projection Box Style",
    inline: "ptxt2",
    tooltip: "Projection Box Text Color:\nText color for the projection level values shown inside the boxes.\n\nProjection Box Text Size:\nFont size of the projection level values shown inside the boxes."
  }
];
var plotConfig = [];
var metadata = {
  title: "Fibonacci Projection with Volume & Delta Profile (Zeiierman)",
  shortTitle: "Fibonacci Projection (Zeiierman)",
  overlay: true
};
var MAX_BOXES = 50;
var FIB_LEVELS = [0.236, 0.382, 0.5, 0.618, 0.786];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var sizeOf = (name) => name === "Tiny" ? "tiny" : name === "Small" ? "small" : name === "Large" ? "large" : name === "Huge" ? "huge" : "normal";
var lower = (name) => name.toLowerCase();
var fibb = (v, last, h, l) => last ? h - (h - l) * v : l + (h - l) * v;
function bandOf(levels, price) {
  const bands = levels.length - 1;
  const width = (levels[bands] - levels[0]) / bands;
  let from = 0;
  let to = bands - 1;
  if (width > 1e-6 && Number.isFinite(price)) {
    const estimate = Math.floor((price - levels[0]) / width);
    from = Math.max(0, estimate - 2);
    to = Math.min(bands - 1, estimate + 2);
  }
  for (let r = from; r <= to; r++) {
    if (ge(price, levels[r]) && gt(levels[r + 1], price))
      return r;
  }
  return -1;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { prd, rows } = cfg;
  const lvl = Number(cfg.lvl);
  const fibColors = [cfg.fibColor236, cfg.fibColor382, cfg.fibColor500, cfg.fibColor618, cfg.fibColor786];
  const mostBoxes = 3 + (cfg.showFibProfile ? 2 * rows : 0) + (cfg.showFibDelta ? FIB_LEVELS.length + 1 : 0);
  const limited = mostBoxes > MAX_BOXES + 5;
  let bars = [];
  let hiBarAt = [];
  let loBarAt = [];
  const draws = (i) => hiBarAt[i] >= 0 && loBarAt[i] >= 0;
  const rebuilds = (i) => draws(i) && hiBarAt[i] !== loBarAt[i];
  const volumeByBand = (i, levels) => {
    const up = new Array(levels.length - 1).fill(0);
    const down = new Array(levels.length - 1).fill(0);
    const startBar = Math.min(hiBarAt[i], loBarAt[i]);
    const endBar = Math.max(hiBarAt[i], loBarAt[i]);
    for (let bi = startBar; bi <= endBar; bi++) {
      const b = bars[bi];
      const r = bandOf(levels, (b.high + b.low + b.close) / 3);
      if (r < 0)
        continue;
      if (gt(b.close, b.open))
        up[r] += b.volume ?? NaN;
      else
        down[r] += b.volume ?? NaN;
    }
    return { up, down, startBar, endBar };
  };
  const projection = (i) => {
    const hiPrice = bars[hiBarAt[i]].high;
    const loPrice = bars[loBarAt[i]].low;
    const HB = i - hiBarAt[i];
    const LB = i - loBarAt[i];
    const level = fibb(lvl, LB > HB, hiPrice, loPrice);
    const level2 = LB < HB ? fibb(lvl, true, level, loPrice) : fibb(lvl, false, hiPrice, level);
    const trend = fibb(1.272, LB > HB, hiPrice, loPrice);
    const forecast = [HB < LB ? hiPrice : loPrice, level, level2, trend];
    const segment = Math.min(Math.abs(HB - LB), Math.floor(500 / 4));
    const out = { lines: [], boxes: [], labels: [] };
    let future = i;
    for (let k = 0; k <= forecast.length - 2; k++) {
      const x1 = Math.min(future, i + 500);
      const x2 = Math.min(future + segment, i + 500);
      const y1 = forecast[k];
      const y2 = forecast[k + 1];
      out.lines.push({
        time1: barTime(bars, x1),
        price1: y1,
        time2: barTime(bars, x2),
        price2: y2,
        color: gt(y2, y1) ? cfg.projLineBullColor : cfg.projLineBearColor,
        width: cfg.projLineWidth,
        style: lower(cfg.projLineStyleStr).replace(" ", "_")
      });
      const quarter = math.round((x1 - x2) / 4);
      const boxHeight = Math.abs(y1 - y2) / 10;
      out.boxes.push({
        left: x2 - quarter,
        price1: y2 + boxHeight,
        right: x2 + quarter,
        price2: y2 - boxHeight,
        bgColor: cfg.projBoxBgOn ? cfg.projBoxBgColor : String(color.new(cfg.projBoxBgColor, 100)),
        borderColor: cfg.projBoxBorderOn ? cfg.projBoxBorderCol : String(color.new(cfg.projBoxBorderCol, 100)),
        borderStyle: lower(cfg.projBoxBorderStyleStr),
        borderWidth: cfg.projBoxBorderW,
        text: k === forecast.length - 2 ? "1.272" : str.tostring(lvl * 100, "#.##"),
        textHAlign: lower(cfg.projBoxTextHAlignStr),
        textVAlign: lower(cfg.projBoxTextVAlignStr),
        textColor: cfg.projBoxTextColor,
        textSize: sizeOf(cfg.projBoxTextSizeStr)
      });
      const change = (y2 - y1) / y1;
      const midX = Math.trunc((x1 + x2) / 2);
      const midY = y1 + (y2 - y1) * (midX - x1) / (x2 - x1);
      if (Number.isFinite(midY)) {
        out.labels.push({
          time: barTime(bars, midX),
          price: midY,
          text: str.tostring(change * 100, "percent"),
          color: gt(change, 0) ? cfg.projPercBullColor : cfg.projPercBearColor,
          style: k === 1 ? "label_lower_right" : "label_lower_left",
          textColor: cfg.projPercTextColor,
          size: sizeOf(cfg.projPercLabelSizeStr)
        });
      }
      future += segment;
    }
    return out;
  };
  const profile = (i) => {
    const hiPrice = bars[hiBarAt[i]].high;
    const loPrice = bars[loBarAt[i]].low;
    const top = Math.max(hiPrice, loPrice);
    const bottom = Math.min(hiPrice, loPrice);
    const out = [];
    if (eq(top, bottom))
      return out;
    const step = (top - bottom) / rows;
    const levels = [];
    for (let k = 0; k <= rows; k++)
      levels.push(bottom + step * k);
    const { up, down, startBar, endBar } = volumeByBand(i, levels);
    let maxTot = 0;
    for (let r = 0; r < rows; r++)
      maxTot = math.max(maxTot, up[r] + down[r]);
    const span = endBar - startBar + 1;
    if (!gt(maxTot, 0))
      return out;
    for (let r = 0; r < rows; r++) {
      const normUp = eq(up[r], 0) ? 0 : Math.trunc(up[r] / maxTot * span);
      const normDn = eq(down[r], 0) ? 0 : Math.trunc(down[r] / maxTot * span);
      const row = (base, left, right) => {
        const rowColor = color.from_gradient(r, 0, rows - 1, color.new(base, 80), color.new(base, 10));
        return {
          left,
          price1: levels[r + 1],
          right,
          price2: levels[r],
          bgColor: String(rowColor),
          borderColor: String(color.new(rowColor, 0)),
          borderStyle: "dotted",
          textColor: "#FFFFFF"
        };
      };
      if (normUp > 0) {
        out.push(cfg.flipOrder ? row(cfg.bullColor, startBar, startBar + normUp) : row(cfg.bullColor, startBar + normDn, startBar + normDn + normUp));
      }
      if (normDn > 0) {
        out.push(cfg.flipOrder ? row(cfg.bearColor, startBar + normUp, startBar + normUp + normDn) : row(cfg.bearColor, startBar, startBar + normDn));
      }
    }
    return out;
  };
  const volumeByBandPlain = (i, levels) => {
    const bands = levels.length - 1;
    const up = new Array(bands).fill(0);
    const down = new Array(bands).fill(0);
    const startBar = Math.min(hiBarAt[i], loBarAt[i]);
    const endBar = Math.max(hiBarAt[i], loBarAt[i]);
    for (let bi = startBar; bi <= endBar; bi++) {
      const b = bars[bi];
      const price = (b.high + b.low + b.close) / 3;
      for (let r = 0; r < bands; r++) {
        if (ge(price, levels[r]) && gt(levels[r + 1], price)) {
          if (gt(b.close, b.open))
            up[r] += b.volume ?? NaN;
          else
            down[r] += b.volume ?? NaN;
          break;
        }
      }
    }
    return { up, down, startBar };
  };
  const deltaProfile = (i) => {
    const hiPrice = bars[hiBarAt[i]].high;
    const loPrice = bars[loBarAt[i]].low;
    const last = i - hiBarAt[i] < i - loBarAt[i];
    const sorted = [hiPrice, ...FIB_LEVELS.map((e) => fibb(e, last, hiPrice, loPrice)), loPrice].sort((a, b) => a - b);
    const bands = sorted.length - 1;
    const { up, down, startBar } = volumeByBandPlain(i, sorted);
    const out = [];
    let maxAbsDelta = 0;
    for (let b = 0; b < bands; b++)
      maxAbsDelta = math.max(maxAbsDelta, Math.abs(up[b] - down[b]));
    if (!gt(maxAbsDelta, 0))
      return out;
    for (let b = 0; b < bands; b++) {
      const delta = up[b] - down[b];
      if (eq(delta, 0))
        continue;
      const widthBars = Math.max(Math.trunc(Math.abs(delta) / maxAbsDelta * cfg.deltaMaxWidth), 1);
      const col = ge(delta, 0) ? cfg.deltaBullColor : cfg.deltaBearColor;
      out.push({
        left: startBar - widthBars,
        price1: sorted[b + 1],
        right: startBar,
        price2: sorted[b],
        bgColor: col,
        borderColor: String(color.new(col, 0)),
        borderStyle: "solid",
        text: `\u0394 ${str.tostring(delta, "volume")}`,
        textColor: "#FFFFFF",
        textHAlign: "center",
        textVAlign: "center"
      });
    }
    return out;
  };
  return {
    init() {
      const hiStep = new WindowExtreme(false, prd);
      const loStep = new WindowExtreme(true, prd);
      const s = {
        hiStep,
        loStep,
        hiBarAt: [],
        loBarAt: [],
        lastRebuild: [],
        steps: [hiStep, loStep],
        vars: { alive: [] },
        lists: [],
        series: []
      };
      s.series = [s.hiBarAt, s.loBarAt, s.lastRebuild];
      return s;
    },
    copyVars: (v) => ({ alive: v.alive.slice() }),
    bar(s, i, barsNow) {
      bars = barsNow;
      hiBarAt = s.hiBarAt;
      loBarAt = s.loBarAt;
      const b = bars[i];
      const hi = s.hiStep.step(b.high);
      const lo = s.loStep.step(b.low);
      hiBarAt[i] = eq(b.high, hi) ? i : i > 0 ? hiBarAt[i - 1] : -1;
      loBarAt[i] = eq(b.low, lo) ? i : i > 0 ? loBarAt[i - 1] : -1;
      s.lastRebuild[i] = rebuilds(i) ? i : i > 0 ? s.lastRebuild[i - 1] : -1;
      if (!limited || !draws(i))
        return;
      const v = s.vars;
      const create = (kind, box, k) => {
        v.alive.push({ kind, box, k });
        if (v.alive.length > MAX_BOXES + 5)
          v.alive = v.alive.slice(v.alive.length - MAX_BOXES);
      };
      const clear = (kind) => {
        v.alive = v.alive.filter((e) => e.kind !== kind);
      };
      clear("area");
      for (let k = 0; k < 3; k++)
        create("area", null, k);
      if (!rebuilds(i))
        return;
      if (cfg.showFibProfile) {
        clear("profile");
        for (const bx of profile(i))
          create("profile", bx, 0);
      }
      if (cfg.showFibDelta) {
        clear("delta");
        for (const bx of deltaProfile(i))
          create("delta", bx, 0);
      }
    },
    result(s, barsNow) {
      bars = barsNow;
      hiBarAt = s.hiBarAt;
      loBarAt = s.loBarAt;
      const n = bars.length;
      const lines = [];
      const labels = [];
      let boxes = [];
      const last = n - 1;
      if (n > 0 && draws(last)) {
        const hiBar = hiBarAt[last];
        const loBar = loBarAt[last];
        const hiPrice = bars[hiBar].high;
        const loPrice = bars[loBar].low;
        const time = (index) => barTime(bars, index);
        lines.push({ time1: time(hiBar), price1: hiPrice, time2: time(last), price2: hiPrice, color: cfg.hiLineColor, width: cfg.hiloLineWidth });
        lines.push({ time1: time(loBar), price1: loPrice, time2: time(last), price2: loPrice, color: cfg.loLineColor, width: cfg.hiloLineWidth });
        const xFibStart = Math.max(hiBar, loBar);
        FIB_LEVELS.forEach((e, k) => {
          const f = fibb(e, hiBar > loBar, hiPrice, loPrice);
          lines.push({ time1: time(xFibStart), price1: f, time2: time(last), price2: f, color: fibColors[k], width: cfg.fibLineWidth });
          if (cfg.showlab) {
            labels.push({
              time: time(last + 1),
              price: f,
              text: `${str.tostring(e * 100, "#.##")}%`,
              textColor: cfg.fibLabelColor,
              style: "label_left",
              size: sizeOf(cfg.fibLabelSizeStr),
              color: fibColors[k]
            });
          }
        });
        const proj = projection(last);
        lines.push(...proj.lines);
        labels.push(...proj.labels);
        if (!limited) {
          const at = s.lastRebuild[last];
          if (at >= 0 && cfg.showFibProfile)
            boxes.push(...profile(at));
          if (at >= 0 && cfg.showFibDelta)
            boxes.push(...deltaProfile(at));
          boxes.push(...proj.boxes);
        } else {
          boxes = s.vars.alive.map((e) => e.kind === "area" ? proj.boxes[e.k] : e.box).filter((b) => b !== null);
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines,
        boxes: boxes.map(({ left, right, ...rest }) => ({ time1: barTime(bars, left), time2: barTime(bars, right), ...rest })),
        labels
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
var FibonacciProjectionWithVolumeDeltaProfile = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FibonacciProjectionWithVolumeDeltaProfile,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

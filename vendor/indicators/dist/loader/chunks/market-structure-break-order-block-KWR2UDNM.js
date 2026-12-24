import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/market-structure-break-order-block.ts
import { ta, Series, callsite } from "oakscriptjs";
var hasAlertFunction = true;
var GREEN = "#4CAF50";
var RED = "#FF5252";
var GREEN_70 = "rgba(76, 175, 80, 0.3)";
var RED_70 = "rgba(255, 82, 82, 0.3)";
var defaultInputs = {
  zigzagLen: 9,
  showZigzag: true,
  fibFactor: 0.33,
  textSize: "tiny",
  deleteBoxes: true,
  buObColor: GREEN_70,
  buObBorderColor: GREEN,
  buObTextColor: GREEN,
  beObColor: RED_70,
  beObBorderColor: RED,
  beObTextColor: RED,
  buBbColor: GREEN_70,
  buBbBorderColor: GREEN,
  buBbTextColor: GREEN,
  beBbColor: RED_70,
  beBbBorderColor: RED,
  beBbTextColor: RED
};
var G_SET = "Settings";
var G_BU_OB = "Bu-OB Display Settings";
var G_BE_OB = "Be-OB Display Settings";
var G_BU_BB = "Bu-BB & Bu-MB Display Settings";
var G_BE_BB = "Be-BB & Be-MB Display Settings";
var inputConfig = [
  { id: "zigzagLen", type: "int", title: "ZigZag Length", defval: 9, group: G_SET },
  { id: "showZigzag", type: "bool", title: "Show Zigzag", defval: true, group: G_SET },
  { id: "fibFactor", type: "float", title: "Fib Factor for breakout confirmation", defval: 0.33, min: 0, max: 1, step: 0.01, group: G_SET },
  { id: "textSize", type: "string", title: "Text Size", defval: "tiny", options: ["tiny", "small", "normal", "large", "huge"], group: G_SET },
  { id: "deleteBoxes", type: "bool", title: "Delete Old/Broken Boxes", defval: true, group: G_SET },
  { id: "buObColor", type: "color", title: "Color", defval: GREEN_70, group: G_BU_OB, inline: "Bu-OB Colors" },
  { id: "buObBorderColor", type: "color", title: "Border Color", defval: GREEN, group: G_BU_OB, inline: "Bu-OB Colors" },
  { id: "buObTextColor", type: "color", title: "Text Color", defval: GREEN, group: G_BU_OB, inline: "Bu-OB Colors" },
  { id: "beObColor", type: "color", title: "Color", defval: RED_70, group: G_BE_OB, inline: "Be-OB Colors" },
  { id: "beObBorderColor", type: "color", title: "Border Color", defval: RED, group: G_BE_OB, inline: "Be-OB Colors" },
  { id: "beObTextColor", type: "color", title: "Text Color", defval: RED, group: G_BE_OB, inline: "Be-OB Colors" },
  { id: "buBbColor", type: "color", title: "Color", defval: GREEN_70, group: G_BU_BB, inline: "Bu-BB Colors" },
  { id: "buBbBorderColor", type: "color", title: "Border Color", defval: GREEN, group: G_BU_BB, inline: "Bu-BB Colors" },
  { id: "buBbTextColor", type: "color", title: "Text Color", defval: GREEN, group: G_BU_BB, inline: "Bu-BB Colors" },
  { id: "beBbColor", type: "color", title: "Color", defval: RED_70, group: G_BE_BB, inline: "Be-BB Colors" },
  { id: "beBbBorderColor", type: "color", title: "Border Color", defval: RED, group: G_BE_BB, inline: "Be-BB Colors" },
  { id: "beBbTextColor", type: "color", title: "Text Color", defval: RED, group: G_BE_BB, inline: "Be-BB Colors" }
];
var plotConfig = [];
var metadata = {
  title: "Market Structure Break & Order Block",
  shortTitle: "MSB-OB",
  overlay: true
};
var MAX_LINES = 500;
var MAX_BOXES = 500;
var MAX_LABELS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function register(list, obj, max, onDelete) {
  list.push(obj);
  if (list.length > max + 5) {
    const removed = list.splice(0, list.length - max);
    if (onDelete)
      removed.forEach(onDelete);
  }
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const zz = Math.trunc(cfg.zigzagLen);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const highestArr = A(ta.highest(new Series(bars, (b) => b.high), zz));
  const lowestArr = A(ta.lowest(new Series(bars, (b) => b.low), zz));
  const lineObjs = [];
  const labelObjs = [];
  const boxObjs = [];
  const newBox = (b) => {
    const box = { ...b, deleted: false };
    register(boxObjs, box, MAX_BOXES, (o) => {
      o.deleted = true;
    });
    return box;
  };
  const deleteBox = (b) => {
    if (!b || b.deleted)
      return;
    b.deleted = true;
    const k = boxObjs.indexOf(b);
    if (k >= 0)
      boxObjs.splice(k, 1);
  };
  const highPoints = new Array(5).fill(NaN);
  const highIndex = new Array(5).fill(NaN);
  const lowPoints = new Array(5).fill(NaN);
  const lowIndex = new Array(5).fill(NaN);
  const buObBoxes = new Array(5).fill(null);
  const beObBoxes = new Array(5).fill(null);
  const buBbBoxes = new Array(5).fill(null);
  const beBbBoxes = new Array(5).fill(null);
  const lowValSite = callsite.lowest();
  const highValSite = callsite.highest();
  const upSince = callsite.barssince();
  const downSince = callsite.barssince();
  const lowIdxSince = callsite.barssince();
  const highIdxSince = callsite.barssince();
  const toUp = new Array(n).fill(false);
  const toDown = new Array(n).fill(false);
  const l0iHist = new Array(n).fill(NaN);
  const h0iHist = new Array(n).fill(NaN);
  let trendPrev = NaN;
  let marketPrev = NaN;
  let marketIn = 1;
  let lastL0 = NaN, lastH0 = NaN;
  let buObIndex = NaN, beObIndex = NaN, beBbIndex = NaN, buBbIndex = NaN;
  const msbFlags = new Array(n).fill(false);
  const alertCalls = [];
  const loop = (from, to, body) => {
    if (isNaN(from) || isNaN(to))
      return;
    if (from <= to)
      for (let k = from; k <= to; k++)
        body(k);
    else
      for (let k = from; k >= to; k--)
        body(k);
  };
  const bearish = (k, i) => k >= 0 && k <= i && gt(bars[k].open, bars[k].close);
  const bullish = (k, i) => k >= 0 && k <= i && lt(bars[k].open, bars[k].close);
  const last = (arr, ind) => arr[arr.length - 1 - ind];
  for (let i = 0; i < n; i++) {
    const { high, low, close } = bars[i];
    toUp[i] = ge(high, highestArr[i]);
    toDown[i] = le(low, lowestArr[i]);
    const t0 = isNaN(trendPrev) ? 1 : trendPrev;
    const trend = t0 === 1 && toDown[i] ? -1 : t0 === -1 && toUp[i] ? 1 : t0;
    const trendChanged = i > 0 && trend !== trendPrev;
    trendPrev = trend;
    const lastTrendUpSince = upSince(i > 0 && toUp[i - 1]);
    const lowVal = lowValSite(low, lastTrendUpSince > 0 ? lastTrendUpSince : 1);
    const lowIdx = i - lowIdxSince(eq(lowVal, low));
    const lastTrendDownSince = downSince(i > 0 && toDown[i - 1]);
    const highVal = highValSite(high, lastTrendDownSince > 0 ? lastTrendDownSince : 1);
    const highIdx = i - highIdxSince(eq(highVal, high));
    if (trendChanged) {
      if (trend === 1) {
        lowPoints.push(lowVal);
        lowIndex.push(lowIdx);
      }
      if (trend === -1) {
        highPoints.push(highVal);
        highIndex.push(highIdx);
      }
    }
    const h0 = last(highPoints, 0), h0i = last(highIndex, 0);
    const h1 = last(highPoints, 1), h1i = last(highIndex, 1);
    const l0 = last(lowPoints, 0), l0i = last(lowIndex, 0);
    const l1 = last(lowPoints, 1), l1i = last(lowIndex, 1);
    l0iHist[i] = l0i;
    h0iHist[i] = h0i;
    if (trendChanged && cfg.showZigzag) {
      if (trend === 1)
        register(lineObjs, { x1: h0i, y1: h0, x2: l0i, y2: l0 }, MAX_LINES);
      if (trend === -1)
        register(lineObjs, { x1: l0i, y1: l0, x2: h0i, y2: h0 }, MAX_LINES);
    }
    const m0 = isNaN(marketPrev) ? 1 : marketPrev;
    if (i > 0 && m0 !== marketIn) {
      lastL0 = l0;
      lastH0 = h0;
    }
    marketIn = m0;
    const market = eq(lastL0, l0) || eq(lastH0, h0) ? m0 : m0 === 1 && lt(l0, l1) && lt(l0, l1 - Math.abs(h0 - l1) * cfg.fibFactor) ? -1 : m0 === -1 && gt(h0, h1) && gt(h0, h1 + Math.abs(h1 - l0) * cfg.fibFactor) ? 1 : m0;
    const marketChanged = i > 0 && market !== marketPrev;
    marketPrev = market;
    msbFlags[i] = marketChanged;
    const l0iBack = i - zz >= 0 ? l0iHist[i - zz] : NaN;
    const h0iBack = i - zz >= 0 ? h0iHist[i - zz] : NaN;
    if (isNaN(buObIndex))
      buObIndex = i;
    loop(h1i, l0iBack, (k) => {
      if (bearish(k, i))
        buObIndex = k;
    });
    if (isNaN(beObIndex))
      beObIndex = i;
    loop(l1i, h0iBack, (k) => {
      if (bullish(k, i))
        beObIndex = k;
    });
    if (isNaN(beBbIndex))
      beBbIndex = i;
    loop(h1i - zz, l1i, (k) => {
      if (bearish(k, i))
        beBbIndex = k;
    });
    if (isNaN(buBbIndex))
      buBbIndex = i;
    loop(l1i - zz, h1i, (k) => {
      if (bullish(k, i))
        buBbIndex = k;
    });
    if (marketChanged) {
      if (market === 1) {
        register(lineObjs, { x1: h1i, y1: h1, x2: h0i, y2: h1, color: GREEN, width: 2 }, MAX_LINES);
        register(labelObjs, { x: Math.trunc((h1i + l0i) / 2), y: h1, style: "label_down", textColor: GREEN }, MAX_LABELS);
        const buOb = newBox({
          left: buObIndex,
          top: bars[buObIndex].high,
          right: i + 10,
          bottom: bars[buObIndex].low,
          bgColor: cfg.buObColor,
          borderColor: cfg.buObBorderColor,
          text: "Bu-OB",
          textColor: cfg.buObTextColor
        });
        const buBb = newBox({
          left: buBbIndex,
          top: bars[buBbIndex].high,
          right: i + 10,
          bottom: bars[buBbIndex].low,
          bgColor: cfg.buBbColor,
          borderColor: cfg.buBbBorderColor,
          text: lt(l0, l1) ? "Bu-BB" : "Bu-MB",
          textColor: cfg.buBbTextColor
        });
        buObBoxes.push(buOb);
        buBbBoxes.push(buBb);
      }
      if (market === -1) {
        register(lineObjs, { x1: l1i, y1: l1, x2: l0i, y2: l1, color: RED, width: 2 }, MAX_LINES);
        register(labelObjs, { x: Math.trunc((l1i + h0i) / 2), y: l1, style: "label_up", textColor: RED }, MAX_LABELS);
        const beOb = newBox({
          left: beObIndex,
          top: bars[beObIndex].high,
          right: i + 10,
          bottom: bars[beObIndex].low,
          bgColor: cfg.beObColor,
          borderColor: cfg.beObBorderColor,
          text: "Be-OB",
          textColor: cfg.beObTextColor
        });
        const beBb = newBox({
          left: beBbIndex,
          top: bars[beBbIndex].high,
          right: i + 10,
          bottom: bars[beBbIndex].low,
          bgColor: cfg.beBbColor,
          borderColor: cfg.beBbBorderColor,
          text: gt(h0, h1) ? "Be-BB" : "Be-MB",
          textColor: cfg.beBbTextColor
        });
        beObBoxes.push(beOb);
        beBbBoxes.push(beBb);
      }
    }
    const shiftBox = (arr) => {
      const first = arr.shift();
      if (cfg.deleteBoxes && first)
        deleteBox(first);
    };
    const top = (b) => b && !b.deleted ? b.top : NaN;
    const bottom = (b) => b && !b.deleted ? b.bottom : NaN;
    const setRight = (b) => {
      if (b && !b.deleted)
        b.right = i + 10;
    };
    const each = (arr, body) => {
      for (let k = 0; k < arr.length; k++)
        body(arr[k]);
    };
    const alert = (message) => alertCalls.push({ time: bars[i].time, message, freq: "once_per_bar" });
    each(buObBoxes, (b) => {
      if (lt(close, bottom(b)))
        shiftBox(buObBoxes);
      else if (lt(close, top(b)))
        alert("Price in the BU-OB zone");
      else
        setRight(b);
    });
    each(beObBoxes, (b) => {
      const tp = top(b);
      const bt = bottom(b);
      if (gt(close, tp))
        shiftBox(beObBoxes);
      if (gt(close, bt))
        alert("Price in the BE-OB zone");
      else
        setRight(b);
    });
    each(beBbBoxes, (b) => {
      if (gt(close, top(b)))
        shiftBox(beBbBoxes);
      else if (gt(close, bottom(b)))
        alert("Price in the BE-BB zone");
      else
        setRight(b);
    });
    each(buBbBoxes, (b) => {
      if (lt(close, bottom(b)))
        shiftBox(buBbBoxes);
      else if (lt(close, top(b)))
        alert("Price in the BU-BB zone");
      else
        setRight(b);
    });
  }
  const interval = barInterval(bars);
  const tm = (x) => barTime(bars, x, interval);
  const ok = (...v) => v.every((x) => !isNaN(x));
  const lines = [];
  for (const l of lineObjs) {
    if (!ok(l.x1, l.y1, l.x2, l.y2) || l.x1 < 0 || l.x2 < 0)
      continue;
    const out = { time1: tm(l.x1), price1: l.y1, time2: tm(l.x2), price2: l.y2 };
    if (l.color !== void 0)
      out.color = l.color;
    if (l.width !== void 0)
      out.width = l.width;
    lines.push(out);
  }
  const labels = [];
  for (const l of labelObjs) {
    if (!ok(l.x, l.y) || l.x < 0)
      continue;
    labels.push({
      time: tm(l.x),
      price: l.y,
      text: "MSB",
      color: "rgba(54, 58, 69, 0)",
      style: l.style,
      textColor: l.textColor,
      size: "small"
    });
  }
  const boxes = [];
  for (const b of boxObjs) {
    if (!ok(b.left, b.top, b.right, b.bottom) || b.left < 0)
      continue;
    boxes.push({
      time1: tm(b.left),
      price1: b.top,
      time2: tm(b.right),
      price2: b.bottom,
      bgColor: b.bgColor,
      borderColor: b.borderColor,
      text: b.text,
      textColor: b.textColor,
      textHAlign: "right",
      textSize: cfg.textSize
    });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    labels,
    boxes,
    // alertcondition(ta.change(market) != 0, "MSB", "MSB")
    alerts: alertStates(alertConditions, bars, [msbFlags]),
    alertCalls
  };
}
var alertConditions = [{ id: "alert0", title: "MSB", message: "MSB" }];
var MarketStructureBreakOrderBlock = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  MarketStructureBreakOrderBlock,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

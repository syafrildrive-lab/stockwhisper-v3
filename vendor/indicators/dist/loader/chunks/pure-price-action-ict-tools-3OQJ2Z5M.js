import {
  foregroundColorOf,
  mintickOf,
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/pure-price-action-ict-tools.ts
import { ta, color, str } from "oakscriptjs";
var defaultInputs = {
  msShow: true,
  msTerm: "Intermediate Term",
  msTextT: "Enabled",
  msLineStyle: "Solid",
  msBullColor: "#089981",
  msBearColor: "#f23645",
  obbShow: true,
  obbTerm: "Long Term",
  obbBullLast: 3,
  obbBearLast: 3,
  obbUseBodyT: "Enabled",
  obbBullColor: "rgba(8, 153, 129, 0.27)",
  obbBullBreakColor: "rgba(242, 54, 69, 0.59)",
  obbBearColor: "rgba(242, 54, 69, 0.27)",
  obbBearBreakColor: "rgba(8, 153, 129, 0.59)",
  liqBuySell: true,
  liqTerm: "Intermediate Term",
  liqMar: 6.9,
  cLIQ_B: "#089981",
  cLIQ_S: "#f23645",
  visLiq: 3,
  lqVoid: true,
  lqThresh: 0.75,
  lqMode: "Present",
  lqPeriod: 360,
  cLQV_B: "rgba(178, 181, 190, 0.25)",
  cLQV_S: "rgba(93, 96, 107, 0.25)",
  lqTextT: "Disabled",
  swShow: true,
  swTerm: "Long Term",
  swSwingsSZ: "Tiny",
  swBullColor: "#089981",
  swBearColor: "#f23645"
};
var msGroup = "Market Structures";
var obbGroup = "Order & Breaker Blocks";
var liqGroup = "Buyside & Sellside Liquidity";
var liqGrp = "Liquidity Voids";
var swGroup = "Swing Highs/Lows";
var TERMS = ["Short Term", "Intermediate Term", "Long Term"];
var ON_OFF = ["Enabled", "Disabled"];
var inputConfig = [
  { id: "msShow", type: "bool", title: "Market Structures", defval: true, group: msGroup },
  { id: "msTerm", type: "string", title: "\u2003\u2003Detection", defval: "Intermediate Term", options: TERMS, group: msGroup },
  { id: "msTextT", type: "string", title: "\u2003\u2003Market Structure Labels", defval: "Enabled", options: ON_OFF, group: msGroup },
  { id: "msLineStyle", type: "string", title: "\u2003\u2003Line Style", defval: "Solid", options: ["Solid", "Dashed", "Dotted"], group: msGroup },
  { id: "msBullColor", type: "color", title: "\u2003\u2003Line Colors, Bullish", defval: "#089981", group: msGroup, inline: "MS" },
  { id: "msBearColor", type: "color", title: "Bearish", defval: "#f23645", group: msGroup, inline: "MS" },
  { id: "obbShow", type: "bool", title: "Order & Breaker Blocks", defval: true, group: obbGroup },
  { id: "obbTerm", type: "string", title: "\u2003\u2003Detection", defval: "Long Term", options: TERMS, group: obbGroup },
  { id: "obbBullLast", type: "int", title: "\u2003\u2003Last Bullish Blocks", defval: 3, min: 0, group: obbGroup },
  { id: "obbBearLast", type: "int", title: "\u2003\u2003Last Bearish Blocks", defval: 3, min: 0, group: obbGroup },
  { id: "obbUseBodyT", type: "string", title: "\u2003\u2003Use Candle Body", defval: "Enabled", options: ON_OFF, group: obbGroup },
  { id: "obbBullColor", type: "color", title: "\u2003\u2003Bullish OB\xA0", defval: "rgba(8, 153, 129, 0.27)", inline: "bullC", group: obbGroup },
  { id: "obbBullBreakColor", type: "color", title: "Bullish Break\xA0", defval: "rgba(242, 54, 69, 0.59)", inline: "bullC", group: obbGroup },
  { id: "obbBearColor", type: "color", title: "\u2003\u2003Bearish OB", defval: "rgba(242, 54, 69, 0.27)", inline: "bearC", group: obbGroup },
  { id: "obbBearBreakColor", type: "color", title: "Bearish Break", defval: "rgba(8, 153, 129, 0.59)", inline: "bearC", group: obbGroup },
  { id: "liqBuySell", type: "bool", title: "Buyside & Sellside Liquidity", defval: true, group: liqGroup },
  { id: "liqTerm", type: "string", title: "\u2003\u2003Detection", defval: "Intermediate Term", options: TERMS, group: liqGroup },
  { id: "liqMar", type: "float", title: "\u2003\u2003Margin", defval: 6.9, min: 4, max: 9, step: 0.1, group: liqGroup },
  { id: "cLIQ_B", type: "color", title: "\u2003\u2003Line Colors, Buyside", defval: "#089981", inline: "LIQ", group: liqGroup },
  { id: "cLIQ_S", type: "color", title: "Sellside", defval: "#f23645", inline: "LIQ", group: liqGroup },
  { id: "visLiq", type: "int", title: "\u2003\u2003Visible Levels", defval: 3, min: 1, max: 50, group: liqGroup },
  { id: "lqVoid", type: "bool", title: "Liquidity Voids", defval: true, group: liqGrp },
  { id: "lqThresh", type: "float", title: "\u2003\u2003Threshold Multiplier", defval: 0.75, min: 0.05, step: 0.05, group: liqGrp },
  { id: "lqMode", type: "string", title: "\u2003\u2003Mode", defval: "Present", options: ["Present", "Historical"], inline: "MD", group: liqGrp },
  { id: "lqPeriod", type: "int", title: "\u2003", defval: 360, inline: "MD", group: liqGrp },
  { id: "cLQV_B", type: "color", title: "\u2003\u2003Bullish Zones", defval: "rgba(178, 181, 190, 0.25)", inline: "void", group: liqGrp },
  { id: "cLQV_S", type: "color", title: "\u2003Bearish Zones", defval: "rgba(93, 96, 107, 0.25)", inline: "void", group: liqGrp },
  { id: "lqTextT", type: "string", title: "\u2003\u2003Liquidity Void Labels", defval: "Disabled", options: ON_OFF, group: liqGrp },
  { id: "swShow", type: "bool", title: "Swing Highs/Lows", defval: true, group: swGroup },
  { id: "swTerm", type: "string", title: "\u2003\u2003Detection", defval: "Long Term", options: TERMS, group: swGroup },
  { id: "swSwingsSZ", type: "string", title: "\u2003\u2003Label Size", defval: "Tiny", options: ["Tiny", "Small", "Normal"], group: swGroup },
  { id: "swBullColor", type: "color", title: "\u2003\u2003Label Colors, Bullish", defval: "#089981", group: swGroup, inline: "MS" },
  { id: "swBearColor", type: "color", title: "Bearish", defval: "#f23645", group: swGroup, inline: "MS" }
];
var plotConfig = [];
var metadata = {
  title: "Pure Price Action ICT Tools [LuxAlgo]",
  shortTitle: "LuxAlgo - Pure Price Action ICT Tools",
  overlay: true
};
var CALC_BARS = 2e3;
var MAX_COUNT = 500;
var MAX_SIZE = 50;
var NA_COLOR = "transparent";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var Live = class {
  list = [];
  add(o) {
    this.list.push(o);
    if (this.list.length > MAX_COUNT + 5)
      for (const old of this.list.splice(0, this.list.length - MAX_COUNT))
        old.dead = true;
    return o;
  }
  del(o) {
    if (!o || o.dead)
      return;
    o.dead = true;
    this.list.splice(this.list.indexOf(o), 1);
  }
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const ms = n > 0 && bars[0].time >= 1e12;
  const tMs = bars.map((b) => ms ? b.time : b.time * 1e3);
  const start = Math.max(0, n - CALC_BARS);
  const view = bars.slice(start);
  const timenow = nowOf(chart);
  const MINTICK = mintickOf(chart);
  const CHART_FG = foregroundColorOf(chart);
  const msText = cfg.msTextT === "Enabled";
  const obbUseBody = cfg.obbUseBodyT === "Enabled";
  const lqText = cfg.lqTextT === "Enabled";
  const liqMar = 10 / cfg.liqMar;
  const { swShow, swTerm, swBullColor, swBearColor, visLiq } = cfg;
  const swSize = cfg.swSwingsSZ === "Tiny" ? "tiny" : cfg.swSwingsSZ === "Small" ? "small" : cfg.swSwingsSZ === "Normal" ? "normal" : "large";
  const msStyle = cfg.msLineStyle === "Dotted" ? "dotted" : cfg.msLineStyle === "Dashed" ? "dashed" : void 0;
  const depth = cfg.obbTerm === "Short Term" ? 1 : cfg.obbTerm === "Intermediate Term" ? 2 : 3;
  const voidTextCss = String(color.new(CHART_FG, 25));
  const lines = new Live();
  const boxes = new Live();
  const labels = new Live();
  const newLine = (x1, y1, x2, y2, byTime, css, style) => lines.add({ x1, y1, x2, y2, byTime, color: css, style, dead: false });
  const newBox = (b) => boxes.add({ byTime: false, ...b, dead: false });
  const live = (o) => o !== null && !o.dead;
  const H = (i) => i >= start ? bars[i].high : NaN;
  const L = (i) => i >= start ? bars[i].low : NaN;
  const C = (i) => i >= start ? bars[i].close : NaN;
  const T = (i) => i >= start ? tMs[i] : NaN;
  const MX = (i) => i < start ? NaN : obbUseBody ? Math.max(bars[i].close, bars[i].open) : bars[i].high;
  const MN = (i) => i < start ? NaN : obbUseBody ? Math.min(bars[i].close, bars[i].open) : bars[i].low;
  const atr = ta.atr(view, 10).toArray().map((v) => v ?? NaN);
  const atr200Arr = ta.atr(view, 200).toArray().map((v) => v ?? NaN);
  const ictms = () => ({
    lastPrice: NaN,
    midPrice: NaN,
    prevPrice: NaN,
    lastIndex: NaN,
    midIndex: NaN,
    prevIndex: NaN,
    lastLabel: null,
    midLabel: null,
    prevLabel: null,
    isCrossed: false
  });
  const stLow = ictms();
  const stHigh = ictms();
  const itLow = ictms();
  const itHigh = ictms();
  const ltLow = ictms();
  const ltHigh = ictms();
  const stMS = { type: 0 };
  const itMS = { type: 0 };
  const ltMS = { type: 0 };
  const queryPatterns = (lastPrice, midPrice, prevPrice, isSwingHigh) => isSwingHigh ? lt(prevPrice, midPrice) && ge(midPrice, lastPrice) : gt(prevPrice, midPrice) && le(midPrice, lastPrice);
  const query = (s, isSwingHigh) => queryPatterns(s.lastPrice, s.midPrice, s.prevPrice, isSwingHigh);
  const updatePattern = (s, price, index) => {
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
  const colour = (lb, css) => {
    if (!live(lb))
      return;
    lb.size = swSize;
    lb.textColor = css;
  };
  let cITL1 = null;
  let cITH1 = null;
  let cLTL1 = null;
  let cLTH1 = null;
  const zzD = new Array(MAX_SIZE).fill(0);
  const zzX = new Array(MAX_SIZE).fill(0);
  const zzY = new Array(MAX_SIZE).fill(NaN);
  const inOut = (d, x, y) => {
    zzD.unshift(d);
    zzX.unshift(x);
    zzY.unshift(y);
    zzD.pop();
    zzX.pop();
    zzY.pop();
  };
  const naLiq = () => ({ bx: null, bxz: null, bxt: null, brL: false, ln: null, lne: null });
  const bLiqB = [naLiq()];
  const bLiqS = [naLiq()];
  const bLiqV = [];
  let swingHigh1 = NaN;
  let swingLow1 = NaN;
  let bull1 = false;
  let bear1 = false;
  const fractalHigh = [];
  const fractalLow = [];
  const topSite = { level: { y: NaN, x: NaN, crossed: false } };
  const btmSite = { level: { y: NaN, x: NaN, crossed: false } };
  const detectSwings = (id, bull, site) => {
    for (let k = 0; k < depth; k++) {
      const v = id[k];
      if (v.length !== 3)
        continue;
      const pivot = bull ? Math.max(v[0].y, v[1].y, v[2].y) : Math.min(v[0].y, v[1].y, v[2].y);
      if (!eq(pivot, v[1].y))
        continue;
      if (k < depth - 1) {
        id[k + 1].unshift(v[1]);
        if (id[k + 1].length > 3)
          id[k + 1].pop();
      } else
        site.level = { y: v[1].y, x: v[1].x, crossed: false };
      v.pop();
      v.pop();
    }
    return site.level;
  };
  const bullishOb = [];
  const bearishOb = [];
  const bxOBB = [];
  const lnOBB = [];
  for (let i = start; i < n; i++) {
    const { open, high, low, close } = bars[i];
    if (queryPatterns(low, L(i - 1), L(i - 2), false)) {
      updatePattern(stLow, L(i - 1), i - 1);
      stLow.lastLabel = labels.add({
        x: stLow.lastIndex,
        y: stLow.lastPrice,
        style: "label_up",
        textColor: swShow && swTerm === "Short Term" ? swBearColor : NA_COLOR,
        size: swSize,
        tooltip: str.tostring(stLow.lastPrice, "mintick", MINTICK),
        dead: false
      });
    }
    if (queryPatterns(high, H(i - 1), H(i - 2), true)) {
      updatePattern(stHigh, H(i - 1), i - 1);
      stHigh.lastLabel = labels.add({
        x: i - 1,
        y: H(i - 1),
        style: "label_down",
        textColor: swShow && swTerm === "Short Term" ? swBullColor : NA_COLOR,
        size: swSize,
        tooltip: str.tostring(H(i - 1), "mintick", MINTICK),
        dead: false
      });
    }
    const cITL = query(stLow, false);
    if (cITL && cITL1 !== null && cITL !== cITL1) {
      updatePattern(itLow, stLow.midPrice, stLow.midIndex);
      itLow.lastLabel = stLow.midLabel;
      if (swShow && swTerm === "Intermediate Term")
        colour(stLow.midLabel, swBearColor);
    }
    const cITH = query(stHigh, true);
    if (cITH && cITH1 !== null && cITH !== cITH1) {
      updatePattern(itHigh, stHigh.midPrice, stHigh.midIndex);
      itHigh.lastLabel = stHigh.midLabel;
      if (swShow && swTerm === "Intermediate Term")
        colour(stHigh.midLabel, swBullColor);
    }
    const cLTL = query(itLow, false);
    if (cLTL && cLTL1 !== null && cLTL !== cLTL1) {
      ltLow.isCrossed = false;
      ltLow.lastPrice = itLow.midPrice;
      ltLow.lastIndex = itLow.midIndex;
      if (swShow && swTerm === "Long Term")
        colour(itLow.midLabel, swBearColor);
    }
    const cLTH = query(itHigh, true);
    if (cLTH && cLTH1 !== null && cLTH !== cLTH1) {
      ltHigh.isCrossed = false;
      ltHigh.lastPrice = itHigh.midPrice;
      ltHigh.lastIndex = itHigh.midIndex;
      if (swShow && swTerm === "Long Term")
        colour(itHigh.midLabel, swBullColor);
    }
    cITL1 = cITL;
    cITH1 = cITH;
    cLTL1 = cLTL;
    cLTH1 = cLTH;
    const renderStructures = (s, isBullish, structure, css) => {
      const condition = isBullish ? gt(close, s.lastPrice) : lt(close, s.lastPrice);
      if (!condition || s.isCrossed)
        return;
      s.isCrossed = true;
      newLine(s.lastIndex, s.lastPrice, i, s.lastPrice, false, css, msStyle);
      const css73 = String(color.new(css, 73));
      newBox({ left: i, top: s.lastPrice, right: i, bottom: s.lastPrice, border: css73, bg: css73 });
      if (msText) {
        newBox({
          left: s.lastIndex,
          top: s.lastPrice,
          right: i,
          bottom: s.lastPrice,
          border: NA_COLOR,
          bg: NA_COLOR,
          text: structure.type === (isBullish ? -1 : 1) ? "MSS" : "BOS",
          textSize: "tiny",
          hAlign: "left",
          vAlign: isBullish ? "bottom" : "top",
          textColor: String(color.new(css, 17))
        });
      }
      structure.type = isBullish ? 1 : -1;
    };
    if (cfg.msShow) {
      const [lo, hi, structure] = cfg.msTerm === "Short Term" ? [stLow, stHigh, stMS] : cfg.msTerm === "Intermediate Term" ? [itLow, itHigh, itMS] : [ltLow, ltHigh, ltMS];
      renderStructures(lo, false, structure, cfg.msBearColor);
      renderStructures(hi, true, structure, cfg.msBullColor);
    }
    const margin = atr[i - start] / liqMar;
    const [hiS, loS] = cfg.liqTerm === "Short Term" ? [stHigh, stLow] : cfg.liqTerm === "Intermediate Term" ? [itHigh, itLow] : [ltHigh, ltLow];
    const topLQ = cfg.liqBuySell ? { y: hiS.lastPrice, x: hiS.lastIndex } : { y: 0, x: 0 };
    const btmLQ = cfg.liqBuySell ? { y: loS.lastPrice, x: loS.lastIndex } : { y: 0, x: 0 };
    const swingHigh = topLQ.y;
    const swingLow = btmLQ.y;
    const liquidity = (side, swing, x2, arr, css) => {
      const dir = zzD[0];
      const y1 = zzY[0];
      if (side === 1 ? dir < 1 : dir > -1)
        inOut(side, x2, swing);
      else if (dir === side && (side === 1 ? gt(swing, y1) : lt(swing, y1))) {
        zzX[0] = x2;
        zzY[0] = swing;
      }
      let count = 0;
      let stP = 0;
      let stB = 0;
      let minP = 0;
      let maxP = 1e7;
      for (let k = 0; k < MAX_SIZE; k++) {
        if (zzD[k] !== side)
          continue;
        const y = zzY[k];
        if (side === 1 ? gt(y, swing + margin) : lt(y, swing - margin))
          break;
        if (gt(y, swing - margin) && lt(y, swing + margin)) {
          count += 1;
          stB = zzX[k];
          stP = y;
          if (gt(y, minP))
            minP = y;
          if (lt(y, maxP))
            maxP = y;
        }
      }
      if (count <= 2)
        return;
      const getB = arr[0];
      const avg = (minP + maxP) / 2;
      if (live(getB.bx) && eq(stB, getB.bx.left)) {
        getB.bx.top = avg + margin;
        getB.bx.right = i + 10;
        getB.bx.bottom = avg - margin;
      } else {
        const bx = newBox({ left: stB, top: avg + margin, right: i + 10, bottom: avg - margin, border: NA_COLOR, bg: NA_COLOR });
        const bxz = newBox({ left: NaN, top: NaN, right: NaN, bottom: NaN, border: NA_COLOR, bg: NA_COLOR });
        const bxt = newBox({
          left: stB,
          top: stP,
          right: i + 10,
          bottom: stP,
          border: NA_COLOR,
          bg: NA_COLOR,
          text: side === 1 ? "Buyside liquidity" : "Sellside liquidity",
          textSize: "tiny",
          hAlign: "left",
          vAlign: side === 1 ? "bottom" : "top",
          textColor: String(color.new(css, 25))
        });
        const ln = newLine(stB, stP, i - 1, stP, false, String(color.new(css, 0)));
        const lne = newLine(i - 1, stP, NaN, stP, false, String(color.new(css, 0)), "dotted");
        arr.unshift({ bx, bxz, bxt, brL: false, ln, lne });
      }
      if (arr.length > visLiq) {
        const getLast = arr.pop();
        boxes.del(getLast.bx);
        boxes.del(getLast.bxz);
        boxes.del(getLast.bxt);
        lines.del(getLast.ln);
        lines.del(getLast.lne);
      }
    };
    if (gt(swingHigh, 0) && ne(swingHigh, swingHigh1))
      liquidity(1, swingHigh, topLQ.x, bLiqB, cfg.cLIQ_B);
    if (gt(swingLow, 0) && ne(swingLow, swingLow1))
      liquidity(-1, swingLow, btmLQ.x, bLiqS, cfg.cLIQ_S);
    swingHigh1 = swingHigh;
    swingLow1 = swingLow;
    for (const x of bLiqB) {
      if (x.brL)
        continue;
      if (live(x.lne))
        x.lne.x2 = i;
      if (live(x.bx) && gt(high, x.bx.top))
        x.brL = true;
    }
    for (const x of bLiqS) {
      if (x.brL)
        continue;
      if (live(x.lne))
        x.lne.x2 = i;
      if (live(x.bx) && lt(low, x.bx.bottom))
        x.brL = true;
    }
    const atr200 = atr200Arr[i - start] * cfg.lqThresh;
    const dispPeriod = cfg.lqMode === "Present" ? n - 1 - i <= cfg.lqPeriod : true;
    let bull = false;
    let bear = false;
    if (cfg.lqVoid && dispPeriod) {
      bull = gt(low - H(i - 2), atr200) && gt(low, H(i - 2)) && gt(C(i - 1), H(i - 2));
      bear = gt(L(i - 2) - high, atr200) && lt(high, L(i - 2)) && lt(C(i - 1), L(i - 2));
      const slices = 13;
      const slice = (base, st, k, css, withText, vAlign) => {
        bLiqV.push(newBox({
          left: i - 2,
          top: base + k * st,
          right: i,
          bottom: base + (k + 1) * st,
          border: NA_COLOR,
          bg: css,
          ...withText ? { text: "Liquidity Void   ", textSize: "tiny", hAlign: "right", vAlign, textColor: NA_COLOR } : {}
        }));
      };
      if (bull) {
        if (bull1) {
          const st = Math.abs(low - L(i - 1)) / slices;
          for (let k = 0; k < slices; k++)
            slice(L(i - 1), st, k, cfg.cLQV_B, false, "bottom");
        } else {
          const st = Math.abs(low - H(i - 2)) / slices;
          for (let k = 0; k < slices; k++)
            slice(H(i - 2), st, k, cfg.cLQV_B, lqText && k === 0, "bottom");
        }
      }
      if (bear) {
        if (bear1) {
          const st = Math.abs(H(i - 1) - high) / slices;
          for (let k = 0; k < slices; k++)
            slice(high, st, k, cfg.cLQV_S, false, "top");
        } else {
          const st = Math.abs(L(i - 2) - high) / slices;
          for (let k = 0; k < slices; k++)
            slice(high, st, k, cfg.cLQV_S, lqText && k === slices - 1, "top");
        }
      }
    }
    bull1 = bull;
    bear1 = bear;
    for (let bn = bLiqV.length - 1; bn >= 0; bn--) {
      const cb = bLiqV[bn];
      if (cb.dead)
        continue;
      const ba = (cb.bottom + cb.top) / 2;
      const s1 = Math.sign(C(i - 1) - ba);
      const differs = (v) => !Number.isNaN(s1) && s1 !== Math.sign(v - ba);
      if (differs(close) || differs(low) || differs(high))
        bLiqV.splice(bn, 1);
      else {
        cb.right = i + 1;
        if (i - cb.left > 21)
          cb.textColor = voidTextCss;
      }
    }
    if (i === start) {
      for (let k = 0; k < depth; k++) {
        fractalHigh.push([]);
        fractalLow.push([]);
      }
    }
    fractalHigh[0].unshift({ y: high, x: i, crossed: false });
    fractalLow[0].unshift({ y: low, x: i, crossed: false });
    if (fractalHigh[0].length > 3)
      fractalHigh[0].pop();
    if (fractalLow[0].length > 3)
      fractalLow[0].pop();
    const top = detectSwings(fractalHigh, true, topSite);
    const btm = detectSwings(fractalLow, false, btmSite);
    if (cfg.obbShow) {
      if (gt(close, top.y) && !top.crossed) {
        top.crossed = true;
        let minima = MX(i - 1);
        let maxima = MN(i - 1);
        let loc = T(i - 1);
        const last = i - top.x - 1;
        for (let k = 1; last >= 1 ? k <= last : k >= last; k += last >= 1 ? 1 : -1) {
          minima = Math.min(MN(i - k), minima);
          if (eq(minima, MN(i - k))) {
            maxima = MX(i - k);
            loc = T(i - k);
          }
        }
        bullishOb.unshift({ top: maxima, btm: minima, loc, breaker: false, breakLoc: NaN });
      }
      if (bullishOb.length > 100)
        bullishOb.pop();
      for (let k = bullishOb.length - 1; k >= 0; k--) {
        const element = bullishOb[k];
        if (!element.breaker) {
          if (lt(Math.min(close, open), element.btm)) {
            element.breaker = true;
            element.breakLoc = tMs[i];
          }
        } else if (gt(close, element.top))
          bullishOb.splice(k, 1);
      }
      if (lt(close, btm.y) && !btm.crossed) {
        btm.crossed = true;
        let minima = MN(i - 1);
        let maxima = MX(i - 1);
        let loc = T(i - 1);
        const last = i - btm.x - 1;
        for (let k = 1; last >= 1 ? k <= last : k >= last; k += last >= 1 ? 1 : -1) {
          maxima = Math.max(MX(i - k), maxima);
          if (eq(maxima, MX(i - k))) {
            minima = MN(i - k);
            loc = T(i - k);
          }
        }
        bearishOb.unshift({ top: maxima, btm: minima, loc, breaker: false, breakLoc: NaN });
      }
      if (bearishOb.length > 100)
        bearishOb.pop();
      for (let k = bearishOb.length - 1; k >= 0; k--) {
        const element = bearishOb[k];
        if (!element.breaker) {
          if (gt(Math.max(close, open), element.top)) {
            element.breaker = true;
            element.breakLoc = tMs[i];
          }
        } else if (lt(close, element.btm))
          bearishOb.splice(k, 1);
      }
      while (bxOBB.length > 0)
        boxes.del(bxOBB.shift());
      while (lnOBB.length > 0)
        lines.del(lnOBB.shift());
      if (i === n - 1) {
        const renderBlocks = (id, css, breakCss) => {
          const avg = (id.top + id.btm) / 2;
          if (id.breaker) {
            bxOBB.push(newBox({ left: id.loc, top: id.top, right: id.breakLoc, bottom: id.btm, byTime: true, border: css, bg: css }));
            lnOBB.push(newLine(id.breakLoc, id.top, timenow, id.top, true, breakCss));
            lnOBB.push(newLine(id.breakLoc, id.btm, timenow, id.btm, true, breakCss));
          } else {
            bxOBB.push(newBox({ left: id.loc, top: id.top, right: timenow, bottom: id.btm, byTime: true, border: NA_COLOR, bg: css }));
            lnOBB.push(newLine(id.loc, id.top, timenow, id.top, true, css));
            lnOBB.push(newLine(id.loc, id.btm, timenow, id.btm, true, css));
          }
          lnOBB.push(newLine(id.loc, avg, timenow, avg, true, breakCss, "dotted"));
        };
        for (let k = 0; k < Math.min(cfg.obbBullLast, bullishOb.length); k++)
          renderBlocks(bullishOb[k], cfg.obbBullColor, cfg.obbBullBreakColor);
        for (let k = 0; k < Math.min(cfg.obbBearLast, bearishOb.length); k++)
          renderBlocks(bearishOb[k], cfg.obbBearColor, cfg.obbBearBreakColor);
      }
    }
  }
  const X = (x, byTime) => byTime ? ms ? x : Math.floor(x / 1e3) : x < n ? bars[x].time : barTime(bars, x);
  const drawn = (...v) => v.every((x) => !Number.isNaN(x));
  const outLines = lines.list.filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
    time1: X(l.x1, l.byTime),
    price1: l.y1,
    time2: X(l.x2, l.byTime),
    price2: l.y2,
    color: l.color,
    ...l.style ? { style: l.style } : {}
  }));
  const outBoxes = boxes.list.filter((b) => drawn(b.left, b.top, b.right, b.bottom)).map((b) => ({
    time1: X(b.left, b.byTime),
    price1: b.top,
    time2: X(b.right, b.byTime),
    price2: b.bottom,
    borderColor: b.border,
    bgColor: b.bg,
    ...b.text !== void 0 ? { text: b.text } : {},
    ...b.textSize ? { textSize: b.textSize } : {},
    ...b.textColor !== void 0 ? { textColor: b.textColor } : {},
    ...b.hAlign ? { textHAlign: b.hAlign } : {},
    ...b.vAlign ? { textVAlign: b.vAlign } : {}
  }));
  const outLabels = labels.list.map((l) => ({
    time: bars[l.x].time,
    price: l.y,
    text: "\u2981",
    color: NA_COLOR,
    style: l.style,
    textColor: l.textColor,
    size: l.size,
    tooltip: l.tooltip
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: outLines,
    boxes: outBoxes,
    labels: outLabels
  };
}
var PurePriceActionIctTools = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PurePriceActionIctTools,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

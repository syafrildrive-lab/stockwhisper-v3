import {
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/support-resistance-signals-mtf.ts
import { ta, str, compare, Series } from "oakscriptjs";
var hasAlertFunction = true;
var TEAL_LINE = "rgba(8,153,129,0.47)";
var TEAL_ZONE = "rgba(8,153,129,0.17)";
var RED_LINE = "rgba(242,54,69,0.47)";
var RED_ZONE = "rgba(242,54,69,0.17)";
var TEAL_SIG = "rgba(8,153,129,0.67)";
var RED_SIG = "rgba(242,54,69,0.67)";
var WHITE = "#FFFFFF";
var MAX_COUNT = 500;
var defaultInputs = {
  srTF: "Chart",
  srLN: 15,
  srMR: 2,
  srSLC: TEAL_LINE,
  srSZC: TEAL_ZONE,
  srRLC: RED_LINE,
  srRZC: RED_ZONE,
  srHST: true,
  mnSH: true,
  mnMR: 1.3,
  mnSZC: "rgba(41,98,255,0.27)",
  mnRZC: "rgba(255,152,0,0.27)",
  srFBO: true,
  srBUC: TEAL_SIG,
  srBDC: RED_SIG,
  srBS: "Tiny",
  srTUC: "rgba(41,98,255,0.67)",
  srTDC: "rgba(224,64,251,0.67)",
  srTS: "Tiny",
  srRUC: TEAL_SIG,
  srRDC: RED_SIG,
  srRS: "Tiny",
  srPUC: TEAL_SIG,
  srPDC: RED_SIG,
  srPS: "Tiny",
  swSH: "None",
  swHC: RED_SIG,
  swLC: TEAL_SIG
};
var SR_GROUP = "Support & Resistance Settings";
var MN_GROUP = "Manupulations";
var SIG_GROUP = "Signals";
var OTH_GROUP = "Others";
var SIZES = ["Auto", "Tiny", "Small", "Normal", "None"];
var inputConfig = [
  {
    id: "srTF",
    type: "string",
    title: "Detection Timeframe",
    defval: "Chart",
    options: ["Chart", "15 Minutes", "1 Hour", "4 Hours", "1 Day", "1 Week"],
    group: SR_GROUP,
    tooltip: "tip : in ranging markets higher timeframe resolution or higher detection length might help reduce the noise"
  },
  { id: "srLN", type: "int", title: "Detection Length", defval: 15, group: SR_GROUP },
  { id: "srMR", type: "float", title: "Support Resistance Margin", defval: 2, min: 0.1, max: 10, step: 0.1, group: SR_GROUP },
  { id: "srSLC", type: "color", title: "   - Support,     Lines", defval: TEAL_LINE, inline: "srS", group: SR_GROUP },
  { id: "srSZC", type: "color", title: "Zones", defval: TEAL_ZONE, inline: "srS", group: SR_GROUP },
  { id: "srRLC", type: "color", title: "   - Resistance, Lines", defval: RED_LINE, inline: "srR", group: SR_GROUP },
  { id: "srRZC", type: "color", title: "Zones", defval: RED_ZONE, inline: "srR", group: SR_GROUP },
  { id: "srHST", type: "bool", title: "Check Previous Historical S&R Zone", defval: true, group: SR_GROUP },
  { id: "mnSH", type: "bool", title: "Manupulation Zones", defval: true, group: MN_GROUP },
  { id: "mnMR", type: "float", title: "Manupulation Margin", defval: 1.3, min: 0.1, max: 10, step: 0.1, group: MN_GROUP },
  { id: "mnSZC", type: "color", title: "Manupulation Zones, Support", defval: "rgba(41,98,255,0.27)", inline: "LQ", group: MN_GROUP },
  { id: "mnRZC", type: "color", title: "Resistance", defval: "rgba(255,152,0,0.27)", inline: "LQ", group: MN_GROUP },
  {
    id: "srFBO",
    type: "bool",
    title: "Avoid False Breakouts",
    defval: true,
    group: SIG_GROUP,
    tooltip: "Filters the breakouts that failed to continue beyond a level"
  },
  { id: "srBUC", type: "color", title: "Breakouts, Bullish", defval: TEAL_SIG, inline: "srB", group: SIG_GROUP },
  { id: "srBDC", type: "color", title: "Bearish", defval: RED_SIG, inline: "srB", group: SIG_GROUP },
  { id: "srBS", type: "string", title: "", defval: "Tiny", options: SIZES, inline: "srB", group: SIG_GROUP },
  { id: "srTUC", type: "color", title: "Tests,        Bullish", defval: "rgba(41,98,255,0.67)", inline: "srT", group: SIG_GROUP },
  { id: "srTDC", type: "color", title: "Bearish", defval: "rgba(224,64,251,0.67)", inline: "srT", group: SIG_GROUP },
  { id: "srTS", type: "string", title: "", defval: "Tiny", options: SIZES, inline: "srT", group: SIG_GROUP },
  { id: "srRUC", type: "color", title: "Retests,     Bullish", defval: TEAL_SIG, inline: "srR", group: SIG_GROUP },
  { id: "srRDC", type: "color", title: "Bearish", defval: RED_SIG, inline: "srR", group: SIG_GROUP },
  { id: "srRS", type: "string", title: "", defval: "Tiny", options: SIZES, inline: "srR", group: SIG_GROUP },
  { id: "srPUC", type: "color", title: "Rejections, Bullish", defval: TEAL_SIG, inline: "srP", group: SIG_GROUP },
  { id: "srPDC", type: "color", title: "Bearish", defval: RED_SIG, inline: "srP", group: SIG_GROUP },
  { id: "srPS", type: "string", title: "", defval: "Tiny", options: SIZES, inline: "srP", group: SIG_GROUP },
  { id: "swSH", type: "string", title: "Swing Levels", defval: "None", options: ["Auto", "Small", "Normal", "Large", "None"], inline: "sw", group: OTH_GROUP },
  { id: "swHC", type: "color", title: "H", defval: RED_SIG, inline: "sw", group: OTH_GROUP },
  { id: "swLC", type: "color", title: "L", defval: TEAL_SIG, inline: "sw", group: OTH_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Support and Resistance Signals MTF [LuxAlgo]",
  shortTitle: "LuxAlgo - Support Resistance Signals MTF",
  overlay: true
};
var pmax = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b);
var pmin = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b);
var { gt, lt, ge, le, ne, eq } = compare;
function labelSize(s) {
  switch (s) {
    case "Tiny":
      return "tiny";
    case "Small":
      return "small";
    case "Normal":
      return "normal";
    case "Large":
      return "large";
    case "Huge":
      return "huge";
    default:
      return "auto";
  }
}
function chartMinutes(bars) {
  const seconds = barInterval(bars) / (bars.length > 0 && bars[0].time >= 1e12 ? 1e3 : 1);
  if (!(seconds > 0))
    return NaN;
  if (seconds >= 28 * 86400)
    return 10080 * 30;
  if (seconds >= 7 * 86400)
    return 10080;
  if (seconds >= 86400)
    return 1440;
  return seconds >= 60 ? seconds / 60 : NaN;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const MINTICK = mintickOf(chart);
  const { srTF, srMR, srSLC, srSZC, srRLC, srRZC, srHST, mnSH, mnMR, mnSZC, mnRZC, srFBO, srBS, srTS, srRS, srPS, srPUC, srPDC, swSH, swHC, swLC } = cfg;
  const n = bars.length;
  const empty = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    labels: [],
    lines: [],
    boxes: [],
    alertCalls: []
  };
  if (n === 0)
    return empty;
  const ticker = tickerOf(chart);
  const period = chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1");
  const alertCalls = empty.alertCalls;
  const alertAt = (i, text, freq = "once_per_bar") => {
    alertCalls.push({
      time: bars[i].time,
      freq,
      message: text + "\n" + ticker + " price (" + str.tostring(bars[i].close, "mintick", MINTICK) + "), timeframe " + period
    });
  };
  const chM = chartMinutes(bars);
  const tfM = srTF === "Chart" ? chM : srTF === "15 Minutes" ? 15 : srTF === "1 Hour" ? 60 : srTF === "4 Hours" ? 240 : srTF === "1 Day" ? 1440 : 10080;
  const srLNf = cfg.srLN * tfM / chM;
  const srLN = Math.trunc(srLNf);
  if (!(srLN >= 1)) {
    throw new Error("Invalid value of the 'length' argument (" + (Number.isNaN(srLN) ? "NaN" : srLN.toFixed(1)) + ") in the 'highest' function. It must be > 0.");
  }
  const srBUC = srBS !== "None" ? cfg.srBUC : "transparent";
  const srBDC = srBS !== "None" ? cfg.srBDC : "transparent";
  const srBTC = srBS !== "None" ? WHITE : "transparent";
  const srTUC = srTS !== "None" ? cfg.srTUC : "transparent";
  const srTDC = srTS !== "None" ? cfg.srTDC : "transparent";
  const srTTC = srTS !== "None" ? WHITE : "transparent";
  const srRUC = srRS !== "None" ? cfg.srRUC : "transparent";
  const srRDC = srRS !== "None" ? cfg.srRDC : "transparent";
  const srRTC = srRS !== "None" ? WHITE : "transparent";
  const lineWidth = le(srMR, 0.5) ? 2 : 3;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const vol = bars.map((b) => b.volume === void 0 || b.volume === null || Number.isNaN(b.volume) ? NaN : b.volume);
  const nzVol = vol.map((v) => Number.isNaN(v) ? 0 : v);
  const pHST = A(ta.highest(highS, srLN));
  const pLST = A(ta.lowest(lowS, srLN));
  const atr = A(ta.atr(bars, 17));
  const vSMA = A(ta.sma(Series.fromArray(bars, nzVol), 17));
  const ppH = A(ta.pivothigh(highS, srLN, srLN));
  const ppL = A(ta.pivotlow(lowS, srLN, srLN));
  const isLLS = bars.map((b, i) => ge(Math.abs(b.low - Math.min(b.open, b.close)), 1.618 * atr[i]));
  const isLUS = bars.map((b, i) => ge(Math.abs(b.high - Math.max(b.open, b.close)), 1.618 * atr[i]));
  const isHV = nzVol.map((v, i) => ge(v, 1.618 * vSMA[i]));
  const isLV = nzVol.map((v, i) => le(v, 0.618 * vSMA[i]));
  const vST = bars.map((_b, i) => isHV[i] ? "\n *High Trading Activity" : isLV[i] ? "\n *Low Trading Activity" : "\n *Average Trading Activity");
  let boxes = [];
  let lines = [];
  let labels = [];
  const newBox = (left2, top2, right2, bottom2, bg) => {
    const b = { left: left2, top: top2, right: right2, bottom: bottom2, bg, deleted: false };
    boxes.push(b);
    if (boxes.length > MAX_COUNT + 5) {
      for (const old of boxes.splice(0, boxes.length - MAX_COUNT))
        old.deleted = true;
    }
    return b;
  };
  const newLine = (x1, y1, x2, y2, lineColor) => {
    const l = { x1, y1, x2, y2, color: lineColor, width: lineWidth, deleted: false };
    lines.push(l);
    if (lines.length > MAX_COUNT + 5) {
      for (const old of lines.splice(0, lines.length - MAX_COUNT))
        old.deleted = true;
    }
    return l;
  };
  const newLabel = (x, y, text, labelColor, style, textColor, size, tooltip) => {
    labels.push({ x, y, text, color: labelColor, style, textColor, size: labelSize(size), tooltip });
    if (labels.length > MAX_COUNT + 5)
      labels = labels.slice(labels.length - MAX_COUNT);
  };
  const live = (o) => o !== null && !o.deleted;
  const top = (s) => live(s.bx) ? s.bx.top : NaN;
  const bottom = (s) => live(s.bx) ? s.bx.bottom : NaN;
  const left = (s) => live(s.bx) ? s.bx.left : NaN;
  const right = (s) => live(s.bx) ? s.bx.right : NaN;
  const lqRight = (s) => live(s.lq) ? s.lq.right : NaN;
  const lqTop = (s) => live(s.lq) ? s.lq.top : NaN;
  const lqBottom = (s) => live(s.lq) ? s.lq.bottom : NaN;
  const extendBox = (s, x) => {
    if (live(s.bx))
      s.bx.right = x;
  };
  const extendLine = (s, x) => {
    if (live(s.ln))
      s.ln.x2 = x;
  };
  const blank = () => ({ bx: null, lq: null, ln: null, b: false, t: false, r: false, l: false, m: NaN });
  const newSnR = (bLeft, bTop, bRight, bBottom, bg, lineY, lineColor, m) => {
    const bx = newBox(bLeft, bTop, bRight, bBottom, bg);
    const lq = newBox(NaN, NaN, NaN, NaN, "transparent");
    const ln = newLine(bLeft, lineY, bRight, lineY, lineColor);
    return { bx, lq, ln, b: false, t: false, r: false, l: false, m };
  };
  const R = [blank()];
  const S = [blank()];
  let lR = blank();
  let lS = blank();
  let lRt = blank();
  let lSt = blank();
  const pp = { x: NaN, x1: NaN, h: NaN, h1: NaN, l: NaN, l1: NaN, hx: false, lx: false };
  let mss = 0;
  const tradedVolume = (i, len, offset) => {
    let v = 0;
    if (Number.isNaN(len))
      return v;
    const end = len - 1;
    for (let x = 0; end >= 0 ? x <= end : x >= end; x += end >= 0 ? 1 : -1) {
      const k = i - offset - x;
      v += k >= 0 && k <= i ? vol[k] : NaN;
    }
    return v;
  };
  const swingVolumeText = (i, sts, traded) => nzVol[i] !== 0 ? "\n -Traded Volume : " + str.tostring(traded, "volume") + " (" + str.tostring(sts - 1) + " bars)\n    *Average Volume/Bar : " + str.tostring(traded / (sts - 1), "volume") : "";
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const c = bar.close;
    const h = bar.high;
    const l = bar.low;
    const prev = i > 0 ? bars[i - 1] : void 0;
    const c1 = prev ? prev.close : NaN;
    const o1 = prev ? prev.open : NaN;
    const h1 = prev ? prev.high : NaN;
    const l1 = prev ? prev.low : NaN;
    const i1 = prev ? i - 1 : NaN;
    const vST1 = prev ? vST[i - 1] : "";
    const m = (pHST[i] - pLST[i]) / pHST[i];
    if (gt(nzVol[i], vSMA[i] * 4.669))
      alertAt(i, "High trading activity (Volume SPIKE) detected");
    if (!Number.isNaN(ppH[i])) {
      pp.h1 = pp.h;
      pp.h = ppH[i];
      pp.x1 = pp.x;
      pp.x = i - srLN;
      pp.hx = false;
      const open = () => {
        R.unshift(newSnR(pp.x, pp.h, i, pp.h * (1 - m * 0.17 * srMR), srRZC, pp.h, srRLC, m));
        lS.t = false;
      };
      if (R.length > 1) {
        lR = R[0];
        lRt = R[1];
        if (lt(pp.h, bottom(lR) * (1 - lR.m * 0.17 * srMR)) || gt(pp.h, top(lR) * (1 + lR.m * 0.17 * srMR))) {
          if (lt(pp.x, left(lR)) && gt(pp.x + srLNf, left(lR)) && lt(c, bottom(lR))) {
          } else if (lt(pp.h, bottom(lRt) * (1 - lRt.m * 0.17 * srMR)) || gt(pp.h, top(lRt) * (1 + lRt.m * 0.17 * srMR))) {
            open();
          } else {
            extendBox(lRt, i);
            extendLine(lRt, i);
          }
        } else if (ne(top(lR), top(lS))) {
          extendBox(lR, i);
          extendLine(lR, i);
        }
      } else {
        open();
      }
      if (swSH !== "None") {
        const sts = pp.x - pp.x1;
        const traded = tradedVolume(i, sts, srLN);
        const swH = gt(pp.h, pp.h1) ? "Higher High" : lt(pp.h, pp.h1) ? "Lower High" : "";
        const tooltip = "Swing High (" + swH + ") : " + str.tostring(pp.h, "mintick", MINTICK) + (mss === -1 && lt(pp.h, pp.h1) ? "\n    *Counter-Trend Move" : "") + "\n -Price Change : \u2191 %" + str.tostring((pp.h - pp.l) * 100 / pp.l, "#.##") + swingVolumeText(i, sts, traded);
        newLabel(pp.x, pp.h, "\u25C8", "transparent", "label_down", swHC, swSH, tooltip);
        alertAt(i, "New " + swH + (mss === -1 && lt(pp.h, pp.h1) ? " (counter-trend move)" : "") + " formed");
      }
    }
    if (gt(c1, pp.h) && gt(c, pp.h) && !pp.hx) {
      pp.hx = true;
      mss = 1;
    }
    if (!Number.isNaN(ppL[i])) {
      pp.l1 = pp.l;
      pp.l = ppL[i];
      pp.x1 = pp.x;
      pp.x = i - srLN;
      pp.lx = false;
      const open = () => {
        S.unshift(newSnR(pp.x, pp.l * (1 + m * 0.17 * srMR), i, pp.l, srSZC, pp.l, srSLC, m));
        lR.t = false;
      };
      if (S.length > 2) {
        lS = S[0];
        lSt = S[1];
        if (lt(pp.l, bottom(lS) * (1 - lS.m * 0.17 * srMR)) || gt(pp.l, top(lS) * (1 + lS.m * 0.17 * srMR))) {
          if (lt(pp.x, left(lS)) && gt(pp.x + srLNf, left(lS)) && gt(c, top(lS))) {
          } else if (lt(pp.l, bottom(lSt) * (1 - lSt.m * 0.17 * srMR)) || gt(pp.l, top(lSt) * (1 + lSt.m * 0.17 * srMR))) {
            open();
          } else {
            extendBox(lSt, i);
            extendLine(lSt, i);
          }
        } else if (ne(bottom(lS), bottom(lR))) {
          extendBox(lS, i);
          extendLine(lS, i);
        }
      } else {
        open();
      }
      if (swSH !== "None") {
        const sts = pp.x - pp.x1;
        const traded = tradedVolume(i, sts, srLN);
        const swL = lt(pp.l, pp.l1) ? "Lower Low" : gt(pp.l, pp.l1) ? "Higher Low" : "";
        const tooltip = "Swing Low (" + swL + ") : " + str.tostring(pp.l, "mintick", MINTICK) + (mss === 1 && gt(pp.l, pp.l1) ? "\n    *Counter-Trend Move" : "") + "\n -Price Change : \u2193 %" + str.tostring((pp.h - pp.l) * 100 / pp.h, "#.##") + swingVolumeText(i, sts, traded);
        newLabel(pp.x, pp.l, "\u25C8", "transparent", "label_up", swLC, swSH, tooltip);
        alertAt(i, "New " + swL + (mss === 1 && gt(pp.l, pp.l1) ? " (counter-trend move)" : "") + " formed");
      }
    }
    if (lt(c1, pp.l) && lt(c, pp.l) && !pp.lx) {
      pp.lx = true;
      mss = -1;
    }
    const resistance = (z, s, newest) => {
      const breakout = () => {
        extendBox(z, i1);
        extendLine(z, i1);
        z.b = true;
        z.r = false;
        newLabel(i1, l1 * (1 - z.m * 0.017), "\u25B2\n\nB", srBUC, "label_up", srBTC, srBS, "Bullish Breakout" + vST1);
        S.unshift(newSnR(i1, top(z), i + 1, bottom(z), srSZC, bottom(z), srSLC, z.m));
        if (srBS !== "None")
          alertAt(i, "Bullish breakout detected");
      };
      if (srFBO && gt(c1, top(z) * (1 + z.m * 0.17)) && !z.b) {
        breakout();
      } else if (gt(c1, top(z)) && !z.b && !srFBO) {
        breakout();
      } else if (s.b && lt(o1, top(z)) && gt(h1, bottom(z)) && lt(c1, bottom(z)) && !z.r && ne(i1, left(z))) {
        newLabel(i1, h1 * (1 + z.m * 0.017), "R", srRDC, "label_down", srRTC, srRS, "Re-test of Resistance Zone" + vST1);
        z.r = true;
        extendBox(z, i);
        extendLine(z, i);
        if (srRS !== "None")
          alertAt(i, "Re-test of resistance zone detected");
      } else if (gt(h1, bottom(z)) && lt(c1, top(z)) && lt(c, top(z)) && !z.t && (!newest || !z.r) && !z.b && !s.b && ne(i1, left(z))) {
        newLabel(i1, h1 * (1 + z.m * 0.017), "T", srTDC, "label_down", srTTC, srTS, "Test of Resistance Zone" + vST1);
        z.t = true;
        extendBox(z, i);
        extendLine(z, i);
        if (srTS !== "None")
          alertAt(i, "Test of resistance zone detected", "once_per_bar_close");
      } else if (gt(h, bottom(z) * (1 - z.m * 0.17)) && !z.b) {
        if (gt(h, bottom(z)))
          extendBox(z, i);
        extendLine(z, i);
      }
      if (newest && prev && isLLS[i - 1] && isHV[i - 1] && srPS !== "None") {
        newLabel(i1, l1 * (1 - z.m * 0.017), "", srPUC, "label_up", WHITE, srPS, "Rejection of Lower Prices" + vST1);
        alertAt(i, "Rejection of lower prices detected");
      }
      if (mnSH) {
        const limit = top(z) * (1 + z.m * 0.17 * mnMR);
        const inside = gt(h, top(z)) && le(c, limit) && eq(i, right(z));
        if (inside && !z.l) {
          if (gt(lqRight(z) + srLNf, i)) {
            if (live(z.lq)) {
              z.lq.right = i + 1;
              z.lq.top = pmin(pmax(h, lqTop(z)), limit);
            }
          } else if (live(z.lq)) {
            z.lq.left = i1;
            z.lq.top = pmin(h, limit);
            z.lq.right = i + 1;
            z.lq.bottom = top(z);
            z.lq.bg = mnRZC;
          }
          z.l = true;
        } else if (inside && z.l) {
          if (live(z.lq)) {
            z.lq.right = i + 1;
            z.lq.top = pmin(pmax(h, lqTop(z)), limit);
          }
        } else if (z.l && (ge(c, limit) || lt(c, bottom(z)))) {
          z.l = false;
        }
      }
    };
    const support = (z, r, newest, marginZone) => {
      const breakout = () => {
        extendBox(z, i1);
        extendLine(z, i1);
        z.b = true;
        z.r = false;
        newLabel(i1, h1 * (1 + z.m * 0.017), "B\n\n\u25BC", srBDC, "label_down", srBTC, srBS, "Bearish Breakout" + vST1);
        R.unshift(newSnR(i1, top(z), i + 1, bottom(z), srRZC, top(z), srRLC, z.m));
        if (srBS !== "None")
          alertAt(i, "Bearish breakout detected");
      };
      let done = false;
      if (srFBO && lt(c1, bottom(z) * (1 - z.m * 0.17)) && !z.b) {
        breakout();
        done = !newest;
      }
      if (done) {
      } else if (lt(c1, bottom(z)) && !z.b && !srFBO) {
        breakout();
      } else if (r.b && gt(o1, bottom(z)) && lt(l1, top(z)) && gt(c1, top(z)) && !z.r && ne(i1, left(z))) {
        newLabel(i1, l1 * (1 - z.m * 0.017), "R", srRUC, "label_up", srRTC, srRS, "Re-test of Support Zone" + vST1);
        z.r = true;
        extendBox(z, i);
        extendLine(z, i);
        if (srRS !== "None")
          alertAt(i, "Re-test of support zone detected");
      } else if (lt(l1, top(z)) && gt(c1, bottom(z)) && gt(c, bottom(z)) && !z.t && !z.b && !r.b && ne(i1, left(z))) {
        newLabel(i1, l1 * (1 - z.m * 0.017), "T", srTUC, "label_up", srTTC, srTS, "Test of Support Zone" + vST1);
        z.t = true;
        extendBox(z, i);
        extendLine(z, i);
        if (srTS !== "None")
          alertAt(i, "Test of support zone detected", "once_per_bar_close");
      } else if (lt(l, top(z) * (1 + z.m * 0.17)) && !z.b) {
        if (lt(l, top(z)))
          extendBox(z, i);
        extendLine(z, i);
      }
      if (newest && prev && isLUS[i - 1] && isHV[i - 1] && srPS !== "None") {
        newLabel(i1, h1 * (1 + z.m * 0.017), "", srPDC, "label_down", WHITE, srPS, "Rejection of Higher Prices" + vST1);
        alertAt(i, "Rejection of higher prices detected");
      }
      if (mnSH) {
        const limit = bottom(z) * (1 - z.m * 0.17 * mnMR);
        const inside = lt(l, bottom(z)) && ge(c, limit) && eq(i, right(z));
        if (inside && !z.l) {
          if (gt(lqRight(z) + srLNf, i)) {
            if (live(z.lq)) {
              z.lq.right = i + 1;
              z.lq.bottom = pmax(pmin(l, lqBottom(z)), limit);
            }
          } else if (live(z.lq)) {
            z.lq.left = i1;
            z.lq.top = bottom(z);
            z.lq.right = i + 1;
            z.lq.bottom = pmax(l, limit);
            z.lq.bg = mnSZC;
          }
          z.l = true;
        } else if (inside && z.l) {
          if (live(z.lq)) {
            z.lq.right = i + 1;
            z.lq.bottom = pmax(pmin(l, lqBottom(z)), limit);
          }
        } else if (z.l && (le(c, bottom(z) * (1 - marginZone.m * 0.17 * mnMR)) || gt(c, top(z)))) {
          z.l = false;
        }
      }
    };
    if (R.length > 0) {
      lR = R[0];
      resistance(lR, lS, true);
    }
    if (R.length > 1 && srHST) {
      lRt = R[1];
      if (ne(top(lR), top(lRt)))
        resistance(lRt, lSt, false);
    }
    if (S.length > 1) {
      lS = S[0];
      support(lS, lR, true, lS);
    }
    if (S.length > 2 && srHST) {
      lSt = S[1];
      if (ne(bottom(lS), bottom(lSt)))
        support(lSt, lRt, false, lS);
    }
  }
  const interval = barInterval(bars);
  const timeOf = (index) => barTime(bars, index, interval);
  const ok = (...v) => v.every(Number.isFinite);
  const result = empty;
  for (const b of boxes) {
    const time1 = timeOf(b.left);
    const time2 = timeOf(b.right);
    if (ok(time1, time2, b.top, b.bottom)) {
      result.boxes.push({ time1, price1: b.top, time2, price2: b.bottom, bgColor: b.bg, borderColor: "transparent" });
    }
  }
  for (const ln of lines) {
    const time1 = timeOf(ln.x1);
    const time2 = timeOf(ln.x2);
    if (ok(time1, time2, ln.y1, ln.y2)) {
      result.lines.push({ time1, price1: ln.y1, time2, price2: ln.y2, color: ln.color, width: ln.width });
    }
  }
  for (const lb of labels) {
    const time = timeOf(lb.x);
    if (ok(time, lb.y)) {
      result.labels.push({ time, price: lb.y, text: lb.text, color: lb.color, style: lb.style, textColor: lb.textColor, size: lb.size, tooltip: lb.tooltip });
    }
  }
  return result;
}
var SupportResistanceSignalsMtf = { calculate, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  SupportResistanceSignalsMtf,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

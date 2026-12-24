import {
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/ict-immediate-rebalance-toolkit.ts
import { ta, Series, color, time, timeframe, barTime } from "oakscriptjs";
var defaultInputs = {
  irSH: true,
  irBC: "rgba(91, 156, 246, 0.99)",
  irSC: "rgba(255, 183, 77, 0.99)",
  irL75: "rgba(178, 181, 190, 0.99)",
  irL50: "rgba(209, 212, 220, 0.99)",
  irL25: "rgba(178, 181, 190, 0.99)",
  irCFR: 2,
  irSZ: "Normal",
  liqSH: true,
  liqTF: "Chart",
  liqLN: 7,
  liqMargin: 6.9,
  liqBC: "#089981",
  liqSC: "#f23645",
  liqVL: 3,
  obSH: true,
  bbSH: false,
  obbLN: 7,
  obbMT: "Closing Price",
  obbUB: false,
  obbR: false,
  obCb: "rgba(33, 87, 243, 0.1)",
  obCa: "rgba(255, 93, 0, 0.1)",
  bbCb: "rgba(255, 17, 0, 0.1)",
  bbCa: "rgba(12, 181, 26, 0.1)",
  obbVL: 1,
  obbTX: true,
  obbLSZ: "Small",
  lqvSH: false,
  lqvTH: 0.9,
  lqvGP: false,
  lqvRM: false,
  lqvBC: "rgba(76, 175, 80, 0.13)",
  lqvSC: "rgba(242, 54, 69, 0.13)",
  lqvMC: "rgba(93, 96, 107, 0.13)",
  lqvTX: false,
  m02330300: false,
  mcLDNC2: "rgba(156, 39, 176, 0.11)",
  m04030430: false,
  mcLDNC4: "rgba(156, 39, 176, 0.11)",
  m08500910: false,
  mcNYAMC8: "rgba(0, 188, 212, 0.11)",
  m09501010: false,
  mcNYAMC9: "rgba(0, 188, 212, 0.11)",
  m10501110: false,
  mcNYAMC10: "rgba(0, 188, 212, 0.11)",
  m11501210: false,
  mcNYLC: "rgba(255, 93, 0, 0.11)",
  m13101340: false,
  mcNYPMC13: "rgba(33, 87, 243, 0.11)",
  m15151545: false,
  mcNYPMC15: "rgba(33, 87, 243, 0.11)",
  mcTB: true,
  mcLE: true,
  mcML: false,
  mcLB: true,
  mcLSZ: "Small"
};
var IR_GROUP = "Immediate Rebalances";
var LIQ_GROUP = "Buyside/Sellside Liquidity";
var OBB_GROUP = "Order Blocks & Breaker Blocks";
var LQV_GROUP = "Liquidity Voids";
var MC_GROUP = "Macros";
var inputConfig = [
  { id: "irSH", type: "bool", title: "Immediate Rebalances", defval: true, group: IR_GROUP },
  { id: "irBC", type: "color", title: "\u2003\u2003Bullish Immediate Rebalance", defval: defaultInputs.irBC, group: IR_GROUP },
  { id: "irSC", type: "color", title: "\u2003\u2003Bearish Immediate Rebalance", defval: defaultInputs.irSC, group: IR_GROUP },
  { id: "irL75", type: "color", title: "\u2003\u2003Wicks 75%", defval: defaultInputs.irL75, group: IR_GROUP, inline: "IR" },
  { id: "irL50", type: "color", title: "50%", defval: defaultInputs.irL50, group: IR_GROUP, inline: "IR" },
  { id: "irL25", type: "color", title: "25%", defval: defaultInputs.irL25, group: IR_GROUP, inline: "IR" },
  {
    id: "irCFR",
    type: "int",
    title: "\u2003\u2003Confirmation (Bars)",
    defval: 2,
    min: 1,
    max: 5,
    group: IR_GROUP,
    tooltip: "Specifies the number of bars required to confirm the validation of the detected immediate rebalance.\n\nIt's important to highlight that both failed and successful immediate rebalances, when considered within a context, are significant signatures in trading."
  },
  { id: "irSZ", type: "string", title: "\u2003\u2003Immediate Rebalance Icon", defval: "Normal", options: ["Small", "Normal", "Large"], group: IR_GROUP },
  { id: "liqSH", type: "bool", title: "Buyside/Sellside Liquidity", defval: true, group: LIQ_GROUP },
  {
    id: "liqTF",
    type: "string",
    title: "\u2003\u2003Timeframe",
    defval: "Chart",
    options: ["Chart", "5 Minutes", "15 Minutes", "1 Hour", "4 Hours", "1 Day"],
    group: LIQ_GROUP,
    tooltip: "This option is to identify liquidity levels from higher timeframes. If a timeframe lower than the chart's timeframe is selected, calculations will be based on the chart's timeframe."
  },
  { id: "liqLN", type: "int", title: "\u2003\u2003Detection Length", defval: 7, min: 3, max: 13, group: LIQ_GROUP },
  { id: "liqMargin", type: "float", title: "\u2003\u2003Margin", defval: 6.9, min: 4, max: 9, step: 0.1, group: LIQ_GROUP },
  { id: "liqBC", type: "color", title: "\u2003\u2003Buyside Liquidity", defval: "#089981", group: LIQ_GROUP },
  { id: "liqSC", type: "color", title: "\u2003\u2003Sellside Liquidity", defval: "#f23645", group: LIQ_GROUP },
  { id: "liqVL", type: "int", title: "\u2003\u2003Visible Liquidity Levels", defval: 3, min: 1, max: 50, group: LIQ_GROUP },
  { id: "obSH", type: "bool", title: "Order Blocks", defval: true, group: OBB_GROUP },
  { id: "bbSH", type: "bool", title: "Breaker Blocks", defval: false, group: OBB_GROUP },
  { id: "obbLN", type: "int", title: "\u2003\u2003Swing Detection Length", defval: 7, min: 3, group: OBB_GROUP },
  { id: "obbMT", type: "string", title: "\u2003\u2003Mitigation Price", defval: "Closing Price", options: ["Closing Price", "Wick"], group: OBB_GROUP },
  { id: "obbUB", type: "bool", title: "Use Candle Body in Detection", defval: false, group: OBB_GROUP },
  { id: "obbR", type: "bool", title: "Remove Mitigated Order & Breaker Blocks", defval: false, group: OBB_GROUP },
  { id: "obCb", type: "color", title: "\u2003\u2003Order Blocks \u2003: Bullish", defval: defaultInputs.obCb, group: OBB_GROUP, inline: "OBC" },
  { id: "obCa", type: "color", title: "Bearish", defval: defaultInputs.obCa, group: OBB_GROUP, inline: "OBC" },
  { id: "bbCb", type: "color", title: "\u2003\u2003Breaker Blocks : Bullish", defval: defaultInputs.bbCb, group: OBB_GROUP, inline: "BBC" },
  { id: "bbCa", type: "color", title: "Bearish", defval: defaultInputs.bbCa, group: OBB_GROUP, inline: "BBC" },
  { id: "obbVL", type: "int", title: "\u2003\u2003Visible Order & Breaker Blocks", defval: 1, min: 1, max: 50, group: OBB_GROUP },
  { id: "obbTX", type: "bool", title: "Order & Breaker Blocks Labels", defval: true, group: OBB_GROUP, inline: "SZ" },
  { id: "obbLSZ", type: "string", title: "", defval: "Small", options: ["Tiny", "Small", "Normal"], group: OBB_GROUP, inline: "SZ" },
  { id: "lqvSH", type: "bool", title: "Liquidity Voids", defval: false, group: LQV_GROUP },
  {
    id: "lqvTH",
    type: "float",
    title: "\u2003\u2003Liquidity Voids Width Filter",
    defval: 0.9,
    min: 0,
    step: 0.1,
    group: LQV_GROUP,
    tooltip: "The script showcases liquidity voids that exceed a predetermined length calculated by multiplying the fixed-average true range (ATR) value by the option's value.\n\nThe option value set to 0 means no filtering is applied.\n\nRemark: No filtering will be implemented for the initial 144 candles based on the fixed-length ATR, as the ATR value won't be available during this period."
  },
  { id: "lqvGP", type: "bool", title: "Ignore Price Gaps", defval: false, group: LQV_GROUP },
  { id: "lqvRM", type: "bool", title: "Remove Mitigated Liquidity Voids", defval: false, group: LQV_GROUP },
  { id: "lqvBC", type: "color", title: "\u2003\u2003Bullish Liquidity Voids", defval: defaultInputs.lqvBC, group: LQV_GROUP },
  { id: "lqvSC", type: "color", title: "\u2003\u2003Bearish Liquidity Voids", defval: defaultInputs.lqvSC, group: LQV_GROUP },
  { id: "lqvMC", type: "color", title: "\u2003\u2003Mitigated Liquidity Voids", defval: defaultInputs.lqvMC, group: LQV_GROUP },
  { id: "lqvTX", type: "bool", title: "Liquidity Void Labels", defval: false, group: LQV_GROUP },
  { id: "m02330300", type: "bool", title: "02:33 AM 03:00 - LONDON\u2003", defval: false, group: MC_GROUP, inline: "LND2" },
  { id: "mcLDNC2", type: "color", title: "", defval: defaultInputs.mcLDNC2, group: MC_GROUP, inline: "LND2" },
  { id: "m04030430", type: "bool", title: "04:03 AM 04:30 - LONDON\u2003", defval: false, group: MC_GROUP, inline: "LND4" },
  { id: "mcLDNC4", type: "color", title: "", defval: defaultInputs.mcLDNC4, group: MC_GROUP, inline: "LND4" },
  { id: "m08500910", type: "bool", title: "08:50 AM 09:10 - NY AM\u2003\u2003", defval: false, group: MC_GROUP, inline: "NYA8" },
  { id: "mcNYAMC8", type: "color", title: "", defval: defaultInputs.mcNYAMC8, group: MC_GROUP, inline: "NYA8" },
  { id: "m09501010", type: "bool", title: "09:50 AM 10:10 - NY AM\u2003\u2003", defval: false, group: MC_GROUP, inline: "NYA9" },
  { id: "mcNYAMC9", type: "color", title: "", defval: defaultInputs.mcNYAMC9, group: MC_GROUP, inline: "NYA9" },
  { id: "m10501110", type: "bool", title: "10:50 AM 11:10 - NY AM\u2003\u2003", defval: false, group: MC_GROUP, inline: "NYA10" },
  { id: "mcNYAMC10", type: "color", title: "", defval: defaultInputs.mcNYAMC10, group: MC_GROUP, inline: "NYA10" },
  { id: "m11501210", type: "bool", title: "11:50 AM 12:10 - NY LAUNCH", defval: false, group: MC_GROUP, inline: "NYL" },
  { id: "mcNYLC", type: "color", title: "", defval: defaultInputs.mcNYLC, group: MC_GROUP, inline: "NYL" },
  { id: "m13101340", type: "bool", title: "13:10 PM 13:40 - NY PM\u2003\u2003", defval: false, group: MC_GROUP, inline: "NYP13" },
  { id: "mcNYPMC13", type: "color", title: "", defval: defaultInputs.mcNYPMC13, group: MC_GROUP, inline: "NYP13" },
  { id: "m15151545", type: "bool", title: "15:15 PM 15:45 - NY PM\u2003\u2003", defval: false, group: MC_GROUP, inline: "NYP15" },
  { id: "mcNYPMC15", type: "color", title: "", defval: defaultInputs.mcNYPMC15, group: MC_GROUP, inline: "NYP15" },
  { id: "mcTB", type: "bool", title: "Macro Top/Bottom Lines", defval: true, group: MC_GROUP, inline: "LN" },
  {
    id: "mcLE",
    type: "bool",
    title: "Extend",
    defval: true,
    group: MC_GROUP,
    inline: "LN",
    tooltip: 'In this context, "extend" refers to the action of projecting or elongating the visual objects beyond the boundaries of the macros.'
  },
  { id: "mcML", type: "bool", title: "Macro Mean Line", defval: false, group: MC_GROUP },
  { id: "mcLB", type: "bool", title: "Macro Labels", defval: true, group: MC_GROUP, inline: "ST" },
  { id: "mcLSZ", type: "string", title: "", defval: "Small", options: ["Tiny", "Small", "Normal"], group: MC_GROUP, inline: "ST" }
];
var plotConfig = [];
var metadata = {
  title: "ICT Immediate Rebalance Toolkit [LuxAlgo]",
  shortTitle: "LuxAlgo - ICT Immediate Rebalance Toolkit",
  overlay: true
};
var MAX_COUNT = 500;
var MACRO_TZ = "UTC-5";
var ZZ_SIZE = 50;
var MAX_BARS_BACK_X = 1e4;
var LQV_BOXES = 13;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var avg = (a, b) => (a + b) / 2;
var Pool = class {
  list = [];
  add(o) {
    this.list.push(o);
    if (this.list.length > MAX_COUNT + 5)
      for (const old of this.list.splice(0, this.list.length - MAX_COUNT))
        old.dead = true;
    return o;
  }
  /** x.delete() */
  del(o) {
    if (o === null || o.dead)
      return;
    o.dead = true;
    const k = this.list.indexOf(o);
    if (k >= 0)
      this.list.splice(k, 1);
  }
};
var live = (o) => o !== null && !o.dead;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const msTimes = n > 0 && bars[0].time >= 1e12;
  const tfName = chartTimeframe(bars, chart);
  const tf = timeframe.info(tfName || "1D");
  const barMs = tfName === "" ? void 0 : timeframe.in_seconds(tfName) * 1e3;
  const chartFg = foregroundColorOf(chart);
  const lastConfirmed = lastBarConfirmedOf(chart);
  const O = (i) => i >= 0 ? bars[i].open : NaN;
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const C = (i) => i >= 0 ? bars[i].close : NaN;
  const T = (i) => i >= 0 ? bars[i].time : NaN;
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const lines = new Pool();
  const boxes = new Pool();
  const labels = new Pool();
  const bgColors = [];
  const newLine = (x1, y1, x2, y2, css, style = "solid", width = 1, byTime = false) => lines.add({ dead: false, byTime, x1, y1, x2, y2, color: css, style, width });
  const naLine = (style) => newLine(NaN, NaN, NaN, NaN, "transparent", style, 1, true);
  const y1Of = (l) => live(l) ? l.y1 : NaN;
  const setX2 = (l, x2) => {
    if (live(l))
      l.x2 = x2;
  };
  const irSize = cfg.irSZ === "Small" ? "small" : cfg.irSZ === "Normal" ? "normal" : "large";
  const irWidth = cfg.irSZ === "Small" || cfg.irSZ === "Normal" ? 2 : 3;
  const bIR = [];
  const aIR = [];
  const macroSize = cfg.mcLSZ === "Tiny" ? "tiny" : cfg.mcLSZ === "Small" ? "small" : "normal";
  const tfM = tf.multiplier <= 15 && tf.isminutes;
  const site = (on, session, css, text) => ({ on, session, css, text, max: NaN, mid: NaN, min: NaN, sbT: NaN, xt: false, xb: false, prev: false });
  const macroSites = [
    site(cfg.m02330300, "0233-0300", cfg.mcLDNC2, "LONDON\n02:33 AM 03:00"),
    site(cfg.m04030430, "0403-0430", cfg.mcLDNC4, "LONDON\n04:03 AM 04:30"),
    site(cfg.m08500910, "0850-0910", cfg.mcNYAMC8, "NEW YORK AM\n08:50 AM 09:10"),
    site(cfg.m09501010, "0950-1010", cfg.mcNYAMC9, "NEW YORK AM\n09:50 AM 10:10"),
    site(cfg.m10501110, "1050-1110", cfg.mcNYAMC10, "NEW YORK AM\n10:50 AM 11:10"),
    site(cfg.m11501210, "1150-1210", cfg.mcNYLC, "NEW YORK LAUNCH\n11:50 AM 12:10"),
    site(cfg.m13101340, "1310-1340", cfg.mcNYPMC13, "NEW YORK PM\n13:10 PM 13:40"),
    site(cfg.m15151545, "1515-1545", cfg.mcNYPMC15, "NEW YORK PM\n15:15 PM 15:45")
  ];
  const anyMacro = macroSites.some((s) => s.on);
  const mc = { lnT: null, lnM: null, lnB: null, lb: null };
  const tfm = cfg.liqTF === "5 Minutes" && tf.multiplier <= 5 ? 5 : cfg.liqTF === "15 Minutes" && tf.multiplier <= 15 ? 15 : cfg.liqTF === "1 Hour" && tf.multiplier <= 60 ? 60 : cfg.liqTF === "4 Hours" && tf.multiplier <= 240 ? 240 : cfg.liqTF === "1 Day" && tf.multiplier <= 1440 ? 1440 : tf.isdaily ? 1440 : tf.multiplier;
  const chm = tf.isintraday ? tf.multiplier : tf.isdaily ? 1440 : NaN;
  const liqLN = tf.isdwm ? cfg.liqLN : cfg.liqLN * Math.trunc(tfm / chm);
  const liqMR = 10 / cfg.liqMargin;
  const liqATR = A(ta.atr(bars, 10));
  const ph = A(ta.pivothigh(highS, liqLN, 1));
  const pl = A(ta.pivotlow(lowS, liqLN, 1));
  const zzD = new Array(ZZ_SIZE).fill(0);
  const zzX = new Array(ZZ_SIZE).fill(0);
  const zzY = new Array(ZZ_SIZE).fill(NaN);
  const bsLIQ = [{ bx: null, bxt: null, brL: false, ln: null, lne: null }];
  const ssLIQ = [{ bx: null, bxt: null, brL: false, ln: null, lne: null }];
  const liqDelete = (q) => {
    boxes.del(q.bx);
    boxes.del(q.bxt);
    lines.del(q.ln);
    lines.del(q.lne);
  };
  const obbLN = cfg.obbLN;
  const upper = A(ta.highest(highS, obbLN));
  const lower = A(ta.lowest(lowS, obbLN));
  const obbMP = cfg.obbMT === "Closing Price";
  const obbSize = cfg.obbLSZ === "Tiny" ? "tiny" : cfg.obbLSZ === "Small" ? "small" : "normal";
  const maxOf = (i) => cfg.obbUB ? Math.max(C(i), O(i)) : H(i);
  const minOf = (i) => cfg.obbUB ? Math.min(C(i), O(i)) : L(i);
  let os = 0;
  let swingTop = { y: NaN, i: NaN, x: false };
  let swingBtm = { y: NaN, i: NaN, x: false };
  const aOB = [];
  const bOB = [];
  const aBB = [];
  const bBB = [];
  const naBox = (extra) => boxes.add({ dead: false, byTime: true, left: NaN, top: NaN, right: NaN, bottom: NaN, border: "transparent", ...extra });
  const textBox = (text, vAlign, css) => naBox({ text: cfg.obbTX ? text : "", textSize: obbSize, hAlign: "center", vAlign, textColor: String(color.new(css, 0)) });
  const newBlocks = (obs, bbs, top, btm, obI, bull) => {
    obs.unshift({
      top,
      btm,
      obI,
      lnCE: naLine("solid"),
      lnTOP: naLine("dashed"),
      lnBTM: naLine("dashed"),
      bxOB: textBox(bull ? "+OB" : "-OB", bull ? "bottom" : "top", bull ? cfg.obCb : cfg.obCa),
      extend: true
    });
    bbs.unshift({
      lnCE: naLine("solid"),
      lnTOP: naLine("dashed"),
      lnBTM: naLine("dashed"),
      bxOB: naBox({ bg: "transparent" }),
      bxBB: textBox(bull ? "+BB" : "-BB", bull ? "top" : "bottom", bull ? cfg.bbCb : cfg.bbCa),
      extend: true,
      breaker: false
    });
  };
  const render = (bx, o, left, top, right, bottom, css) => {
    if (live(bx)) {
      bx.left = left;
      bx.top = top;
      bx.right = right;
      bx.bottom = bottom;
      bx.bg = css;
      bx.textColor = String(color.new(css, 0));
    }
    const lineCss = String(color.new(css, 3));
    const place = (l, y) => {
      if (!live(l))
        return;
      l.x1 = left;
      l.y1 = y;
      l.x2 = right;
      l.y2 = y;
      l.color = lineCss;
    };
    place(o.lnTOP, top);
    place(o.lnCE, avg(top, bottom));
    place(o.lnBTM, bottom);
  };
  const setRight = (bx, o, right) => {
    if (live(bx))
      bx.right = right;
    setX2(o.lnTOP, right);
    setX2(o.lnCE, right);
    setX2(o.lnBTM, right);
  };
  const deleteOb = (ob) => {
    boxes.del(ob.bxOB);
    lines.del(ob.lnCE);
    lines.del(ob.lnTOP);
    lines.del(ob.lnBTM);
  };
  const deleteBb = (bb) => {
    boxes.del(bb.bxOB);
    boxes.del(bb.bxBB);
    lines.del(bb.lnCE);
    lines.del(bb.lnTOP);
    lines.del(bb.lnBTM);
  };
  const lqvATR = A(ta.atr(bars, 144)).map((v) => v * cfg.lqvTH);
  const LQV = [];
  let prevBLQV = false;
  let prevALQV = false;
  const signDiffers = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && Math.sign(a) !== Math.sign(b);
  for (let i = 0; i < n; i++) {
    const { high, low, close } = bars[i];
    const t = bars[i].time;
    const confirmed = i < n - 1 || lastConfirmed;
    const o1 = O(i - 1);
    const h1 = H(i - 1);
    const l1 = L(i - 1);
    const c1 = C(i - 1);
    const t1 = T(i - 1);
    const o2 = O(i - 2);
    const h2 = H(i - 2);
    const l2 = L(i - 2);
    const c2 = C(i - 2);
    if (cfg.irSH) {
      const rebalance = (list, bull) => {
        const found = bull ? lt(low, h2) && gt(low, c2) && gt(close, h2) && gt(c1, h2) && gt(close, c1) : gt(high, l2) && lt(high, c2) && lt(close, l2) && lt(c1, l2) && lt(close, c1);
        if (found) {
          const level = bull ? h2 : l2;
          const body = bull ? Math.max(o2, c2) : Math.min(o2, c2);
          const half = avg(level, body);
          const css = bull ? cfg.irBC : cfg.irSC;
          const ln = newLine(i - 2, level, i, level, css, "solid", irWidth);
          newLine(i - 2, avg(level, half), i, avg(level, half), cfg.irL75, "dotted");
          newLine(i - 2, half, i, half, cfg.irL50, "solid");
          newLine(i - 2, avg(body, half), i, avg(body, half), cfg.irL25, "dotted");
          const lbE = labels.add({
            dead: false,
            byTime: false,
            x: i,
            y: level,
            text: bull ? "\u25E5" : "\u25E2",
            textColor: css,
            color: "transparent",
            style: "label_center",
            size: irSize,
            tooltip: bull ? "Bullish Immediate Rebalance" : "Bearish Immediate Rebalance"
          });
          list.unshift({ ln, lbE, idx: i });
        }
        for (let k = list.length - 1; k >= 0; k--) {
          const lF = list[k];
          const failed = bull ? lt(low, y1Of(lF.ln)) : gt(high, y1Of(lF.ln));
          if (lF.idx + cfg.irCFR === i && confirmed && failed && live(lF.lbE)) {
            lF.lbE.text = "\u274C";
            lF.lbE.tooltip = bull ? "Failed Bullish Immediate Rebalance" : "Failed Bearish Immediate Rebalance";
            lF.lbE.size = "normal";
          }
          if (lF.idx + cfg.irCFR < i)
            list.splice(k, 1);
        }
      };
      rebalance(bIR, true);
      rebalance(aIR, false);
    }
    if (anyMacro) {
      const inSession = macroSites.map((s) => s.on && time.inSession(msTimes ? t : t * 1e3, s.session, MACRO_TZ, barMs));
      const inMC = inSession.some((x2) => x2);
      for (let k = 0; k < macroSites.length; k++) {
        if (inSession[k] && tfM)
          bgColors.push({ time: t, color: macroSites[k].css, id: `bgcolor${k}` });
      }
      for (let k = 0; k < macroSites.length; k++) {
        const st = macroSites[k];
        const s = inSession[k] && tfM;
        const tC = String(color.rgb(color.r(st.css), color.g(st.css), color.b(st.css)));
        if (s && !st.prev) {
          st.max = high;
          st.sbT = t;
          st.min = low;
          st.mid = avg(st.max, st.min);
          if (cfg.mcTB) {
            mc.lnT = newLine(st.sbT, st.max, st.sbT, st.max, tC, "solid", 1, true);
            mc.lnB = newLine(st.sbT, st.min, st.sbT, st.min, tC, "solid", 1, true);
          }
          if (cfg.mcML)
            mc.lnM = newLine(st.sbT, st.mid, st.sbT, st.mid, tC, "dotted", 1, true);
          if (cfg.mcLB) {
            mc.lb = labels.add({
              dead: false,
              byTime: true,
              x: st.sbT,
              y: st.max,
              text: st.text,
              color: "#ffffff00",
              style: "label_down",
              textColor: tC,
              size: macroSize
            });
          }
        }
        if (s) {
          st.max = Math.max(high, st.max);
          st.min = Math.min(low, st.min);
          st.mid = avg(st.max, st.min);
          st.xt = true;
          st.xb = true;
          if (cfg.mcLB && live(mc.lb)) {
            mc.lb.x = Math.trunc(avg(t, st.sbT));
            mc.lb.y = st.max;
          }
          if (cfg.mcTB) {
            if (live(mc.lnT)) {
              mc.lnT.y1 = st.max;
              mc.lnT.x2 = t;
              mc.lnT.y2 = st.max;
            }
            if (live(mc.lnB)) {
              mc.lnB.y1 = st.min;
              mc.lnB.x2 = t;
              mc.lnB.y2 = st.min;
            }
          }
          if (cfg.mcML && live(mc.lnM)) {
            mc.lnM.y1 = st.mid;
            mc.lnM.x2 = t;
            mc.lnM.y2 = st.mid;
          }
        }
        if (!s && cfg.mcLE && !inMC) {
          if (cfg.mcTB) {
            if (st.xt) {
              if (!lt(high, y1Of(mc.lnT)))
                st.xt = false;
              setX2(mc.lnT, t);
            }
            if (st.xb) {
              if (!gt(low, y1Of(mc.lnB)))
                st.xb = false;
              setX2(mc.lnB, t);
            }
          }
          if (cfg.mcML)
            setX2(mc.lnM, t);
        }
        st.prev = s;
      }
    }
    if (cfg.liqSH) {
      const margin = liqATR[i] / liqMR;
      const level = (pivot, dir, list) => {
        const y1 = zzY[0];
        const x2 = i - 1;
        const y2 = Number.isNaN(dir === 1 ? h1 : l1) ? 0 : dir === 1 ? h1 : l1;
        if (dir === 1 ? zzD[0] < 1 : zzD[0] > -1) {
          zzD.unshift(dir);
          zzX.unshift(x2);
          zzY.unshift(y2);
          zzD.pop();
          zzX.pop();
          zzY.pop();
        } else if (zzD[0] === dir && (dir === 1 ? gt(pivot, y1) : lt(pivot, y1))) {
          zzX[0] = x2;
          zzY[0] = y2;
        }
        let count = 0;
        let stP = 0;
        let stB = 0;
        let minP = 0;
        let maxP = 1e7;
        for (let k = 0; k <= ZZ_SIZE - 1; k++) {
          if (zzD[k] !== dir)
            continue;
          const y = zzY[k];
          if (dir === 1 ? gt(y, pivot + margin) : lt(y, pivot - margin))
            break;
          if (gt(y, pivot - margin) && lt(y, pivot + margin)) {
            count += 1;
            stB = zzX[k];
            stP = y;
            if (gt(y, minP))
              minP = y;
            if (lt(y, maxP))
              maxP = y;
          }
        }
        if (count > 2) {
          const getB = list[0];
          const mid = avg(minP, maxP);
          if (live(getB.bx) && stB === getB.bx.left) {
            getB.bx.top = mid + margin;
            getB.bx.right = i + 10;
            getB.bx.bottom = mid - margin;
          } else {
            if (i - stB > MAX_BARS_BACK_X) {
              throw new Error(`Bar index value of the \`left\` argument (${stB}) in \`box.new()\` is too far from the current bar index. Try using \`time\` instead.`);
            }
            const css = dir === 1 ? cfg.liqBC : cfg.liqSC;
            const solid = String(color.new(css, 0));
            const bx = boxes.add({
              dead: false,
              byTime: false,
              left: stB,
              top: mid + margin,
              right: i + 10,
              bottom: mid - margin,
              bg: "transparent",
              border: "transparent"
            });
            const bxt = boxes.add({
              dead: false,
              byTime: false,
              left: stB,
              top: stP,
              right: i + 10,
              bottom: stP,
              bg: "transparent",
              border: "transparent",
              text: dir === 1 ? "Buyside liquidity" : "Sellside liquidity",
              textSize: "tiny",
              hAlign: "left",
              vAlign: dir === 1 ? "bottom" : "top",
              textColor: String(color.new(css, 17))
            });
            const ln = newLine(stB, stP, i - 1, stP, solid);
            const lne = newLine(i - 1, stP, NaN, stP, solid, "dotted");
            list.unshift({ bx, bxt, brL: false, ln, lne });
          }
          if (list.length > cfg.liqVL)
            liqDelete(list.pop());
        }
      };
      if (!Number.isNaN(ph[i]))
        level(ph[i], 1, bsLIQ);
      if (!Number.isNaN(pl[i]))
        level(pl[i], -1, ssLIQ);
      for (const x2 of bsLIQ) {
        if (x2.brL)
          continue;
        setX2(x2.lne, i);
        if (live(x2.bx) && gt(high, x2.bx.top))
          x2.brL = true;
      }
      for (const x2 of ssLIQ) {
        if (x2.brL)
          continue;
        setX2(x2.lne, i);
        if (live(x2.bx) && lt(low, x2.bx.bottom))
          x2.brL = true;
      }
    }
    const osPrev = i > 0 ? os : NaN;
    os = gt(H(i - obbLN), upper[i]) ? 0 : lt(L(i - obbLN), lower[i]) ? 1 : os;
    if (os === 0 && !Number.isNaN(osPrev) && osPrev !== 0)
      swingTop = { y: H(i - obbLN), i: i - obbLN, x: false };
    if (os === 1 && !Number.isNaN(osPrev) && osPrev !== 1)
      swingBtm = { y: L(i - obbLN), i: i - obbLN, x: false };
    if (cfg.obSH || cfg.bbSH) {
      const each = (last, body) => {
        if (last >= 1)
          for (let k = 1; k <= last; k++)
            body(k);
        else
          for (let k = 1; k >= last; k--)
            body(k);
      };
      if (gt(c1, swingTop.y) && !swingTop.x) {
        swingTop.x = true;
        let minima = maxOf(i - 1);
        let maxima = minOf(i - 1);
        let sBT = t1;
        each(i - swingTop.i - 1, (k) => {
          minima = Math.min(minOf(i - k), minima);
          maxima = eq(minima, minOf(i - k)) ? maxOf(i - k) : maxima;
          sBT = eq(minima, minOf(i - k)) ? T(i - k) : sBT;
        });
        newBlocks(bOB, bBB, maxima, minima, sBT, true);
      }
      if (lt(c1, swingBtm.y) && !swingBtm.x) {
        swingBtm.x = true;
        let minima = minOf(i - 1);
        let maxima = maxOf(i - 1);
        let sBT = t1;
        each(i - swingBtm.i - 1, (k) => {
          maxima = Math.max(maxOf(i - k), maxima);
          minima = eq(maxima, maxOf(i - k)) ? minOf(i - k) : minima;
          sBT = eq(maxima, maxOf(i - k)) ? T(i - k) : sBT;
        });
        newBlocks(aOB, aBB, maxima, minima, sBT, false);
      }
      const blocks = (obs, bbs, bull) => {
        if (obs.length === 0)
          return;
        const obCss = bull ? cfg.obCb : cfg.obCa;
        const bbCss = bull ? cfg.bbCb : cfg.bbCa;
        for (let k = obs.length - 1; k >= 0; k--) {
          const ob = obs[k];
          const bb = bbs[k];
          if (cfg.obbR) {
            if (!ob.extend)
              deleteOb(ob);
            if (!bb.extend)
              deleteBb(bb);
          }
          if (!bb.breaker) {
            if (cfg.obSH)
              render(ob.bxOB, ob, ob.obI, ob.top, t, ob.btm, obCss);
            const mitigated = bull ? lt(Math.min(obbMP ? c1 : l1, o1), ob.btm) : gt(Math.max(obbMP ? c1 : h1, o1), ob.top);
            if (mitigated) {
              bb.breaker = true;
              if (cfg.obSH) {
                setRight(ob.bxOB, ob, t1);
                ob.extend = false;
              }
              if (cfg.bbSH) {
                render(bb.bxBB, bb, t1, ob.top, t, ob.btm, bbCss);
                if ((!cfg.obSH || cfg.obbR) && live(bb.bxOB)) {
                  bb.bxOB.left = ob.obI;
                  bb.bxOB.top = ob.top;
                  bb.bxOB.right = t1;
                  bb.bxOB.bottom = ob.btm;
                  bb.bxOB.border = String(color.new(bbCss, 53));
                }
              }
            }
          } else {
            if (bull ? gt(obbMP ? c1 : h1, ob.top) : lt(obbMP ? c1 : l1, ob.btm))
              bb.extend = false;
            if (cfg.obSH && live(ob.bxOB)) {
              ob.bxOB.bg = obCss;
              ob.bxOB.textColor = String(color.new(obCss, 0));
            }
            if (cfg.bbSH && bb.extend)
              setRight(bb.bxBB, bb, t);
          }
        }
        if (obs.length > cfg.obbVL)
          deleteOb(obs.pop());
        if (bbs.length > cfg.obbVL)
          deleteBb(bbs.pop());
      };
      blocks(bOB, bBB, true);
      blocks(aOB, aBB, false);
    }
    if (cfg.lqvSH && n - 1 - i <= 500) {
      const bullGap = (k) => gt(L(k), H(k - 1));
      const bearGap = (k) => lt(H(k), L(k - 1));
      const bLQV = gt(low - h2, lqvATR[i]) && gt(low, h2) && gt(c1, h2) && (cfg.lqvGP ? !(bullGap(i) || bullGap(i - 1)) : true);
      const aLQV = gt(l2 - high, lqvATR[i]) && lt(high, l2) && lt(c1, l2) && (cfg.lqvGP ? !(bearGap(i) || bearGap(i - 1)) : true);
      const voidBox = (base, stp, k, css, label) => {
        LQV.push(boxes.add({
          dead: false,
          byTime: false,
          left: i - 2,
          top: base + k * stp,
          right: i,
          bottom: base + (k + 1) * stp,
          bg: css,
          border: "transparent",
          ...label ? { text: "Liquidity Void   ", textSize: "tiny", hAlign: "right", vAlign: label, textColor: "transparent" } : {}
        }));
      };
      if (bLQV) {
        if (prevBLQV) {
          const stp = Math.abs(low - l1) / LQV_BOXES;
          for (let k = 0; k <= LQV_BOXES - 1; k++)
            voidBox(l1, stp, k, cfg.lqvBC);
        } else {
          const stp = Math.abs(low - h2) / LQV_BOXES;
          for (let k = 0; k <= LQV_BOXES - 1; k++)
            voidBox(h2, stp, k, cfg.lqvBC, cfg.lqvTX && k === 0 ? "bottom" : void 0);
        }
      }
      if (aLQV) {
        if (prevALQV) {
          const stp = Math.abs(h1 - high) / LQV_BOXES;
          for (let k = 0; k <= LQV_BOXES - 1; k++)
            voidBox(high, stp, k, cfg.lqvSC);
        } else {
          const stp = Math.abs(l2 - high) / LQV_BOXES;
          for (let k = 0; k <= LQV_BOXES - 1; k++)
            voidBox(high, stp, k, cfg.lqvSC, cfg.lqvTX && k === LQV_BOXES - 1 ? "top" : void 0);
        }
      }
      prevBLQV = bLQV;
      prevALQV = aLQV;
    }
    if (LQV.length > 0) {
      const qt = LQV.length;
      for (let k = qt - 1; k >= 0; k--) {
        if (k >= LQV.length)
          continue;
        const cBX = LQV[k];
        const bxAVG = live(cBX) ? avg(cBX.bottom, cBX.top) : NaN;
        const side = c1 - bxAVG;
        if (signDiffers(side, close - bxAVG) || signDiffers(side, low - bxAVG) || signDiffers(side, high - bxAVG)) {
          LQV.splice(k, 1);
          if (live(cBX))
            cBX.bg = cfg.lqvMC;
          if (cfg.lqvRM)
            boxes.del(cBX);
        } else if (live(cBX)) {
          cBX.right = i + 1;
          if (i - cBX.left > 21)
            cBX.textColor = String(color.new(chartFg, 7));
        }
      }
    }
  }
  const x = (o, v) => o.byTime ? v : barTime(bars, v);
  const drawn = (...v) => v.every((c) => !Number.isNaN(c));
  const outLines = lines.list.filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
    time1: x(l, l.x1),
    price1: l.y1,
    time2: x(l, l.x2),
    price2: l.y2,
    color: l.color,
    width: l.width,
    style: l.style
  }));
  const outBoxes = boxes.list.filter((b) => drawn(b.left, b.top, b.right, b.bottom)).map((b) => ({
    time1: x(b, b.left),
    price1: b.top,
    time2: x(b, b.right),
    price2: b.bottom,
    borderColor: b.border,
    ...b.bg !== void 0 ? { bgColor: b.bg } : {},
    ...b.text !== void 0 ? { text: b.text, textSize: b.textSize, textHAlign: b.hAlign, textVAlign: b.vAlign } : {},
    ...b.textColor !== void 0 ? { textColor: b.textColor } : {}
  }));
  const nextBarTime = (v) => {
    let lo = 0;
    let hi = n;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (bars[mid].time < v)
        lo = mid + 1;
      else
        hi = mid;
    }
    return lo < n ? bars[lo].time : v;
  };
  const outLabels = labels.list.map((l) => ({
    time: l.byTime ? nextBarTime(l.x) : x(l, l.x),
    price: l.y,
    text: l.text,
    color: l.color,
    textColor: l.textColor,
    style: l.style,
    size: l.size,
    ...l.tooltip !== void 0 ? { tooltip: l.tooltip } : {}
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    bgColors,
    lines: outLines,
    boxes: outBoxes,
    labels: outLabels
  };
}
var IctImmediateRebalanceToolkit = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IctImmediateRebalanceToolkit,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  periodChanges
} from "./chunk-CWB3MYXU.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ict-killzones-toolkit.ts
import { taStep, color, str, timeframe, time as pineTime } from "oakscriptjs";
var defaultInputs = {
  asSH: true,
  asST: "Asian",
  asS: "2000-0000",
  asC: "rgba(233, 30, 99, 0.1)",
  ldnOSH: true,
  ldnOST: "London",
  ldnOS: "0200-0500",
  ldnOC: "rgba(0, 188, 212, 0.1)",
  nySH: true,
  nyST: "New York AM",
  nyS: "0830-1100",
  nyC: "rgba(255, 93, 0, 0.1)",
  ldnCSH: true,
  ldnCST: "New York PM",
  ldnCS: "1330-1600",
  ldnCC: "rgba(33, 87, 243, 0.1)",
  kzMML: true,
  kzML: false,
  kzLE: true,
  kzLB: true,
  kzSH: 15,
  dwmO: "None",
  dwmS: true,
  dwmC: "rgba(120, 123, 134, 0.11)",
  dwmL: true,
  obSH: true,
  bbSH: false,
  obbLN: 5,
  obbMT: "Closing Price",
  useBody: false,
  obbR: true,
  obbEX: true,
  obbSH: "First",
  bullOC: "rgba(33, 87, 243, 0.2)",
  bearOC: "rgba(255, 93, 0, 0.2)",
  bullBC: "rgba(255, 17, 0, 0.2)",
  bearBC: "rgba(12, 181, 26, 0.2)",
  obbTX: true,
  mssSH: false,
  mssLN: 7,
  mssDO: "First",
  ppLCB: "#00897B",
  ppLCS: "#FF5252",
  mssTX: true,
  fvgSH: true,
  fvgTH: 1.2,
  fvgR: true,
  fvgE: true,
  fvgDO: "First",
  fvgBC: "rgba(76, 175, 80, 0.2)",
  fvgSC: "rgba(255, 82, 82, 0.2)",
  fvgTX: true
};
var kzGR = "Killzones";
var obbGR = "Order Blocks & Breaker Blocks";
var mssGR = "Market Structure Shifts";
var fvgGR = "Fair Value Gaps";
var extTT = 'In this context, "extend" refers to the action of projecting or elongating the visual objects beyond the boundaries of the killzones.';
var fvgTT = "The script showcases fair value gaps that exceed a predetermined length calculated by multiplying the fixed-average true range (ATR) value by the option's value.\n\nThe option value set to 0 means no filtering is applied.\n\nRemark: No filtering will be implemented for the initial 144 candles based on the fixed-length ATR, as the ATR value won't be available during this period.";
var DISPLAY = ["All", "First", "Last"];
var inputConfig = [
  { id: "asSH", type: "bool", title: "", defval: true, inline: "asia", group: kzGR },
  { id: "asST", type: "string", title: "", defval: "Asian", inline: "asia", group: kzGR },
  { id: "asS", type: "session", title: "", defval: "2000-0000", inline: "asia", group: kzGR },
  { id: "asC", type: "color", title: "", defval: "rgba(233, 30, 99, 0.1)", inline: "asia", group: kzGR },
  { id: "ldnOSH", type: "bool", title: "", defval: true, inline: "ldno", group: kzGR },
  { id: "ldnOST", type: "string", title: "", defval: "London", inline: "ldno", group: kzGR },
  { id: "ldnOS", type: "session", title: "", defval: "0200-0500", inline: "ldno", group: kzGR },
  { id: "ldnOC", type: "color", title: "", defval: "rgba(0, 188, 212, 0.1)", inline: "ldno", group: kzGR },
  { id: "nySH", type: "bool", title: "", defval: true, inline: "nyam", group: kzGR },
  { id: "nyST", type: "string", title: "", defval: "New York AM", inline: "nyam", group: kzGR },
  { id: "nyS", type: "session", title: "", defval: "0830-1100", inline: "nyam", group: kzGR },
  { id: "nyC", type: "color", title: "", defval: "rgba(255, 93, 0, 0.1)", inline: "nyam", group: kzGR },
  { id: "ldnCSH", type: "bool", title: "", defval: true, inline: "nypm", group: kzGR },
  { id: "ldnCST", type: "string", title: "", defval: "New York PM", inline: "nypm", group: kzGR },
  { id: "ldnCS", type: "session", title: "", defval: "1330-1600", inline: "nypm", group: kzGR },
  { id: "ldnCC", type: "color", title: "", defval: "rgba(33, 87, 243, 0.1)", inline: "nypm", group: kzGR },
  { id: "kzMML", type: "bool", title: "Killzone Lines : Top/Bottom", defval: true, inline: "LN", group: kzGR },
  { id: "kzML", type: "bool", title: "Mean", defval: false, inline: "LN", group: kzGR },
  { id: "kzLE", type: "bool", title: "Extend Top/Bottom", defval: true, inline: "LN", group: kzGR },
  { id: "kzLB", type: "bool", title: "Killzone Labels", defval: true, group: kzGR },
  { id: "kzSH", type: "int", title: "Display Killzones within Timeframes Up To", defval: 15, min: 1, max: 60, group: kzGR },
  // Pine options = [1, 3, 5, 15, 30, 45, 60]
  { id: "dwmO", type: "string", title: "Open Price of", defval: "None", options: ["Killzones", "the Day", "the Week", "the Month", "None"], inline: "OP", group: kzGR },
  { id: "dwmS", type: "bool", title: "Separator", defval: true, inline: "OP", group: kzGR },
  { id: "dwmC", type: "color", title: "", defval: "rgba(120, 123, 134, 0.11)", inline: "OP", group: kzGR },
  { id: "dwmL", type: "bool", title: "Label", defval: true, inline: "OP", group: kzGR },
  { id: "obSH", type: "bool", title: "Order Blocks | Breaker Blocks", defval: true, inline: "OB", group: obbGR },
  { id: "bbSH", type: "bool", title: "", defval: false, inline: "OB", group: obbGR },
  { id: "obbLN", type: "int", title: "Swing Detection Length", defval: 5, min: 3, group: obbGR },
  { id: "obbMT", type: "string", title: "Mitigation Price", defval: "Closing Price", options: ["Closing Price", "Wick"], group: obbGR },
  { id: "useBody", type: "bool", title: "Use Candle Body in Detection", defval: false, group: obbGR },
  { id: "obbR", type: "bool", title: "Remove Mitigated Order Blocks & Breaker Blocks", defval: true, group: obbGR },
  { id: "obbEX", type: "bool", title: "Extend Order Blocks & Breaker Blocks", defval: true, group: obbGR, tooltip: extTT },
  { id: "obbSH", type: "string", title: "Display Order Blocks & Breaker Blocks", defval: "First", options: DISPLAY, group: obbGR },
  { id: "bullOC", type: "color", title: "Order Blocks  : Bullish", defval: "rgba(33, 87, 243, 0.2)", inline: "OBC", group: obbGR },
  { id: "bearOC", type: "color", title: "Bearish", defval: "rgba(255, 93, 0, 0.2)", inline: "OBC", group: obbGR },
  { id: "bullBC", type: "color", title: "Breaker Blocks : Bullish", defval: "rgba(255, 17, 0, 0.2)", inline: "BBC", group: obbGR },
  { id: "bearBC", type: "color", title: "Bearish", defval: "rgba(12, 181, 26, 0.2)", inline: "BBC", group: obbGR },
  { id: "obbTX", type: "bool", title: "Show Order Blocks & Breaker Blocks Text", defval: true, group: obbGR },
  { id: "mssSH", type: "bool", title: "Market Structure Shifts", defval: false, group: mssGR },
  { id: "mssLN", type: "int", title: "Detection Length", defval: 7, min: 1, group: mssGR },
  { id: "mssDO", type: "string", title: "Display Market Structure Shifts", defval: "First", options: DISPLAY, group: mssGR },
  { id: "ppLCB", type: "color", title: "Market Structure Shifts : Bullish", defval: "#00897B", inline: "MSS", group: mssGR },
  { id: "ppLCS", type: "color", title: "Bearish", defval: "#FF5252", inline: "MSS", group: mssGR },
  { id: "mssTX", type: "bool", title: "Show Market Structure Shifts Text", defval: true, group: mssGR },
  { id: "fvgSH", type: "bool", title: "Fair Value Gaps", defval: true, group: fvgGR },
  { id: "fvgTH", type: "float", title: "Fair Value Gap Width Filter", defval: 1.2, min: 0, step: 0.1, tooltip: fvgTT, group: fvgGR },
  { id: "fvgR", type: "bool", title: "Remove Mitigated Fair Value Gaps", defval: true, group: fvgGR },
  { id: "fvgE", type: "bool", title: "Extend Fair Value Gaps", defval: true, group: fvgGR, tooltip: extTT },
  { id: "fvgDO", type: "string", title: "Display Fair Value Gaps", defval: "First", options: DISPLAY, group: fvgGR },
  { id: "fvgBC", type: "color", title: "Bullish Imbalance", defval: "rgba(76, 175, 80, 0.2)", group: fvgGR },
  { id: "fvgSC", type: "color", title: "Bearish Imbalance", defval: "rgba(255, 82, 82, 0.2)", group: fvgGR },
  { id: "fvgTX", type: "bool", title: "Show Fair Value Gaps Text", defval: true, group: fvgGR }
];
var plotConfig = [];
var metadata = {
  title: "ICT Killzones Toolkit [LuxAlgo]",
  shortTitle: "LuxAlgo - ICT Killzones Toolkit",
  overlay: true
};
var TZ = "UTC-5";
var MAX_COUNT = 500;
var NA_COLOR = "transparent";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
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
var DAY_MS = 864e5;
function copyIctVars(v) {
  const c = structuredClone(v);
  for (const r of [c.lines, c.boxes, c.labels])
    Object.setPrototypeOf(r, Live.prototype);
  return c;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let ms = false;
  let isIntraday = false;
  let shown = false;
  let barMs;
  let mintick = 0.01;
  let calChart;
  const priceText = (v) => str.tostring(v, "mintick", mintick);
  const opaque = (c) => String(color.new(c, 0));
  const dwmTf = cfg.dwmO === "the Day" ? "D" : cfg.dwmO === "the Week" ? "W" : cfg.dwmO === "the Month" ? "M" : null;
  const xTxt = dwmTf ? `${dwmTf}O` : "";
  const kzO = cfg.dwmO === "Killzones";
  const obbMP = cfg.obbMT === "Closing Price";
  const { obSH: obS, bbSH: bbS, obbEX: obbE, obbSH: obbD, obbR } = cfg;
  const zones = [
    { on: cfg.nySH, sess: cfg.nyS, css: cfg.nyC, name: cfg.nyST },
    { on: cfg.ldnOSH, sess: cfg.ldnOS, css: cfg.ldnOC, name: cfg.ldnOST },
    { on: cfg.ldnCSH, sess: cfg.ldnCS, css: cfg.ldnCC, name: cfg.ldnCST },
    { on: cfg.asSH, sess: cfg.asS, css: cfg.asC, name: cfg.asST }
  ].map((z) => ({ ...z, tC: String(color.rgb(color.r(z.css), color.g(z.css), color.b(z.css))) }));
  const olC = opaque(cfg.dwmC);
  const site = () => ({ max: NaN, mid: NaN, min: NaN, sbT: NaN, xt: false, xb: false, area: null, s1: false });
  const live = (o) => o !== null && !o.dead;
  const maxOf = (a) => a.length === 0 ? NaN : Math.max(...a);
  const periodChange = (bars, i, tf) => {
    if (i === 0)
      return false;
    if (hasCalendar(calChart))
      return periodChanges([bars[i - 1], bars[i]], tf, calChart)[1];
    const key = (time) => {
      const t = ms ? time : time * 1e3;
      const day = Math.floor(t / DAY_MS) * DAY_MS;
      if (tf === "D")
        return day;
      const d = new Date(day);
      if (tf === "W")
        return day - (d.getUTCDay() + 6) % 7 * DAY_MS;
      return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
    };
    return key(bars[i].time) !== key(bars[i - 1].time);
  };
  return {
    // the chart timeframe comes from the bar gaps (or the context), the time unit from the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars, chart) {
      ms = bars.length > 0 && bars[0].time >= 1e12;
      const tfName = chartTimeframe(bars, chart);
      const tfInfo = tfName === "" ? null : timeframe.info(tfName);
      isIntraday = tfInfo?.isintraday ?? false;
      const tfM = tfInfo?.multiplier ?? 1;
      shown = tfM <= cfg.kzSH;
      barMs = tfName === "" ? void 0 : timeframe.in_seconds(tfName) * 1e3;
      mintick = mintickOf(chart);
      calChart = tfName === "" || chart.timeframe ? chart : { ...chart, timeframe: tfName };
      const upperStep = taStep.highest();
      const lowerStep = taStep.lowest();
      const atrStep = taStep.atr(144);
      const ppHStep = new PivotStep(cfg.mssLN, cfg.mssLN, true);
      const ppLStep = new PivotStep(cfg.mssLN, cfg.mssLN, false);
      const s = {
        upperStep,
        lowerStep,
        atrStep,
        ppHStep,
        ppLStep,
        bgColors: [],
        steps: [upperStep, lowerStep, atrStep, ppHStep, ppLStep],
        vars: {
          lines: new Live(),
          boxes: new Live(),
          labels: new Live(),
          kz: { lnT: null, lnM: null, lnB: null, lnO: null, lb: null, lbO: null },
          dwm: { ln: null, lb: null },
          sites: zones.map(() => site()),
          bOB: [],
          aOB: [],
          bBB: [],
          aBB: [],
          bLS: [],
          aLS: [],
          bMSS: [],
          aMSS: [],
          pp: { h: NaN, hi: NaN, hx: false, l: NaN, li: NaN, lx: false },
          shift: 0,
          bFVG: [],
          aFVG: [],
          os: 0,
          top: { y: NaN, i: NaN, x: false },
          btm: { y: NaN, i: NaN, x: false },
          sbI: 0,
          obXb: false,
          obXa: false,
          fvgXb: false,
          fvgXa: false,
          inKZ1: false,
          bullG1: false,
          bearG1: false
        },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      return s;
    },
    copyVars: copyIctVars,
    bar(s, i, bars) {
      const v = s.vars;
      const { lines, boxes, labels, kz, dwm, pp } = v;
      const newLine = (x1, y1, x2, y2, byTime, css, style) => lines.add({ x1, y1, x2, y2, byTime, color: css, style, dead: false });
      const newBox = (b) => boxes.add({ ...b, dead: false });
      const newLabel = (l) => labels.add({ ...l, dead: false });
      const H = (j) => j >= 0 ? bars[j].high : NaN;
      const L = (j) => j >= 0 ? bars[j].low : NaN;
      const C = (j) => j >= 0 ? bars[j].close : NaN;
      const O = (j) => j >= 0 ? bars[j].open : NaN;
      const T = (j) => j >= 0 ? ms ? bars[j].time : bars[j].time * 1e3 : NaN;
      const MX = (j) => j < 0 ? NaN : cfg.useBody ? Math.max(bars[j].close, bars[j].open) : bars[j].high;
      const MN = (j) => j < 0 ? NaN : cfg.useBody ? Math.min(bars[j].close, bars[j].open) : bars[j].low;
      const bar = bars[i];
      const { open, high, low } = bar;
      const t = T(i);
      const upper = s.upperStep.step(high, cfg.obbLN);
      const lower = s.lowerStep.step(low, cfg.obbLN);
      const atr = s.atrStep.step(high, low, bar.close);
      const ppH = s.ppHStep.step(i, high);
      const ppL = s.ppLStep.step(i, low);
      const active = zones.map((z) => pineTime.inSession(t, z.sess, TZ, barMs) && z.on && shown);
      const inKZ = active.some(Boolean);
      zones.forEach((z, k) => {
        const st = v.sites[k];
        const s2 = active[k] && isIntraday;
        if (s2 && !st.s1) {
          st.max = high;
          st.sbT = t;
          st.min = low;
          st.mid = (st.max + st.min) / 2;
          st.area = newBox({ left: i, top: st.max, right: i, bottom: st.min, byTime: false, border: NA_COLOR, bg: z.css });
          if (cfg.kzMML) {
            kz.lnT = newLine(st.sbT, st.max, st.sbT, st.max, true, z.tC);
            kz.lnB = newLine(st.sbT, st.min, st.sbT, st.min, true, z.tC);
          }
          if (cfg.kzML)
            kz.lnM = newLine(st.sbT, st.mid, st.sbT, st.mid, true, z.tC, "dotted");
          if (kzO) {
            kz.lnO = newLine(st.sbT, open, st.sbT, open, true, olC, "dotted");
            if (cfg.dwmL) {
              kz.lbO = newLabel({ x: st.sbT, y: open, text: "KZO(" + priceText(open) + ")", color: NA_COLOR, style: "label_left", textColor: olC, size: "tiny" });
            }
          }
          if (cfg.kzLB) {
            kz.lb = newLabel({ x: st.sbT, y: st.max, text: z.name, color: "#ffffff00", style: "label_down", textColor: z.tC, size: "small" });
          }
        }
        if (s2) {
          st.max = Math.max(high, st.max);
          st.min = Math.min(low, st.min);
          st.mid = (st.max + st.min) / 2;
          st.xt = true;
          st.xb = true;
          if (live(st.area)) {
            st.area.top = st.max;
            st.area.right = i;
            st.area.bottom = st.min;
          }
          if (cfg.kzLB && live(kz.lb)) {
            kz.lb.x = Math.trunc((t + st.sbT) / 2);
            kz.lb.y = st.max;
          }
          if (cfg.kzMML) {
            if (live(kz.lnT)) {
              kz.lnT.y1 = st.max;
              kz.lnT.x2 = t;
              kz.lnT.y2 = st.max;
            }
            if (live(kz.lnB)) {
              kz.lnB.y1 = st.min;
              kz.lnB.x2 = t;
              kz.lnB.y2 = st.min;
            }
          }
          if (cfg.kzML && live(kz.lnM)) {
            kz.lnM.y1 = st.mid;
            kz.lnM.x2 = t;
            kz.lnM.y2 = st.mid;
          }
          if (kzO) {
            if (live(kz.lnO))
              kz.lnO.x2 = t;
            if (cfg.dwmL && live(kz.lbO))
              kz.lbO.x = t;
          }
        }
        if (!s2 && cfg.kzLE && !inKZ) {
          if (cfg.kzMML) {
            if (st.xt) {
              const y = live(kz.lnT) ? kz.lnT.y1 : NaN;
              if (live(kz.lnT))
                kz.lnT.x2 = t;
              if (!lt(high, y))
                st.xt = false;
            }
            if (st.xb) {
              const y = live(kz.lnB) ? kz.lnB.y1 : NaN;
              if (live(kz.lnB))
                kz.lnB.x2 = t;
              if (!gt(low, y))
                st.xb = false;
            }
          }
          if (cfg.kzML && live(kz.lnM))
            kz.lnM.x2 = t;
        }
        st.s1 = s2;
      });
      const xChg = dwmTf !== null && periodChange(bars, i, dwmTf);
      if (!kzO && isIntraday && shown) {
        if (xChg) {
          labels.del(dwm.lb);
          dwm.ln = newLine(t, open, t, open, true, olC, "dotted");
          if (cfg.dwmL) {
            dwm.lb = newLabel({ x: t, y: open, text: xTxt + "(" + priceText(open) + ")", color: NA_COLOR, style: "label_left", textColor: olC, size: "tiny" });
          }
        } else {
          if (live(dwm.ln))
            dwm.ln.x2 = t;
          if (cfg.dwmL && live(dwm.lb))
            dwm.lb.x = t;
        }
      }
      if (cfg.dwmS && !kzO && isIntraday && shown && xChg)
        s.bgColors.push({ time: bar.time, color: cfg.dwmC });
      const os1 = i > 0 ? v.os : NaN;
      v.os = gt(H(i - cfg.obbLN), upper) ? 0 : lt(L(i - cfg.obbLN), lower) ? 1 : v.os;
      if (v.os === 0 && os1 === 1)
        v.top = { y: H(i - cfg.obbLN), i: i - cfg.obbLN, x: false };
      if (v.os === 1 && os1 === 0)
        v.btm = { y: L(i - cfg.obbLN), i: i - cfg.obbLN, x: false };
      const { top, btm } = v;
      if (obS || bbS) {
        const s2 = inKZ;
        if (s2 && !v.inKZ1) {
          v.sbI = i;
          v.obXb = true;
          v.obXa = true;
          if (obbE) {
            v.bOB = [];
            v.aOB = [];
            v.bBB = [];
            v.aBB = [];
          }
        }
        const obBox = (css) => newBox({
          left: NaN,
          top: NaN,
          right: NaN,
          bottom: NaN,
          byTime: true,
          border: NA_COLOR,
          text: cfg.obbTX ? "OB" : "",
          textSize: "tiny",
          textColor: opaque(css)
        });
        const bbBoxes = (css) => ({
          bxOB: newBox({ left: NaN, top: NaN, right: NaN, bottom: NaN, byTime: true, border: NA_COLOR }),
          bxBB: newBox({
            left: NaN,
            top: NaN,
            right: NaN,
            bottom: NaN,
            byTime: true,
            border: NA_COLOR,
            text: cfg.obbTX ? "BB" : "",
            textSize: "tiny",
            textColor: opaque(css)
          }),
          ext: true,
          bb: false,
          bbI: NaN
        });
        if (s2) {
          if (gt(C(i - 1), top.y) && !top.x && top.i >= v.sbI) {
            top.x = true;
            let minima = MX(i - 1);
            let maxima = MN(i - 1);
            let sBT = T(i - 1);
            const last = i - top.i - 1;
            for (let k = 1; last >= 1 ? k <= last : k >= last; k += last >= 1 ? 1 : -1) {
              minima = Math.min(MN(i - k), minima);
              if (eq(minima, MN(i - k))) {
                maxima = MX(i - k);
                sBT = T(i - k);
              }
            }
            v.bOB.unshift({ top: maxima, btm: minima, obI: sBT, bxOB: obBox(cfg.bullOC), ext: true });
            v.bBB.unshift(bbBoxes(cfg.bullBC));
          }
          if (lt(C(i - 1), btm.y) && !btm.x && top.i >= v.sbI) {
            btm.x = true;
            let minima = MN(i - 1);
            let maxima = MX(i - 1);
            let sBT = T(i - 1);
            const last = i - btm.i - 1;
            for (let k = 1; last >= 1 ? k <= last : k >= last; k += last >= 1 ? 1 : -1) {
              maxima = Math.max(MX(i - k), maxima);
              if (eq(maxima, MX(i - k))) {
                minima = MN(i - k);
                sBT = T(i - k);
              }
            }
            v.aOB.unshift({ top: maxima, btm: minima, obI: sBT, bxOB: obBox(cfg.bearOC), ext: true });
            v.aBB.unshift(bbBoxes(cfg.bearBC));
          }
        }
        if (obbE || s2) {
          const side = (obs, bbs, bull, cOB, cBB, ls) => {
            for (let k = obs.length - 1; k >= 0; k--) {
              const ob = obs[k];
              const bb = bbs[k];
              const isFirst = obbD === "First" ? k === obs.length - 1 : true;
              const bg = obbD === "Last" ? k === 0 ? cOB : NA_COLOR : cOB;
              const tc = obbD === "Last" ? k === 0 ? opaque(cOB) : NA_COLOR : opaque(cOB);
              if (obbR) {
                if (!ob.ext)
                  boxes.del(ob.bxOB);
                if (!bb.ext) {
                  boxes.del(bb.bxOB);
                  boxes.del(bb.bxBB);
                }
              }
              const outline = () => {
                if (live(bb.bxOB)) {
                  bb.bxOB.left = ob.obI;
                  bb.bxOB.top = ob.top;
                  bb.bxOB.right = bb.bbI;
                  bb.bxOB.bottom = ob.btm;
                  bb.bxOB.bg = NA_COLOR;
                  bb.bxOB.border = cBB;
                }
              };
              if (!bb.bb) {
                if (obS && isFirst && live(ob.bxOB)) {
                  ob.bxOB.left = ob.obI;
                  ob.bxOB.top = ob.top;
                  ob.bxOB.right = t;
                  ob.bxOB.bottom = ob.btm;
                  ob.bxOB.bg = bg;
                  ob.bxOB.textColor = tc;
                }
                const broken = bull ? lt(Math.min(obbMP ? C(i - 1) : L(i - 1), O(i - 1)), ob.btm) : gt(Math.max(obbMP ? C(i - 1) : H(i - 1), O(i - 1)), ob.top);
                if (broken) {
                  bb.bb = true;
                  if (obS) {
                    if (live(ob.bxOB))
                      ob.bxOB.right = T(i - 1);
                    ob.ext = false;
                  }
                  if (bbS && (bull ? v.obXb : v.obXa)) {
                    bb.bbI = T(i - 1);
                    if (live(bb.bxBB)) {
                      bb.bxBB.left = bb.bbI;
                      bb.bxBB.top = ob.top;
                      bb.bxBB.right = t;
                      bb.bxBB.bottom = ob.btm;
                      bb.bxBB.bg = cBB;
                    }
                    if (!obS || obbR || !isFirst)
                      outline();
                    if (obbD === "First") {
                      if (bull)
                        v.obXb = false;
                      else
                        v.obXa = false;
                    }
                    if (obbD === "Last")
                      ls.push(bb.bbI);
                  }
                }
              } else {
                if (bull ? gt(obbMP ? C(i - 1) : H(i - 1), ob.top) : lt(obbMP ? C(i - 1) : L(i - 1), ob.btm))
                  bb.ext = false;
                if (obS && live(ob.bxOB)) {
                  ob.bxOB.bg = bg;
                  ob.bxOB.textColor = tc;
                }
                if (bbS && bb.ext && live(bb.bxBB))
                  bb.bxBB.right = t;
                if (bbS && obbD === "Last") {
                  if (k !== 0)
                    outline();
                  const left = live(bb.bxBB) ? bb.bxBB.left : NaN;
                  const lsMax = maxOf(ls);
                  if (!Number.isNaN(left) && !Number.isNaN(lsMax) && lsMax !== left) {
                    if (live(bb.bxBB)) {
                      bb.bxBB.bg = NA_COLOR;
                      bb.bxBB.textColor = NA_COLOR;
                    }
                    if (live(bb.bxOB))
                      bb.bxOB.border = NA_COLOR;
                  }
                }
              }
            }
          };
          side(v.bOB, v.bBB, true, cfg.bullOC, cfg.bullBC, v.bLS);
          side(v.aOB, v.aBB, false, cfg.bearOC, cfg.bearBC, v.aLS);
        } else {
          v.bOB = [];
          v.aOB = [];
          v.bBB = [];
          v.aBB = [];
        }
      }
      if (!Number.isNaN(ppH)) {
        pp.h = ppH;
        pp.hx = false;
        pp.hi = i - cfg.mssLN;
      }
      if (!Number.isNaN(ppL)) {
        pp.l = ppL;
        pp.lx = false;
        pp.li = i - cfg.mssLN;
      }
      if (!inKZ) {
        pp.l = 0;
        pp.h = 1e9;
        v.shift = 0;
        v.bMSS = [];
        v.aMSS = [];
      }
      if (cfg.mssSH && inKZ) {
        const mss = (x, y, css, vAlign) => ({
          ln: newLine(x, y, i - 1, y, false, css),
          bx: newBox({
            left: x,
            top: y,
            right: i - 1,
            bottom: y,
            byTime: false,
            border: NA_COLOR,
            bg: NA_COLOR,
            text: "CHoCH",
            textSize: "tiny",
            hAlign: "left",
            vAlign,
            textColor: cfg.mssTX ? css : NA_COLOR
          })
        });
        const drop = (m) => {
          if (!m)
            return;
          lines.del(m.ln);
          boxes.del(m.bx);
        };
        if (gt(C(i - 1), pp.h) && !pp.hx) {
          pp.hx = true;
          if (v.shift === -1 || v.shift === 0) {
            if (cfg.mssDO === "First" ? v.bMSS.length < 1 : true)
              v.bMSS.unshift(mss(pp.hi, pp.h, cfg.ppLCB, "bottom"));
            if (v.bMSS.length > 1 && cfg.mssDO === "Last")
              drop(v.bMSS.pop());
          }
          v.shift = 1;
        }
        if (lt(C(i - 1), pp.l) && !pp.lx) {
          pp.lx = true;
          if (v.shift === 1 || v.shift === 0) {
            if (cfg.mssDO === "First" ? v.aMSS.length < 1 : true)
              v.aMSS.unshift(mss(pp.li, pp.l, cfg.ppLCS, "top"));
            if (v.aMSS.length > 1 && cfg.mssDO === "Last")
              drop(v.aMSS.pop());
          }
          v.shift = -1;
        }
      }
      if (cfg.fvgSH) {
        const s2 = inKZ;
        const fvgATR = (Number.isFinite(atr) ? atr : 0) * cfg.fvgTH;
        if (s2 && !v.inKZ1) {
          v.fvgXb = true;
          v.fvgXa = true;
          if (cfg.fvgE) {
            v.bFVG = [];
            v.aFVG = [];
          }
        }
        const bullG = gt(low, H(i - 1));
        const bearG = lt(high, L(i - 1));
        if (s2) {
          const fvgBox = (boxTop, boxBottom, css) => ({
            bx: newBox({
              left: i - 1,
              top: boxTop,
              right: i,
              bottom: boxBottom,
              byTime: false,
              border: NA_COLOR,
              bg: css,
              text: cfg.fvgTX ? "FVG" : "",
              textSize: "tiny",
              textColor: opaque(css)
            }),
            e: true
          });
          const bull = gt(low - H(i - 2), fvgATR) && gt(low, H(i - 2)) && gt(C(i - 1), H(i - 2)) && !(bullG || v.bullG1);
          if (bull && v.fvgXb) {
            v.bFVG.unshift(fvgBox(low, H(i - 2), cfg.fvgBC));
            if (cfg.fvgDO === "First")
              v.fvgXb = false;
            if (v.bFVG.length > 1 && cfg.fvgDO === "Last")
              boxes.del(v.bFVG.pop().bx);
          }
          const bear = gt(L(i - 2) - high, fvgATR) && lt(high, L(i - 2)) && lt(C(i - 1), L(i - 2)) && !(bearG || v.bearG1);
          if (bear && v.fvgXa) {
            v.aFVG.unshift(fvgBox(L(i - 2), high, cfg.fvgSC));
            if (cfg.fvgDO === "First")
              v.fvgXa = false;
            if (v.aFVG.length > 1 && cfg.fvgDO === "Last")
              boxes.del(v.aFVG.pop().bx);
          }
        }
        if (cfg.fvgE || s2) {
          for (let k = v.bFVG.length - 1; k >= 0; k--) {
            const fvg = v.bFVG[k];
            const fvgB = live(fvg.bx) ? fvg.bx.bottom : NaN;
            if (!fvg.e)
              continue;
            if (live(fvg.bx))
              fvg.bx.right = i;
            if (lt(low, fvgB)) {
              if (cfg.fvgR)
                boxes.del(fvg.bx);
              fvg.e = false;
            }
          }
          for (let k = v.aFVG.length - 1; k >= 0; k--) {
            const fvg = v.aFVG[k];
            const fvgT = live(fvg.bx) ? fvg.bx.top : NaN;
            if (!fvg.e)
              continue;
            if (live(fvg.bx))
              fvg.bx.right = i;
            if (gt(high, fvgT)) {
              if (cfg.fvgR)
                boxes.del(fvg.bx);
              fvg.e = false;
            }
          }
        } else {
          v.bFVG = [];
          v.aFVG = [];
        }
        v.bullG1 = bullG;
        v.bearG1 = bearG;
      }
      v.inKZ1 = inKZ;
    },
    result(s, bars) {
      const n = bars.length;
      const { lines, boxes, labels } = s.vars;
      const tAt = (k) => ms ? bars[k].time : bars[k].time * 1e3;
      const barOf = (time) => {
        let lo = 0;
        let hi = n - 1;
        while (lo < hi) {
          const mid = lo + hi >> 1;
          if (tAt(mid) >= time)
            hi = mid;
          else
            lo = mid + 1;
        }
        return lo;
      };
      const X = (x, byTime) => bars[byTime ? barOf(x) : x].time;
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
        ...b.bg !== void 0 ? { bgColor: b.bg } : {},
        ...b.text !== void 0 ? { text: b.text } : {},
        ...b.textSize ? { textSize: b.textSize } : {},
        ...b.textColor !== void 0 ? { textColor: b.textColor } : {},
        ...b.hAlign ? { textHAlign: b.hAlign } : {},
        ...b.vAlign ? { textVAlign: b.vAlign } : {}
      }));
      const outLabels = labels.list.filter((l) => drawn(l.x, l.y)).map((l) => ({
        time: X(l.x, true),
        price: l.y,
        text: l.text,
        color: l.color,
        style: l.style,
        textColor: l.textColor,
        size: l.size
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: outLines,
        boxes: outBoxes,
        labels: outLabels,
        bgColors: s.bgColors.slice()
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
var IctKillzonesToolkit = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IctKillzonesToolkit,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

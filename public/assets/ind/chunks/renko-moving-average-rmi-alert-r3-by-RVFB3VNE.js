import {
  hasCalendar,
  securityStarts
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/renko-moving-average-rmi-alert-r3-by.ts
import { taStep, compare, color } from "oakscriptjs";
var defaultInputs = {
  maType: "EMA",
  maLen: 6,
  maSrc: "close",
  exitFirst: false,
  rmiLen: 4,
  mom: 5,
  ob: 70,
  os: 30,
  uRSI: false,
  udOpen: true,
  dPeriod: "1D"
};
var inputConfig = [
  { id: "maType", type: "string", title: "MA Type: ", defval: "EMA", options: ["SMA", "EMA", "WMA", "VWMA", "SMMA", "DEMA", "TEMA", "HullMA", "ZEMA", "TMA", "SSMA"] },
  { id: "maLen", type: "int", title: "MA - Length", defval: 6, min: 1 },
  { id: "maSrc", type: "source", title: "MA - Source", defval: "close", options: ["open", "high", "low", "close", "hl2", "hlc3", "ohlc4", "volume"] },
  { id: "exitFirst", type: "bool", title: "Exit Trade on 1st Opposite Renko Brick", defval: false },
  { id: "rmiLen", type: "int", title: "RMI/RSI MA Length", defval: 4 },
  { id: "mom", type: "int", title: "Momentum Length", defval: 5, min: 0 },
  { id: "ob", type: "int", title: "Overbought", defval: 70 },
  { id: "os", type: "int", title: "Oversold", defval: 30 },
  { id: "uRSI", type: "bool", title: "Use RSI instead of RMI", defval: false },
  { id: "udOpen", type: "bool", title: "Use Daily Open Line Filter", defval: true },
  { id: "dPeriod", type: "string", title: "Period for Daily Open Line", defval: "1D", options: ["1D", "1W", "1M"] }
];
var LIME = "#00FF00";
var RED = "#FF0000";
var PURPLE = "#800080";
var GRAY = "#808080";
var plotConfig = [
  { id: "plot0", title: "MA Plot", color: String(color.new(LIME, 10)), lineWidth: 2 },
  { id: "plot1", title: "Daily Open", color: String(color.new(PURPLE, 40)), lineWidth: 2 }
];
var metadata = {
  title: "Renko+Moving Average+RMI Alert R3 by JustUncleL",
  shortTitle: "RENKO_MA_RMI",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var nz = (x, y = 0) => isNaN(x) ? y : x;
var DAY = 864e5;
var UTC_PERIODS = /* @__PURE__ */ new Set(["1D", "1W", "1M"]);
function utcPeriodStart(day, tf) {
  const d = new Date(day);
  if (tf === "1D")
    return day;
  if (tf === "1W")
    return day - (d.getUTCDay() + 6) % 7 * DAY;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
}
var msTimes = (bars) => bars.length > 0 && bars[0].time >= 1e12;
function everyDay(bars, ms) {
  for (const b of bars) {
    const day = Math.floor((ms ? b.time : b.time * 1e3) / DAY);
    const wd = (day % 7 + 7 + 4) % 7;
    if (wd === 0 || wd === 6)
      return true;
  }
  return false;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = Math.trunc(cfg.maLen);
  const rmiLen = Math.trunc(cfg.rmiLen);
  const mom = Math.trunc(cfg.mom);
  const srcOf = barSource(cfg.maSrc);
  const fullStarts = (c) => hasCalendar(c) || !UTC_PERIODS.has(cfg.dPeriod);
  let ms = false;
  let allDays = false;
  let precomputed = null;
  const variant = () => {
    const ema = () => taStep.ema(len);
    switch (cfg.maType) {
      case "EMA": {
        const m = ema();
        return { step: (_s, _i, v) => m.step(v), steps: [m] };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (_s, _i, v) => m.step(v, len), steps: [m] };
      }
      case "VWMA": {
        const m = new WindowVwma(len);
        return { step: (_s, _i, v, vol) => m.step(v, vol), steps: [m] };
      }
      case "SMMA": {
        const sma = new WindowSma(len);
        return {
          step: (s, i, v) => {
            const m = sma.step(v);
            const prev = i > 0 ? s.ma[i - 1] : NaN;
            return isNaN(prev) ? m : (prev * (len - 1) + v) / len;
          },
          steps: [sma]
        };
      }
      case "DEMA": {
        const e1 = ema();
        const e2 = ema();
        return { step: (_s, _i, v) => {
          const v2 = e1.step(v);
          return 2 * v2 - e2.step(v2);
        }, steps: [e1, e2] };
      }
      case "TEMA": {
        const e1 = ema();
        const e2 = ema();
        const e3 = ema();
        return {
          step: (_s, _i, v) => {
            const v2 = e1.step(v);
            const x2 = e2.step(v2);
            return 3 * (v2 - x2) + e3.step(x2);
          },
          steps: [e1, e2, e3]
        };
      }
      case "HullMA": {
        const half = taStep.wma();
        const full = taStep.wma();
        const outer = taStep.wma();
        const sq = Math.round(Math.sqrt(len));
        return {
          step: (_s, _i, v) => {
            const h = half.step(v, len / 2);
            return outer.step(2 * h - full.step(v, len), sq);
          },
          steps: [half, full, outer]
        };
      }
      case "SSMA": {
        const a1 = Math.exp(-1.414 * 3.14159 / len);
        const b1 = 2 * a1 * Math.cos(1.414 * 3.14159 / len);
        const c2 = b1;
        const c3 = -a1 * a1;
        const c1 = 1 - c2 - c3;
        return {
          step: (s, i, v) => {
            const p1 = i > 0 ? s.src[i - 1] : NaN;
            const v1 = i > 0 ? s.ma[i - 1] : NaN;
            const v2 = i > 1 ? s.ma[i - 2] : NaN;
            return c1 * (v + nz(p1)) / 2 + c2 * nz(v1) + c3 * nz(v2);
          },
          steps: []
        };
      }
      case "ZEMA": {
        const e1 = ema();
        const e2 = ema();
        return { step: (_s, _i, v) => {
          const x = e1.step(v);
          return x + (x - e2.step(x));
        }, steps: [e1, e2] };
      }
      case "TMA": {
        const a = new WindowSma(len);
        const b = new WindowSma(len);
        return { step: (_s, _i, v) => b.step(a.step(v)), steps: [a, b] };
      }
      default: {
        const m = new WindowSma(len);
        return { step: (_s, _i, v) => m.step(v), steps: [m] };
      }
    }
  };
  let ma;
  const lime = String(color.new(LIME, 10));
  const red = String(color.new(RED, 10));
  const purple = String(color.new(PURPLE, 40));
  const arrowUp = String(color.new(LIME, 20));
  const arrowDown = String(color.new(RED, 20));
  return {
    fullRunReason: (c) => !isBarSource(cfg.maSrc) ? "source of another study" : fullStarts(c) ? "open line periods of the exchange calendar" : null,
    // the UTC periods read the time unit of the first bar and whether a bar is on a weekend
    key: (bars, c) => fullStarts(c) ? "" : `${msTimes(bars)}|${everyDay(bars, msTimes(bars))}`,
    init(bars, c) {
      ms = msTimes(bars);
      if (fullStarts(c))
        precomputed = securityStarts(bars, cfg.dPeriod, c);
      else {
        precomputed = null;
        allDays = everyDay(bars, ms);
      }
      ma = variant();
      const s = {
        // RMI
        up: taStep.ema(rmiLen),
        dn: taStep.ema(rmiLen),
        rsi: cfg.uRSI ? taStep.rsi(rmiLen) : null,
        src: [],
        ma: [],
        rmi: [],
        starts: [],
        maPlot: [],
        openPlot: [],
        markers: [],
        arrows: [],
        // alertcondition flags: olong==1, oshort==1, olong[1]>0 and olong==0, oshort[1]>0 and oshort==0
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        lists: [],
        series: [],
        vars: { rises: 0, falls: 0, direction: 0, dopen: NaN, olong: NaN, oshort: NaN, prevKey: NaN, start: NaN }
      };
      s.steps = [...ma.steps, s.up, s.dn, ...s.rsi ? [s.rsi] : []];
      s.lists = [s.markers, s.arrows, ...s.times];
      s.series = [s.src, s.ma, s.rmi, s.starts, s.maPlot, s.openPlot, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const src = srcOf(b);
      s.src[i] = src;
      const m = ma.step(s, i, src, b.volume ?? NaN);
      s.ma[i] = m;
      const prevMa = i > 0 ? s.ma[i - 1] : NaN;
      if (Number.isFinite(m) && Number.isFinite(prevMa)) {
        v.rises = compare.gt(m, prevMa) ? v.rises + 1 : 0;
        v.falls = compare.lt(m, prevMa) ? v.falls + 1 : 0;
      }
      const rising = v.rises >= 3;
      const falling = v.falls >= 3;
      let start;
      if (precomputed)
        start = precomputed[i];
      else {
        const tm = ms ? t : t * 1e3;
        const day = Math.floor(tm / DAY) * DAY;
        const k = utcPeriodStart(day, cfg.dPeriod);
        if (k !== v.prevKey)
          v.start = allDays ? k : tm;
        v.prevKey = k;
        start = ms ? v.start : Math.floor(v.start / 1e3);
      }
      s.starts[i] = start;
      const pastSrc = i >= mom ? s.src[i - mom] : NaN;
      const u = s.up.step(i >= mom ? Math.max(src - pastSrc, 0) : NaN);
      const d = s.dn.step(i >= mom ? Math.max(pastSrc - src, 0) : NaN);
      const r = s.rsi ? s.rsi.step(src) : eq(d, 0) ? 0 : 100 - 100 / (1 + u / d);
      s.rmi[i] = r;
      v.direction = rising ? 1 : falling ? -1 : v.direction;
      const direction = v.direction;
      s.maPlot[i] = { time: t, value: m, color: direction > 0 ? lime : direction < 0 ? red : "transparent" };
      const newDay = i > 0 && start !== s.starts[i - 1];
      const dopenNow = i > 0 && s.starts[i - 1] <= t ? src : NaN;
      v.dopen = newDay ? dopenNow : nz(v.dopen, dopenNow);
      const dopen = v.dopen;
      s.openPlot[i] = { time: t, value: dopen, color: newDay ? "transparent" : purple };
      const pa = gt(b.close, b.open) && (!cfg.udOpen || gt(b.close, dopen)) ? 1 : lt(b.close, b.open) && (!cfg.udOpen || lt(b.close, dopen)) ? -1 : 0;
      const has = direction;
      const prevRmi = i > 0 ? s.rmi[i - 1] : NaN;
      const rmiSig = ge(r, prevRmi) && ge(r, cfg.ob) ? 1 : le(r, prevRmi) && le(r, cfg.os) ? -1 : 0;
      const long = pa === 1 && has === 1 && rmiSig === 1;
      const short = pa === -1 && has === -1 && rmiSig === -1;
      const prev = i > 0 ? bars[i - 1] : null;
      const downBrick = lt(b.close, b.open) && prev !== null && gt(prev.close, prev.open);
      const upBrick = gt(b.close, b.open) && prev !== null && lt(prev.close, prev.open);
      const pl = v.olong;
      v.olong = gt(pl, 0) && (has < 0 || !cfg.uRSI && rmiSig <= 0 || cfg.exitFirst && downBrick) ? 0 : nz(pl) === 0 && long ? 1 : gt(pl, 0) && has === 1 ? pl + 1 : 0;
      const ps = v.oshort;
      v.oshort = gt(ps, 0) && (has > 1 || !cfg.uRSI && rmiSig >= 0 || cfg.exitFirst && upBrick) ? 0 : nz(ps) === 0 && short ? 1 : gt(ps, 0) && has === -1 ? ps + 1 : 0;
      const olong = v.olong;
      const oshort = v.oshort;
      if (eq(olong, 1))
        s.arrows.push({ time: t, id: "arrow0", value: 1, color: arrowUp });
      if (eq(oshort, 1))
        s.arrows.push({ time: t, id: "arrow1", value: -1, color: arrowDown });
      if (gt(pl, 0) && olong === 0) {
        s.markers.push({ id: "shape0", time: t, position: "belowBar", shape: "xcross", color: GRAY, text: "Exit\nBuy", textColor: "#2962FF" });
      }
      if (gt(ps, 0) && oshort === 0) {
        s.markers.push({ id: "shape1", time: t, position: "aboveBar", shape: "xcross", color: GRAY, text: "Exit\nSell", textColor: "#2962FF" });
      }
      const flags = [eq(olong, 1), eq(oshort, 1), gt(pl, 0) && olong === 0, gt(ps, 0) && oshort === 0];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.maPlot.slice(), plot1: s.openPlot.slice() },
        markers: s.markers.slice(),
        arrows: s.arrows.slice(),
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Swing BUY Alert", message: "BUY" },
  { id: "alert1", title: "Swing SELL Alert", message: "SELL" },
  { id: "alert2", title: "Swing BUY Exit Alert", message: "BUY Exit" },
  { id: "alert3", title: "Swing SELL Exit Alert", message: "SELL Exit" }
];
var RenkoMovingAverageRmiAlertR3By = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  RenkoMovingAverageRmiAlertR3By,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ichimoku-oscillator.ts
import { taStep, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  conversionPeriods: 8,
  basePeriods: 13,
  laggingSpan: 26,
  displacement: 13,
  useAtr: true,
  atrLen: 9,
  atrMult: 2,
  emaLen: 9,
  bounceOff: false,
  emaTakePartialProfit: true,
  mainAlert: true,
  alertLongMsg: "Buy / Main, Close = close",
  alertShortMsg: "Sell / Main, Close = close",
  addAlert: true,
  alertAddLongMsg: "Buy / Additonal, Close = close",
  alertAddShortMsg: "Sell / Additonal, Close = close",
  mainFrequency: "once_per_bar_close",
  closeAlert: true,
  closePartAlert: true,
  closeMainMsg: "Close Position, Close = close",
  closePartMsg: "Take Partial Profit, Close = close",
  closeFrequency: "once_per_bar"
};
var inputConfig = [
  { id: "conversionPeriods", type: "int", title: "Conversion Line Length", defval: 8, min: 1, group: "Setup" },
  { id: "basePeriods", type: "int", title: "Base Line Length", defval: 13, min: 1, group: "Setup" },
  { id: "laggingSpan", type: "int", title: "Leading Span B Length", defval: 26, min: 1, group: "Setup" },
  { id: "displacement", type: "int", title: "Lagging Span", defval: 13, min: 1, group: "Setup" },
  { id: "useAtr", type: "bool", title: "Use ATR", defval: true, tooltip: "Protection from Whipsaw", group: "Setup" },
  { id: "atrLen", type: "int", title: " Length", defval: 9, min: 1, group: "Setup" },
  { id: "atrMult", type: "float", title: " Mult", defval: 2, min: 0.1, step: 0.1, group: "Setup" },
  {
    id: "bounceOff",
    type: "bool",
    title: "Bounce Off Support/Resistance",
    defval: false,
    tooltip: "Enables the Additional Entries when price bounce off Support/Resistance Zone"
  },
  { id: "emaLen", type: "int", title: "EMA Length", defval: 9, min: 1 },
  { id: "emaTakePartialProfit", type: "bool", title: "Take Partial Profit by EMA", defval: true },
  { id: "mainAlert", type: "bool", title: "Main Buy/Sell Alert", defval: true, group: "Alerts" },
  { id: "alertLongMsg", type: "string", title: " Long message", defval: "Buy / Main, Close = close", group: "Alerts" },
  { id: "alertShortMsg", type: "string", title: " Short message", defval: "Sell / Main, Close = close", group: "Alerts" },
  { id: "addAlert", type: "bool", title: "Additional Buy/Sell Alert", defval: true, group: "Alerts" },
  {
    id: "alertAddLongMsg",
    type: "string",
    title: " Long message",
    defval: "Buy / Additonal, Close = close",
    group: "Alerts"
  },
  {
    id: "alertAddShortMsg",
    type: "string",
    title: " Short message",
    defval: "Sell / Additonal, Close = close",
    group: "Alerts"
  },
  {
    id: "mainFrequency",
    type: "string",
    title: " Frequency",
    defval: "once_per_bar_close",
    options: ["once_per_bar_close", "once_per_bar"],
    group: "Alerts"
  },
  { id: "closeAlert", type: "bool", title: "Close Position Alert", defval: true, group: "Alerts" },
  { id: "closePartAlert", type: "bool", title: "Take Partial Profit Alert", defval: true, group: "Alerts" },
  {
    id: "closeMainMsg",
    type: "string",
    title: " Close Position Message",
    defval: "Close Position, Close = close",
    group: "Alerts"
  },
  {
    id: "closePartMsg",
    type: "string",
    title: " Take Partial Profit Message",
    defval: "Take Partial Profit, Close = close",
    group: "Alerts"
  },
  {
    id: "closeFrequency",
    type: "string",
    title: " Frequency",
    defval: "once_per_bar",
    options: ["once_per_bar_close", "once_per_bar"],
    group: "Alerts"
  }
];
var plotConfig = [
  { id: "plot0", title: "Cloud", color: "#004600", lineWidth: 1, style: "area" },
  { id: "plot1", title: "ConvBase", color: "#008200", lineWidth: 1, style: "area" },
  { id: "plot2", title: "Lagging", color: "#00BE00", lineWidth: 1, style: "area" },
  { id: "plot3", title: "Oscillator", color: "#00FA00", lineWidth: 1, style: "area" },
  { id: "plot4", title: "EMA", color: "#d1c4e9", lineWidth: 1 }
];
var metadata = {
  title: "Ichimoku Oscillator",
  shortTitle: "IchiOsc",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { conversionPeriods, basePeriods, laggingSpan, displacement, emaLen } = cfg;
  const donchian = (bars, i, len) => {
    if (!(i >= len - 1))
      return NaN;
    let hi = -Infinity, lo = Infinity;
    for (let k = i - len + 1; k <= i; k++) {
      if (bars[k].high > hi)
        hi = bars[k].high;
      if (bars[k].low < lo)
        lo = bars[k].low;
    }
    return (lo + hi) / 2;
  };
  const at = (arr, i) => i >= 0 ? arr[i] : NaN;
  const pmin = (x, y) => isNaN(x) || isNaN(y) ? NaN : Math.min(x, y);
  const pmax = (x, y) => isNaN(x) || isNaN(y) ? NaN : Math.max(x, y);
  const d = displacement - 1;
  const IN_SR = "#d1d4dc";
  const point = (time, v, col) => isNaN(v) ? { time, value: NaN } : { time, value: v, color: col };
  const LONG_COL = "#FFFFFF";
  const SHORT_COL = "#FFEB3B";
  const EMA_COL = "#d1c4e9";
  const getClose = (message, c) => message.replace("close", str.tostring(c));
  const crossAt = (a, b, i) => {
    const v = a[i] ?? NaN, w = b[i] ?? NaN, pv = a[i - 1] ?? NaN, pw = b[i - 1] ?? NaN;
    return v > w && pv <= pw;
  };
  const bgtransp = 60;
  const bgAlpha = 1 - bgtransp / 100;
  return {
    init() {
      const s = {
        ema: taStep.ema(emaLen),
        tenkan: [],
        kijun: [],
        lead1: [],
        lead2: [],
        cloudMin: [],
        cloudMax: [],
        cloud: [],
        emaLine: [],
        plots: [[], [], [], [], []],
        bgColors: [],
        markers: [],
        alertCalls: [],
        steps: [],
        vars: { mtrend: 0, trend: 0, entry: NaN, atrPrev: NaN, atrSum: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.ema];
      s.lists = [s.markers, s.alertCalls];
      s.series = [s.tenkan, s.kijun, s.lead1, s.lead2, s.cloudMin, s.cloudMax, s.cloud, s.emaLine, ...s.plots, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      const tk = donchian(bars, i, conversionPeriods);
      const kj = donchian(bars, i, basePeriods);
      const l1 = (tk + kj) / 2;
      const l2 = donchian(bars, i, laggingSpan);
      s.tenkan[i] = tk;
      s.kijun[i] = kj;
      s.lead1[i] = l1;
      s.lead2[i] = l2;
      const cMin = pmin(at(s.lead1, i - d), at(s.lead2, i - d));
      const cMax = pmax(at(s.lead1, i - d), at(s.lead2, i - d));
      s.cloudMin[i] = cMin;
      s.cloudMax[i] = cMax;
      {
        const h = b.high, l = b.low;
        const tr = i === 0 ? h - l : Math.max(h - l, Math.abs(h - bars[i - 1].close), Math.abs(l - bars[i - 1].close));
        if (isNaN(v.atrPrev)) {
          v.atrSum += tr;
          if (i === cfg.atrLen - 1)
            v.atrPrev = v.atrSum / cfg.atrLen;
        } else {
          v.atrPrev = (v.atrPrev * (cfg.atrLen - 1) + tr) / cfg.atrLen;
        }
      }
      const atr = v.atrPrev;
      const prevM = v.mtrend;
      const m = c > cMax ? 1 : c < cMin ? -1 : prevM;
      v.mtrend = m;
      const oscLine = m === 1 ? c - cMin : c - cMax;
      const lagging = oscLine + (m === 1 ? pmax(c - at(s.cloudMax, i - d), 0) : pmin(c - at(s.cloudMin, i - d), 0));
      const convBase = lagging + (m === 1 ? pmax(tk - kj, 0) : pmin(tk - kj, 0));
      const cloud = convBase + (m === 1 ? pmax(l1 - l2, 0) : pmin(l1 - l2, 0));
      s.cloud[i] = cloud;
      const dTk = tk - at(s.tenkan, i - 1), dKj = kj - at(s.kijun, i - 1);
      const anyRising = dTk > 0 || dKj > 0;
      const anyFalling = dTk < 0 || dKj < 0;
      const convoverbase = tk >= kj;
      const baseoverconv = tk <= kj;
      const cloudup = l1 >= l2;
      const clouddn = l1 <= l2;
      const tole = cfg.useAtr ? atr * cfg.atrMult : 0;
      const prevTrend = v.trend;
      let trend = prevTrend;
      let entry = v.entry;
      const prevMtrend = i > 0 ? prevM : NaN;
      if (m === 1) {
        trend = prevMtrend === -1 ? 0 : trend;
        if (trend < 4 && c > cMax) {
          trend = (lagging > oscLine ? 1 : 0) + (convoverbase && anyRising ? 1 : 0) + (cloudup ? 1 : 0) + 1;
          if (trend === 4)
            entry = c;
        } else {
          trend = tk < kj - tole ? 0 : trend;
        }
      } else if (m === -1) {
        trend = prevMtrend === 1 ? 0 : trend;
        if (trend > -4 && c < cMin) {
          trend = (lagging < oscLine ? -1 : 0) - (baseoverconv && anyFalling ? 1 : 0) - (clouddn ? 1 : 0) - 1;
          if (trend === -4)
            entry = c;
        } else {
          trend = tk > kj + tole ? 0 : trend;
        }
      }
      v.trend = trend;
      v.entry = entry;
      const ema = s.ema.step(cloud);
      s.emaLine[i] = ema;
      const p = s.plots;
      p[0][i] = point(time, cloud, m === 1 ? "#004600" : "#460000");
      p[1][i] = point(time, convBase, tk >= kj ? "#008200" : "#820000");
      p[2][i] = point(time, lagging, c > cMax ? "#00BE00" : c < cMin ? "#BE0000" : "transparent");
      p[3][i] = point(time, oscLine, c >= cMin && c <= cMax ? IN_SR : c > cMax ? "#00FA00" : "#FA0000");
      p[4][i] = { time, value: ema == null ? NaN : ema };
      if (i >= 1) {
        const t = time;
        const changed = trend !== prevTrend;
        const closetrade = changed && Math.abs(prevTrend) === 4;
        if (closetrade) {
          if (!isNaN(cloud))
            s.markers.push({
              time: t,
              position: "atPriceMiddle",
              price: cloud,
              shape: "xcross",
              color: prevTrend > 0 ? LONG_COL : SHORT_COL,
              size: "small",
              id: "shape0"
            });
          if (cfg.closeAlert)
            s.alertCalls.push({ time: t, message: getClose(cfg.closeMainMsg, c), freq: cfg.closeFrequency });
        }
        const prevClose = bars[i - 1].close;
        const inTheCloudPrev = prevClose >= s.cloudMin[i - 1] && prevClose <= s.cloudMax[i - 1];
        const uptrend = trend === 4 && changed;
        if (uptrend) {
          s.markers.push({
            time: t,
            position: "atPriceMiddle",
            price: 0,
            shape: "triangleUp",
            color: LONG_COL,
            size: "small",
            text: "",
            id: "shape1"
          });
          if (cfg.mainAlert)
            s.alertCalls.push({ time: t, message: getClose(cfg.alertLongMsg, c), freq: cfg.mainFrequency });
        }
        const bouncbackup = cfg.bounceOff && trend === 4 && c > cMax && inTheCloudPrev;
        if (bouncbackup) {
          s.markers.push({
            time: t,
            position: "atPriceMiddle",
            price: 0,
            shape: "triangleUp",
            color: LONG_COL,
            size: "tiny",
            text: "",
            id: "shape2"
          });
          if (cfg.addAlert)
            s.alertCalls.push({ time: t, message: getClose(cfg.alertAddLongMsg, c), freq: cfg.mainFrequency });
        }
        const downtrend = trend === -4 && changed;
        if (downtrend) {
          s.markers.push({
            time: t,
            position: "atPriceMiddle",
            price: 0,
            shape: "triangleDown",
            color: SHORT_COL,
            size: "small",
            text: "",
            id: "shape3"
          });
          if (cfg.mainAlert)
            s.alertCalls.push({ time: t, message: getClose(cfg.alertShortMsg, c), freq: cfg.mainFrequency });
        }
        const bouncbackdn = cfg.bounceOff && trend === -4 && c < cMin && inTheCloudPrev;
        if (bouncbackdn) {
          s.markers.push({
            time: t,
            position: "atPriceMiddle",
            price: 0,
            shape: "triangleDown",
            color: SHORT_COL,
            size: "tiny",
            text: "",
            id: "shape4"
          });
          if (cfg.addAlert)
            s.alertCalls.push({ time: t, message: getClose(cfg.alertAddShortMsg, c), freq: cfg.mainFrequency });
        }
        const convcrossbase = crossAt(s.tenkan, s.kijun, i);
        const basecrosscons = crossAt(s.kijun, s.tenkan, i);
        const emacrosscloud = crossAt(s.emaLine, s.cloud, i);
        const cloudcrossema = crossAt(s.cloud, s.emaLine, i);
        const ematk = cfg.emaTakePartialProfit;
        const profitable = trend === 4 && c > entry || trend === -4 && c < entry;
        const posexitcol = !profitable ? null : trend === 4 && basecrosscons ? LONG_COL : trend === 4 && emacrosscloud && ematk ? EMA_COL : trend === -4 && convcrossbase ? SHORT_COL : trend === -4 && cloudcrossema && ematk ? EMA_COL : null;
        if (posexitcol && !isNaN(cloud)) {
          s.markers.push({
            time: t,
            position: "atPriceMiddle",
            price: cloud,
            shape: "xcross",
            color: posexitcol,
            size: "tiny",
            id: "shape5"
          });
        }
        const partclose = trend === 4 && basecrosscons || trend === 4 && emacrosscloud && ematk || trend === -4 && convcrossbase || trend === -4 && cloudcrossema && ematk;
        if (partclose && cfg.closePartAlert) {
          s.alertCalls.push({ time: t, message: getClose(cfg.closePartMsg, c), freq: cfg.closeFrequency });
        }
      }
      let col;
      if (trend > 0) {
        const intensity = Math.max(0, Math.min(255, Math.round(159 + Math.pow(trend, 3))));
        col = `rgba(0, ${intensity}, 0, ${bgAlpha})`;
      } else if (trend < 0) {
        const intensity = Math.max(0, Math.min(255, Math.round(159 - Math.pow(trend, 3))));
        col = `rgba(0, 0, ${intensity}, ${bgAlpha})`;
      } else {
        col = IN_SR;
      }
      s.bgColors[i] = { time, color: col, id: "bgcolor0" };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": p[0].slice(), "plot1": p[1].slice(), "plot2": p[2].slice(), "plot3": p[3].slice(), "plot4": p[4].slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        alertCalls: s.alertCalls.slice()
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
var IchimokuOscillator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hasAlertFunction };
export {
  IchimokuOscillator,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

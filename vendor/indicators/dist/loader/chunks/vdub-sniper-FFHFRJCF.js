import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vdub-sniper.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  channel2: false,
  channel: false,
  bodyChannelLen: 34,
  bodyChannelPeriod: 13,
  ema1Len: 13,
  ema2Len: 21,
  fastSignal: 5,
  slowSignal: 8,
  supertrendFactor: 3,
  supertrendPeriod: 1,
  sRLength: 6,
  showHma: true,
  hmaSrc: "close",
  hmaBaseLength: 8,
  hmaLengthScalar: 5
};
var inputConfig = [
  { id: "src", type: "source", title: "Candle body resistance Channel", defval: "close" },
  { id: "channel2", type: "bool", title: "Bar Channel On/Off", defval: false },
  { id: "channel", type: "bool", title: "Resistance Channel 2 On/Off", defval: false },
  { id: "bodyChannelLen", type: "int", title: "Candle Body Resistance Channel", defval: 34, min: 1 },
  { id: "bodyChannelPeriod", type: "int", title: "Channel Period", defval: 13, min: 1 },
  { id: "sRLength", type: "int", title: "Support / Resistance length:", defval: 6 },
  { id: "ema1Len", type: "int", title: "EMA 1", defval: 13, min: 1 },
  { id: "ema2Len", type: "int", title: "EMA 2", defval: 21, min: 1 },
  { id: "fastSignal", type: "int", title: "Short Signal Generator", defval: 5, min: 1 },
  { id: "slowSignal", type: "int", title: "slow", defval: 8, min: 1 },
  { id: "supertrendFactor", type: "int", title: "Trend Transition Signal", defval: 3, min: 1, max: 1e3 },
  { id: "supertrendPeriod", type: "int", title: "Period", defval: 1, min: 1, max: 1e3 },
  { id: "showHma", type: "bool", title: "Display Hull MA Set:", defval: true },
  { id: "hmaSrc", type: "source", title: "Hull MA's Source:", defval: "close" },
  { id: "hmaBaseLength", type: "int", title: "Hull MA's Base Length:", defval: 8, min: 1 },
  { id: "hmaLengthScalar", type: "int", title: "Hull MA's Length Scalar:", defval: 5, min: 0 }
];
var BLACK = "#000000a6";
var RED = "#FF0000a6";
var GREEN = "#008000a6";
var LIME = "#00FF00a6";
var plotConfig = [
  { id: "channelTop", title: "Candle body resistance level top", color: BLACK, lineWidth: 1, style: "linebr" },
  { id: "channelBottom", title: "Candle body resistance level bottom", color: BLACK, lineWidth: 1, style: "linebr" },
  { id: "resistTop", title: "Resistance Level top", color: RED, lineWidth: 1, style: "linebr" },
  { id: "resistBottom", title: "Resistance level bottom", color: GREEN, lineWidth: 1, style: "linebr" },
  { id: "srTop", title: "Plot", color: RED, lineWidth: 1 },
  { id: "srBottom", title: "Plot", color: GREEN, lineWidth: 1 },
  { id: "ema1", title: "EMA", color: LIME, lineWidth: 1 },
  { id: "ema2", title: "EMA Signal 2", color: LIME, lineWidth: 1 },
  { id: "hullMA", title: "Hull MA", color: BLACK, lineWidth: 3 }
];
var metadata = {
  title: "Vdub FX Sniper",
  shortTitle: "VSniper",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
function study(inputs) {
  const {
    channel2,
    channel,
    bodyChannelPeriod,
    ema1Len,
    ema2Len,
    fastSignal,
    slowSignal,
    supertrendFactor,
    supertrendPeriod,
    sRLength,
    showHma,
    hmaSrc,
    hmaBaseLength,
    hmaLengthScalar
  } = { ...defaultInputs, ...inputs };
  const hmaValue = barSource(hmaSrc);
  const hmaLen = hmaBaseLength + hmaLengthScalar * 6;
  const nz = (v) => v === void 0 || isNaN(v) ? 0 : v;
  const stablePoint = (time, v, prev, always) => {
    if (v == null || isNaN(v))
      return { time, value: NaN };
    if (always)
      return { time, value: v };
    return { time, value: v === nz(prev) ? v : NaN };
  };
  const levelPoint = (time, v, prev, col) => {
    if (isNaN(v))
      return { time, value: NaN };
    return { time, value: v, color: !isNaN(prev) && v !== prev ? "transparent" : col };
  };
  return {
    fullRunReason: () => isBarSource(hmaSrc) ? null : "source of another study",
    init() {
      const s = {
        last8h: taStep.highest(),
        lastl8: taStep.lowest(),
        highestH: taStep.highest(),
        lowestL: taStep.lowest(),
        ema1: taStep.ema(ema1Len),
        ema2: taStep.ema(ema2Len),
        hma: taStep.hma(hmaLen),
        vh1High: taStep.highest(),
        vh1: taStep.ema(5),
        vl1Low: taStep.lowest(),
        vl1: taStep.ema(8),
        e1: taStep.ema(1),
        e2: taStep.ema(1),
        e3: taStep.ema(1),
        ee1: taStep.ema(8),
        ee2: taStep.ema(5),
        atr: taStep.atr(supertrendPeriod),
        close: [],
        last8hArr: [],
        lastl8Arr: [],
        upArr: [],
        downArr: [],
        rstt: [],
        rstb: [],
        ema1Arr: [],
        ema2Arr: [],
        signal: [],
        trendUp: [],
        trendDown: [],
        trend: [],
        channelTop: [],
        channelBottom: [],
        resistTop: [],
        resistBottom: [],
        srTop: [],
        srBottom: [],
        ema1Plot: [],
        ema2Plot: [],
        hullMA: [],
        markers: [],
        arrows: [],
        steps: [],
        vars: { lastT: NaN, lastB: NaN, rise1: 0, fall1: 0, rise2: 0, fall2: 0 },
        lists: [],
        series: []
      };
      s.steps = [
        s.last8h,
        s.lastl8,
        s.highestH,
        s.lowestL,
        s.ema1,
        s.ema2,
        s.hma,
        s.vh1High,
        s.vh1,
        s.vl1Low,
        s.vl1,
        s.e1,
        s.e2,
        s.e3,
        s.ee1,
        s.ee2,
        s.atr
      ];
      s.lists = [s.markers, s.arrows];
      s.series = [
        s.close,
        s.last8hArr,
        s.lastl8Arr,
        s.upArr,
        s.downArr,
        s.rstt,
        s.rstb,
        s.ema1Arr,
        s.ema2Arr,
        s.signal,
        s.trendUp,
        s.trendDown,
        s.trend,
        s.channelTop,
        s.channelBottom,
        s.resistTop,
        s.resistBottom,
        s.srTop,
        s.srBottom,
        s.ema1Plot,
        s.ema2Plot,
        s.hullMA
      ];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      const high = b.high;
      const low = b.low;
      const v = s.vars;
      s.close[i] = c;
      const h8 = s.last8h.step(c, bodyChannelPeriod);
      const l8 = s.lastl8.step(c, bodyChannelPeriod);
      s.last8hArr[i] = h8;
      s.lastl8Arr[i] = l8;
      s.channelTop[i] = stablePoint(time, h8, i > 0 ? s.last8hArr[i - 1] : void 0, channel2);
      s.channelBottom[i] = stablePoint(time, l8, i > 0 ? s.lastl8Arr[i - 1] : void 0, channel2);
      const prevUp = nz(i > 0 ? s.upArr[i - 1] : void 0);
      const prevDown = i > 0 ? s.downArr[i - 1] : NaN;
      if (c < prevUp && c > prevDown) {
        s.upArr[i] = prevUp;
        s.downArr[i] = nz(prevDown);
      } else {
        s.upArr[i] = high;
        s.downArr[i] = low;
      }
      s.resistTop[i] = stablePoint(time, s.upArr[i], i > 0 ? s.upArr[i - 1] : void 0, channel);
      s.resistBottom[i] = stablePoint(time, s.downArr[i], i > 0 ? s.downArr[i - 1] : void 0, channel);
      const hh = s.highestH.step(high, sRLength);
      const ll = s.lowestL.step(low, sRLength);
      if (high >= hh)
        v.lastT = high;
      if (low <= ll)
        v.lastB = low;
      s.rstt[i] = v.lastT;
      s.rstb[i] = v.lastB;
      s.srTop[i] = levelPoint(time, v.lastT, i > 0 ? s.rstt[i - 1] : NaN, RED);
      s.srBottom[i] = levelPoint(time, v.lastB, i > 0 ? s.rstb[i - 1] : NaN, GREEN);
      const em1 = s.ema1.step(c);
      const em2 = s.ema2.step(c);
      s.ema1Arr[i] = em1;
      s.ema2Arr[i] = em2;
      const p1 = i > 0 ? s.ema1Arr[i - 1] : NaN;
      const p2 = i > 0 ? s.ema2Arr[i - 1] : NaN;
      if (Number.isFinite(em1) && Number.isFinite(p1)) {
        v.rise1 = gt(em1, p1) ? v.rise1 + 1 : 0;
        v.fall1 = lt(em1, p1) ? v.fall1 + 1 : 0;
      }
      if (Number.isFinite(em2) && Number.isFinite(p2)) {
        v.rise2 = gt(em2, p2) ? v.rise2 + 1 : 0;
        v.fall2 = lt(em2, p2) ? v.fall2 + 1 : 0;
      }
      const dir = v.rise1 >= 2 ? 1 : v.fall1 >= 2 ? -1 : 0;
      const dir2 = v.rise2 >= 2 ? 1 : v.fall2 >= 2 ? -1 : 0;
      s.ema1Plot[i] = em1 == null || isNaN(em1) ? { time, value: NaN } : { time, value: em1, color: dir > 0 ? LIME : dir < 0 ? RED : "transparent" };
      s.ema2Plot[i] = em2 == null || isNaN(em2) ? { time, value: NaN } : { time, value: em2, color: dir2 > 0 ? LIME : dir2 < 0 ? RED : "transparent" };
      const hma = s.hma.step(hmaValue(b));
      s.hullMA[i] = { time, value: !showHma || hma == null ? NaN : hma };
      const vh1 = s.vh1.step(s.vh1High.step((low + c) / 2, fastSignal));
      const vl1 = s.vl1.step(s.vl1Low.step((high + c) / 2, slowSignal));
      const e1 = s.e1.step(c);
      const e2 = s.e2.step(e1);
      const e3 = s.e3.step(e2);
      const tema = 1 * (e1 - e2) + e3;
      const ee1 = s.ee1.step(c);
      const ee2 = s.ee2.step(ee1);
      const dema = 2 * ee1 - ee2;
      const signal = tema > dema ? Math.max(vh1, vl1) : Math.min(vh1, vl1);
      s.signal[i] = signal;
      if (i >= 2) {
        const s1 = s.signal[i - 1];
        const s2 = s.signal[i - 2];
        const isCall = tema > dema && signal > low && signal - s1 > s1 - s2;
        const isPut = tema < dema && signal < high && s1 - signal > s2 - s1;
        if (isCall && dir > 0) {
          s.markers.push({ time, position: "belowBar", shape: "arrowUp", color: GREEN, text: "*BUY*" });
        }
        if (isPut && dir < 0) {
          s.markers.push({ time, position: "aboveBar", shape: "arrowDown", color: RED, text: "*SELL*" });
        }
      }
      const atr = s.atr.step(high, low, c);
      const hl2 = (high + low) / 2;
      const upVal = hl2 - supertrendFactor * atr;
      const dnVal = hl2 + supertrendFactor * atr;
      const c1 = i > 0 ? s.close[i - 1] : NaN;
      const tu1 = i > 0 ? s.trendUp[i - 1] : NaN;
      const td1 = i > 0 ? s.trendDown[i - 1] : NaN;
      s.trendUp[i] = c1 > tu1 ? Math.max(upVal, tu1) : upVal;
      s.trendDown[i] = c1 < td1 ? Math.min(dnVal, td1) : dnVal;
      const trend = c > td1 ? 1 : c < tu1 ? -1 : i > 0 ? s.trend[i - 1] : 0;
      s.trend[i] = trend;
      if (i >= 1) {
        const prev = s.trend[i - 1];
        if (trend === 1 && prev === -1)
          s.arrows.push({ time, id: "arrow0", value: trend, color: "#00FF0026" });
        if (trend === -1 && prev === 1)
          s.arrows.push({ time, id: "arrow1", value: trend, color: "#FF000026" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "channelTop": s.channelTop.slice(),
          "channelBottom": s.channelBottom.slice(),
          "resistTop": s.resistTop.slice(),
          "resistBottom": s.resistBottom.slice(),
          "srTop": s.srTop.slice(),
          "srBottom": s.srBottom.slice(),
          "ema1": s.ema1Plot.slice(),
          "ema2": s.ema2Plot.slice(),
          "hullMA": s.hullMA.slice()
        },
        fills: [
          // fill(ul2, ll2, color=black, transp=90) -- body channel
          { plot1: "channelTop", plot2: "channelBottom", options: { color: "rgba(0,0,0,0.10)", title: "Candle body resistance Channel" } },
          // fill(ul2, RT2, color=red, transp=75)
          { plot1: "channelTop", plot2: "srTop", options: { color: "rgba(255,0,0,0.25)", title: "Fill" } },
          // fill(ll2, RB2, color=green, transp=75)
          { plot1: "channelBottom", plot2: "srBottom", options: { color: "rgba(0,128,0,0.25)", title: "Fill" } }
        ],
        // markers in time order (pushed bar by bar)
        markers: s.markers.slice(),
        arrows: s.arrows.slice()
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
var VdubSniper = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VdubSniper,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

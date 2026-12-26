import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vdub-binary-pro-3-v2.ts
import { ta, taCore, taStep, Series, color, timeframe, resample, mapToChart } from "oakscriptjs";
var defaultInputs = {
  length: 56,
  atrlen: 100,
  nlookback: 20,
  scale: 1,
  nATR: 14,
  periods: 21,
  pc: true,
  lrgChannelTf: "30",
  range2: 1,
  smlChannelTf: "240",
  zigzagLength: 7,
  zigzag2: false
};
var inputConfig = [
  { id: "length", type: "int", title: "WMA Length", defval: 56, min: 1 },
  { id: "atrlen", type: "int", title: "ATR Length", defval: 100, min: 1 },
  { id: "nlookback", type: "int", title: "Number of Lookback", defval: 20, min: 1 },
  { id: "scale", type: "int", title: "scale of ATR", defval: 1 },
  { id: "nATR", type: "int", title: "ATR Parameter", defval: 14 },
  { id: "periods", type: "int", title: "MA Period", defval: 21, min: 1 },
  { id: "pc", type: "bool", title: "MA BAND", defval: true },
  { id: "lrgChannelTf", type: "string", title: "LRG_Channel_TF_mins_D_W_M", defval: "30" },
  { id: "range2", type: "int", title: "Range2", defval: 1 },
  { id: "smlChannelTf", type: "string", title: "SML_Channel_TF_mins_D_W_M", defval: "240" },
  { id: "zigzagLength", type: "int", title: "Zingzag_length", defval: 7 },
  { id: "zigzag2", type: "bool", title: "Zigzag2", defval: false }
];
var V1 = (hex) => String(color.new(hex, 35));
var RED_HEX = "#FF0000";
var GRAY_HEX = "#808080";
var WHITE = V1("#FFFFFF");
var RED = V1(RED_HEX);
var BLACK = V1("#000000");
var GREEN = V1("#008000");
var FUCHSIA = V1("#FF00FF");
var plotConfig = [
  { id: "plot0", title: "Upper Band 1", color: WHITE, lineWidth: 1 },
  { id: "plot1", title: "Upper Band 2", color: WHITE, lineWidth: 1 },
  { id: "plot2", title: "Lower Band 1", color: WHITE, lineWidth: 1 },
  { id: "plot3", title: "Lower Band 2", color: WHITE, lineWidth: 1 },
  { id: "plot4", title: "Centre", color: RED, lineWidth: 4 },
  { id: "plot5", title: "Swing High Plot", color: BLACK, lineWidth: 1 },
  { id: "plot6", title: "Swing Low Plot", color: BLACK, lineWidth: 1 },
  { id: "plot7", title: "Short MA", color: RED, lineWidth: 2 },
  { id: "plot8", title: "Long MA", color: V1("#000080"), lineWidth: 4 },
  { id: "plot9", title: "MA Cross", color: V1("#0000FF"), lineWidth: 9, style: "circles" },
  { id: "plot10", title: "Large Channel High", color: RED, lineWidth: 2 },
  { id: "plot11", title: "Large Channel Low", color: GREEN, lineWidth: 2 },
  { id: "plot12", title: "Small Channel High", color: FUCHSIA, lineWidth: 2 },
  { id: "plot13", title: "Small Channel Low", color: FUCHSIA, lineWidth: 2 },
  { id: "plot14", title: "Zigzag", color: BLACK, lineWidth: 1 },
  { id: "plot15", title: "Zigzag 2", color: RED, lineWidth: 3 }
];
var fillConfig = [
  { id: "fill0", plot1: "plot1", plot2: "plot0", color: String(color.new("#30628E", 80)), title: "Plots Background" },
  { id: "fill1", plot1: "plot3", plot2: "plot2", color: String(color.new("#30628E", 80)), title: "Plots Background" },
  { id: "fill2", plot1: "plot2", plot2: "plot0", color: String(color.new("#128E89", 80)), title: "Plots Background" },
  { id: "fill3", plot1: "plot10", plot2: "plot11", color: String(color.new("#E3CAF1", 100)), title: "Plots Background" }
];
var metadata = {
  title: "VDUB_BINARY_PRO_3_V2",
  shortTitle: "VDUB_BINARY_PRO_3_V2",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => Math.abs(a - b) > EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange) {
    return { htf: exchange.htf, toChart: (values) => mapToChart(values, exchange.group, exchange.latest, true, false) };
  }
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, group, true, false) };
}
var DAY = 864e5;
function calendarPeriodStart(day, info) {
  const WEEK = 7 * DAY;
  const n = info.multiplier;
  const d = new Date(day);
  const year = d.getUTCFullYear();
  if (info.isdaily) {
    if (n === 1)
      return day;
    const jan1 = Date.UTC(year, 0, 1);
    return jan1 + Math.floor((day - jan1) / DAY / n) * n * DAY;
  }
  if (info.isweekly) {
    const monday = day - (d.getUTCDay() + 6) % 7 * DAY;
    if (n === 1)
      return monday;
    const jan1 = Date.UTC(new Date(monday).getUTCFullYear(), 0, 1);
    const firstMonday = jan1 + (8 - new Date(jan1).getUTCDay()) % 7 * DAY;
    return firstMonday + Math.floor((monday - firstMonday) / WEEK / n) * n * WEEK;
  }
  return Date.UTC(year, Math.floor(d.getUTCMonth() / n) * n, 1);
}
function hasWeekendBars(bars) {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  return bars.some((b) => {
    const wd = new Date(ms ? b.time : b.time * 1e3).getUTCDay();
    return wd === 0 || wd === 6;
  });
}
function tfState(mode, tf) {
  const info = mode === "utc" ? timeframe.info(tf) : null;
  return {
    mode,
    info,
    len: info?.isintraday ? timeframe.in_seconds(tf) * 1e3 : 0,
    prevDay: NaN,
    sessionStart: NaN,
    prevKey: NaN,
    start: NaN,
    tradingYear: NaN,
    tradingDays: -1,
    prevTradingDay: NaN,
    out: NaN,
    first: 0,
    groups: 0,
    hi: NaN,
    lo: NaN
  };
}
function opensPeriod(st, i, t, everyDay, ms) {
  if (st.mode === "chart")
    return true;
  const info = st.info;
  const day = Math.floor(t / DAY) * DAY;
  if (day !== st.prevDay)
    st.sessionStart = everyDay ? day : t;
  st.prevDay = day;
  if (info.isintraday) {
    st.start = st.len >= DAY ? st.sessionStart : st.sessionStart + Math.floor((t - st.sessionStart) / st.len) * st.len;
  } else if (info.isdaily && info.multiplier > 1 && !everyDay) {
    const year = new Date(day).getUTCFullYear();
    if (year !== st.tradingYear) {
      st.tradingYear = year;
      st.tradingDays = -1;
    }
    if (day !== st.prevTradingDay) {
      st.tradingDays++;
      st.prevTradingDay = day;
      if (st.tradingDays % info.multiplier === 0)
        st.start = t;
    }
  } else {
    const key = calendarPeriodStart(day, info);
    if (key !== st.prevKey)
      st.start = everyDay ? key : t;
    st.prevKey = key;
  }
  const out = ms ? st.start : Math.floor(st.start / 1e3);
  const opens = i === 0 || out !== st.out;
  st.out = out;
  return opens;
}
function addBar(st, i, opens, b) {
  if (opens) {
    st.first = i;
    st.groups++;
    st.hi = b.high;
    st.lo = b.low;
  } else {
    st.hi = Math.max(st.hi, b.high);
    st.lo = Math.min(st.lo, b.low);
  }
}
function replaces(a, b, lowest) {
  if (lowest)
    return a > b || a === b && !(Object.is(a, -0) && Object.is(b, 0));
  return a < b || a === b && !(Object.is(a, 0) && Object.is(b, -0));
}
function windowExtreme(done, cur, g, len, lowest) {
  if (g < len - 1)
    return NaN;
  const own = Number.isFinite(cur);
  const from = Math.max(0, done.length - (own ? len - 1 : len));
  let best = NaN;
  for (let k = from; k < done.length; k++) {
    const v = done[k];
    if (Number.isNaN(best) || replaces(best, v, lowest))
      best = v;
  }
  if (own && (Number.isNaN(best) || replaces(best, cur, lowest)))
    best = cur;
  return best;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const range2 = Math.trunc(cfg.range2);
  const bgRed = String(color.new(RED_HEX, 100));
  const bgGray = String(color.new(GRAY_HEX, 100));
  const maroon = V1("#800000");
  let inMs = false;
  let everyDay = false;
  const pt = (time, value, colour) => colour === void 0 ? { time, value } : { time, value, color: colour };
  function largeOutputs(plots, markers, bars, j, sell, buy, first, sellLast, buyLast) {
    const b = bars[j];
    const time = b.time;
    plots[10][j] = pt(time, sell, first && ne(sell, sellLast) ? "transparent" : RED);
    plots[11][j] = pt(time, buy, first && ne(buy, buyLast) ? "transparent" : GREEN);
    const hcon = ge(b.high, sell);
    const lcon = le(b.low, buy);
    if (hcon)
      markers.push({ time, position: "aboveBar", shape: "triangleDown", color: maroon });
    if (lcon)
      markers.push({ time, position: "belowBar", shape: "triangleUp", color: GREEN });
    plots[15][j] = pt(time, !cfg.zigzag2 ? NaN : hcon ? b.high : lcon ? b.low : NaN);
  }
  function smallOutputs(plots, bars, j, mHigh, mLow, first, mHighLast, mLowLast) {
    const time = bars[j].time;
    plots[12][j] = pt(time, mHigh, first && ne(mHigh, mHighLast) ? "transparent" : FUCHSIA);
    plots[13][j] = pt(time, mLow, first && ne(mLow, mLowLast) ? "transparent" : FUCHSIA);
  }
  return {
    // the chart timeframe from the bar gaps, the time unit of the first bar and the weekend bars of the set (the
    // start of the UTC days of the periods)
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}|${hasWeekendBars(bars)}`,
    // with the exchange calendar the bars of the channel timeframes come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      everyDay = hasWeekendBars(bars);
      const chartTf = chartTimeframe(bars, chart);
      const modeOf = (tf) => {
        if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf))
          return "chart";
        if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
          throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the bars do not carry that data.`);
        }
        periodStarts([], tf);
        return "utc";
      };
      taCore.wma([], cfg.length);
      taCore.wma([], cfg.atrlen);
      const smaHigh = new WindowSma(cfg.periods);
      const smaLow = new WindowSma(cfg.periods);
      const short = new WindowSma(3);
      const long = new WindowSma(13);
      let pre = null;
      let large = null;
      let small = null;
      if (hasCalendar(chart)) {
        const A = (s2) => s2.toArray().map((v) => v ?? NaN);
        const lg = timeframeBars(bars, cfg.lrgChannelTf, chart);
        const largeHigh = Series.fromArray(lg.htf, lg.htf.map((b) => b.high));
        const largeLow = Series.fromArray(lg.htf, lg.htf.map((b) => b.low));
        const sell = lg.toChart(A(ta.highest(largeHigh, cfg.range2)));
        const buy = lg.toChart(A(ta.lowest(largeLow, cfg.range2)));
        const sm = timeframeBars(bars, cfg.smlChannelTf, chart);
        pre = { sell, buy, mHigh: sm.toChart(sm.htf.map((b) => b.high)), mLow: sm.toChart(sm.htf.map((b) => b.low)) };
      } else {
        large = tfState(modeOf(cfg.lrgChannelTf), cfg.lrgChannelTf);
        taCore.highest([], cfg.range2);
        taCore.lowest([], cfg.range2);
        small = tfState(modeOf(cfg.smlChannelTf), cfg.smlChannelTf);
      }
      const rma = taStep.rma(cfg.zigzagLength);
      const lowest = new WindowExtreme(true, cfg.zigzagLength);
      const highest = new WindowExtreme(false, cfg.zigzagLength);
      const ma = taStep.wma();
      const tr = taStep.tr(false);
      const rangema = taStep.wma();
      const cross = taStep.cross();
      const s = {
        ma,
        tr,
        rangema,
        smaHigh,
        smaLow,
        short,
        long,
        cross,
        rma,
        lowest,
        highest,
        pre,
        hls: [],
        plots: Array.from({ length: 16 }, () => []),
        bgColors: [],
        markers: [],
        largeHighs: [],
        largeLows: [],
        steps: [ma, tr, rangema, smaHigh, smaLow, short, long, cross, rma, lowest, highest],
        vars: {
          large,
          small,
          sellCur: NaN,
          buyCur: NaN,
          sellLast: NaN,
          buyLast: NaN,
          mHighLast: NaN,
          mLowLast: NaN,
          prevRising: false
        },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers, s.largeHighs, s.largeLows];
      s.series = [s.hls, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const P = s.plots;
      const ma = s.ma.step(b.close, cfg.length);
      const rangema = s.rangema.step(s.tr.step(b.high, b.low, b.close), cfg.atrlen);
      P[0][i] = pt(time, ma + rangema * 2);
      P[1][i] = pt(time, ma + rangema * 3);
      P[2][i] = pt(time, ma - rangema * 2);
      P[3][i] = pt(time, ma - rangema * 3);
      const smaHigh = s.smaHigh.step(b.high);
      const smaLow = s.smaLow.step(b.low);
      const spread = smaHigh - smaLow;
      P[4][i] = pt(time, (smaHigh + 2.5 * spread + (smaLow - 2.5 * spread)) / 2);
      P[5][i] = pt(time, cfg.pc && truthy(smaHigh) ? smaHigh : NaN);
      P[6][i] = pt(time, cfg.pc && truthy(smaLow) ? smaLow : NaN);
      const short = s.short.step(b.close);
      const long = s.long.step(b.close);
      const crossed = s.cross.step(long, short);
      P[7][i] = pt(time, short);
      P[8][i] = pt(time, long);
      P[9][i] = pt(time, crossed ? long : NaN);
      s.bgColors.push({ time, color: ge(long, short) ? bgRed : bgGray });
      if (s.pre) {
        const { sell, buy, mHigh, mLow } = s.pre;
        const prev = (x) => i > 0 ? x[i - 1] : NaN;
        largeOutputs(P, s.markers, bars, i, sell[i], buy[i], true, prev(sell), prev(buy));
        smallOutputs(P, bars, i, mHigh[i], mLow[i], true, prev(mHigh), prev(mLow));
      } else {
        const t = inMs ? time : time * 1e3;
        const large = v.large;
        const opensLarge = opensPeriod(large, i, t, everyDay, inMs);
        if (opensLarge && i > 0) {
          for (let j = large.first; j < i; j++) {
            largeOutputs(P, s.markers, bars, j, v.sellCur, v.buyCur, j === large.first, v.sellLast, v.buyLast);
          }
          v.sellLast = v.sellCur;
          v.buyLast = v.buyCur;
          if (Number.isFinite(large.hi))
            s.largeHighs.push(large.hi);
          if (Number.isFinite(large.lo))
            s.largeLows.push(large.lo);
        }
        addBar(large, i, opensLarge, b);
        v.sellCur = windowExtreme(s.largeHighs, large.hi, large.groups - 1, range2, false);
        v.buyCur = windowExtreme(s.largeLows, large.lo, large.groups - 1, range2, true);
        const small = v.small;
        const opensSmall = opensPeriod(small, i, t, everyDay, inMs);
        if (opensSmall && i > 0) {
          for (let j = small.first; j < i; j++) {
            smallOutputs(P, bars, j, small.hi, small.lo, j === small.first, v.mHighLast, v.mLowLast);
          }
          v.mHighLast = small.hi;
          v.mLowLast = small.lo;
        }
        addBar(small, i, opensSmall, b);
      }
      const hls = s.rma.step((b.high + b.low) / 2);
      s.hls[i] = hls;
      const lowest = s.lowest.step(b.low);
      const highest = s.highest.step(b.high);
      const isRising = ge(hls, i > 0 ? s.hls[i - 1] : NaN);
      P[14][i] = pt(time, isRising && !v.prevRising ? lowest : !isRising && v.prevRising ? highest : NaN);
      v.prevRising = isRising;
    },
    copyVars: (v) => ({ ...v, large: v.large ? { ...v.large } : null, small: v.small ? { ...v.small } : null }),
    result(s, bars) {
      const n = bars.length;
      const P = s.plots.map((p) => p.slice());
      const markers = s.markers.slice();
      const v = s.vars;
      if (v.large && v.small && n > 0) {
        const large = v.large;
        for (let j = large.first; j < n; j++) {
          largeOutputs(P, markers, bars, j, v.sellCur, v.buyCur, j === large.first, v.sellLast, v.buyLast);
        }
        const small = v.small;
        for (let j = small.first; j < n; j++) {
          smallOutputs(P, bars, j, small.hi, small.lo, j === small.first, v.mHighLast, v.mLowLast);
        }
      }
      const plots = {};
      P.forEach((p, k) => {
        plots[`plot${k}`] = p;
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: fillConfig.map((f) => ({ plot1: f.plot1, plot2: f.plot2, options: { color: f.color, title: f.title } })),
        markers,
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
var VdubBinaryPro3V2 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, fillConfig };
export {
  VdubBinaryPro3V2,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};

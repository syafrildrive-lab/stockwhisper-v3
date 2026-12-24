import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vdub-trend-master-v-v1-v2-v3.ts
import {
  ta,
  taCore,
  taStep,
  Series,
  color,
  timeframe,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  m2P: 144,
  conversionPeriods: 34,
  basePeriods: 26,
  laggingSpan2Periods: 52,
  displacement: 26,
  extremeTimeFrame: "240",
  extremeTimeWindow: 2,
  disDaily: true,
  disWeekly: false,
  disMonthly: false,
  exponential: true,
  fastLen: 5,
  slowLen: 90,
  exponential_1: true,
  hLeft: 10,
  hRight: 10,
  showPtz: true,
  showChannel: true
};
var inputConfig = [
  { id: "m2P", type: "int", title: "MA2 Period:", defval: 144 },
  { id: "conversionPeriods", type: "int", title: "conversionPeriods", defval: 34, min: 1 },
  { id: "basePeriods", type: "int", title: "basePeriods", defval: 26, min: 1 },
  { id: "laggingSpan2Periods", type: "int", title: "laggingSpan2Periods", defval: 52, min: 1 },
  { id: "displacement", type: "int", title: "displacement", defval: 26, min: 1 },
  { id: "extremeTimeFrame", type: "string", title: "ExtremeTimeFrame", defval: "240" },
  { id: "extremeTimeWindow", type: "int", title: "ExtremeTimeWindow", defval: 2 },
  { id: "disDaily", type: "bool", title: "Show Daily High & Lows?", defval: true },
  { id: "disWeekly", type: "bool", title: "Show Weekly High & Lows?", defval: false },
  { id: "disMonthly", type: "bool", title: "Show Monthly High & Lows?", defval: false },
  { id: "exponential", type: "bool", title: "Exponential MA", defval: true },
  { id: "fastLen", type: "int", title: "Fast MA Length", defval: 5, min: 1 },
  { id: "slowLen", type: "int", title: "Slow MA Length", defval: 90, min: 1 },
  { id: "exponential_1", type: "bool", title: "exponential_1", defval: true },
  { id: "hLeft", type: "int", title: "h left", defval: 10 },
  { id: "hRight", type: "int", title: "h right", defval: 10 },
  { id: "showPtz", type: "bool", title: "Show PTZ", defval: true },
  { id: "showChannel", type: "bool", title: "Show channel", defval: true }
];
var V1 = (hex) => String(color.new(hex, 35));
var BLUE = V1("#0000FF");
var RED = V1("#FF0000");
var GREEN = V1("#008000");
var BLACK = V1("#000000");
var SILVER = V1("#C0C0C0");
var GRAY = V1("#808080");
var MMA_LENGTHS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90];
var mmaTitle = (len) => `MMA${String(len).padStart(2, "0")}`;
var plotConfig = [
  { id: "plot0", title: "MA2", color: BLUE, lineWidth: 1 },
  { id: "plot1", title: "Lead 1", color: BLUE, lineWidth: 1 },
  { id: "plot2", title: "Lead 2", color: BLUE, lineWidth: 1 },
  { id: "plot3", title: "Extreme High", color: RED, lineWidth: 1 },
  { id: "plot4", title: "Extreme Low", color: GREEN, lineWidth: 1 },
  { id: "plot5", title: "Daily High", color: BLACK, lineWidth: 1, style: "cross" },
  { id: "plot6", title: "Daily Low", color: BLACK, lineWidth: 1, style: "cross" },
  { id: "plot7", title: "Weekly High", color: SILVER, lineWidth: 1, style: "cross" },
  { id: "plot8", title: "Weekly Low", color: SILVER, lineWidth: 1, style: "cross" },
  { id: "plot9", title: "Monthly High", color: SILVER, lineWidth: 1, style: "cross" },
  { id: "plot10", title: "Monthly Low", color: SILVER, lineWidth: 1, style: "cross" },
  ...MMA_LENGTHS.map((len, k) => ({
    id: `plot${11 + k}`,
    title: mmaTitle(len),
    color: GRAY,
    lineWidth: len === 5 || len === 90 ? 3 : 1
  })),
  { id: "plot29", title: "Fast MA", color: SILVER, lineWidth: 1 },
  { id: "plot30", title: "Slow MA", color: SILVER, lineWidth: 1 },
  { id: "plot31", title: "Channel Low", color: SILVER, lineWidth: 1 },
  { id: "plot32", title: "Channel High", color: SILVER, lineWidth: 1 }
];
var metadata = {
  title: "vdub_Trend_Master_v",
  shortTitle: "vdub_Trend_Master_v",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var truthy = (v) => !isNaN(v) && v !== 0;
var arr = (s) => s.toArray().map((v) => v ?? NaN);
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`vdub_Trend_Master_v: the timeframe "${tf}" is lower than the chart timeframe "${chart}": the chart bars do not have that data`);
  }
  const exchange = securityBars(bars, tf, context);
  const { bars: htf, group } = exchange ? { bars: exchange.htf, group: exchange.group } : resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, [], true, false) };
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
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
    lo: NaN,
    prevHi: NaN,
    prevLo: NaN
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
    if (i > 0) {
      st.prevHi = st.hi;
      st.prevLo = st.lo;
    }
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
  const extLen = Math.trunc(cfg.extremeTimeWindow);
  const disp = cfg.displacement;
  const shifted = Number.isInteger(disp) && disp >= 0;
  const back = cfg.hRight + 1;
  let interval = 0;
  let inMs = false;
  let everyDay = false;
  const ma = (len, exp) => exp ? taStep.ema(len) : new WindowSma(len);
  return {
    // the bar interval (future times of the Lead plots), the chart timeframe from the bar gaps, the time unit of the
    // first bar and the weekend bars of the set (the start of the UTC days of the periods)
    key: (bars, chart) => `${barInterval(bars)}|${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}|${hasWeekendBars(bars)}`,
    // with the exchange calendar the bars of the other timeframes come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      interval = barInterval(bars);
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      everyDay = hasWeekendBars(bars);
      const chartTf = chartTimeframe(bars, chart);
      const modeOf = (tf) => {
        if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf))
          return "chart";
        if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
          throw new Error(`vdub_Trend_Master_v: the timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
        }
        periodStarts([], tf);
        return "utc";
      };
      const ma2 = new WindowSma(cfg.m2P);
      const donch = [cfg.conversionPeriods, cfg.basePeriods, cfg.laggingSpan2Periods].flatMap((len) => [
        new WindowExtreme(true, len),
        new WindowExtreme(false, len)
      ]);
      let pre = null;
      let ext = null;
      let daily = null;
      let weekly = null;
      let monthly = null;
      const anyDaily = cfg.disDaily || cfg.disWeekly || cfg.disMonthly;
      if (hasCalendar(chart)) {
        const e = timeframeBars(bars, cfg.extremeTimeFrame, chart);
        const teh = e.toChart(arr(ta.highest(new Series(e.htf, (b) => b.high), cfg.extremeTimeWindow)));
        const tel = e.toChart(arr(ta.lowest(new Series(e.htf, (b) => b.low), cfg.extremeTimeWindow)));
        const previous = (tf) => {
          const { htf, toChart } = timeframeBars(bars, tf, chart);
          return {
            high: toChart(htf.map((_b, g) => g > 0 ? htf[g - 1].high : NaN)),
            low: toChart(htf.map((_b, g) => g > 0 ? htf[g - 1].low : NaN))
          };
        };
        const n = bars.length;
        const none = { high: new Array(n).fill(NaN), low: new Array(n).fill(NaN) };
        pre = {
          teh,
          tel,
          daily: anyDaily ? previous("D") : none,
          weekly: cfg.disWeekly ? previous("W") : none,
          monthly: cfg.disMonthly ? previous("M") : none
        };
      } else {
        ext = tfState(modeOf(cfg.extremeTimeFrame), cfg.extremeTimeFrame);
        taCore.highest([], cfg.extremeTimeWindow);
        taCore.lowest([], cfg.extremeTimeWindow);
        daily = anyDaily ? tfState(modeOf("D"), "D") : null;
        weekly = cfg.disWeekly ? tfState(modeOf("W"), "W") : null;
        monthly = cfg.disMonthly ? tfState(modeOf("M"), "M") : null;
      }
      const mmas = MMA_LENGTHS.map((len) => ma(len, cfg.exponential));
      const ma100 = ma(100, cfg.exponential);
      const fast = ma(cfg.fastLen, cfg.exponential_1);
      const slow = ma(cfg.slowLen, cfg.exponential_1);
      const hLeftLow = new WindowExtreme(true, cfg.hLeft);
      const hLeftHigh = new WindowExtreme(false, cfg.hLeft);
      const zone = cfg.hLeft + cfg.hRight + 1;
      const fullLow = new WindowExtreme(true, zone);
      const fullHigh = new WindowExtreme(false, zone);
      const s = {
        ma2,
        donch,
        mmas,
        ma100,
        fast,
        slow,
        hLeftLow,
        hLeftHigh,
        fullLow,
        fullHigh,
        pre,
        lead1: [],
        lead2: [],
        mmaVals: MMA_LENGTHS.map(() => []),
        fastVals: [],
        slowVals: [],
        plots: Array.from({ length: 33 }, () => []),
        markers: [],
        extHighs: [],
        extLows: [],
        steps: [ma2, ...donch, ...mmas, ma100, fast, slow, hLeftLow, hLeftHigh, fullLow, fullHigh],
        vars: { ext, daily, weekly, monthly, tehCur: NaN, telCur: NaN, tehLast: NaN, telLast: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.extHighs, s.extLows];
      s.series = [s.lead1, s.lead2, ...s.mmaVals, s.fastVals, s.slowVals, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const P = s.plots;
      P[0][i] = { time, value: s.ma2.step(b.close) };
      const d = s.donch;
      const conversionLine = (d[0].step(b.low) + d[1].step(b.high)) / 2;
      const baseLine = (d[2].step(b.low) + d[3].step(b.high)) / 2;
      const leadLine2 = (d[4].step(b.low) + d[5].step(b.high)) / 2;
      s.lead1[i] = (conversionLine + baseLine) / 2;
      s.lead2[i] = leadLine2;
      if (shifted) {
        if (i - disp >= 0) {
          P[1][i - disp] = { time, value: s.lead1[i - disp] };
          P[2][i - disp] = { time, value: s.lead2[i - disp] };
        }
      } else {
        P[1][i] = { time: barTime(bars, i + disp, interval), value: s.lead1[i] };
        P[2][i] = { time: barTime(bars, i + disp, interval), value: s.lead2[i] };
      }
      const t = inMs ? time : time * 1e3;
      let dHigh;
      let dLow;
      let wHigh;
      let wLow;
      let mHigh;
      let mLow;
      if (s.pre) {
        const { teh, tel } = s.pre;
        P[3][i] = { time, value: teh[i], color: i > 0 && ne(teh[i], teh[i - 1]) ? "transparent" : RED };
        P[4][i] = { time, value: tel[i], color: i > 0 && ne(tel[i], tel[i - 1]) ? "transparent" : GREEN };
        dHigh = s.pre.daily.high[i];
        dLow = s.pre.daily.low[i];
        wHigh = s.pre.weekly.high[i];
        wLow = s.pre.weekly.low[i];
        mHigh = s.pre.monthly.high[i];
        mLow = s.pre.monthly.low[i];
      } else {
        const ext = v.ext;
        const opens = opensPeriod(ext, i, t, everyDay, inMs);
        if (opens && i > 0) {
          const teh = v.tehCur;
          const tel = v.telCur;
          for (let j2 = ext.first; j2 < i; j2++) {
            const first = j2 === ext.first;
            P[3][j2] = { time: bars[j2].time, value: teh, color: first && j2 > 0 && ne(teh, v.tehLast) ? "transparent" : RED };
            P[4][j2] = { time: bars[j2].time, value: tel, color: first && j2 > 0 && ne(tel, v.telLast) ? "transparent" : GREEN };
          }
          v.tehLast = teh;
          v.telLast = tel;
          if (Number.isFinite(ext.hi))
            s.extHighs.push(ext.hi);
          if (Number.isFinite(ext.lo))
            s.extLows.push(ext.lo);
        }
        addBar(ext, i, opens, b);
        v.tehCur = windowExtreme(s.extHighs, ext.hi, ext.groups - 1, extLen, false);
        v.telCur = windowExtreme(s.extLows, ext.lo, ext.groups - 1, extLen, true);
        const prevOf = (st) => {
          if (!st)
            return [NaN, NaN];
          addBar(st, i, opensPeriod(st, i, t, everyDay, inMs), b);
          return [st.prevHi, st.prevLo];
        };
        [dHigh, dLow] = prevOf(v.daily);
        [wHigh, wLow] = prevOf(v.weekly);
        [mHigh, mLow] = prevOf(v.monthly);
      }
      const shown = (on, cond, value) => on && truthy(cond) ? value : NaN;
      P[5][i] = { time, value: shown(cfg.disDaily, dHigh, dHigh) };
      P[6][i] = { time, value: shown(cfg.disDaily, dLow, dLow) };
      P[7][i] = { time, value: shown(cfg.disWeekly, wHigh, dHigh) };
      P[8][i] = { time, value: shown(cfg.disWeekly, wLow, dLow) };
      P[9][i] = { time, value: shown(cfg.disMonthly, mHigh, dHigh) };
      P[10][i] = { time, value: shown(cfg.disMonthly, mLow, dLow) };
      const vals = s.mmaVals;
      for (let k = 0; k < s.mmas.length; k++)
        vals[k][i] = s.mmas[k].step(b.close);
      const ma05 = vals[0][i];
      const ma100 = s.ma100.step(b.close);
      const above = gt(ma05, ma100);
      const below = lt(ma05, ma100);
      for (let k = 0; k < s.mmas.length; k++) {
        const m = vals[k];
        const ch = i > 0 ? m[i] - m[i - 1] : NaN;
        let col = GRAY;
        if (ge(ch, 0) && above)
          col = GRAY;
        else if (lt(ch, 0) && above)
          col = RED;
        else if (le(ch, 0) && below)
          col = RED;
        else if (ge(ch, 0) && below)
          col = SILVER;
        P[11 + k][i] = { time, value: m[i], color: col };
      }
      const fastMA = s.fast.step(b.close);
      const slowMA = s.slow.step(b.close);
      s.fastVals[i] = fastMA;
      s.slowVals[i] = slowMA;
      P[29][i] = { time, value: fastMA, color: i > 0 && gt(fastMA - s.fastVals[i - 1], 0) ? SILVER : RED };
      P[30][i] = { time, value: slowMA, color: i > 0 && gt(slowMA - s.slowVals[i - 1], 0) ? SILVER : RED };
      const hLeftLow = s.hLeftLow.step(b.low);
      const hLeftHigh = s.hLeftHigh.step(b.high);
      const fullLow = s.fullLow.step(b.low);
      const fullHigh = s.fullHigh.step(b.high);
      P[31][i] = { time, value: cfg.showChannel ? hLeftLow : 0 };
      P[32][i] = { time, value: cfg.showChannel ? hLeftHigh : 0 };
      const j = i - back;
      if (j >= 0) {
        if (ge(bars[j].high, fullHigh)) {
          s.markers.push({ time: bars[j].time, position: "aboveBar", shape: "circle", char: "\u2605", color: RED, text: "Sell" });
        }
        if (le(bars[j].low, fullLow)) {
          s.markers.push({ time: bars[j].time, position: "belowBar", shape: "circle", char: "\u2605", color: GREEN, text: "Buy" });
        }
      }
    },
    copyVars: (v) => {
      const copy = (st) => st ? { ...st } : null;
      return { ...v, ext: copy(v.ext), daily: copy(v.daily), weekly: copy(v.weekly), monthly: copy(v.monthly) };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      if (shifted) {
        for (let i = Math.max(0, n - disp); i < n; i++) {
          plots.plot1[i] = { time: barTime(bars, i + disp, interval), value: s.lead1[i] };
          plots.plot2[i] = { time: barTime(bars, i + disp, interval), value: s.lead2[i] };
        }
      }
      const v = s.vars;
      const ext = v.ext;
      if (ext && n > 0) {
        for (let j = ext.first; j < n; j++) {
          const first = j === ext.first;
          plots.plot3[j] = { time: bars[j].time, value: v.tehCur, color: first && j > 0 && ne(v.tehCur, v.tehLast) ? "transparent" : RED };
          plots.plot4[j] = { time: bars[j].time, value: v.telCur, color: first && j > 0 && ne(v.telCur, v.telLast) ? "transparent" : GREEN };
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        markers: s.markers.slice(),
        fills: [
          // fill(p1, p2, color = black, transp = 90)
          { plot1: "plot1", plot2: "plot2", options: { color: String(color.new("#000000", 90)) } },
          // fill(p5, p6, color = silver, transp = 75)
          { plot1: "plot29", plot2: "plot30", options: { color: String(color.new("#C0C0C0", 75)) } }
        ]
      };
    }
  };
}
var VdubTrendMasterV = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VdubTrendMasterV,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

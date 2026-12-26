import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sessions-on-chart.ts
import {
  color,
  periodTime
} from "oakscriptjs";
var defaultInputs = {
  bgColor: false,
  res: "D",
  london: "0300-1200:1234567",
  ny: "0800-1700:1234567",
  tokyo: "2000-0400:1234567",
  sydney: "1700-0200:1234567",
  London: true,
  NY: true,
  Tokyo: true,
  Sydney: false
};
var inputConfig = [
  { id: "bgColor", type: "bool", title: "Activate High/Low View", defval: false },
  { id: "res", type: "timeframe", title: "Resolution", defval: "D", options: ["D", "W", "M"] },
  { id: "london", type: "session", title: "London Session", defval: "0300-1200:1234567" },
  { id: "ny", type: "session", title: "New York Session", defval: "0800-1700:1234567" },
  { id: "tokyo", type: "session", title: "Tokyo Session", defval: "2000-0400:1234567" },
  { id: "sydney", type: "session", title: "Sydney Session", defval: "1700-0200:1234567" },
  { id: "London", type: "bool", title: "London Session", defval: true },
  { id: "NY", type: "bool", title: "New York Session", defval: true },
  { id: "Tokyo", type: "bool", title: "Tokyo Session", defval: true },
  { id: "Sydney", type: "bool", title: "Sydney Session", defval: false }
];
var INVISIBLE = String(color.new("#000000", 100));
var plotConfig = [
  { id: "plot0", title: "London Low", color: INVISIBLE, lineWidth: 1 },
  { id: "plot1", title: "London High", color: INVISIBLE, lineWidth: 1 },
  { id: "plot2", title: "New York Low", color: INVISIBLE, lineWidth: 1 },
  { id: "plot3", title: "New York High", color: INVISIBLE, lineWidth: 1 },
  { id: "plot4", title: "Tokyo Low", color: INVISIBLE, lineWidth: 1 },
  { id: "plot5", title: "Tokyo High", color: INVISIBLE, lineWidth: 1 },
  { id: "plot6", title: "Sydney Low", color: INVISIBLE, lineWidth: 1 },
  { id: "plot7", title: "Sydney High", color: INVISIBLE, lineWidth: 1 }
];
var metadata = {
  title: "Sessions",
  shortTitle: "Sessions",
  overlay: true
};
var TIMEZONE = "America/New_York";
var LONDON_COLOR = String(color.new("#4CAF50", 90));
var NY_COLOR = String(color.new("#FF5252", 90));
var ASIA_COLOR = String(color.new("#FFEB3B", 90));
var SYDNEY_COLOR = String(color.new("#2962FF", 90));
function sessionTime(session, tf, chartTf) {
  const ctx = { timeframe: chartTf, timezone: TIMEZONE, session, timeUnit: "ms" };
  return (tMs) => periodTime(tMs, tf, ctx, session, TIMEZONE);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const res = cfg.res.replace(/^1/, "");
  let sessions = [];
  let inMs = false;
  return {
    // the chart timeframe comes from the bar gaps, the time unit from the first bar
    key: (bars) => `${chartTimeframe(bars) || "1D"}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars) {
      inMs = bars.length > 0 && bars[0].time >= 1e12;
      const chartTf = chartTimeframe(bars) || "1D";
      sessions = [
        { hours: cfg.london, show: cfg.London, col: LONDON_COLOR },
        { hours: cfg.ny, show: cfg.NY, col: NY_COLOR },
        { hours: cfg.tokyo, show: cfg.Tokyo, col: ASIA_COLOR },
        { hours: cfg.sydney, show: cfg.Sydney, col: SYDNEY_COLOR }
      ].map((s2) => ({
        show: s2.show,
        col: s2.col,
        // is_session(): time(timeframe.period, sess, "America/New_York"); is_newbar(): time(res, sess, ...)
        sessionT: sessionTime(s2.hours, chartTf, chartTf),
        periodT: sessionTime(s2.hours, res, chartTf)
      }));
      const s = {
        plots: Array.from({ length: 8 }, () => []),
        fill: sessions.map(() => []),
        bgColors: [],
        steps: [],
        vars: { prevT: [NaN, NaN, NaN, NaN], low: [NaN, NaN, NaN, NaN], high: [NaN, NaN, NaN, NaN] },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [...s.plots, ...s.fill];
      return s;
    },
    bar(s, i, bars) {
      const { time, high, low } = bars[i];
      const tMs = inMs ? time : time * 1e3;
      const { prevT, low: lows, high: highs } = s.vars;
      sessions.forEach((ss, k) => {
        const inSession = !Number.isNaN(ss.sessionT(tMs));
        const t = ss.periodT(tMs);
        const newBar = Number.isNaN(prevT[k]) && !Number.isNaN(t) || prevT[k] < t;
        prevT[k] = t;
        if (inSession) {
          lows[k] = newBar ? low : Math.min(lows[k], low);
          highs[k] = newBar ? high : Math.max(highs[k], high);
        } else {
          lows[k] = NaN;
          highs[k] = NaN;
        }
        s.plots[2 * k][i] = { time, value: lows[k] };
        s.plots[2 * k + 1][i] = { time, value: highs[k] };
        const on = inSession && ss.show;
        s.fill[k][i] = on && cfg.bgColor ? ss.col : "transparent";
        if (on && !cfg.bgColor)
          s.bgColors.push({ time, color: ss.col });
      });
    },
    copyVars: (v) => ({ prevT: v.prevT.slice(), low: v.low.slice(), high: v.high.slice() }),
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills: s.fill.map((f, k) => ({ plot1: `plot${2 * k}`, plot2: `plot${2 * k + 1}`, colors: f.slice() })),
        bgColors: s.bgColors.slice()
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
var SessionsOnChart = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SessionsOnChart,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ict-sessions.ts
import {
  color,
  timeframe,
  mapToChart,
  barInterval,
  time as pineTime
} from "oakscriptjs";
var defaultInputs = {
  shl: true,
  londonkz: "0100-0500",
  newyorkkz: "0700-1000",
  asiakz: "2015-0000",
  londonckz: "1000-1200",
  boxheight: 2,
  fillcheck: true
};
var inputConfig = [
  { id: "shl", type: "bool", title: "Show High / Low", defval: true },
  { id: "londonkz", type: "session", title: "KillZone London Open", defval: "0100-0500" },
  { id: "newyorkkz", type: "session", title: "KillZone NY Open", defval: "0700-1000" },
  { id: "asiakz", type: "session", title: "KillZone Asian Range", defval: "2015-0000" },
  { id: "londonckz", type: "session", title: "KillZone London Close", defval: "1000-1200" },
  { id: "boxheight", type: "float", title: "Box Height", defval: 2 },
  { id: "fillcheck", type: "bool", title: "Fill Middle", defval: true }
];
var GRAY = String(color.new("#808080", 35));
var SESSIONS = [
  { input: "londonkz", titles: ["London Killzone High", "London KillzoneLow", "London Killzone High", "London Killzone Low"] },
  { input: "newyorkkz", titles: ["New York Killzone High", "New York Killzone Low", "New York Killzone High", "New York Killzone Low"] },
  { input: "asiakz", titles: ["Asia Zone High", "Asia Zone Low", "Asia Zone High", "Asia Zone Low"] },
  { input: "londonckz", titles: ["London Close High", "London Close Low", "London Close High", "London Close Low"] }
];
var plotConfig = [
  { id: "plot0", title: "Daily High", color: GRAY, lineWidth: 2, style: "circles" },
  { id: "plot1", title: "Daily Low", color: GRAY, lineWidth: 2, style: "circles" },
  // color = na: the session lines are not drawn, only their fills
  ...SESSIONS.flatMap((s, g) => s.titles.map((title, k) => ({
    id: `plot${2 + g * 4 + k}`,
    title,
    color: "transparent",
    lineWidth: 2,
    style: "linebr"
  })))
];
var FILL_TITLES = [
  ["London High Box", "London Fill Middle", "London Low Box"],
  ["New York High Box", "NewYork Fill Middle", "New York Low Box"],
  ["Asia High Box", "Asia Fill Middle", "Asia Low Box"],
  ["London Close High Box", "London Close Fill Middle", "London Close Low Box"]
];
var YELLOW = "#E1BC29";
var GREEN = "#3BB273";
var WHITE = "#FFFFFF";
function fillColors(fillcheck) {
  return SESSIONS.map((_s, g) => {
    const box = g === 0 ? YELLOW : GREEN;
    const middle = fillcheck ? box : WHITE;
    return [String(color.new(box, 25)), String(color.new(middle, g === 0 ? 75 : 85)), String(color.new(box, 25))];
  });
}
var fillPairs = (g) => {
  const p = (k) => `plot${2 + g * 4 + k}`;
  return g === 0 ? [[p(1), p(0)], [p(1), p(2)], [p(2), p(3)]] : [[p(0), p(1)], [p(1), p(2)], [p(2), p(3)]];
};
var fillConfig = fillColors(true).flatMap((cols, g) => fillPairs(g).map(([plot1, plot2], k) => ({
  id: `fill${g * 3 + k}`,
  plot1,
  plot2,
  color: cols[k],
  palette: [cols[k]],
  title: FILL_TITLES[g][k]
})));
var metadata = {
  title: "ICT Killzone",
  shortTitle: "ICT Killzone",
  overlay: true
};
var DAY_MS = 864e5;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sessions = SESSIONS.map((s) => {
    const raw = String(cfg[s.input]).trim();
    return raw.includes(":") ? raw : `${raw}:23456`;
  });
  const cols = fillColors(cfg.fillcheck);
  const truthy = (x) => !Number.isNaN(x) && x !== 0;
  let tz = "Etc/UTC";
  const write = (plots, s, j, time, ph, pl) => {
    plots[0][j] = { time, value: cfg.shl && truthy(ph) ? ph : NaN };
    plots[1][j] = { time, value: cfg.shl && truthy(pl) ? pl : NaN };
    const high2 = ph + (ph - pl) * 0.01 * cfg.boxheight;
    const low2 = pl - (ph - pl) * 0.01 * cfg.boxheight;
    const okH = truthy(ph);
    const okL = truthy(pl);
    for (let g = 0; g < 4; g++) {
      const inS = s.inSession[g][j];
      const o = 2 + g * 4;
      plots[o][j] = { time, value: okH && inS ? high2 : NaN };
      plots[o + 1][j] = { time, value: okH && inS ? ph : NaN };
      plots[o + 2][j] = { time, value: okL && inS ? pl : NaN };
      plots[o + 3][j] = { time, value: okL && inS ? low2 : NaN };
    }
  };
  return {
    // the chart timeframe and the bar interval come from the bar gaps, the time unit from the first bar
    key: (bars, chart) => {
      const n = bars.length;
      const ms = chart?.timeUnit === "ms" || chart?.timeUnit === void 0 && n > 0 && bars[0].time >= 1e12;
      return `${chartTimeframe(bars, chart)}|${n > 1 ? barInterval(bars) : ""}|${ms}|${n > 0 && bars[0].time >= 1e12}`;
    },
    // with the exchange calendar the daily periods come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      const n = bars.length;
      tz = timezoneOf(chart);
      const ms = chart?.timeUnit === "ms" || chart?.timeUnit === void 0 && n > 0 && bars[0].time >= 1e12;
      let mode = "direct";
      let pre = null;
      if (n > 0) {
        const chartTf = chartTimeframe(bars, chart);
        const day = timeframe.in_seconds("D");
        if (chartTf === "" || timeframe.in_seconds(chartTf) === day) {
          mode = "direct";
        } else if (timeframe.in_seconds(chartTf) > day) {
          throw new Error(`ICT Sessions: the daily high and low need daily bars, and the chart timeframe "${chartTf}" is above one day.`);
        } else if (hasCalendar(chart)) {
          mode = "pre";
          const { htf, group } = higherTimeframeBars(bars, "D", chart);
          pre = {
            ph: mapToChart(htf.map((b) => b.high), group, [], true, false),
            pl: mapToChart(htf.map((b) => b.low), group, [], true, false)
          };
        } else {
          mode = "utc";
        }
      }
      const s = {
        mode,
        pre,
        inMs: ms,
        utcMs: n > 0 && bars[0].time >= 1e12,
        barMs: n > 1 ? barInterval(bars) * (ms ? 1 : 1e3) : void 0,
        inSession: SESSIONS.map(() => []),
        plots: Array.from({ length: 18 }, () => []),
        steps: [],
        vars: { day: NaN, dayStart: 0, dayHigh: NaN, dayLow: NaN },
        lists: [],
        series: []
      };
      s.series = [...s.inSession, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = s.inMs ? b.time : b.time * 1e3;
      for (let g = 0; g < 4; g++)
        s.inSession[g][i] = pineTime.inSession(t, sessions[g], tz, s.barMs);
      if (s.mode === "direct") {
        write(s.plots, s, i, b.time, b.high, b.low);
      } else if (s.mode === "pre") {
        write(s.plots, s, i, b.time, s.pre.ph[i] ?? NaN, s.pre.pl[i] ?? NaN);
      } else {
        const v = s.vars;
        const day = Math.floor((s.utcMs ? b.time : b.time * 1e3) / DAY_MS);
        if (i === 0 || day !== v.day) {
          for (let j = v.dayStart; j < i; j++)
            write(s.plots, s, j, bars[j].time, v.dayHigh, v.dayLow);
          v.day = day;
          v.dayStart = i;
          v.dayHigh = b.high;
          v.dayLow = b.low;
        } else {
          v.dayHigh = Math.max(v.dayHigh, b.high);
          v.dayLow = Math.min(v.dayLow, b.low);
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      const out = s.plots.map((p) => p.slice());
      if (s.mode === "utc" && n > 0) {
        const v = s.vars;
        for (let j = v.dayStart; j < n; j++)
          write(out, s, j, bars[j].time, v.dayHigh, v.dayLow);
      }
      const plots = {};
      out.forEach((p, k) => {
        plots[`plot${k}`] = p;
      });
      const fills = SESSIONS.flatMap((_s, g) => fillPairs(g).map(([plot1, plot2], k) => ({
        id: `fill${g * 3 + k}`,
        plot1,
        plot2,
        options: { title: FILL_TITLES[g][k] },
        colors: new Array(n).fill(cols[g][k])
      })));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        fills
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
var IctSessions = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, fillConfig };
export {
  IctSessions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};

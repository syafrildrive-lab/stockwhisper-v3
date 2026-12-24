import {
  chartTimeframe,
  hasCalendar,
  periodStarts
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-profile.ts
import { compare, math, timeframe } from "oakscriptjs";
var defaultInputs = {
  timeframe: "Auto",
  percent: 70,
  showPocLine: true,
  keepOldMp: true,
  showWhat: "Show All Channels",
  lineWidth: 2,
  sizingRate: 100,
  pocColor: "#FFEB3B",
  vahColor: "#2196F3",
  nonVaColor: "#787B86"
};
var inputConfig = [
  {
    id: "timeframe",
    type: "string",
    title: "Higher Time Frame",
    defval: "Auto",
    options: ["Auto", "1", "5", "10", "15", "30", "60", "120", "180", "240", "360", "480", "720", "D", "W", "2W", "M", "3M", "6M", "12M"]
  },
  { id: "percent", type: "float", title: "Percent for Value Area %", defval: 70, min: 1, max: 100 },
  { id: "showPocLine", type: "bool", title: "Show POC Line", defval: true },
  { id: "keepOldMp", type: "bool", title: "Keep Old MPs", defval: true },
  {
    id: "showWhat",
    type: "string",
    title: "Show",
    defval: "Show All Channels",
    options: ["Don't Show Value Area", "Show Value Area High", "Show All Channels"]
  },
  { id: "lineWidth", type: "int", title: "Line Width", defval: 2, min: 1, max: 4 },
  { id: "sizingRate", type: "float", title: "Sizing Rate %", defval: 100, min: 10, max: 500 },
  { id: "pocColor", type: "color", title: "POC Line Color", defval: "#FFEB3B" },
  { id: "vahColor", type: "color", title: "Value Area Color", defval: "#2196F3" },
  { id: "nonVaColor", type: "color", title: "Non-Value Area Color", defval: "#787B86" }
];
var plotConfig = [];
var metadata = {
  title: "Market Profile",
  shortTitle: "MP/TPO",
  overlay: true
};
var MAX_LINES = 500;
function pineRange(a, b) {
  const out = [];
  if (a <= b)
    for (let i = a; i <= b; i++)
      out.push(i);
  else
    for (let i = a; i >= b; i--)
      out.push(i);
  return out;
}
function autoTimeframe(period) {
  switch (period) {
    case "1":
      return "120";
    case "2":
      return "180";
    case "3":
      return "240";
    case "5":
      return "D";
    case "10":
    case "15":
    case "30":
    case "45":
    case "60":
      return "W";
    case "120":
    case "180":
    case "240":
      return "M";
    case "D":
    case "W":
      return "12M";
    default:
      return "D";
  }
}
var DAY = 864e5;
var WEEK = 7 * DAY;
function calendarPeriodStart(day, info) {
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
function tradesEveryDay(bars) {
  const ms = bars.length > 0 && bars[0].time >= 1e12;
  for (const b of bars) {
    const wd = ((Math.floor((ms ? b.time : b.time * 1e3) / DAY) + 4) % 7 + 7) % 7;
    if (wd === 0 || wd === 6)
      return true;
  }
  return false;
}
function copyMpVars(v) {
  const copies = /* @__PURE__ */ new Map();
  const copy = (l) => {
    let c = copies.get(l);
    if (!c) {
      c = { ...l };
      copies.set(l, c);
    }
    return c;
  };
  return { ...v, period: { ...v.period }, live: v.live.map(copy), allLines: v.allLines.map(copy) };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const percent = cfg.percent / 100;
  const srate = cfg.sizingRate / 100;
  let tf = "";
  let inMs = false;
  let everyDay = false;
  let info = null;
  let periodLen = 0;
  let pre = null;
  const periodStart = (p, time) => {
    if (!info) {
      info = timeframe.info(tf);
      if (info.isticks)
        throw new RangeError(`Unsupported timeframe "${tf}"`);
      periodLen = info.isintraday ? timeframe.in_seconds(tf) * 1e3 : 0;
    }
    const t = inMs ? time : time * 1e3;
    const day = Math.floor(t / DAY) * DAY;
    if (day !== p.prevDay)
      p.sessionStart = everyDay ? day : t;
    p.prevDay = day;
    if (info.isintraday) {
      p.start = periodLen >= DAY ? p.sessionStart : p.sessionStart + Math.floor((t - p.sessionStart) / periodLen) * periodLen;
    } else if (info.isdaily && info.multiplier > 1 && !everyDay) {
      const year = new Date(day).getUTCFullYear();
      if (year !== p.tradingYear) {
        p.tradingYear = year;
        p.tradingDays = -1;
      }
      if (day !== p.prevTradingDay) {
        p.tradingDays++;
        p.prevTradingDay = day;
        if (p.tradingDays % info.multiplier === 0)
          p.start = t;
      }
    } else {
      const key = calendarPeriodStart(day, info);
      if (key !== p.prevKey)
        p.start = everyDay ? key : t;
      p.prevKey = key;
    }
    return inMs ? p.start : Math.floor(p.start / 1e3);
  };
  const H = (bars, i) => i >= 0 ? bars[i].high : NaN;
  const L = (bars, i) => i >= 0 ? bars[i].low : NaN;
  const pmax = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.max(a, b);
  const pmin = (a, b) => Number.isNaN(a) || Number.isNaN(b) ? NaN : Math.min(a, b);
  const included = (t1, t2, t3, t4) => compare.ge(t3, t1) && compare.le(t3, t2) || compare.ge(t4, t1) && compare.le(t4, t2) || compare.le(t3, t1) && compare.ge(t4, t2);
  return {
    // the chart timeframe comes from the bar gaps, the time unit from the first bar, the trading days from the
    // weekend bars
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}|${hasCalendar(chart) || tradesEveryDay(bars)}`,
    // with the exchange calendar the periods come from the calendar of the whole bar set
    fullRunReason: (chart) => hasCalendar(chart) ? "exchange calendar periods" : null,
    init(bars, chart) {
      const n = bars.length;
      const period = chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1");
      tf = cfg.timeframe === "Auto" ? autoTimeframe(period) : cfg.timeframe;
      inMs = n > 0 && bars[0].time >= 1e12;
      everyDay = tradesEveryDay(bars);
      info = null;
      pre = hasCalendar(chart) && n > 0 ? periodStarts(bars, tf, chart) : null;
      const s = {
        inPoc: [],
        abovePoc: [],
        belowPoc: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: {
          period: { prevDay: NaN, sessionStart: NaN, prevKey: NaN, start: NaN, tradingYear: NaN, tradingDays: -1, prevTradingDay: NaN },
          prevStart: NaN,
          highestHtf: NaN,
          lowestHtf: NaN,
          highest: NaN,
          lowest: NaN,
          barnum: 0,
          len: 0,
          glPocLoc: 0,
          live: [],
          allLines: []
        },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.inPoc, s.abovePoc, s.belowPoc, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const bar = bars[i];
      if (i === 0) {
        v.highest = bar.high;
        v.lowest = bar.low;
      }
      const newLine = (x1, y1, x2, y2, color, extend = "none") => {
        const l = { x1, y1, x2, y2, color, extend, deleted: false };
        v.live.push(l);
        if (v.live.length > MAX_LINES + 5) {
          for (const old of v.live.splice(0, v.live.length - MAX_LINES))
            old.deleted = true;
        }
        return l;
      };
      const alertsOfBar = () => {
        const channel2 = (v.highest - v.lowest) / 20;
        const base2 = (x) => v.lowest + (x - 1) * channel2;
        const c = bar.close;
        const inPoc = compare.ge(c, base2(v.glPocLoc)) && compare.le(c, base2(v.glPocLoc + 1));
        const abovePoc = compare.gt(c, base2(v.glPocLoc + 1));
        const belowPoc = compare.le(c, base2(v.glPocLoc));
        s.inPoc[i] = inPoc;
        s.abovePoc[i] = abovePoc;
        s.belowPoc[i] = belowPoc;
        const flags = [
          inPoc,
          i > 0 && (s.inPoc[i - 1] || s.belowPoc[i - 1]) && abovePoc,
          i > 0 && (s.inPoc[i - 1] || s.abovePoc[i - 1]) && belowPoc
        ];
        for (let k = 0; k < 3; k++) {
          s.flags[k][i] = flags[k];
          if (flags[k])
            s.times[k].push(bar.time);
        }
      };
      const start = pre ? pre[i] : periodStart(v.period, bar.time);
      const newbar = i > 0 && start !== v.prevStart;
      v.prevStart = start;
      const prevHighestHtf = v.highestHtf;
      const prevLowestHtf = v.lowestHtf;
      const prevBarnum = v.barnum;
      if (newbar) {
        v.highestHtf = bar.high;
        v.lowestHtf = bar.low;
        v.barnum = 0;
      } else {
        v.highestHtf = pmax(v.highestHtf, bar.high);
        v.lowestHtf = pmin(v.lowestHtf, bar.low);
        v.barnum += 1;
      }
      if (!newbar) {
        alertsOfBar();
        return;
      }
      v.highest = prevHighestHtf;
      v.lowest = prevLowestHtf;
      v.len = prevBarnum;
      const { highest, lowest, len } = v;
      const channel = (highest - lowest) / 20;
      const base = (x) => lowest + (x - 1) * channel;
      const ch = new Array(22).fill(0);
      for (let x = 1; x <= 20; x++) {
        const lower = lowest + (x - 1) * channel;
        const upper = lowest + x * channel;
        let ret = 0;
        for (const k of pineRange(1, len))
          if (included(lower, upper, L(bars, i - k), H(bars, i - k)))
            ret += 1;
        ch[x] = ret;
      }
      let total = 0;
      let pocLoc = 0;
      let pocVal = 0;
      for (let x = 1; x <= 20; x++) {
        total += ch[x];
        if (ch[x] >= pocVal) {
          pocVal = ch[x];
          pocLoc = x;
        }
      }
      v.glPocLoc = pocLoc;
      let vaVal = pocVal;
      let vahind = pocLoc;
      let valind = pocLoc;
      for (let x = 1; x <= 20; x++) {
        if (compare.ge(vaVal, total * percent))
          break;
        const upval = ch[vahind + 1];
        const downval = ch[valind - 1];
        const chval = Math.max(upval, downval);
        if (chval === 0)
          break;
        if (upval >= downval)
          vahind += 1;
        else
          valind -= 1;
        vaVal += chval;
      }
      if (cfg.keepOldMp && v.allLines.length > 0) {
        const lastLine = v.allLines[v.allLines.length - 1];
        if (!lastLine.deleted) {
          lastLine.x2 = i - 1;
          lastLine.extend = "none";
        }
        v.allLines = [];
      }
      if (!cfg.keepOldMp) {
        for (const l of v.allLines)
          l.deleted = true;
        v.live = v.live.filter((l) => !l.deleted);
        v.allLines = [];
      }
      const allLines = v.allLines;
      const lineColor = (isVa) => isVa ? cfg.vahColor : cfg.nonVaColor;
      const inVa = (x) => x >= valind && x <= vahind;
      const drawMp = (y, chval, isVa) => newLine(i, y, i + math.round(srate * chval), y, lineColor(isVa));
      const drawMpd = (y1, y2, chval, isVa) => {
        const x = i + math.round(srate * chval);
        return newLine(x, y1, x, y2, lineColor(isVa));
      };
      if (cfg.showWhat === "Show Value Area High" || cfg.showWhat === "Show All Channels") {
        const str = cfg.showWhat === "Show All Channels" ? 1 : valind;
        const end = cfg.showWhat === "Show All Channels" ? 20 : vahind;
        for (const x of pineRange(str, end)) {
          let isVa = inVa(x);
          const lwdhm = Math.trunc(ch[x]);
          let lwdh = lwdhm;
          if (x > str) {
            const mytmp = Math.trunc(ch[x - 1]);
            if (mytmp > lwdh) {
              lwdh = mytmp;
              isVa = inVa(x - 1);
            }
          }
          allLines.push(drawMp(base(x), lwdh, isVa));
          allLines.push(drawMpd(base(x), base(x + 1), lwdhm, inVa(x)));
        }
        allLines.push(drawMp(base(end + 1), Math.trunc(ch[end]), inVa(end)));
      }
      if (cfg.showPocLine) {
        const midpoc = (lowest + (pocLoc - 1) * channel + lowest + pocLoc * channel) / 2;
        allLines.push(newLine(i, midpoc, i + 1, midpoc, cfg.pocColor, "right"));
      }
      alertsOfBar();
    },
    copyVars: copyMpVars,
    result(s, bars) {
      const n = bars.length;
      const interval = barInterval(bars);
      const time = (x) => barTime(bars, x, interval);
      const lines = s.vars.live.filter((l) => !Number.isNaN(l.y1) && !Number.isNaN(l.y2) && !Number.isNaN(l.x1) && !Number.isNaN(l.x2)).map((l) => ({
        time1: time(l.x1),
        price1: l.y1,
        time2: time(l.x2),
        price2: l.y2,
        color: l.color,
        width: cfg.lineWidth,
        ...l.extend === "right" ? { extend: "right" } : {}
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines,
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
  { id: "alert0", title: "Price in POC", message: "Price in POC" },
  { id: "alert1", title: "Price went above POC", message: "Price went above POC" },
  { id: "alert2", title: "Price went below POC", message: "Price went below POC" }
];
var MarketProfile = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  MarketProfile,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  backgroundColorOf,
  foregroundColorOf,
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ict-macros.ts
import { ta, str, color, timeframe, Series } from "oakscriptjs";
var MACROS = [
  { key: "m02", hour: 7, minute: 33, text: "02:33 AM - 03:00", london: true, title: "02:33 AM 03:00", group: "London 02:33 AM 03:00 Macro", on: false },
  { key: "m04", hour: 9, minute: 3, text: "04:03 AM - 04:30", london: true, title: "04:03 AM 04:30", group: "London 04:03 AM 04:30 Macro", on: false },
  { key: "m08", hour: 8, minute: 50, text: "08:50 AM - 09:10", london: false, title: "08:50 AM 09:10", group: "New York 08:50 AM 09:10 Macro", on: false },
  { key: "m09", hour: 9, minute: 50, text: "09:50 AM - 10:10", london: false, title: "09:50 AM 10:10", group: "New York 09:50 AM 10:10 Macro", on: true },
  { key: "m10", hour: 10, minute: 50, text: "10:50 AM - 11:10", london: false, title: "10:50 AM 11:10", group: "New York 10:50 AM 11:10 Macro", on: true },
  { key: "m11", hour: 11, minute: 50, text: "11:50 AM - 12:10", london: false, title: "11:50 AM 12:10", group: "New York 11:50 AM 12:10 Launch Macro", on: false },
  { key: "m13", hour: 13, minute: 10, text: "01:10 PM - 01:40", london: false, title: "13:10 PM 13:40", group: "New York 13:10 PM 13:40 Macro", on: true },
  { key: "m15", hour: 15, minute: 15, text: "03:15 PM - 03:45", london: false, title: "15:15 PM 15:45", group: "New York 15:15 PM 15:45 Macro", on: true }
];
var macroDefaults = Object.fromEntries(MACROS.flatMap((m) => [
  [m.key, m.on],
  [`${m.key}Top`, true],
  [`${m.key}Mid`, true],
  [`${m.key}Bot`, true],
  [`${m.key}Ext`, true]
]));
var defaultInputs = {
  lnSummerTime: true,
  nySummerTime: true,
  ...macroDefaults,
  pLen: 13,
  pLoc: "Body",
  aColor: "#787B86",
  mColor: "#FF5252",
  eColor: "#2962FF",
  mcText: "Small",
  mcAlert: true,
  mcAlertM: 30
};
var macroConfig = (m) => [
  { id: m.key, type: "bool", title: m.title, defval: m.on, group: m.group },
  { id: `${m.key}Top`, type: "bool", title: "Top Line", defval: true, group: m.group },
  { id: `${m.key}Mid`, type: "bool", title: "Mid Line", defval: true, group: m.group },
  { id: `${m.key}Bot`, type: "bool", title: "Bottom Line", defval: true, group: m.group },
  { id: `${m.key}Ext`, type: "bool", title: "Extending Lines", defval: true, group: m.group }
];
var inputConfig = [
  { id: "lnSummerTime", type: "bool", title: "London Daylight Saving Time (DST)", defval: true, group: "London Time Settings" },
  ...MACROS.slice(0, 2).flatMap(macroConfig),
  { id: "nySummerTime", type: "bool", title: "New York Daylight Saving Time (DST)", defval: true, group: "New York Time Settings" },
  ...MACROS.slice(2).flatMap(macroConfig),
  { id: "pLen", type: "int", title: "Length", defval: 13, min: 5, max: 20, group: "Macro Classification" },
  { id: "pLoc", type: "string", title: "Swing Area", defval: "Body", options: ["Wick", "Body"], group: "Macro Classification" },
  { id: "aColor", type: "color", title: "Accumulation", defval: "#787B86", group: "Macro Classification" },
  { id: "mColor", type: "color", title: "Manipulation", defval: "#FF5252", group: "Macro Classification" },
  { id: "eColor", type: "color", title: "Expansion", defval: "#2962FF", group: "Macro Classification" },
  { id: "mcText", type: "string", title: "Macro Texts", defval: "Small", options: ["Tiny", "Small", "Normal", "None"] },
  { id: "mcAlert", type: "bool", title: "Alert Macro Times in Advance (Minutes)", defval: true },
  { id: "mcAlertM", type: "int", title: "", defval: 30, min: 5, max: 60, step: 5 }
];
var plotConfig = [];
var hasAlertFunction = true;
var metadata = {
  title: "ICT Macros [LuxAlgo]",
  shortTitle: "ICT Macros [LuxAlgo]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var truthy = (v) => !isNaN(v) && v !== 0;
var MAX_LINES = 500;
var MAX_LABELS = 100;
var Live = class {
  constructor(limit) {
    this.limit = limit;
  }
  list = [];
  add(o) {
    this.list.push(o);
    if (this.list.length > this.limit + 5)
      for (const old of this.list.splice(0, this.list.length - this.limit))
        old.dead = true;
    return o;
  }
  delete(o) {
    if (!o || o.dead)
      return;
    o.dead = true;
    const k = this.list.indexOf(o);
    if (k >= 0)
      this.list.splice(k, 1);
  }
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const CHART_FG = foregroundColorOf(chart);
  const CHART_BG = backgroundColorOf(chart);
  const mintick = mintickOf(chart);
  const alertCalls = [];
  const result = (lines2, labels2, linefills2, tables) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: lines2,
    labels: labels2,
    linefills: linefills2,
    tables,
    alertCalls
  });
  const tf = chartTimeframe(bars, chart);
  const info = tf === "" ? null : timeframe.info(tf);
  const tfM = info ? info.multiplier : 1;
  if (tfM > 5) {
    const cells = n === 0 ? [] : [{
      column: 0,
      row: 0,
      text: "ICT Macros are supported on:\n 1 min, 3 mins and 5 mins charts\n\n",
      textSize: "small",
      textColor: CHART_FG
    }];
    return result([], [], [], n === 0 ? [] : [{ position: "bottom_right", columns: 1, rows: 1, cells }]);
  }
  const oneMinute = info !== null && info.isminutes && tfM === 1;
  const needsLower = "ICT Macros: this chart needs the 1-minute bars inside each chart bar (first and last minute of a macro, swing levels), which the chart bars do not have. Use a 1-minute chart.";
  if (info !== null && info.isintraday && !oneMinute)
    throw new Error(needsLower);
  const tMs = (i) => bars[i].time * 1e3;
  const mcSize = cfg.mcText === "Small" ? "small" : cfg.mcText === "Normal" ? "normal" : "tiny";
  const len = cfg.pLen;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const pivotHigh = oneMinute ? A(ta.pivothigh(new Series(bars, (b) => b.high), len, len)) : [];
  const pivotLow = oneMinute ? A(ta.pivotlow(new Series(bars, (b) => b.low), len, len)) : [];
  const pivots = (i) => {
    if (!oneMinute)
      return { ph: NaN, pl: NaN, pht: NaN, plt: NaN };
    let ph = pivotHigh[i];
    if (truthy(ph) && cfg.pLoc === "Body")
      ph = Math.max(bars[i - len].open, bars[i - len].close);
    let pl = pivotLow[i];
    if (truthy(pl) && cfg.pLoc === "Body")
      pl = Math.min(bars[i - len].open, bars[i - len].close);
    return { ph, pl, pht: truthy(ph) ? tMs(i - len) : NaN, plt: truthy(pl) ? tMs(i - len) : NaN };
  };
  const lines = new Live(MAX_LINES);
  const labels = new Live(MAX_LABELS);
  const linefills = [];
  const y1 = (l) => l && !l.dead ? l.y1 : NaN;
  const setY = (l, y) => {
    if (l && !l.dead) {
      l.y1 = y;
      l.y2 = y;
    }
  };
  const setX2 = (l, x) => {
    if (l && !l.dead)
      l.x2 = x;
  };
  const mc = {
    t: NaN,
    x2: NaN,
    len: NaN,
    o: NaN,
    top: NaN,
    bottom: NaN,
    mid: NaN,
    co: NaN,
    ch: NaN,
    cl: NaN,
    cc: NaN,
    lnh: null,
    lnhe: null,
    lnl: null,
    lnle: null,
    lnm: null,
    lnme: null,
    lnf: null,
    lf: null,
    lb: null
  };
  const p = { ht: NaN, lt: NaN, h: NaN, h1: NaN, l: NaN, l1: NaN };
  const seen = MACROS.map(() => ({ bar: -2, t: NaN }));
  const avg = (a, b) => (a + b) / 2;
  const price = (v) => str.tostring(v, "mintick", mintick);
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const time = tMs(i);
    const { ph, pl, pht, plt } = pivots(i);
    if (!isNaN(pl)) {
      p.l = pl;
      p.lt = plt;
    }
    if (!isNaN(ph)) {
      p.h = ph;
      p.ht = pht;
    }
    MACROS.forEach((m, k) => {
      if (!cfg[m.key])
        return;
      const top = cfg[`${m.key}Top`];
      const bot = cfg[`${m.key}Bot`];
      const mid = cfg[`${m.key}Mid`];
      const ext = cfg[`${m.key}Ext`];
      const offset = (m.london ? 0 : -5) + ((m.london ? cfg.lnSummerTime : cfg.nySummerTime) ? 1 : 0);
      const clock = (ahead) => {
        const local = offset * 36e5 + ahead * 6e4 + time;
        return { h: Math.floor(local / 36e5) % 24, min: Math.floor(local / 6e4) % 60 };
      };
      const soon = clock(cfg.mcAlertM);
      if (soon.h === m.hour && soon.min === m.minute) {
        alertCalls.push({
          time: bar.time,
          message: `${m.text} macro will be in play in ${cfg.mcAlertM} minutes for instrument ${tickerOf(chart)}`,
          freq: "once_per_bar"
        });
        if (cfg.mcAlert) {
          const at = time + cfg.mcAlertM * 6e4;
          mc.lnf = lines.add({ x1: at, y1: bar.high, x2: at, y2: bar.low, color: CHART_FG, style: "solid", width: 1, byTime: true, dead: false });
        }
      }
      const { h, min: minute } = clock(0);
      if (h === 8 || h === 9 || h === 10 || h === 11)
        mc.len = minute === 3 ? 27 : 20;
      else if (h === 7)
        mc.len = 27;
      else
        mc.len = 30;
      if (h === m.hour && minute === m.minute) {
        if (!oneMinute)
          throw new Error(needsLower);
        lines.delete(mc.lnf);
        mc.t = time;
        mc.o = bar.open;
        mc.top = bar.high;
        mc.bottom = bar.low;
        mc.x2 = i + Math.round(mc.len / tfM);
        const shown = (on) => on ? CHART_FG : CHART_BG;
        const line = (x1, y, on, style, width) => lines.add({ x1, y1: y, x2: mc.x2, y2: y, color: shown(on), style, width, dead: false });
        mc.lnh = line(i, mc.top, top, "solid", 2);
        mc.lnhe = line(mc.x2, mc.top, ext && top, "dotted", 2);
        mc.lnl = line(i, mc.bottom, bot, "solid", 2);
        mc.lnle = line(mc.x2, mc.bottom, ext && bot, "dotted", 2);
        mc.lnm = line(i, avg(mc.top, mc.bottom), mid, "dotted", 1);
        mc.lnme = line(i, avg(mc.top, mc.bottom), ext && mid, "dotted", 1);
        mc.lf = { line1: mc.lnh, line2: mc.lnl, color: String(color.new(color.gray, 100)) };
        linefills.push(mc.lf);
        mc.lb = labels.add({
          x: i + Math.trunc(mc.len / tfM / 2),
          y: mc.top,
          text: cfg.mcText !== "None" ? `MACRO
${m.text}` : "",
          tooltip: "",
          dead: false
        });
        p.l1 = p.l;
        p.h1 = p.h;
      } else if (i < Math.trunc(mc.x2) && time >= mc.t) {
        mc.top = max(bar.high, y1(mc.lnh));
        setY(mc.lnh, mc.top);
        setY(mc.lnhe, mc.top);
        mc.bottom = min(bar.low, y1(mc.lnl));
        setY(mc.lnl, mc.bottom);
        setY(mc.lnle, mc.bottom);
        mc.mid = avg(max(bar.high, y1(mc.lnh)), min(bar.low, y1(mc.lnl)));
        setY(mc.lnm, mc.mid);
        setY(mc.lnme, mc.mid);
        if (mc.lb && !mc.lb.dead)
          mc.lb.y = max(bar.high, mc.lb.y);
        if (!isNaN(pl) && p.lt < mc.t)
          p.l1 = pl;
        if (!isNaN(ph) && p.ht < mc.t)
          p.h1 = ph;
      } else if (i === Math.trunc(mc.x2)) {
        mc.co = bar.open;
        mc.ch = bar.high;
        mc.cl = bar.low;
        mc.cc = bar.close;
        mc.top = max(mc.ch, y1(mc.lnh));
        setY(mc.lnh, mc.top);
        setY(mc.lnhe, mc.top);
        mc.bottom = min(mc.cl, y1(mc.lnl));
        setY(mc.lnl, mc.bottom);
        setY(mc.lnle, mc.bottom);
        mc.mid = avg(max(mc.top, y1(mc.lnh)), min(mc.bottom, y1(mc.lnl)));
        setY(mc.lnm, mc.mid);
        setY(mc.lnme, mc.mid);
        if (mc.lb && !mc.lb.dead)
          mc.lb.y = max(mc.top, mc.lb.y);
        if (!isNaN(pl) && p.lt < mc.t)
          p.l1 = pl;
        if (!isNaN(ph) && p.ht < mc.t)
          p.h1 = ph;
      } else {
        const before = seen[k].bar === i - 1 ? seen[k].t : NaN;
        seen[k] = { bar: i, t: mc.t };
        if (eq(mc.t, before)) {
          setX2(mc.lnhe, i);
          setX2(mc.lnle, i);
          setX2(mc.lnme, i);
        }
      }
      const lb = mc.lb && !mc.lb.dead ? mc.lb : null;
      if (i === Math.trunc(mc.x2) + 1 && !(lb ? lb.text : "").includes("on MACRO")) {
        if (lb) {
          lb.tooltip = `mc open       : ${price(mc.o)}
mc close      : ${price(mc.cc)}
mc top         : ${price(mc.top)}
mc mid        : ${price(mc.mid)}
mc bottom   : ${price(mc.bottom)}`;
        }
        const lowQuarter = avg(mc.bottom, mc.mid);
        const highQuarter = avg(mc.top, mc.mid);
        const through = lt(mc.o, lowQuarter) && gt(mc.cc, highQuarter) || gt(mc.o, highQuarter) && lt(mc.cc, lowQuarter);
        let kind;
        if (lt(mc.bottom, p.l1) && gt(mc.top, p.h1)) {
          kind = through ? "Expansion" : "Manipulation";
        } else if (lt(mc.bottom, p.l1) || gt(mc.top, p.h1)) {
          const sides = gt(mc.co, mc.mid) && lt(mc.cc, mc.mid) || lt(mc.co, mc.mid) && gt(mc.cc, mc.mid) || lt(mc.o, mc.mid) && lt(mc.cc, mc.mid) || gt(mc.o, mc.mid) && gt(mc.cc, mc.mid);
          kind = sides ? "Accumulation" : "Expansion";
        } else {
          const same = eq(p.l, p.l1) && eq(p.h, p.h1) && lt(mc.o, lowQuarter) && gt(mc.cc, highQuarter);
          kind = same || gt(mc.o, highQuarter) && lt(mc.cc, lowQuarter) ? "Expansion" : "Accumulation";
        }
        const base = kind === "Expansion" ? cfg.eColor : kind === "Manipulation" ? cfg.mColor : cfg.aColor;
        if (mc.lf)
          mc.lf.color = String(color.new(base, 73));
        if (cfg.mcText !== "None" && lb)
          lb.text = `${kind} ${lb.text}`;
      }
    });
  }
  const step = barInterval(bars);
  const drawnTime = (tm) => {
    if (n === 0 || tm > tMs(n - 1))
      return tm / 1e3;
    let lo = 0;
    let hi = n - 1;
    while (lo < hi) {
      const m = lo + hi >> 1;
      if (tMs(m) >= tm)
        hi = m;
      else
        lo = m + 1;
    }
    return bars[lo].time;
  };
  const drawn = (l) => ({
    time1: l.byTime ? drawnTime(l.x1) : barTime(bars, l.x1, step),
    price1: l.y1,
    time2: l.byTime ? drawnTime(l.x2) : barTime(bars, l.x2, step),
    price2: l.y2,
    color: l.color,
    style: l.style,
    width: l.width,
    ...l.byTime ? { extend: "both" } : {}
  });
  const ok = (l) => !l.dead && ![l.x1, l.x2, l.y1, l.y2].some((v) => isNaN(v));
  return result(
    lines.list.filter(ok).map(drawn),
    labels.list.filter((l) => !isNaN(l.y)).map((l) => ({
      time: barTime(bars, l.x, step),
      price: l.y,
      text: l.text,
      color: "#00000000",
      style: "label_down",
      textColor: CHART_FG,
      size: mcSize,
      textAlign: "left",
      ...l.tooltip ? { tooltip: l.tooltip } : {}
    })),
    linefills.filter((f) => ok(f.line1) && ok(f.line2)).map((f) => ({ line1: drawn(f.line1), line2: drawn(f.line2), color: f.color })),
    []
  );
}
var IctMacros = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  IctMacros,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

import {
  foregroundColorOf,
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  calendarOf,
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fvg-sessions.ts
import { chartSessions, color, periodTime } from "oakscriptjs";
var defaultInputs = {
  bullCss: "#00897B",
  bullAreaCss: "rgba(0, 137, 123, 0.5)",
  bullMitigatedCss: "rgba(0, 137, 123, 0.2)",
  bearCss: "#FF5252",
  bearAreaCss: "rgba(255, 82, 82, 0.5)",
  bearMitigatedCss: "rgba(255, 82, 82, 0.2)"
};
var inputConfig = [
  { id: "bullCss", type: "color", title: "FVG Level", defval: "#00897B", inline: "bull" },
  { id: "bullAreaCss", type: "color", title: "Area", defval: "rgba(0, 137, 123, 0.5)", inline: "bull" },
  { id: "bullMitigatedCss", type: "color", title: "Mitigated", defval: "rgba(0, 137, 123, 0.2)", inline: "bull" },
  { id: "bearCss", type: "color", title: "FVG Level", defval: "#FF5252", inline: "bear" },
  { id: "bearAreaCss", type: "color", title: "Area", defval: "rgba(255, 82, 82, 0.5)", inline: "bear" },
  { id: "bearMitigatedCss", type: "color", title: "Mitigated", defval: "rgba(255, 82, 82, 0.2)", inline: "bear" }
];
var plotConfig = [];
var metadata = {
  title: "FVG Sessions [LuxAlgo]",
  shortTitle: "FVG Sessions [LuxAlgo]",
  overlay: true
};
var MAX_COUNT = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var Live = class _Live {
  list = [];
  add(o) {
    this.list.push(o);
    if (this.list.length > MAX_COUNT + 5)
      for (const old of this.list.splice(0, this.list.length - MAX_COUNT))
        old.dead = true;
    return o;
  }
  /** A copy of the drawings (`map`: each drawing to its copy) */
  clone(map) {
    const c = new _Live();
    for (const o of this.list) {
      const k = { ...o };
      map.set(o, k);
      c.list.push(k);
    }
    return c;
  }
};
var DAY_MS = 864e5;
function cloneDrawings(v) {
  const map = /* @__PURE__ */ new Map();
  const lines = v.lines.clone(map);
  const boxes = v.boxes.clone(map);
  const get = (o) => o === null ? null : map.get(o) ?? o;
  return {
    ...v,
    lines,
    boxes,
    sfvg: { ...v.sfvg, lvl: get(v.sfvg.lvl), area: get(v.sfvg.area) },
    sesr: v.sesr === null ? null : { max: get(v.sesr.max), min: get(v.sesr.min) }
  };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let mintick = 0.01;
  let chartCss = "";
  let ms = false;
  let calendar = null;
  let sessions = null;
  return {
    // the chart timeframe comes from the bar gaps (or the context), the time unit from the first bar
    key: (bars, chart) => `${chartTimeframe(bars, chart)}|${bars.length > 0 && bars[0].time >= 1e12}`,
    init(bars, chart) {
      mintick = mintickOf(chart);
      chartCss = String(color.new(foregroundColorOf(chart), 50));
      ms = bars.length > 0 && bars[0].time >= 1e12;
      const cal = calendarOf(bars, chart);
      calendar = cal?.chart ?? null;
      sessions = cal ? chartSessions(cal.chart) : null;
      const s = {
        dayStart: [],
        gapAvg: [],
        flags: Array.from({ length: 8 }, () => []),
        times: Array.from({ length: 8 }, () => []),
        steps: [],
        vars: {
          lines: new Live(),
          boxes: new Live(),
          sfvg: { top: NaN, btm: NaN, mitigated: false, isnew: true, isbull: false, lvl: null, area: null },
          sesr: null
        },
        lists: [],
        series: []
      };
      s.lists = [...s.times];
      s.series = [s.dayStart, s.gapAvg, ...s.flags];
      return s;
    },
    copyVars: cloneDrawings,
    bar(s, i, bars) {
      const v = s.vars;
      const { lines, boxes } = v;
      const { high, low, close, time } = bars[i];
      const H = (k) => k >= 0 ? bars[k].high : NaN;
      const L = (k) => k >= 0 ? bars[k].low : NaN;
      const C = (k) => k >= 0 ? bars[k].close : NaN;
      if (calendar && sessions) {
        const unit = ms ? 1 : 1e3;
        const t = periodTime(time, "D", calendar);
        s.dayStart[i] = !Number.isNaN(t) ? t / unit : i > 0 && sessions.bars.stray(time * unit) ? s.dayStart[i - 1] : time;
      } else {
        s.dayStart[i] = Math.floor((ms ? time : time * 1e3) / DAY_MS) * DAY_MS;
      }
      const setFvg = (id, offset, bgCss, lCss) => {
        const avg = (id.top + id.btm) / 2;
        id.area = boxes.add({ left: i - offset, top: id.top, right: i, bottom: id.btm, bg: bgCss, dead: false });
        id.lvl = lines.add({ x1: i - offset, y1: avg, x2: i, y2: avg, color: lCss, style: "dashed", dead: false });
      };
      const bullFvg = gt(low, H(i - 2)) && gt(C(i - 1), H(i - 2));
      const bearFvg = lt(high, L(i - 2)) && lt(C(i - 1), L(i - 2));
      const dtf = i > 0 && s.dayStart[i] !== s.dayStart[i - 1];
      if (dtf) {
        lines.add({ x1: i, y1: high + mintick, x2: i, y2: low - mintick, color: chartCss, style: "dashed", extend: "both", dead: false });
        v.sesr = {
          max: lines.add({ x1: i, y1: high, x2: i, y2: high, color: chartCss, dead: false }),
          min: lines.add({ x1: i, y1: low, x2: i, y2: low, color: chartCss, dead: false })
        };
        v.sfvg.isnew = true;
        if (v.sfvg.lvl !== null) {
          if (!v.sfvg.lvl.dead)
            v.sfvg.lvl.x2 = i - 2;
          if (v.sfvg.area !== null && !v.sfvg.area.dead)
            v.sfvg.area.right = i - 2;
        }
      } else if (v.sesr !== null) {
        const sesr = v.sesr;
        const max = sesr.max.dead ? NaN : Math.max(high, sesr.max.y2);
        const min = sesr.min.dead ? NaN : Math.min(low, sesr.min.y2);
        const css = v.sfvg.isbull ? cfg.bullCss : cfg.bearCss;
        if (!sesr.max.dead) {
          sesr.max.x2 = i;
          sesr.max.y2 = max;
          sesr.max.y1 = max;
          sesr.max.color = css;
        }
        if (!sesr.min.dead) {
          sesr.min.x2 = i;
          sesr.min.y2 = min;
          sesr.min.y1 = min;
          sesr.min.color = css;
        }
      }
      let bullIsNew = false;
      let bearIsNew = false;
      let bullMitigated = false;
      let bearMitigated = false;
      if (bullFvg && v.sfvg.isnew) {
        v.sfvg = { top: low, btm: H(i - 2), mitigated: false, isnew: false, isbull: true, lvl: null, area: null };
        setFvg(v.sfvg, 2, cfg.bullAreaCss, cfg.bullCss);
        bullIsNew = true;
      } else if (bearFvg && v.sfvg.isnew) {
        v.sfvg = { top: L(i - 2), btm: high, mitigated: false, isnew: false, isbull: false, lvl: null, area: null };
        setFvg(v.sfvg, 2, cfg.bearAreaCss, cfg.bearCss);
        bearIsNew = true;
      }
      const sfvg = v.sfvg;
      if (!sfvg.mitigated) {
        if (sfvg.isbull && lt(close, sfvg.btm)) {
          setFvg(sfvg, 1, cfg.bullMitigatedCss, cfg.bullCss);
          sfvg.mitigated = true;
          bullMitigated = true;
        } else if (!sfvg.isbull && gt(close, sfvg.top)) {
          setFvg(sfvg, 1, cfg.bearMitigatedCss, cfg.bearCss);
          sfvg.mitigated = true;
          bearMitigated = true;
        }
      }
      const within = ge(close, sfvg.btm) && le(close, sfvg.top) && !sfvg.isnew;
      const gapAvg = (sfvg.top + sfvg.btm) / 2;
      s.gapAvg[i] = gapAvg;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const prevAvg = i > 0 ? s.gapAvg[i - 1] : NaN;
      const over = close > gapAvg && prevClose <= prevAvg;
      const under = close < gapAvg && prevClose >= prevAvg;
      const avgCross = (over || under) && !sfvg.isnew;
      const flags = [
        bullIsNew,
        bearIsNew,
        bullMitigated,
        bearMitigated,
        within && sfvg.isbull,
        within && !sfvg.isbull,
        avgCross && sfvg.isbull,
        avgCross && !sfvg.isbull
      ];
      for (let k = 0; k < flags.length; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
      if (!sfvg.isnew) {
        if (sfvg.lvl !== null && !sfvg.lvl.dead)
          sfvg.lvl.x2 = i;
        if (sfvg.area !== null && !sfvg.area.dead)
          sfvg.area.right = i;
      }
    },
    result(s, bars) {
      const n = bars.length;
      const outLines = s.vars.lines.list.map((l) => ({
        time1: bars[l.x1].time,
        price1: l.y1,
        time2: bars[l.x2].time,
        price2: l.y2,
        color: l.color,
        ...l.style ? { style: l.style } : {},
        ...l.extend ? { extend: l.extend } : {}
      }));
      const outBoxes = s.vars.boxes.list.map((b) => ({
        time1: bars[b.left].time,
        price1: b.top,
        time2: bars[b.right].time,
        price2: b.bottom,
        borderColor: "transparent",
        bgColor: b.bg
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: outLines,
        boxes: outBoxes,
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
  { id: "alert0", title: "Bullish FVG", message: "New session bullish fvg" },
  { id: "alert1", title: "Bearish FVG", message: "New session bearish fvg" },
  { id: "alert2", title: "Mitigated Bullish FVG", message: "Session bullish fvg has been mitigated" },
  { id: "alert3", title: "Mitigated Bearish FVG", message: "Session bearish fvg has been mitigated" },
  { id: "alert4", title: "Price Within Bullish FVG", message: "Price is within bullish fvg" },
  { id: "alert5", title: "Price Within Bearish FVG", message: "Price is within bearish fvg" },
  { id: "alert6", title: "Bullish FVG AVG Cross", message: "Price crossed bullish fvg average" },
  { id: "alert7", title: "Bearish FVG AVG Cross", message: "Price crossed bearish fvg average" }
];
var FvgSessions = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  FvgSessions,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/supply-and-demand-daily.ts
import { color, time as ptime, timeframe } from "oakscriptjs";
var defaultInputs = {
  per: 10,
  div: 50,
  tf: "",
  showSupply: true,
  supplyCss: "#2157f3",
  supplyArea: true,
  supplyAvg: true,
  supplyWavg: true,
  showEqui: true,
  equiCss: "#787B86",
  equiAvg: true,
  equiWavg: true,
  showDemand: true,
  demandCss: "#ff5d00",
  demandArea: true,
  demandAvg: true,
  demandWavg: true
};
var inputConfig = [
  { id: "per", type: "float", title: "Threshold %", defval: 10, min: 0, max: 100 },
  { id: "div", type: "int", title: "Resolution", defval: 50, min: 2, max: 500 },
  { id: "tf", type: "timeframe", title: "Intrabar TF", defval: "" },
  { id: "showSupply", type: "bool", title: "Supply\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0", defval: true, inline: "supply", group: "Style" },
  { id: "supplyCss", type: "color", title: "", defval: "#2157f3", inline: "supply", group: "Style" },
  { id: "supplyArea", type: "bool", title: "Area", defval: true, inline: "supply", group: "Style" },
  { id: "supplyAvg", type: "bool", title: "Average", defval: true, inline: "supply", group: "Style" },
  { id: "supplyWavg", type: "bool", title: "Weighted", defval: true, inline: "supply", group: "Style" },
  { id: "showEqui", type: "bool", title: "Equilibrium", defval: true, inline: "equi", group: "Style" },
  { id: "equiCss", type: "color", title: "", defval: "#787B86", inline: "equi", group: "Style" },
  { id: "equiAvg", type: "bool", title: "Average", defval: true, inline: "equi", group: "Style" },
  { id: "equiWavg", type: "bool", title: "Weighted", defval: true, inline: "equi", group: "Style" },
  { id: "showDemand", type: "bool", title: "Demand\xA0\xA0\xA0\xA0", defval: true, inline: "demand", group: "Style" },
  { id: "demandCss", type: "color", title: "", defval: "#ff5d00", inline: "demand", group: "Style" },
  { id: "demandArea", type: "bool", title: "Area", defval: true, inline: "demand", group: "Style" },
  { id: "demandAvg", type: "bool", title: "Average", defval: true, inline: "demand", group: "Style" },
  { id: "demandWavg", type: "bool", title: "Weighted", defval: true, inline: "demand", group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "Supply and Demand Daily [LuxAlgo]",
  shortTitle: "LuxAlgo - Supply and Demand Daily",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function keptCount(count) {
  return count <= MAX_OBJECTS + 5 ? count : MAX_OBJECTS + (count - MAX_OBJECTS - 6) % 6;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const per = cfg.per;
  const div = Math.trunc(cfg.div);
  let tz = "UTC";
  return {
    init(_bars, chart) {
      tz = timezoneOf(chart);
      const s = {
        boxes: [],
        lines: [],
        steps: [],
        vars: { max: 0, min: 0, x1: 0, csum: 0, supplyArea: null, demandArea: null, prevDay: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.boxes, s.lines];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const { boxes, lines } = s;
      const newArea = (css) => {
        boxes.push({ left: NaN, top: NaN, right: NaN, bottom: NaN, bg: String(color.new(css, 80)) });
        lines.push({ x1: NaN, x2: NaN, y: NaN, color: css, dashed: false });
        lines.push({ x1: NaN, x2: NaN, y: NaN, color: css, dashed: true });
        return { bx: boxes.length - 1, avg: lines.length - 2, wavg: lines.length - 1 };
      };
      const setArea = (id, bar, x12, top, btm, avg, wavg, showArea, showAvg, showWavg) => {
        if (showArea) {
          const bx = boxes[id.bx];
          bx.left = x12;
          bx.top = top;
          bx.right = bar;
          bx.bottom = btm;
        }
        if (showAvg) {
          const l = lines[id.avg];
          l.x1 = x12;
          l.x2 = bar;
          l.y = avg;
        }
        if (showWavg) {
          const l = lines[id.wavg];
          l.x1 = x12;
          l.x2 = bar;
          l.y = wavg;
        }
      };
      const b = bars[i];
      const prev = i > 0 ? bars[i - 1] : null;
      v.max = prev === null || isNaN(v.max) ? NaN : Math.max(prev.high, v.max);
      v.min = prev === null || isNaN(v.min) ? NaN : Math.min(prev.low, v.min);
      v.csum += prev === null ? NaN : prev.volume ?? NaN;
      const { max, min, csum, x1 } = v;
      const day = ptime.dayofmonth(b.time * 1e3, tz);
      if (i > 0 && day !== v.prevDay) {
        const r = (max - min) / div;
        const supply = { lvl: max, prev: max, sum: 0, prevSum: 0, csum: 0, avg: 0, isreached: false };
        const demand = { lvl: min, prev: min, sum: 0, prevSum: 0, csum: 0, avg: 0, isreached: false };
        const end = i - x1 - 1;
        const step = end >= 1 ? 1 : -1;
        intervals:
          for (let k = 0; k < div; k++) {
            supply.lvl -= r;
            demand.lvl += r;
            for (let j = 1; step > 0 ? j <= end : j >= end; j += step) {
              const bj = bars[i - j];
              const vol = bj.volume ?? NaN;
              supply.sum += gt(bj.high, supply.lvl) && lt(bj.high, supply.prev) ? vol : 0;
              supply.avg += supply.lvl * (supply.sum - supply.prevSum);
              supply.csum += supply.sum - supply.prevSum;
              supply.prevSum = supply.sum;
              demand.sum += lt(bj.low, demand.lvl) && gt(bj.low, demand.prev) ? vol : 0;
              demand.avg += demand.lvl * (demand.sum - demand.prevSum);
              demand.csum += demand.sum - demand.prevSum;
              demand.prevSum = demand.sum;
              if (gt(supply.sum / csum * 100, per) && !supply.isreached) {
                const avg = (max + supply.lvl) / 2;
                const wavg = supply.avg / supply.csum;
                if (cfg.showSupply) {
                  v.supplyArea = newArea(cfg.supplyCss);
                  setArea(v.supplyArea, i, x1, max, supply.lvl, avg, wavg, cfg.supplyArea, cfg.supplyAvg, cfg.supplyWavg);
                }
                supply.isreached = true;
              }
              if (gt(demand.sum / csum * 100, per) && !demand.isreached && cfg.showDemand) {
                const avg = (min + demand.lvl) / 2;
                const wavg = demand.avg / demand.csum;
                v.demandArea = newArea(cfg.demandCss);
                setArea(v.demandArea, i, x1, demand.lvl, min, avg, wavg, cfg.demandArea, cfg.demandAvg, cfg.demandWavg);
                demand.isreached = true;
              }
              if (supply.isreached && demand.isreached)
                break intervals;
            }
            supply.prev = supply.lvl;
            demand.prev = demand.lvl;
          }
        v.max = b.high;
        v.min = b.low;
        v.csum = b.volume ?? NaN;
        v.x1 = i;
      }
      v.prevDay = day;
    },
    result(s, bars, chart) {
      const n = bars.length;
      if (cfg.tf !== "" && n > 0) {
        const chartTf = chartTimeframe(bars, chart);
        if (chartTf === "" || timeframe.in_seconds(cfg.tf) !== timeframe.in_seconds(chartTf)) {
          throw new Error('Supply and Demand Daily: "Intrabar TF" needs the bars of a lower timeframe, which the chart bars do not have');
        }
      }
      const extBoxes = /* @__PURE__ */ new Set();
      const extLines = /* @__PURE__ */ new Set();
      if (n > 0) {
        const extend = (area) => {
          if (area === null)
            throw new Error("Cannot access the 'area.bx' field of an undefined object. The object is 'na'.");
          extBoxes.add(area.bx);
          extLines.add(area.avg);
          extLines.add(area.wavg);
        };
        if (cfg.showSupply)
          extend(s.vars.supplyArea);
        if (cfg.showDemand)
          extend(s.vars.demandArea);
      }
      const last = n - 1;
      const interval = barInterval(bars);
      const T = (index) => barTime(bars, index, interval);
      const boxes = [];
      for (let k = s.boxes.length - keptCount(s.boxes.length); k < s.boxes.length; k++) {
        const b = s.boxes[k];
        const right = extBoxes.has(k) ? last : b.right;
        if (isNaN(b.left) || isNaN(b.top) || isNaN(b.bottom) || isNaN(right))
          continue;
        boxes.push({ time1: T(b.left), price1: b.top, time2: T(right), price2: b.bottom, bgColor: b.bg, borderColor: "transparent" });
      }
      const lines = [];
      for (let k = s.lines.length - keptCount(s.lines.length); k < s.lines.length; k++) {
        const l = s.lines[k];
        const x2 = extLines.has(k) ? last : l.x2;
        if (isNaN(l.x1) || isNaN(x2) || isNaN(l.y))
          continue;
        lines.push({
          time1: T(l.x1),
          price1: l.y,
          time2: T(x2),
          price2: l.y,
          color: l.color,
          ...l.dashed ? { style: "dashed" } : {}
        });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        boxes,
        lines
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
var SupplyAndDemandDaily = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SupplyAndDemandDaily,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  visibleRangeOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/supply-and-demand-visible-range.ts
import { color, timeframe } from "oakscriptjs";
var defaultInputs = {
  per: 10,
  div: 50,
  tf: "",
  showSupply: true,
  supplyCss: "#2157F3",
  supplyArea: true,
  supplyAvg: true,
  supplyWavg: true,
  showEqui: true,
  equiCss: "#787B86",
  equiAvg: true,
  equiWavg: true,
  showDemand: true,
  demandCss: "#FF5D00",
  demandArea: true,
  demandAvg: true,
  demandWavg: true
};
var inputConfig = [
  { id: "per", type: "float", title: "Threshold %", defval: 10, min: 0, max: 100 },
  { id: "div", type: "int", title: "Resolution", defval: 50, min: 2, max: 500 },
  { id: "tf", type: "timeframe", title: "Intrabar TF", defval: "" },
  { id: "showSupply", type: "bool", title: "Supply        ", defval: true, inline: "supply", group: "Style" },
  { id: "supplyCss", type: "color", title: "", defval: "#2157F3", inline: "supply", group: "Style" },
  { id: "supplyArea", type: "bool", title: "Area", defval: true, inline: "supply", group: "Style" },
  { id: "supplyAvg", type: "bool", title: "Average", defval: true, inline: "supply", group: "Style" },
  { id: "supplyWavg", type: "bool", title: "Weighted", defval: true, inline: "supply", group: "Style" },
  { id: "showEqui", type: "bool", title: "Equilibrium", defval: true, inline: "equi", group: "Style" },
  { id: "equiCss", type: "color", title: "", defval: "#787B86", inline: "equi", group: "Style" },
  { id: "equiAvg", type: "bool", title: "Average", defval: true, inline: "equi", group: "Style" },
  { id: "equiWavg", type: "bool", title: "Weighted", defval: true, inline: "equi", group: "Style" },
  { id: "showDemand", type: "bool", title: "Demand    ", defval: true, inline: "demand", group: "Style" },
  { id: "demandCss", type: "color", title: "", defval: "#FF5D00", inline: "demand", group: "Style" },
  { id: "demandArea", type: "bool", title: "Area", defval: true, inline: "demand", group: "Style" },
  { id: "demandAvg", type: "bool", title: "Average", defval: true, inline: "demand", group: "Style" },
  { id: "demandWavg", type: "bool", title: "Weighted", defval: true, inline: "demand", group: "Style" }
];
var plotConfig = [];
var metadata = {
  title: "Supply and Demand Visible Range [LuxAlgo]",
  shortTitle: "Supply and Demand Visible Range [LuxAlgo]",
  overlay: true
};
var usesVisibleRange = true;
var MAX_BOXES = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { per, div } = cfg;
  const result = (boxes2, lines2) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    boxes: boxes2,
    lines: lines2
  });
  if (bars.length === 0)
    return result([], []);
  const tf = cfg.tf.trim();
  if (tf !== "") {
    const chartTf = chartTimeframe(bars, chart);
    const tfSeconds = timeframe.in_seconds(tf);
    const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
    if (tfSeconds !== chartSeconds) {
      throw new Error(
        `Supply and Demand Visible Range: 'Intrabar TF' = ${tf} needs the bars of that timeframe; the port reads the chart bars only (leave it empty)`
      );
    }
  }
  const range = visibleRangeOf(bars, chart);
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const { left, right } = range;
  const visible = left <= right && bars[left].time * toMs >= range.leftTime && bars[right].time * toMs <= range.rightTime;
  const boxList = [];
  const newBox = (bx) => {
    const b = { ...bx, dead: false };
    boxList.push(b);
    if (boxList.length > MAX_BOXES + 5)
      for (const old of boxList.splice(0, boxList.length - MAX_BOXES))
        old.dead = true;
    return b;
  };
  const newLine = (css, dashed) => ({ x1: NaN, y1: NaN, x2: NaN, y2: NaN, color: css, dashed });
  const naBox = (css) => newBox({ left: NaN, top: NaN, right: NaN, bottom: NaN, bg: String(color.new(css, 80)) });
  const supplyArea = { bx: naBox(cfg.supplyCss), avg: newLine(cfg.supplyCss, false), wavg: newLine(cfg.supplyCss, true) };
  const demandArea = { bx: naBox(cfg.demandCss), avg: newLine(cfg.demandCss, false), wavg: newLine(cfg.demandCss, true) };
  const equi = newLine(cfg.equiCss, false);
  const wequi = newLine(cfg.equiCss, true);
  const lineList = [supplyArea.avg, supplyArea.wavg, demandArea.avg, demandArea.wavg, equi, wequi];
  if (visible) {
    const n = right;
    const x1 = left;
    let max = bars[left].high;
    let min = bars[left].low;
    let csum = bars[left].volume ?? NaN;
    for (let i = left + 1; i <= right; i++) {
      max = Math.max(bars[i].high, max);
      min = Math.min(bars[i].low, min);
      csum += bars[i].volume ?? NaN;
    }
    const setArea = (id, top, btm, avg, wavg, showArea, showAvg, showWavg) => {
      if (showArea && !id.bx.dead)
        Object.assign(id.bx, { left: x1, top, right: n, bottom: btm });
      if (showAvg)
        Object.assign(id.avg, { x1, y1: avg, x2: n, y2: avg });
      if (showWavg)
        Object.assign(id.wavg, { x1, y1: wavg, x2: n, y2: wavg });
    };
    const r = (max - min) / div;
    const supply = { lvl: max, prev: max, sum: 0, prevSum: 0, csum: 0, avg: 0, isreached: false };
    const demand = { lvl: min, prev: min, sum: 0, prevSum: 0, csum: 0, avg: 0, isreached: false };
    let supplyWavg = NaN;
    let demandWavg = NaN;
    const supplyColumn = String(color.new(cfg.supplyCss, 50));
    const demandColumn = String(color.new(cfg.demandCss, 50));
    if (n - x1 - 1 < 0)
      throw new Error(ONE_BAR_ERROR);
    for (let i = 0; i < div; i++) {
      supply.lvl -= r;
      demand.lvl += r;
      if (!supply.isreached && cfg.showSupply && cfg.supplyArea) {
        newBox({ left: x1, top: supply.prev, right: x1 + Math.trunc(supply.sum / csum * (n - x1)), bottom: supply.lvl, bg: supplyColumn });
      }
      if (!demand.isreached && cfg.showDemand && cfg.demandArea) {
        newBox({ left: x1, top: demand.lvl, right: x1 + Math.trunc(demand.sum / csum * (n - x1)), bottom: demand.prev, bg: demandColumn });
      }
      for (let j = 0; j <= n - x1 - 1; j++) {
        const b = bars[n - j];
        const v = b.volume ?? NaN;
        supply.sum += gt(b.high, supply.lvl) && lt(b.high, supply.prev) ? v : 0;
        supply.avg += supply.lvl * (supply.sum - supply.prevSum);
        supply.csum += supply.sum - supply.prevSum;
        supply.prevSum = supply.sum;
        demand.sum += lt(b.low, demand.lvl) && gt(b.low, demand.prev) ? v : 0;
        demand.avg += demand.lvl * (demand.sum - demand.prevSum);
        demand.csum += demand.sum - demand.prevSum;
        demand.prevSum = demand.sum;
        if (gt(supply.sum / csum * 100, per) && !supply.isreached) {
          supplyWavg = supply.avg / supply.csum;
          if (cfg.showSupply) {
            setArea(supplyArea, max, supply.lvl, (max + supply.lvl) / 2, supplyWavg, cfg.supplyArea, cfg.supplyAvg, cfg.supplyWavg);
          }
          supply.isreached = true;
        }
        if (gt(demand.sum / csum * 100, per) && !demand.isreached && cfg.showDemand) {
          demandWavg = demand.avg / demand.csum;
          setArea(demandArea, demand.lvl, min, (min + demand.lvl) / 2, demandWavg, cfg.demandArea, cfg.demandAvg, cfg.demandWavg);
          demand.isreached = true;
        }
        if (supply.isreached && demand.isreached)
          break;
      }
      if (supply.isreached && demand.isreached && cfg.showEqui) {
        if (cfg.equiAvg) {
          const avg = (max + min) / 2;
          Object.assign(equi, { x1, y1: avg, x2: n, y2: avg });
        }
        if (cfg.equiWavg) {
          const wavg = (supplyWavg + demandWavg) / 2;
          Object.assign(wequi, { x1, y1: wavg, x2: n, y2: wavg });
        }
        break;
      }
      supply.prev = supply.lvl;
      demand.prev = demand.lvl;
    }
  }
  const drawn = (...v) => v.every((x) => !Number.isNaN(x));
  const boxes = boxList.filter((b) => !b.dead && drawn(b.left, b.top, b.right, b.bottom)).map((b) => ({
    time1: bars[b.left].time,
    price1: b.top,
    time2: bars[b.right].time,
    price2: b.bottom,
    bgColor: b.bg,
    borderColor: "transparent"
  }));
  const lines = lineList.filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
    time1: bars[l.x1].time,
    price1: l.y1,
    time2: bars[l.x2].time,
    price2: l.y2,
    color: l.color,
    ...l.dashed ? { style: "dashed" } : {}
  }));
  return result(boxes, lines);
}
var ONE_BAR_ERROR = "Supply and Demand Visible Range: the visible range must have at least two bars";
var SupplyAndDemandVisibleRange = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SupplyAndDemandVisibleRange,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  usesVisibleRange
};

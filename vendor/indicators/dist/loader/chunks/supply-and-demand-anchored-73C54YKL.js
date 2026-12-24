import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/supply-and-demand-anchored.ts
import {
  box,
  line,
  color,
  timeframe,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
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
  demandWavg: true,
  timeLeft: 0,
  timeRight: 0
};
var inputConfig = [
  { id: "per", type: "float", title: "Threshold %", defval: 10, min: 0, max: 100 },
  { id: "div", type: "int", title: "Resolution", defval: 50, min: 2, max: 500 },
  { id: "tf", type: "timeframe", title: "Intrabar TF", defval: "" },
  { id: "showSupply", type: "bool", title: "Supply\xA0\xA0\xA0\xA0\xA0\xA0\xA0\xA0", defval: true, group: "Style", inline: "supply" },
  { id: "supplyCss", type: "color", title: "", defval: "#2157f3", group: "Style", inline: "supply" },
  { id: "supplyArea", type: "bool", title: "Area", defval: true, group: "Style", inline: "supply" },
  { id: "supplyAvg", type: "bool", title: "Average", defval: true, group: "Style", inline: "supply" },
  { id: "supplyWavg", type: "bool", title: "Weighted", defval: true, group: "Style", inline: "supply" },
  { id: "showEqui", type: "bool", title: "Equilibrium", defval: true, group: "Style", inline: "equi" },
  { id: "equiCss", type: "color", title: "", defval: "#787B86", group: "Style", inline: "equi" },
  { id: "equiAvg", type: "bool", title: "Average", defval: true, group: "Style", inline: "equi" },
  { id: "equiWavg", type: "bool", title: "Weighted", defval: true, group: "Style", inline: "equi" },
  { id: "showDemand", type: "bool", title: "Demand\xA0\xA0\xA0\xA0", defval: true, group: "Style", inline: "demand" },
  { id: "demandCss", type: "color", title: "", defval: "#ff5d00", group: "Style", inline: "demand" },
  { id: "demandArea", type: "bool", title: "Area", defval: true, group: "Style", inline: "demand" },
  { id: "demandAvg", type: "bool", title: "Average", defval: true, group: "Style", inline: "demand" },
  { id: "demandWavg", type: "bool", title: "Weighted", defval: true, group: "Style", inline: "demand" },
  { id: "timeLeft", type: "time", title: "timeLeft", defval: 0, confirm: true },
  { id: "timeRight", type: "time", title: "timeRight", defval: 0, confirm: true }
];
var plotConfig = [];
var metadata = {
  title: "Supply and Demand Anchored [LuxAlgo]",
  shortTitle: "LuxAlgo - Supply and Demand Anchored",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { per, showSupply, supplyCss, supplyArea, supplyAvg, supplyWavg, showEqui, equiCss, equiAvg, equiWavg } = cfg;
  const { showDemand, demandCss, demandArea, demandAvg, demandWavg, timeLeft, timeRight } = cfg;
  const div = Math.trunc(cfg.div);
  const nBars = bars.length;
  const chartTf = chartTimeframe(bars, chart);
  if (cfg.tf.trim() !== "" && chartTf !== "") {
    const lower = timeframe.in_seconds(cfg.tf);
    const chartSeconds = timeframe.in_seconds(chartTf);
    if (lower > chartSeconds) {
      throw new Error(`The chart's timeframe must be greater or equal to the \`${cfg.tf}\` timeframe used with \`request.security_lower_tf()\`.`);
    }
    if (lower < chartSeconds) {
      throw new Error(`Supply and Demand Anchored: an 'Intrabar TF' below the chart timeframe needs the bars of that timeframe, which the chart bars do not have`);
    }
  }
  resetDrawings({ box: 500 });
  const setArea = (id, n, x12, top, btm, avg, wavg, showArea, showAvg, showWavg) => {
    if (showArea) {
      box.set_lefttop(id.bx, x12, top);
      box.set_rightbottom(id.bx, n, btm);
    }
    if (showAvg) {
      line.set_xy1(id.avg, x12, avg);
      line.set_xy2(id.avg, n, avg);
    }
    if (showWavg) {
      line.set_xy1(id.wavg, x12, wavg);
      line.set_xy2(id.wavg, n, wavg);
    }
  };
  let max = 0;
  let min = 0;
  let x1 = 0;
  let csum = 0;
  let supplyArea_;
  let demandArea_;
  let equi;
  let wequi;
  let supplyWavgVal = NaN;
  let demandWavgVal = NaN;
  for (let n = 0; n < nBars; n++) {
    setDrawingBar(n, n === nBars - 1);
    const bar = bars[n];
    const time = bar.time * 1e3;
    const volume = bar.volume ?? NaN;
    if (time === timeLeft) {
      max = bar.high;
      min = bar.low;
      csum = volume;
      x1 = n;
    } else if (time <= timeRight) {
      max = Math.max(bar.high, max);
      min = Math.min(bar.low, min);
      csum += volume;
    }
    if (n === 0) {
      supplyArea_ = {
        bx: box.new(NaN, NaN, NaN, NaN, "transparent", void 0, void 0, "right", void 0, String(color.new(supplyCss, 80))),
        avg: line.new(NaN, NaN, NaN, NaN, "bar_index", "right", supplyCss),
        wavg: line.new(NaN, NaN, NaN, NaN, "bar_index", "right", supplyCss, "dashed")
      };
      demandArea_ = {
        bx: box.new(NaN, NaN, NaN, NaN, "transparent", void 0, void 0, "right", void 0, String(color.new(demandCss, 80))),
        avg: line.new(NaN, NaN, NaN, NaN, "bar_index", "right", demandCss),
        wavg: line.new(NaN, NaN, NaN, NaN, "bar_index", "right", demandCss, "dashed")
      };
      equi = line.new(NaN, NaN, NaN, NaN, "bar_index", "right", equiCss);
      wequi = line.new(NaN, NaN, NaN, NaN, "bar_index", "right", equiCss, "dashed");
    }
    if (time === timeRight) {
      const r = (max - min) / div;
      const supply = { lvl: max, prev: max, sum: 0, prev_sum: 0, csum: 0, avg: 0, isreached: false };
      const demand = { lvl: min, prev: min, sum: 0, prev_sum: 0, csum: 0, avg: 0, isreached: false };
      for (let i = 0; i <= div - 1; i++) {
        supply.lvl -= r;
        demand.lvl += r;
        if (!supply.isreached && showSupply && supplyArea) {
          box.new(
            x1,
            supply.prev,
            x1 + Math.trunc(supply.sum / csum * (n - x1)),
            supply.lvl,
            "transparent",
            void 0,
            void 0,
            void 0,
            void 0,
            String(color.new(supplyCss, 50))
          );
        }
        if (!demand.isreached && showDemand && demandArea) {
          box.new(
            x1,
            demand.lvl,
            x1 + Math.trunc(demand.sum / csum * (n - x1)),
            demand.prev,
            "transparent",
            void 0,
            void 0,
            void 0,
            void 0,
            String(color.new(demandCss, 50))
          );
        }
        const jEnd = n - x1 - 1;
        if (jEnd < 0) {
          throw new Error(`Error on bar ${n}: The script attempts to reference historical data that is too far from the current bar (-1 bars back). The history-referencing length for the expression must be a value between 0 and 5000.`);
        }
        for (let j = 0; j <= jEnd; j++) {
          const b = bars[n - j];
          const hk = b.high;
          const lk = b.low;
          const vk = b.volume ?? NaN;
          supply.sum += gt(hk, supply.lvl) && lt(hk, supply.prev) ? vk : 0;
          supply.avg += supply.lvl * (supply.sum - supply.prev_sum);
          supply.csum += supply.sum - supply.prev_sum;
          supply.prev_sum = supply.sum;
          demand.sum += lt(lk, demand.lvl) && gt(lk, demand.prev) ? vk : 0;
          demand.avg += demand.lvl * (demand.sum - demand.prev_sum);
          demand.csum += demand.sum - demand.prev_sum;
          demand.prev_sum = demand.sum;
          if (gt(supply.sum / csum * 100, per) && !supply.isreached) {
            const avg = (max + supply.lvl) / 2;
            supplyWavgVal = supply.avg / supply.csum;
            if (showSupply) {
              setArea(supplyArea_, n, x1, max, supply.lvl, avg, supplyWavgVal, supplyArea, supplyAvg, supplyWavg);
            }
            supply.isreached = true;
          }
          if (gt(demand.sum / csum * 100, per) && !demand.isreached && showDemand) {
            const avg = (min + demand.lvl) / 2;
            demandWavgVal = demand.avg / demand.csum;
            setArea(demandArea_, n, x1, demand.lvl, min, avg, demandWavgVal, demandArea, demandAvg, demandWavg);
            demand.isreached = true;
          }
          if (supply.isreached && demand.isreached)
            break;
        }
        if (supply.isreached && demand.isreached && showEqui) {
          if (equiAvg) {
            const avg = (max + min) / 2;
            line.set_xy1(equi, x1, avg);
            line.set_xy2(equi, n, avg);
          }
          if (equiWavg) {
            const wavg = (supplyWavgVal + demandWavgVal) / 2;
            line.set_xy1(wequi, x1, wavg);
            line.set_xy2(wequi, n, wavg);
          }
          break;
        }
        supply.prev = supply.lvl;
        demand.prev = demand.lvl;
      }
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const drawn = (...v) => v.every((x) => !Number.isNaN(x));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // objects with an na coordinate are not drawn
    boxes: box.all().filter((b) => drawn(b.left, b.top, b.right, b.bottom)).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: "transparent",
      textColor: "#363A45",
      // v5 box text colour
      ...b.extend === "right" ? { extend: "right" } : {}
    })),
    lines: line.all().filter((l) => drawn(l.x1, l.y1, l.x2, l.y2)).map((l) => ({
      time1: T(l.x1),
      price1: l.y1,
      time2: T(l.x2),
      price2: l.y2,
      color: String(l.color),
      extend: "right",
      ...l.style === "dashed" ? { style: "dashed" } : {}
    }))
  };
}
var SupplyAndDemandAnchored = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SupplyAndDemandAnchored,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

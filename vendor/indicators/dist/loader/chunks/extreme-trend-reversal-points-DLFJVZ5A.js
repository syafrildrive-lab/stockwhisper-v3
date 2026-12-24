import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import {
  timeAfterLastBar
} from "./chunk-CWB3MYXU.js";
import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/extreme-trend-reversal-points.ts
import {
  taStep,
  str,
  color,
  math as pmath
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  type: "sma",
  length: 20,
  level: 10,
  minMaxRangePercentile: 20,
  extremeMinMaxRangePercentile: 45,
  history: 1e3,
  realTimeAlerts: false
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close", group: "Moving Average" },
  { id: "type", type: "string", title: "Type", defval: "sma", options: ["sma", "ema", "rma", "wma"], group: "Moving Average" },
  { id: "length", type: "int", title: "Length", defval: 20, step: 5, group: "Moving Average" },
  { id: "level", type: "int", title: "Level", defval: 10, min: 5, step: 5, group: "Moving Average" },
  { id: "minMaxRangePercentile", type: "int", title: "Range Percentile", defval: 20, min: 5, max: 45, step: 5 },
  { id: "extremeMinMaxRangePercentile", type: "int", title: "Extreme Range Percentile", defval: 45, min: 40, max: 48, step: 2 },
  { id: "history", type: "int", title: "Percentile History", defval: 1e3, min: 1e3, max: 5e3, step: 500 },
  {
    id: "realTimeAlerts",
    type: "bool",
    title: "Real Time Alerts",
    defval: false,
    tooltip: "If set to true, alerts are fired on latest candle - which may repaint. For safer option set this to false"
  }
];
var GREEN = "#4CAF50";
var LIME = "#00E676";
var RED = "#FF5252";
var ORANGE = "#FF9800";
var SILVER = "#B2B5BE";
var BLUE = "#2962ff";
var plotConfig = [
  { id: "plot0", title: "Strength", color: SILVER, lineWidth: 1, display: "data_window" },
  { id: "plot1", title: "Min Range", color: ORANGE, lineWidth: 1, display: "data_window" },
  { id: "plot2", title: "Max Range", color: LIME, lineWidth: 1, display: "data_window" },
  { id: "plot3", title: "Extreme Min Range", color: RED, lineWidth: 1, display: "data_window" },
  { id: "plot4", title: "Extreme Max Range", color: GREEN, lineWidth: 1, display: "data_window" },
  { id: "plot5", title: "Strength Range", color: BLUE, lineWidth: 1, display: "data_window" },
  { id: "plot6", title: "Moving Average", color: BLUE, lineWidth: 1 }
];
var shapeConfig = [
  { id: "shape0", kind: "shape", title: "Bullish Trend Reversal Point", style: "triangledown", location: "abovebar", color: RED, size: "small" },
  { id: "shape1", kind: "shape", title: "Bearish Trend Reversal Point", style: "triangleup", location: "belowbar", color: GREEN, size: "small" }
];
var alertConditions = [
  { id: "alert0", title: "Bullish Trend Reversal", message: "Possible reversal of bullish trend" },
  { id: "alert1", title: "Bearish Trend Reversal", message: "Possible reversal of bearish trend" }
];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "Extreme Trend Reversal Points [HeWhoMustNotBeNamed]",
  shortTitle: "ETRP[HWMNBN]",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function arrayWma(src, length) {
  let masum = 0;
  for (let i = 0; i <= length - 1; i++)
    masum += src[i] * (length - i);
  return masum / (length * (length + 1) / 2);
}
function arrayAvg(src) {
  let s = 0;
  let c = 0;
  for (const v of src) {
    if (!Number.isNaN(v)) {
      s += v;
      c++;
    }
  }
  return c > 0 ? s / c : NaN;
}
var NearestRankStep = class {
  constructor(length, percentages) {
    this.length = length;
    this.ranks = percentages.map((p) => Math.min(length, Math.max(1, Math.ceil(p / 100 * length))));
  }
  values = [];
  bars = [];
  pending = null;
  ranks;
  /** The percentiles on bar `i` (one per percentage) */
  step(i, v) {
    const values = this.values.slice();
    const bars = this.bars.slice();
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    values.splice(k, 0, v);
    bars.splice(k, 0, i);
    if (i >= this.length) {
      const old = bars.indexOf(i - this.length);
      values.splice(old, 1);
      bars.splice(old, 1);
    }
    this.pending = { values, bars };
    return this.ranks.map((rank) => i < this.length - 1 ? NaN : values[rank - 1]);
  }
  commit() {
    if (!this.pending)
      return;
    this.values = this.pending.values;
    this.bars = this.pending.bars;
    this.pending = null;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { type, length, level, history } = cfg;
  const value = barSource(cfg.source);
  const maxHistory = length - 1;
  const kEma = 2 / (length + 1);
  const maxStrength = level * (level + 1) / 2;
  const lag = cfg.realTimeAlerts ? 0 : 1;
  const maStep = () => {
    if (type === "ema")
      return taStep.ema(length);
    if (type === "rma")
      return taStep.rma(length);
    const m = type === "wma" ? taStep.wma() : taStep.sma();
    return { step: (v) => m.step(v, length), commit: () => m.commit() };
  };
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        ranks: new NearestRankStep(history, [
          50 - cfg.minMaxRangePercentile,
          50 + cfg.minMaxRangePercentile,
          50 - cfg.extremeMinMaxRangePercentile,
          50 + cfg.extremeMinMaxRangePercentile
        ]),
        ma: maStep(),
        crossUnder: taStep.crossunder(),
        crossOver: taStep.crossover(),
        strength: [],
        bull: [],
        bear: [],
        plots: Array.from({ length: 7 }, () => []),
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { mtx: [], arrMa: NaN, lastRow: [] },
        lists: [],
        series: []
      };
      s.steps = [s.ranks, s.ma, s.crossUnder, s.crossOver];
      s.lists = [s.markers, ...s.times];
      s.series = [s.strength, s.bull, s.bear, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      const src = value(bars[i]) ?? NaN;
      if (i === 0)
        v.mtx = [new Array(level + 1).fill(src)];
      const mtx = v.mtx;
      const row = [src];
      if (type === "ema") {
        for (let c2 = 1; c2 <= level; c2++)
          row.push(row[c2 - 1] * kEma + (1 - kEma) * mtx[0][c2]);
      } else if (type === "rma") {
        for (let c2 = 1; c2 <= level; c2++)
          row.push((mtx[0][c2] * (length - 1) + row[c2 - 1]) / length);
      } else {
        for (let c2 = 1; c2 <= level; c2++) {
          const tmp = [row[c2 - 1], ...mtx.map((r) => r[c2 - 1])];
          if (tmp.length >= length) {
            const sliced = tmp.slice(0, length);
            v.arrMa = type === "sma" ? arrayAvg(sliced) : arrayWma(sliced, length);
          }
          row.push(v.arrMa);
        }
      }
      let next = [row, ...mtx];
      if (next.length > maxHistory)
        next = next.slice(0, next.length - 1);
      v.mtx = next;
      v.lastRow = row;
      let st = 0;
      for (let a = 0; a <= level; a++) {
        for (let b = a + 1; b <= level; b++)
          if (gt(row[a], row[b]))
            st++;
      }
      s.strength[i] = st;
      const [minRange, maxRange, extremeMinRange, extremeMaxRange] = s.ranks.step(i, st).map((x) => x ?? NaN);
      const ma = s.ma.step(src) ?? NaN;
      const crossUnder = s.crossUnder.step(src, ma);
      const crossOver = s.crossOver.step(src, ma);
      const bull = i > 0 && s.strength[i - 1] === maxStrength && !!crossUnder;
      const bear = i > 0 && s.strength[i - 1] === 0 && !!crossOver;
      s.bull[i] = bull;
      s.bear[i] = bear;
      const p = s.plots;
      p[0][i] = { time, value: st };
      p[1][i] = { time, value: minRange };
      p[2][i] = { time, value: maxRange };
      p[3][i] = { time, value: extremeMinRange };
      p[4][i] = { time, value: extremeMaxRange };
      p[5][i] = {
        time,
        value: st > extremeMaxRange ? 2 : st > maxRange ? 1 : st > minRange ? 0 : st < extremeMinRange ? -1 : -2
      };
      const c = st > extremeMaxRange ? GREEN : st > maxRange ? LIME : st < extremeMinRange ? RED : st < minRange ? ORANGE : SILVER;
      p[6][i] = { time, value: ma, color: c };
      if (bull)
        s.markers.push({ id: "shape0", time, position: "aboveBar", shape: "triangleDown", color: RED, size: "small" });
      if (bear)
        s.markers.push({ id: "shape1", time, position: "belowBar", shape: "triangleUp", color: GREEN, size: "small" });
      [s.bull, s.bear].forEach((f, k) => {
        const on = i >= lag ? f[i - lag] : false;
        s.flags[k][i] = on;
        if (on)
          s.times[k].push(time);
      });
    },
    result(s, bars, chart) {
      const n = bars.length;
      const lines = [];
      const labels = [];
      if (n > 0) {
        const lastRow = s.vars.lastRow;
        const tick = mintickOf(chart);
        const t0 = bars[n - 1].time;
        const t10 = timeAfterLastBar(bars, 10, chart);
        const t20 = timeAfterLastBar(bars, 20, chart);
        for (let k = 1; k <= level; k++) {
          const levelColor = color.from_gradient(k, 1, level, GREEN, RED);
          const y = lastRow[k];
          lines.push({ time1: t0, price1: y, time2: t20, price2: y, color: levelColor, style: "solid" });
          labels.push({
            time: t10,
            price: y,
            text: `${type}(${k})
${str.tostring(pmath.round_to_mintick(y, tick))}`,
            style: "none",
            textColor: levelColor,
            size: "normal",
            color: String(color.new(levelColor, 100))
          });
        }
      }
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice()
        },
        markers: s.markers.slice(),
        lines,
        labels,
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
var ExtremeTrendReversalPoints = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  shapeConfig,
  alertConditions,
  drawingKinds
};
export {
  ExtremeTrendReversalPoints,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  shapeConfig
};

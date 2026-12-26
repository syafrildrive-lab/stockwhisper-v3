import {
  WindowStdev,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/reflex-trendflex.ts
import { taCore } from "oakscriptjs";
var defaultInputs = {
  source: "close",
  reflexPeriod: 20,
  trendflexPeriod: 20,
  showReflex: true,
  colorReflex: "#4A90E2",
  showTrendflex: true,
  colorTrendflex: "#E24A4A",
  showZeroLine: true,
  colorZeroLine: "#4DB8FF",
  showThreshold: true,
  colorThresholdTop: "#FFB340",
  colorThresholdBottom: "#A6FF4D",
  thresholdMode: "MAD",
  thresholdSource: "Reflex",
  thresholdPeriod: 50,
  thresholdMultiplier: 1.5,
  thresholdPercentile: 90
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "reflexPeriod", type: "int", title: "Reflex Period", defval: 20, min: 5, max: 50, step: 1 },
  { id: "trendflexPeriod", type: "int", title: "Trendflex Period", defval: 20, min: 5, max: 50, step: 1 },
  { id: "showReflex", type: "bool", title: "Reflex (Cycle Component)", defval: true },
  { id: "colorReflex", type: "color", title: "Reflex Color", defval: "#4A90E2" },
  { id: "showTrendflex", type: "bool", title: "Trendflex (Trend Component)", defval: true },
  { id: "colorTrendflex", type: "color", title: "Trendflex Color", defval: "#E24A4A" },
  { id: "showZeroLine", type: "bool", title: "Zero Line", defval: true },
  { id: "colorZeroLine", type: "color", title: "Zero Line Color", defval: "#4DB8FF" },
  { id: "showThreshold", type: "bool", title: "Dynamic Threshold", defval: true },
  { id: "colorThresholdTop", type: "color", title: "Threshold + Color", defval: "#FFB340" },
  { id: "colorThresholdBottom", type: "color", title: "Threshold - Color", defval: "#A6FF4D" },
  { id: "thresholdMode", type: "string", title: "Threshold mode", defval: "MAD", options: ["MAD", "Standard Deviation", "Percentile Rank"] },
  { id: "thresholdSource", type: "string", title: "Apply to", defval: "Reflex", options: ["Reflex", "Trendflex"] },
  { id: "thresholdPeriod", type: "int", title: "Period", defval: 50, min: 2, max: 200, step: 1 },
  { id: "thresholdMultiplier", type: "float", title: "Multiplier (k)", defval: 1.5, min: 0, max: 5, step: 0.1 },
  { id: "thresholdPercentile", type: "float", title: "Percentile (%)", defval: 90, min: 0, max: 100, step: 0.5 }
];
var plotConfig = [
  { id: "plot0", title: "Reflex", color: "#4A90E2", lineWidth: 2 },
  { id: "plot1", title: "Trendflex", color: "#E24A4A", lineWidth: 2 },
  { id: "plot2", title: "Threshold +", color: "#FFB340", lineWidth: 1 },
  { id: "plot3", title: "Threshold -", color: "#A6FF4D", lineWidth: 1 }
];
var metadata = {
  title: "Reflex & Trendflex",
  shortTitle: "xFlex",
  overlay: false
};
var SQRT2_PI = Math.sqrt(2) * Math.PI;
var MAD_SCALE = 0.6745;
var nz = (v) => isNaN(v) ? 0 : v;
var div = (x, y) => y === 0 ? NaN : x / y;
var PercentileNearestRankStep = class {
  values = [];
  bars = [];
  rank;
  len;
  count = 0;
  pending = NaN;
  stepped = false;
  constructor(length, percentage) {
    if (Math.trunc(length) <= 0)
      taCore.percentile_nearest_rank([], length, percentage);
    this.len = length;
    this.rank = Math.min(length, Math.max(1, Math.ceil(percentage / 100 * length)));
  }
  /** Position of the new value `v` in the sorted window */
  insertAt(v) {
    let k = 0;
    while (k < this.values.length && !(this.values[k] >= v))
      k++;
    return k;
  }
  step(v) {
    this.stepped = true;
    this.pending = v;
    const i = this.count;
    if (i < this.len - 1)
      return NaN;
    const k = this.insertAt(v);
    let removed = -1;
    if (i >= this.len) {
      const old = this.bars.indexOf(i - this.len);
      removed = old < 0 ? this.values.length : old < k ? old : old + 1;
    }
    let j = this.rank - 1;
    if (removed >= 0 && j >= removed)
      j++;
    return j < k ? this.values[j] : j === k ? v : this.values[j - 1];
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    const v = this.pending;
    const i = this.count++;
    const k = this.insertAt(v);
    this.values.splice(k, 0, v);
    this.bars.splice(k, 0, i);
    if (i >= this.len) {
      const old = this.bars.indexOf(i - this.len);
      this.values.splice(old, 1);
      this.bars.splice(old, 1);
    }
  }
};
function smootherCoefs(period) {
  const decay = Math.exp(-SQRT2_PI / (0.5 * period));
  const freq = Math.cos(SQRT2_PI / (0.5 * period));
  const f1 = 2 * decay * freq;
  const f2 = -decay * decay;
  const ci = (1 - f1 - f2) / 2;
  return [f1, f2, ci];
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const rp = cfg.reflexPeriod;
  const tp = cfg.trendflexPeriod;
  const [rf1, rf2, rci] = smootherCoefs(rp);
  const [tf1, tf2, tci] = smootherCoefs(tp);
  const sumIndices = rp * (rp + 1) / 2;
  const smooth = (src, out, i, f1, f2, ci) => {
    const s1 = i > 0 ? src[i - 1] : NaN;
    const o1 = i > 0 ? out[i - 1] : NaN;
    const o2 = i > 1 ? out[i - 2] : NaN;
    return ci * (nz(src[i]) + nz(s1)) + f1 * nz(o1) + f2 * nz(o2);
  };
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const dev = cfg.showThreshold && cfg.thresholdMode !== "Percentile Rank" ? new WindowStdev(cfg.thresholdPeriod) : null;
      const pct = cfg.showThreshold && cfg.thresholdMode === "Percentile Rank" ? new PercentileNearestRankStep(cfg.thresholdPeriod, cfg.thresholdPercentile) : null;
      const s = {
        dev,
        pct,
        src: [],
        reflexSm: [],
        trendSm: [],
        reflexArr: [],
        trendArr: [],
        thr: [],
        plots: [[], [], [], []],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [...dev ? [dev] : [], ...pct ? [pct] : []],
        vars: { reflexRms: NaN, trendRms: NaN, reflexSum: 0, trendSum: 0 },
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.src, s.reflexSm, s.trendSm, s.reflexArr, s.trendArr, s.thr, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      s.src[i] = value(b);
      let reflexValue = NaN;
      if (cfg.showReflex) {
        const sm = s.reflexSm;
        sm[i] = smooth(s.src, sm, i, rf1, rf2, rci);
        v.reflexSum = v.reflexSum + nz(i >= 1 ? sm[i - 1] : NaN) - nz(i >= rp + 1 ? sm[i - rp - 1] : NaN);
        const slope = i >= rp ? (sm[i - rp] - sm[i]) / rp : NaN;
        const avgDev = (rp * sm[i] + slope * sumIndices - v.reflexSum) / rp;
        v.reflexRms = 0.04 * avgDev * avgDev + 0.96 * nz(v.reflexRms);
        reflexValue = div(avgDev, Math.sqrt(v.reflexRms));
      }
      let trendflexValue = NaN;
      if (cfg.showTrendflex) {
        const sm = s.trendSm;
        sm[i] = smooth(s.src, sm, i, tf1, tf2, tci);
        v.trendSum = v.trendSum + nz(i >= 1 ? sm[i - 1] : NaN) - nz(i >= tp + 1 ? sm[i - tp - 1] : NaN);
        const x = (tp * sm[i] - v.trendSum) / tp;
        v.trendRms = 0.04 * x * x + 0.96 * nz(v.trendRms);
        trendflexValue = div(x, Math.sqrt(v.trendRms));
      }
      s.reflexArr[i] = reflexValue;
      s.trendArr[i] = trendflexValue;
      const osc = cfg.thresholdSource === "Reflex" ? s.reflexArr : s.trendArr;
      let thresholdValue = NaN;
      if (s.dev) {
        const sd = s.dev.step(osc[i]);
        thresholdValue = cfg.thresholdMode === "MAD" ? cfg.thresholdMultiplier * (MAD_SCALE * sd) : cfg.thresholdMultiplier * sd;
      } else if (s.pct) {
        thresholdValue = s.pct.step(Math.abs(osc[i]));
      }
      s.thr[i] = thresholdValue;
      s.plots[0][i] = { time: t, value: reflexValue, color: cfg.colorReflex };
      s.plots[1][i] = { time: t, value: trendflexValue, color: cfg.colorTrendflex };
      s.plots[2][i] = { time: t, value: thresholdValue, color: cfg.colorThresholdTop };
      s.plots[3][i] = { time: t, value: -thresholdValue, color: cfg.colorThresholdBottom };
      const p = i > 0;
      const o = osc[i], po = p ? osc[i - 1] : NaN;
      const th = thresholdValue, pth = p ? s.thr[i - 1] : NaN;
      const r = reflexValue, pr = p ? s.reflexArr[i - 1] : NaN;
      const tf = trendflexValue, ptf = p ? s.trendArr[i - 1] : NaN;
      const f = [
        cfg.showThreshold && o > th && po <= pth,
        cfg.showThreshold && o < -th && po >= -pth,
        r > 0 && pr <= 0,
        r < 0 && pr >= 0,
        tf > 0 && ptf <= 0,
        tf < 0 && ptf >= 0
      ];
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = f[k];
        if (f[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        // hline(showZeroLine ? 0 : na, 'Zero', colorZeroLine, display = showZeroLine ? display.all : display.none)
        hlines: cfg.showZeroLine ? [{ value: 0, options: { title: "Zero", color: cfg.colorZeroLine, linestyle: "dashed", linewidth: 1 } }] : [],
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Reflex & Trendflex: Above +Threshold", message: "xFlex: oscillator crossed above +threshold" },
  { id: "alert1", title: "Reflex & Trendflex: Below -Threshold", message: "xFlex: oscillator crossed below -threshold" },
  { id: "alert2", title: "Reflex & Trendflex: Reflex Above Zero", message: "xFlex: Reflex crossed above zero" },
  { id: "alert3", title: "Reflex & Trendflex: Reflex Below Zero", message: "xFlex: Reflex crossed below zero" },
  { id: "alert4", title: "Reflex & Trendflex: Trendflex Above Zero", message: "xFlex: Trendflex crossed above zero" },
  { id: "alert5", title: "Reflex & Trendflex: Trendflex Below Zero", message: "xFlex: Trendflex crossed below zero" }
];
var ReflexTrendflex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  ReflexTrendflex,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

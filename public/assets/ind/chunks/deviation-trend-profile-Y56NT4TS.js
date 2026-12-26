import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/deviation-trend-profile.ts
import { taStep, taCore, str, color } from "oakscriptjs";
var defaultInputs = {
  length: 50,
  mult1: 1,
  mult2: 2,
  mult3: 3,
  showTp: true,
  bins: 50,
  offset: 30,
  colUp: "#12D1EB",
  colDn: "#FA2856"
};
var inputConfig = [
  { id: "length", type: "int", title: "SMA Length", defval: 50, group: "SMA" },
  { id: "mult1", type: "int", title: "Standart Deviation 1", defval: 1, group: "Standart Deviation Levels" },
  { id: "mult2", type: "int", title: "Standart Deviation 2", defval: 2, group: "Standart Deviation Levels" },
  { id: "mult3", type: "int", title: "Standart Deviation 3", defval: 3, group: "Standart Deviation Levels" },
  { id: "showTp", type: "bool", title: "Show", defval: true, group: "Trend Distribution Profile" },
  { id: "bins", type: "int", title: "Bins Amount", defval: 50, group: "Trend Distribution Profile" },
  { id: "offset", type: "int", title: "Offset", defval: 30, group: "Trend Distribution Profile" },
  { id: "colUp", type: "color", title: "", defval: "#12D1EB", group: "Theme", inline: "c" },
  { id: "colDn", type: "color", title: "", defval: "#FA2856", group: "Theme", inline: "c" }
];
var plotConfig = [
  { id: "plot0", title: "SMA", color: "#2962FF", lineWidth: 3 }
];
var metadata = {
  title: "Deviation Trend Profile [BigBeluga]",
  shortTitle: "Deviation Trend Profile [BigBeluga]",
  overlay: true
};
var MAX_BOXES = 500;
var EPS = 1e-10;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var css = (c) => {
  const s = String(c);
  return color.t(s) >= 100 ? "transparent" : s;
};
var PercentileWindow = class {
  constructor(length, percentage) {
    this.length = length;
    this.percentage = percentage;
    taCore.percentile_linear_interpolation([], length, percentage);
  }
  values = [];
  bars = [];
  count = 0;
  /** The step of the current bar: its value, its insertion index, the post-insertion index of the value that leaves */
  v = NaN;
  k = 0;
  out = -1;
  stepped = false;
  /** Element `j` of the window after the insertion and the removal of this bar */
  at(j) {
    const p = this.out >= 0 && j >= this.out ? j + 1 : j;
    return p < this.k ? this.values[p] : p === this.k ? this.v : this.values[p - 1];
  }
  step(v) {
    const values = this.values;
    let k = 0;
    while (k < values.length && !(values[k] >= v))
      k++;
    this.v = v;
    this.k = k;
    const i = this.count;
    if (i >= this.length) {
      const o = this.bars.indexOf(i - this.length);
      this.out = o < k ? o : o + 1;
    } else {
      this.out = -1;
    }
    this.stepped = true;
    if (i < this.length - 1)
      return NaN;
    const { length, percentage } = this;
    const pos = percentage / 100 * length - 0.5;
    if (pos <= 0)
      return this.at(0);
    if (pos >= length - 1)
      return this.at(length - 1);
    const lo = Math.floor(pos);
    return this.at(lo) + (pos - lo) * (this.at(lo + 1) - this.at(lo));
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.splice(this.k, 0, this.v);
    this.bars.splice(this.k, 0, this.count);
    if (this.out >= 0) {
      this.values.splice(this.out, 1);
      this.bars.splice(this.out, 1);
    }
    this.count++;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { colUp, colDn } = cfg;
  const up50 = String(color.new(colUp, 50));
  const dn50 = String(color.new(colDn, 50));
  let CHART_FG = "";
  let CHART_BG = "";
  return {
    init(_bars, chart) {
      CHART_FG = foregroundColorOf(chart);
      CHART_BG = backgroundColorOf(chart);
      const s = {
        sma: new WindowSma(cfg.length),
        atrStep: taStep.atr(200),
        top: new PercentileWindow(500, 100),
        crossUp: taStep.crossover(),
        crossDown: taStep.crossunder(),
        avg: [],
        atr: [],
        avgColor: [],
        plot0: [],
        markers: [],
        steps: [],
        vars: { trend: false, startIndex: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.sma, s.atrStep, s.top, s.crossUp, s.crossDown];
      s.lists = [s.markers];
      s.series = [s.avg, s.atr, s.avgColor, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      const avg = s.sma.step(bars[i].close);
      s.avg[i] = avg;
      s.atr[i] = s.atrStep.step(bars[i].high, bars[i].low, bars[i].close);
      const avgDiff = i >= 5 ? avg - s.avg[i - 5] : NaN;
      const top = s.top.step(avgDiff);
      const avgCol = avgDiff / top;
      const crossUp = s.crossUp.step(avgCol, 0.1);
      const crossDown = s.crossDown.step(avgCol, -0.1);
      const avgColor = css(color.from_gradient(avgCol, -0.3, 0.3, colDn, colUp));
      s.avgColor[i] = avgColor;
      const trendPrev = v.trend;
      if (crossUp && !v.trend) {
        v.trend = true;
        v.startIndex = i;
      }
      if (crossDown && v.trend) {
        v.trend = false;
        v.startIndex = i;
      }
      const trend = v.trend;
      s.plot0[i] = { time, value: avg, color: avgColor };
      if (i > 0 && trend !== trendPrev && !Number.isNaN(avg)) {
        const c = trend ? colUp : colDn;
        s.markers.push({ id: trend ? "shape0" : "shape2", time, position: "atPriceMiddle", price: avg, shape: "circle", color: c, size: "tiny" });
        s.markers.push({ id: trend ? "shape1" : "shape3", time, position: "atPriceMiddle", price: avg, shape: "circle", color: trend ? up50 : dn50, size: "small" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const { avg, atr, avgColor } = s;
      const maxAt = (i) => avg[i] + atr[i] * cfg.mult3;
      const minAt = (i) => avg[i] - atr[i] * cfg.mult3;
      const lines = [];
      const labels = [];
      let boxes = [];
      if (n > 0) {
        const last = n - 1;
        const interval = barInterval(bars);
        const T = (index) => barTime(bars, index, interval);
        const lastColor = avgColor[last];
        const drawStdv = (mult, text, mid = false) => {
          const src = avg[last] + atr[last] * mult;
          if (mid && !Number.isNaN(avg[last])) {
            lines.push({ time1: T(last), price1: avg[last], time2: T(last + 5), price2: avg[last], color: lastColor, width: 2 });
          }
          if (Number.isNaN(src))
            return;
          lines.push({ time1: T(last), price1: src, time2: T(last + 5), price2: src, color: CHART_FG, width: 2 });
          labels.push({ time: T(last + 5), price: src, text, style: "label_left", color: css(color.new(CHART_FG, 100)), textColor: CHART_FG });
        };
        drawStdv(cfg.mult1, "+1", true);
        drawStdv(cfg.mult2, "+2");
        drawStdv(cfg.mult3, "+3");
        drawStdv(-cfg.mult1, "-1");
        drawStdv(-cfg.mult2, "-2");
        drawStdv(-cfg.mult3, "-3");
        if (cfg.showTp) {
          const bins = cfg.bins;
          const stepAt = (i) => (maxAt(i) - minAt(i)) / bins;
          const start = last + cfg.offset;
          const loockback = last - s.vars.startIndex;
          const bin = new Array(Math.max(0, bins)).fill(0);
          if (!Number.isNaN(loockback)) {
            for (let l = 0; l <= loockback; l++) {
              const c = bars[last - l].close;
              const mi = minAt(last - l);
              const st = stepAt(last - l);
              for (let k = 0; k < bin.length; k++) {
                const lower = mi + st * k;
                const upper = lower + st;
                if (ge(c, lower - st) && le(c, upper + st))
                  bin[k] += 1;
              }
            }
          }
          const binMax = bin.reduce((m, x) => Math.max(m, x), -Infinity);
          const step = stepAt(last);
          const dim = String(color.new(CHART_FG, 80));
          for (let j = 0; j < bin.length; j++) {
            const val = bin[j];
            const lower = minAt(last) + step * j;
            const upper = lower + step;
            if (boxes.length + 1 > MAX_BOXES + 5)
              boxes = boxes.slice(boxes.length + 1 - MAX_BOXES);
            if (Number.isNaN(lower) || Number.isNaN(upper))
              continue;
            boxes.push({
              time1: T(start - val),
              price1: upper,
              time2: T(start),
              price2: lower,
              bgColor: css(color.from_gradient(val, 0, binMax, dim, lastColor)),
              borderColor: val === 0 ? CHART_FG : CHART_BG
            });
          }
          if (!Number.isNaN(maxAt(last))) {
            const text = str.tostring(loockback);
            labels.push({
              time: T(start),
              price: maxAt(last),
              text,
              color: css(color.new(lastColor === "transparent" ? null : lastColor, 80)),
              textColor: CHART_FG,
              tooltip: text + " bars back beginnig of the trend"
            });
          }
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        lines,
        labels,
        boxes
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
var DeviationTrendProfile = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DeviationTrendProfile,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

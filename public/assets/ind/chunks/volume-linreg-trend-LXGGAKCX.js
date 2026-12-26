import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-linreg-trend.ts
var defaultInputs = {
  src: "close",
  len1: 20,
  len2: 50
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "len1", type: "int", title: "Short Term Length", defval: 20, min: 5 },
  { id: "len2", type: "int", title: "Long Term Length", defval: 50, min: 5 }
];
var plotConfig = [
  { id: "plot0", title: "Short Term", color: "#00FF00", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Long Term", color: "#008EFF", lineWidth: 3, style: "line" }
];
var metadata = {
  title: "Volume-Supported Linear Regression Trend",
  shortTitle: "VSLRT",
  overlay: false
};
var LinregPair = class {
  values = [];
  pending = NaN;
  stepped = false;
  len;
  r0 = NaN;
  r1 = NaN;
  constructor(length) {
    const len = Math.trunc(length);
    if (len <= 0)
      throw new Error(`linreg: length must be greater than 0, got ${len}`);
    this.len = Math.floor(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = this.len;
    const h = this.values;
    this.r0 = NaN;
    this.r1 = NaN;
    if (h.length < len - 1)
      return;
    const from = h.length - len + 1;
    if (isNaN(value))
      return;
    for (let j = from; j < h.length; j++)
      if (isNaN(h[j]))
        return;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;
    for (let j = 0; j < len; j++) {
      const x = j + 1;
      const y = j === len - 1 ? value : h[from + j];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumX2 += x * x;
    }
    const slope = (len * sumXY - sumX * sumY) / (len * sumX2 - sumX * sumX);
    const intercept = sumY / len - slope * sumX / len + slope;
    this.r0 = intercept + slope * (len - 1 - 0);
    this.r1 = intercept + slope * (len - 1 - 1);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.values.push(this.pending);
  }
};
function rate(tw, bw, body, cond) {
  const total = tw + bw + body;
  if (total === 0)
    return 0.5;
  const r = 0.5 * (tw + bw + (cond ? 2 * body : 0)) / total;
  return isNaN(r) ? 0.5 : r;
}
var ccol11 = "#00FF00";
var ccol12 = "#00BC00";
var ccol13 = "#00FF006f";
var ccol21 = "#FF0000";
var ccol22 = "#BF0000";
var ccol23 = "#FF00006f";
var col11 = "#008EFF";
var col12 = "#006ec5";
var col13 = "#024478";
var col21 = "#fd9701";
var col22 = "#CE7A00";
var col23 = "#663d00";
function study(inputs) {
  const { src, len1, len2 } = { ...defaultInputs, ...inputs };
  const source = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const lr = [];
      for (const len of [len1, len2])
        for (let k = 0; k < 3; k++)
          lr.push(new LinregPair(len));
      const s = { lr, shortPlot: [], longPlot: [], steps: lr, vars: {}, lists: [], series: [] };
      s.series = [s.shortPlot, s.longPlot];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const lr = s.lr;
      const v = source(b);
      const tw = b.high - Math.max(b.open, b.close);
      const bw = Math.min(b.open, b.close) - b.low;
      const body = Math.abs(b.close - b.open);
      const vol = b.volume ?? 0;
      const deltaUp = vol * rate(tw, bw, body, b.open <= b.close);
      const deltaDown = vol * rate(tw, bw, body, b.open > b.close);
      for (let k = 0; k < 6; k += 3) {
        lr[k].step(v);
        lr[k + 1].step(deltaUp);
        lr[k + 2].step(deltaDown);
      }
      const lr1_0 = lr[0].r0;
      const lr1_1 = lr[0].r1;
      const slopeVolUp = lr[1].r0 - lr[1].r1;
      const slopeVolDn = lr[2].r0 - lr[2].r1;
      const lr2_0 = lr[3].r0;
      const lr2_1 = lr[3].r1;
      const slopeVolUpLt = lr[4].r0 - lr[4].r1;
      const slopeVolDnLt = lr[5].r0 - lr[5].r1;
      if (i < len1 || lr1_0 == null || lr1_1 == null) {
        s.shortPlot[i] = { time: b.time, value: NaN };
      } else {
        const slopePrice = lr1_0 - lr1_1;
        let colCol;
        if (slopePrice > 0) {
          if (slopeVolUp > 0) {
            colCol = slopeVolUp > slopeVolDn ? ccol11 : ccol12;
          } else {
            colCol = ccol13;
          }
        } else if (slopePrice < 0) {
          if (slopeVolDn > 0) {
            colCol = slopeVolUp < slopeVolDn ? ccol21 : ccol22;
          } else {
            colCol = ccol23;
          }
        } else {
          colCol = "#808080";
        }
        s.shortPlot[i] = { time: b.time, value: slopePrice * len1, color: colCol };
      }
      if (i < len2 || lr2_0 == null || lr2_1 == null) {
        s.longPlot[i] = { time: b.time, value: NaN };
      } else {
        const slopePriceLt = lr2_0 - lr2_1;
        let lineCol;
        if (slopePriceLt > 0) {
          if (slopeVolUpLt > 0) {
            lineCol = slopeVolUpLt > slopeVolDnLt ? col11 : col12;
          } else {
            lineCol = col13;
          }
        } else if (slopePriceLt < 0) {
          if (slopeVolDnLt > 0) {
            lineCol = slopeVolUpLt < slopeVolDnLt ? col21 : col22;
          } else {
            lineCol = col23;
          }
        } else {
          lineCol = "#808080";
        }
        s.longPlot[i] = { time: b.time, value: slopePriceLt * len2, color: lineCol };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.shortPlot.slice(), plot1: s.longPlot.slice() }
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
var VolumeLinRegTrend = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeLinRegTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

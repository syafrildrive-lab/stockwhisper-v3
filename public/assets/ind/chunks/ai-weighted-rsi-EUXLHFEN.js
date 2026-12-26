import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ai-weighted-rsi.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  sigLen: 20,
  learnLen: 20
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 2 },
  { id: "sigLen", type: "int", title: "Signal Length", defval: 20, min: 2 },
  { id: "learnLen", type: "int", title: "Learning Window", defval: 20, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "AI-Weighted RSI", color: "#7E57C2", lineWidth: 1 },
  { id: "plot1", title: "AI-Weighted RSI Signal Line", color: color.yellow, lineWidth: 1 },
  { id: "plot2", title: "Zero", color: "transparent", lineWidth: 1, display: "none" }
];
var MID_COLOR = String(color.new("#787B86", 50));
var BAND_FILL = String(color.rgb(126, 87, 194, 90));
var hlineConfig = [
  { id: "hline_upper", price: 0.5, title: "AI-Weighted RSI Upper Band", color: "#787B86", linestyle: "dashed" },
  { id: "hline_mid", price: 0, title: "AI-Weighted RSI Middle Band", color: MID_COLOR, linestyle: "dashed" },
  { id: "hline_lower", price: -0.5, title: "AI-Weighted RSI Lower Band", color: "#787B86", linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill0", plot1: "hline_upper", plot2: "hline_lower", color: BAND_FILL }
];
var metadata = {
  title: "AI-Weighted RSI (Zeiierman)",
  shortTitle: "AI-Weighted RSI (Zeiierman)",
  overlay: false,
  precision: 1
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var nz = (v, r = 0) => Number.isFinite(v) ? v : r;
var div = (a, b) => b === 0 ? NaN : a / b;
function topkIndices(arr) {
  const sz = arr.length;
  const kk = Math.min(5, sz);
  const tmp = arr.map((v) => nz(v));
  const out = [];
  for (let k = 0; k < kk; k++) {
    let maxI = 0;
    let maxV = tmp[0];
    for (let j = 1; j < sz; j++) {
      const vj = tmp[j];
      if (isNaN(maxV) || !isNaN(vj) && gt(vj, maxV)) {
        maxV = vj;
        maxI = j;
      }
    }
    out.push(maxI);
    tmp[maxI] = NaN;
  }
  return out;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { rsiLen, sigLen, learnLen } = cfg;
  return {
    init() {
      const s = {
        rsi: taStep.rsi(rsiLen),
        atr: taStep.atr(200),
        corr: Array.from({ length: 5 }, () => taStep.correlation(learnLen)),
        zMean: Array.from({ length: 5 }, () => taStep.sma()),
        zStd: Array.from({ length: 5 }, () => taStep.stdev()),
        rsiMean: taStep.sma(),
        rsiStd: taStep.stdev(),
        signal: taStep.sma(),
        retLog: [],
        rsiVal: [],
        atrPct: [],
        volLogChg: [],
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.rsi, s.atr, ...s.corr, ...s.zMean, ...s.zStd, s.rsiMean, s.rsiStd, s.signal];
      s.series = [s.retLog, s.rsiVal, s.atrPct, s.volLogChg, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const vol = b.volume ?? NaN;
      const prevBar = i > 0 ? bars[i - 1] : null;
      const prev = (a) => i > 0 ? a[i - 1] : NaN;
      s.retLog[i] = Math.log(div(close, nz(prevBar ? prevBar.close : NaN, close)));
      const rsiVal = s.rsi.step(close);
      s.rsiVal[i] = rsiVal;
      const atr200 = s.atr.step(b.high, b.low, close);
      s.atrPct[i] = div(atr200, close);
      s.volLogChg[i] = Math.log(div(vol, nz(prevBar ? prevBar.volume ?? NaN : NaN, vol)));
      const yRsi = prev(s.rsiVal);
      const x = [
        nz(prev(s.retLog)),
        nz(prev(s.rsiVal)),
        nz(prev(s.atrPct)),
        nz(prev(s.volLogChg)),
        nz(prevBar ? prevBar.volume ?? NaN : NaN)
      ];
      const corrs = x.map((v, k) => s.corr[k].step(yRsi, v));
      const featZ = x.map((v, k) => {
        const m = s.zMean[k].step(v, learnLen);
        const sd = s.zStd[k].step(v, learnLen);
        return nz(gt(sd, 0) ? div(v - m, sd) : 0);
      });
      const rsiMean = s.rsiMean.step(yRsi, learnLen);
      const rsiStd = s.rsiStd.step(yRsi, learnLen);
      const topIdx = topkIndices(corrs.map((c) => Math.abs(nz(c))));
      const coef = [nz(corrs[0]), 1, nz(corrs[2]), nz(corrs[3]), nz(corrs[4])];
      let sum = 0;
      for (const idx of topIdx)
        sum += nz(coef[idx]) * nz(featZ[idx]);
      const predRsi = nz(rsiMean) + nz(rsiStd) * sum;
      const rsiWeight = Math.max(-2, Math.min(2, (50 - nz(predRsi)) / 50)) * -1;
      const maRsi = s.signal.step(rsiWeight, sigLen);
      s.plot0[i] = { time: b.time, value: rsiWeight };
      s.plot1[i] = { time: b.time, value: maRsi };
      s.plot2[i] = { time: b.time, value: 0 };
    },
    result(s, bars) {
      const n = bars.length;
      const constant = (v) => new Array(n).fill(v);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: hlineConfig.map((h) => ({ value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } })),
        fills: [
          // fill(rsiUpperBand, rsiLowerBand, color = color.rgb(126, 87, 194, 90))
          { plot1: "hline_upper", plot2: "hline_lower", options: { title: "AI-Weighted RSI Background Fill", color: BAND_FILL } },
          // fill(rsiPlot, midLinePlot, 0.5, 0, top_color = color.new(color.lime, 0), bottom_color = color.new(color.lime, 100))
          { plot1: "plot0", plot2: "plot2", options: { title: "Overbought Gradient Fill" }, gradient: {
            topValue: constant(0.5),
            bottomValue: constant(0),
            topColor: constant(String(color.new(color.lime, 0))),
            bottomColor: constant(String(color.new(color.lime, 100)))
          } },
          // fill(rsiPlot, midLinePlot, 0, -0.5, top_color = color.new(color.red, 100), bottom_color = color.new(color.red, 0))
          { plot1: "plot0", plot2: "plot2", options: { title: "Oversold Gradient Fill" }, gradient: {
            topValue: constant(0),
            bottomValue: constant(-0.5),
            topColor: constant(String(color.new(color.red, 100))),
            bottomColor: constant(String(color.new(color.red, 0)))
          } }
        ],
        markers: []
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
var AIWeightedRSI = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  AIWeightedRSI,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

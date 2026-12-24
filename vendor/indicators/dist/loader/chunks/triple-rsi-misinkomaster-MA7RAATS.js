import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/triple-rsi-misinkomaster.ts
import {
  taStep,
  getSourceSeries,
  color
} from "oakscriptjs";
var defaultInputs = {
  len: 30,
  src: "close"
};
var inputConfig = [
  { id: "len", type: "int", title: "TRSI Length", defval: 30, min: 3, step: 1, group: "TRSI", tooltip: "Changes the length of the TRSI" },
  { id: "src", type: "source", title: "Source", defval: "close", group: "TRSI" }
];
var COL_UP = String(color.rgb(0, 255, 0, 0));
var COL_DOWN = String(color.rgb(255, 0, 0, 0));
var FILL_UP = String(color.rgb(0, 222, 0, 65));
var FILL_DOWN = String(color.rgb(222, 0, 0, 65));
var plotConfig = [
  { id: "plot0", title: "TRSI", color: color.white, lineWidth: 3 },
  { id: "plot1", title: "Zero Line", color: color.white, lineWidth: 2, display: "pane" }
];
var metadata = {
  title: "Triple RSI | MisinkoMaster",
  shortTitle: "TRSI | MisinkoMaster",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const barValue = barSource(cfg.src);
  const halflen = Math.abs(Math.round(cfg.len / 2));
  const sqrtlen = Math.abs(Math.round(Math.sqrt(cfg.len)));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init(bars) {
      const rsi1 = taStep.rsi(sqrtlen);
      const rsi2 = taStep.rsi(halflen);
      const rsi3 = taStep.rsi(cfg.len);
      const rma1 = taStep.rma(halflen);
      const rma2 = taStep.rma(sqrtlen);
      const hma = taStep.hma(sqrtlen);
      const s = {
        rsi1,
        rsi2,
        rsi3,
        rma1,
        rma2,
        hma,
        ext: isBarSource(cfg.src) ? null : getSourceSeries(bars, cfg.src).toArray().map((v) => v ?? NaN),
        plot0: [],
        plot1: [],
        fillColors: [],
        bgColors: [],
        steps: [rsi1, rsi2, rsi3, rma1, rma2, hma],
        // var trend = 0; var col = color.white; var colT = color.white
        vars: { trend: 0, col: color.white, colT: color.white, trsi1: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.bgColors];
      s.series = [s.plot0, s.plot1, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const src = s.ext ? s.ext[i] : barValue(b);
      const raw = s.rsi1.step(src) - 50 + (s.rsi2.step(src) - 50) - (s.rsi3.step(src) - 50);
      const trsi = s.hma.step(s.rma2.step(s.rma1.step(raw)));
      const prevTrend = v.trend;
      const prev = i > 0 ? v.trsi1 : NaN;
      const L = trsi > 0 && prev <= 0;
      const Sx = trsi < 0 && prev >= 0;
      if (L && !Sx)
        v.trend = 1;
      if (Sx)
        v.trend = -1;
      if (gt(trsi, 0)) {
        v.col = COL_UP;
        v.colT = FILL_UP;
      }
      if (lt(trsi, 0)) {
        v.col = COL_DOWN;
        v.colT = FILL_DOWN;
      }
      s.plot0[i] = { time: b.time, value: trsi, color: v.col };
      s.plot1[i] = { time: b.time, value: 0, color: color.white };
      s.fillColors[i] = v.colT;
      if (i > 0 && v.trend !== prevTrend) {
        s.bgColors.push({ id: "bgcolor0", time: b.time, color: v.col });
        s.bgColors.push({ id: "bgcolor1", time: b.time, color: v.col, forceOverlay: true });
      }
      v.trsi1 = trsi;
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // fill(trsip, t, color = colT)
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Plots Background" }, colors: s.fillColors.slice() }],
        bgColors: s.bgColors.slice()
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
var TripleRsiMisinkoMaster = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TripleRsiMisinkoMaster,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

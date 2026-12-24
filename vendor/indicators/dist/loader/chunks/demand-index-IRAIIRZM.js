import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/demand-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  bsLength: 10,
  bsSmooth: 10,
  diSmaLength: 10,
  showDiSma: true
};
var inputConfig = [
  { id: "bsLength", type: "int", title: "Buy/Sell Power Length (EMA)", defval: 10, min: 1 },
  { id: "bsSmooth", type: "int", title: "Smooth Buy/Sell Power (EMA)", defval: 10, min: 1 },
  { id: "diSmaLength", type: "int", title: "Smooth Demand Index (SMA)", defval: 10, min: 1 },
  { id: "showDiSma", type: "bool", title: "Show DI SMA", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Zero Line", color: String(color.new(color.gray, 70)), lineWidth: 1 },
  { id: "plot1", title: "Demand Index", color: color.green, lineWidth: 2 },
  { id: "plot2", title: "DI SMA", color: color.white, lineWidth: 1 }
];
var metadata = {
  title: "Demand Index (Sibbet)",
  shortTitle: "Demand Index (Sibbet)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var max = (a, b) => Math.max(a, b);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const zeroColor = String(color.new(color.gray, 70));
  const up = String(color.new(color.green, 0));
  const down = String(color.new(color.red, 0));
  const white = String(color.new(color.white, 0));
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const emaVol = taStep.ema(cfg.bsLength);
      const bp = taStep.ema(cfg.bsSmooth);
      const sp = taStep.ema(cfg.bsSmooth);
      const diSma = new WindowSma(cfg.diSmaLength);
      const s = {
        emaVol,
        bp,
        sp,
        diSma,
        plots: [[], [], []],
        steps: [emaVol, bp, sp, diSma],
        vars: { denHL0: NaN, hl2c1: NaN },
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      if (i === 0)
        v.denHL0 = max(Math.abs(b.high - b.low), EPS);
      const denHL0 = v.denHL0;
      const cur = b.high + b.low + 2 * b.close;
      const volume = b.volume ?? NaN;
      const volNorm = volume / max(s.emaVol.step(volume), EPS);
      const prev = i > 0 && !isNaN(v.hl2c1) ? v.hl2c1 : cur;
      const bpExpArg = 0.375 * ((cur + prev) / denHL0) * ((prev - cur) / max(cur, EPS));
      const spExpArg = 0.375 * ((cur + prev) / denHL0) * ((cur - prev) / max(prev, EPS));
      const bpRaw = lt(cur, prev) ? volNorm / Math.exp(bpExpArg) : volNorm;
      const spRaw = gt(cur, prev) ? volNorm / Math.exp(spExpArg) : volNorm;
      v.hl2c1 = cur;
      const bp = s.bp.step(bpRaw);
      const sp = s.sp.step(spRaw);
      const greaterBP = gt(bp, sp);
      const equalBP = le(Math.abs(bp - sp), EPS);
      const q = greaterBP ? sp / max(bp, EPS) : equalBP ? 1 : bp / max(sp, EPS);
      const d = le(sp, bp) ? 100 * (1 - q) : 100 * (q - 1);
      const di = Number.isFinite(d) ? d : NaN;
      const diSma = s.diSma.step(di);
      s.plots[0][i] = { time: b.time, value: 0, color: zeroColor };
      s.plots[1][i] = { time: b.time, value: di, color: ge(di, 0) ? up : down };
      s.plots[2][i] = { time: b.time, value: cfg.showDiSma ? fin(diSma) : NaN, color: white };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() }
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
var DemandIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DemandIndex,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

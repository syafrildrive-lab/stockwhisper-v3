import {
  WindowExtreme,
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/15-minute-squeeze-scalper.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lengthBB: 20,
  multBB: 2,
  lengthKC: 20,
  multKC: 1.5,
  useTrueRange: true
};
var inputConfig = [
  { id: "lengthBB", type: "int", title: "BB Length", defval: 20 },
  { id: "multBB", type: "float", title: "BB MultFactor", defval: 2 },
  { id: "lengthKC", type: "int", title: "KC Length", defval: 20 },
  { id: "multKC", type: "float", title: "KC MultFactor", defval: 1.5 },
  { id: "useTrueRange", type: "bool", title: "Use TrueRange (KC)", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Momentum Histogram", color: color.lime, lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "Squeeze Status", color: color.blue, lineWidth: 2, style: "cross" }
];
var metadata = {
  title: "Squeeze Momentum Scalper [15m]",
  shortTitle: "SQZ_Scalp",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const nz = (v) => Number.isFinite(v) ? v : 0;
  return {
    init() {
      const basis = new WindowSma(cfg.lengthBB);
      const sd = new WindowStdev(cfg.lengthBB);
      const ma = new WindowSma(cfg.lengthKC);
      const tr = taStep.tr();
      const rangema = new WindowSma(cfg.lengthKC);
      const hh = new WindowExtreme(false, cfg.lengthKC);
      const ll = new WindowExtreme(true, cfg.lengthKC);
      const lr = taStep.linreg(cfg.lengthKC, 0);
      const s = {
        basis,
        sd,
        ma,
        tr,
        rangema,
        hh,
        ll,
        lr,
        val: [],
        sqzOn: [],
        plot0: [],
        plot1: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [basis, sd, ma, tr, rangema, hh, ll, lr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.val, s.sqzOn, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const basis = s.basis.step(close);
      const sd = s.sd.step(close);
      const upperBB = basis + cfg.multBB * sd;
      const lowerBB = basis - cfg.multBB * sd;
      const ma = s.ma.step(close);
      const trv = s.tr.step(b.high, b.low, b.close);
      const rangeVal = cfg.useTrueRange ? trv : b.high - b.low;
      const rangema = s.rangema.step(rangeVal);
      const upperKC = ma + rangema * cfg.multKC;
      const lowerKC = ma - rangema * cfg.multKC;
      const hh = s.hh.step(b.high);
      const ll = s.ll.step(b.low);
      const val = s.lr.step(close - ((hh + ll) / 2 + ma) / 2);
      s.val[i] = val;
      const sqzOn = gt(lowerBB, lowerKC) && lt(upperBB, upperKC);
      s.sqzOn[i] = sqzOn;
      const pv = i > 0 ? s.val[i - 1] : NaN;
      const prev = i > 0 ? nz(pv) : 0;
      const c = gt(val, 0) ? gt(val, prev) ? color.lime : color.green : lt(val, prev) ? color.red : color.maroon;
      s.plot0[i] = { time: b.time, value: val, color: c };
      const sqzOff = lt(lowerBB, lowerKC) && gt(upperBB, upperKC);
      const noSqz = !sqzOn && !sqzOff;
      s.plot1[i] = { time: b.time, value: 0, color: noSqz ? color.blue : sqzOn ? color.red : color.green };
      const fired = i > 0 && s.sqzOn[i - 1] && !sqzOn;
      const longEntry = val > 0 && pv <= 0;
      const shortEntry = val < 0 && pv >= 0;
      const f = [fired, longEntry, shortEntry];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = f[k];
        if (f[k])
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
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
  { id: "alert0", title: "Squeeze Fired", message: "Volatility Squeeze has FIRED! Check histogram for direction." },
  { id: "alert1", title: "Long Momentum", message: "Momentum has crossed bullish." },
  { id: "alert2", title: "Short Momentum", message: "Momentum has crossed bearish." }
];
var SqueezeMomentumScalper = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SqueezeMomentumScalper,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

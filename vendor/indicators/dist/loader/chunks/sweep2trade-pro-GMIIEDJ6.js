import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sweep2trade-pro.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  {
    id: "alert0",
    title: "S2T Pro [CHE] BUY: Sequence complete",
    message: "S2T Pro [CHE] \u2013 BUY: Bullish sweep \u2192 T3\u2191 \u2192 confirmation (trend filter possibly active)."
  },
  { id: "alert1", title: "S2T Pro [CHE] SWEEP Long (bullish)", message: "S2T Pro [CHE] \u2013 SWEEP LONG (bullish) cleared (T3 rising)." },
  {
    id: "alert2",
    title: "S2T Pro [CHE] SELL: Sequence complete",
    message: "S2T Pro [CHE] \u2013 SELL: Bearish sweep \u2192 T3\u2193 \u2192 confirmation (trend filter possibly active)."
  },
  { id: "alert3", title: "S2T Pro [CHE] SWEEP Short (bearish)", message: "S2T Pro [CHE] \u2013 SWEEP SHORT (bearish) cleared (T3 falling)." }
];
var defaultInputs = {
  t3Length: 4,
  t3VolumeFactor: 0.7,
  r2Len: 100,
  r2Min: 0.2,
  useTrendFilter: true,
  dipWindow: 8,
  extendTimeoutOnPhase2: true,
  swingLook: 20,
  bosLb: 5,
  useWickBOS: true,
  requireBOS: true,
  needT3Close: true
};
var inputConfig = [
  { id: "t3Length", type: "int", title: "T3 Length", defval: 4, min: 1, step: 1 },
  { id: "t3VolumeFactor", type: "float", title: "T3 Volume Factor", defval: 0.7, min: 0, max: 1, step: 0.1 },
  { id: "r2Len", type: "int", title: "R\xB2 Lookback", defval: 100, min: 20 },
  { id: "r2Min", type: "float", title: "R\xB2 Minimum Threshold", defval: 0.2, min: 0, max: 1, step: 0.01 },
  { id: "useTrendFilter", type: "bool", title: "Regime Filter active", defval: true },
  { id: "dipWindow", type: "int", title: "Max bars for sequence (timeout)", defval: 8, min: 1, max: 50 },
  { id: "extendTimeoutOnPhase2", type: "bool", title: "Restart timeout after T3 direction", defval: true },
  { id: "swingLook", type: "int", title: "Swing lookback for sweep (High/Low)", defval: 20, min: 5 },
  { id: "bosLb", type: "int", title: "BOS lookback (micro pivot)", defval: 5, min: 2 },
  { id: "useWickBOS", type: "bool", title: "BOS: Wick is sufficient", defval: true },
  { id: "requireBOS", type: "bool", title: "Require BOS", defval: true },
  { id: "needT3Close", type: "bool", title: "Require close above/below T3", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "S2T T3", color: color.green, lineWidth: 2 }
];
var metadata = {
  title: "Sweep2Trade Pro [CHE]",
  shortTitle: "S2T Pro",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var PINE_TEXT = "#2962FF";
var ExactSum = class {
  len;
  values = [];
  p = new Float64Array(64);
  pn = 0;
  q = new Float64Array(64);
  qn = 0;
  last = NaN;
  next = NaN;
  pending = NaN;
  stepped = false;
  constructor(length) {
    this.len = Math.floor(length);
  }
  add(x) {
    const q = this.q;
    const n = this.qn;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = q[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        q[i++] = lo;
      x = hi;
    }
    if (i === q.length) {
      const grown = new Float64Array(q.length * 2);
      grown.set(q);
      this.q = grown;
    }
    this.q[i] = x;
    this.qn = i + 1;
  }
  round() {
    const p = this.q;
    let n = this.qn;
    if (n === 0)
      return 0;
    let hi = p[--n];
    while (n > 0) {
      const x = hi;
      const y = p[--n];
      hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0) {
        if (n > 0 && (lo < 0 && p[n - 1] < 0 || lo > 0 && p[n - 1] > 0)) {
          const y2 = lo * 2;
          const x2 = hi + y2;
          if (y2 === x2 - hi)
            hi = x2;
        }
        break;
      }
    }
    return hi;
  }
  /** The sum with `x` on this bar (an na value keeps the previous sum) */
  step(x) {
    const len = this.len;
    this.stepped = len >= 1;
    if (!this.stepped)
      return NaN;
    if (x === void 0 || x === null || !Number.isFinite(x)) {
      this.pending = NaN;
      this.next = this.last;
      return this.last;
    }
    if (this.q.length < this.p.length)
      this.q = new Float64Array(this.p.length);
    const p = this.p;
    const q = this.q;
    for (let k = 0; k < this.pn; k++)
      q[k] = p[k];
    this.qn = this.pn;
    const count = this.values.length;
    if (count >= len)
      this.add(-this.values[count - len]);
    this.add(x);
    this.pending = x;
    this.next = count + 1 >= len ? this.round() : NaN;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    if (Number.isNaN(this.pending))
      return;
    this.values.push(this.pending);
    const p = this.p;
    this.p = this.q;
    this.pn = this.qn;
    this.q = p;
  }
};
var ExactCorrelation = class {
  len;
  sums;
  constructor(length) {
    taStep.correlation(length).step(NaN, NaN);
    this.len = Math.floor(length);
    this.sums = Array.from({ length: 5 }, () => new ExactSum(length));
  }
  step(a, b) {
    const [xy, x, y, xx, yy] = this.sums;
    const len = this.len;
    const fin = (v) => v !== void 0 && v !== null && Number.isFinite(v);
    const sumX = x.step(a);
    const sumY = y.step(b);
    const mxy = xy.step(a * b) / len;
    const cov = mxy - sumX / len * (sumY / len);
    const meanX = sumX / len;
    const meanY = sumY / len;
    const vx = xx.step(fin(a) ? a * a : NaN) / len - meanX * meanX;
    const vy = yy.step(fin(b) ? b * b : NaN) / len - meanY * meanY;
    if (Number.isNaN(cov))
      return NaN;
    if (Math.abs(cov) <= 1e-10)
      return 0;
    const denominator = Math.sqrt(vx * vy);
    return denominator === 0 ? NaN : cov / denominator;
  }
  commit() {
    for (const s of this.sums)
      s.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.t3Length;
  const c1 = cfg.t3VolumeFactor;
  const c2 = c1 * 3;
  const c3 = c1 * 3;
  const c4 = c1;
  const prev = (a, i, k = 1) => i - k >= 0 ? a[i - k] : NaN;
  return {
    init() {
      const s = {
        xe: Array.from({ length: 6 }, () => taStep.ema(len)),
        corr: new ExactCorrelation(cfg.r2Len),
        lowestStep: taStep.lowest(),
        highestStep: taStep.highest(),
        bosHighStep: taStep.highest(),
        bosLowStep: taStep.lowest(),
        t3: [],
        lowest: [],
        highest: [],
        bosHigh: [],
        bosLow: [],
        plot0: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [],
        vars: { phaseL: 0, phaseS: 0, timeoutBarL: NaN, timeoutBarS: NaN, prevBull: false, prevBear: false },
        lists: [],
        series: []
      };
      s.steps = [...s.xe, s.corr, s.lowestStep, s.highestStep, s.bosHighStep, s.bosLowStep];
      s.lists = [s.markers, ...s.times];
      s.series = [s.t3, s.lowest, s.highest, s.bosHigh, s.bosLow, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const hlc3 = (b.high + b.low + b.close) / 3;
      const xe1 = s.xe[0].step(hlc3);
      const xe2 = s.xe[1].step(xe1);
      const xe3 = s.xe[2].step(xe2);
      const xe4 = s.xe[3].step(xe3);
      const xe5 = s.xe[4].step(xe4);
      const xe6 = s.xe[5].step(xe5);
      const t3 = s.t3;
      t3[i] = xe6 * c4 + xe5 * -c3 + xe4 * c2 + xe3 * -c1 + xe2;
      const r = s.corr.step(b.close, i);
      s.lowest[i] = s.lowestStep.step(b.low, cfg.swingLook);
      s.highest[i] = s.highestStep.step(b.high, cfg.swingLook);
      s.bosHigh[i] = s.bosHighStep.step(b.high, cfg.bosLb);
      s.bosLow[i] = s.bosLowStep.step(b.low, cfg.bosLb);
      s.plot0[i] = { time: b.time, value: t3[i], color: lt(t3[i], hlc3) ? color.green : color.red };
      const r2 = Math.pow(r, 2);
      const upChain = gt(t3[i], prev(t3, i)) && gt(prev(t3, i), prev(t3, i, 2)) && gt(prev(t3, i, 2), prev(t3, i, 3));
      const downChain = lt(t3[i], prev(t3, i)) && lt(prev(t3, i), prev(t3, i, 2)) && lt(prev(t3, i, 2), prev(t3, i, 3));
      const trendUp = gt(b.close, t3[i]) && upChain && gt(r2, cfg.r2Min);
      const trendDown = lt(b.close, t3[i]) && downChain && gt(r2, cfg.r2Min);
      const priorLowest = prev(s.lowest, i);
      const bullishSweep = lt(b.low, priorLowest) && gt(b.close, priorLowest);
      const newBullish = bullishSweep && !v.prevBull;
      const priorHighest = prev(s.highest, i);
      const bearishSweep = gt(b.high, priorHighest) && lt(b.close, priorHighest);
      const newBearish = bearishSweep && !v.prevBear;
      v.prevBull = bullishSweep;
      v.prevBear = bearishSweep;
      const lvlH = prev(s.bosHigh, i);
      const lvlH1 = prev(s.bosHigh, i, 2);
      const lvlL = prev(s.bosLow, i);
      const lvlL1 = prev(s.bosLow, i, 2);
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const bosLong = cfg.useWickBOS ? gt(b.high, lvlH) : b.close > lvlH && close1 <= lvlH1;
      const bosShort = cfg.useWickBOS ? lt(b.low, lvlL) : b.close < lvlL && close1 >= lvlL1;
      const bullClose = ge(b.close, b.high - (b.high - b.low) * 0.25);
      const bearClose = le(b.close, b.low + (b.high - b.low) * 0.25);
      const aboveT3 = isNaN(t3[i]) ? true : gt(b.close, t3[i]);
      const belowT3 = isNaN(t3[i]) ? true : lt(b.close, t3[i]);
      const confirmLong = (cfg.requireBOS ? bosLong : true) && bullClose && (cfg.needT3Close ? aboveT3 : true);
      const confirmShort = (cfg.requireBOS ? bosShort : true) && bearClose && (cfg.needT3Close ? belowT3 : true);
      if (newBullish) {
        v.phaseL = 1;
        v.timeoutBarL = i + cfg.dipWindow;
      }
      if (newBearish) {
        v.phaseS = 1;
        v.timeoutBarS = i + cfg.dipWindow;
      }
      if (v.phaseL > 0 && !isNaN(v.timeoutBarL) && i > v.timeoutBarL) {
        v.phaseL = 0;
        v.timeoutBarL = NaN;
      }
      if (v.phaseS > 0 && !isNaN(v.timeoutBarS) && i > v.timeoutBarS) {
        v.phaseS = 0;
        v.timeoutBarS = NaN;
      }
      const t3Up = gt(t3[i], prev(t3, i));
      const t3Down = lt(t3[i], prev(t3, i));
      const sweepSignalLong = v.phaseL === 1 && t3Up;
      const sweepSignalShort = v.phaseS === 1 && t3Down;
      if (sweepSignalLong) {
        v.phaseL = 2;
        if (cfg.extendTimeoutOnPhase2)
          v.timeoutBarL = i + cfg.dipWindow;
      }
      if (sweepSignalShort) {
        v.phaseS = 2;
        if (cfg.extendTimeoutOnPhase2)
          v.timeoutBarS = i + cfg.dipWindow;
      }
      const buySignal = v.phaseL === 2 && confirmLong && (cfg.useTrendFilter ? trendUp : true);
      const sellSignal = v.phaseS === 2 && confirmShort && (cfg.useTrendFilter ? trendDown : true);
      if (buySignal) {
        v.phaseL = 0;
        v.timeoutBarL = NaN;
      }
      if (sellSignal) {
        v.phaseS = 0;
        v.timeoutBarS = NaN;
      }
      const t = b.time;
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sweepSignalLong;
      s.flags[2][i] = sellSignal;
      s.flags[3][i] = sweepSignalShort;
      if (buySignal)
        s.times[0].push(t);
      if (sweepSignalLong)
        s.times[1].push(t);
      if (sellSignal)
        s.times[2].push(t);
      if (sweepSignalShort)
        s.times[3].push(t);
      if (sweepSignalLong) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "xcross",
          color: color.aqua,
          text: "SWEEP L OK",
          textColor: PINE_TEXT,
          size: "tiny"
        });
      }
      if (buySignal) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "triangleUp",
          color: color.lime,
          text: "BUY",
          textColor: PINE_TEXT,
          size: "small"
        });
      }
      if (sweepSignalShort) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "xcross",
          color: color.fuchsia,
          text: "SWEEP S OK",
          textColor: PINE_TEXT,
          size: "tiny"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.red,
          text: "SELL",
          textColor: PINE_TEXT,
          size: "small"
        });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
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
var Sweep2TradePro = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Sweep2TradePro,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

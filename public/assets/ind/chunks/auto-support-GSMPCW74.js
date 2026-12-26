import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/auto-support.ts
var defaultInputs = {
  sensitivity: 10
};
var inputConfig = [
  { id: "sensitivity", type: "int", title: "Sensitivity", defval: 10, min: 1, max: 10 }
];
var MULTIPLIERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30, 35, 40, 45, 50, 75, 100, 150, 200, 250, 300, 350, 400, 450, 500];
var R_COLOR = "rgba(255,0,0,0.15)";
var S_COLOR = "rgba(0,0,255,0.15)";
var plotConfig = MULTIPLIERS.flatMap((m) => [
  { id: `r${m}`, title: `Resistance ${m}x`, color: R_COLOR, lineWidth: 2 },
  { id: `s${m}`, title: `Support ${m}x`, color: S_COLOR, lineWidth: 2 }
]);
var metadata = {
  title: "Auto-Support",
  shortTitle: "AutoSup",
  overlay: true
};
var WindowExtreme = class {
  constructor(lowest) {
    this.lowest = lowest;
    this.pref = lowest ? -0 : 0;
  }
  /** Candidates: index among the kept values and value, from the best to the worst (the oldest first on ties) */
  qi = [];
  qv = [];
  head = 0;
  kept = 0;
  bars = 0;
  /** Kept index of the last preferred zero */
  lastPref = -1;
  len = 1;
  pending = NaN;
  stepped = false;
  pref;
  step(value, length) {
    this.stepped = true;
    this.pending = value;
    const len = Math.trunc(length);
    this.len = len;
    const own = Number.isFinite(value);
    const n = this.kept + (own ? 1 : 0);
    if (this.bars < len - 1 || n === 0)
      return NaN;
    const from = n - len;
    let h = this.head;
    while (h < this.qi.length && this.qi[h] < from)
      h++;
    let best;
    if (h < this.qi.length) {
      best = this.qv[h];
      if (own && (this.lowest ? value < best : value > best))
        best = value;
    } else {
      best = value;
    }
    if (best === 0) {
      const hasPref = own && Object.is(value, this.pref) || this.lastPref >= from;
      return hasPref ? this.pref : -this.pref;
    }
    return best;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const x = this.pending;
    if (Number.isFinite(x)) {
      const { qi, qv } = this;
      while (qi.length > this.head) {
        const last = qv[qv.length - 1];
        if (!(this.lowest ? last > x : last < x))
          break;
        qi.pop();
        qv.pop();
      }
      qi.push(this.kept);
      qv.push(x);
      if (Object.is(x, this.pref))
        this.lastPref = this.kept;
      this.kept++;
    }
    const from = this.kept - this.len;
    while (this.head < this.qi.length && this.qi[this.head] < from)
      this.head++;
    if (this.head > 1024 && this.head * 2 > this.qi.length) {
      this.qi = this.qi.slice(this.head);
      this.qv = this.qv.slice(this.head);
      this.head = 0;
    }
  }
};
function study(inputs) {
  const { sensitivity } = { ...defaultInputs, ...inputs };
  const lens = MULTIPLIERS.map((m) => sensitivity * m);
  return {
    init() {
      const highs = MULTIPLIERS.map(() => new WindowExtreme(false));
      const lows = MULTIPLIERS.map(() => new WindowExtreme(true));
      const s = {
        highs,
        lows,
        rPlots: MULTIPLIERS.map(() => []),
        sPlots: MULTIPLIERS.map(() => []),
        steps: [...highs, ...lows],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [...s.rPlots, ...s.sPlots];
      return s;
    },
    bar(s, i, bars) {
      const { time, close } = bars[i];
      for (let k = 0; k < lens.length; k++) {
        const len = lens[k];
        const hi = s.highs[k].step(close, Math.max(len, 1));
        const lo = s.lows[k].step(close, Math.max(len, 1));
        const ready = i >= len - 1;
        s.rPlots[k][i] = { time, value: ready ? hi : NaN };
        s.sPlots[k][i] = { time, value: ready ? lo : NaN };
      }
    },
    result(s) {
      const plots = {};
      MULTIPLIERS.forEach((m, k) => {
        plots[`r${m}`] = s.rPlots[k].slice();
        plots[`s${m}`] = s.sPlots[k].slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var AutoSupport = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AutoSupport,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

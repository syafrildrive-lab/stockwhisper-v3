import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/twin-range-filter.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  fastPeriod: 27,
  fastRange: 1.6,
  slowPeriod: 55,
  slowRange: 2
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "fastPeriod", type: "int", title: "Fast period", defval: 27, min: 1 },
  { id: "fastRange", type: "float", title: "Fast range", defval: 1.6, min: 0.1 },
  { id: "slowPeriod", type: "int", title: "Slow period", defval: 55, min: 1 },
  { id: "slowRange", type: "float", title: "Slow range", defval: 2, min: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Twin Range Filter",
  shortTitle: "TRF",
  overlay: true
};
function smoothRange(x, t, m) {
  const absChange = x.map((v, i) => i > 0 ? Math.abs(v - x[i - 1]) : NaN);
  return taCore.ema(taCore.ema(absChange, t), t * 2 - 1).map((v) => v * m);
}
function rangeFilter(x, r) {
  const out = new Array(x.length);
  let prevRaw = NaN;
  for (let i = 0; i < x.length; i++) {
    const p = Number.isFinite(prevRaw) ? prevRaw : 0;
    const v = x[i] > p ? x[i] - r[i] < p ? p : x[i] - r[i] : x[i] + r[i] > p ? p : x[i] + r[i];
    out[i] = Number.isFinite(v) ? v : NaN;
    prevRaw = out[i];
  }
  return out;
}
function study(inputs) {
  const { fastPeriod, fastRange, slowPeriod, slowRange, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const ema1a = taStep.ema(fastPeriod);
      const ema1b = taStep.ema(fastPeriod * 2 - 1);
      const ema2a = taStep.ema(slowPeriod);
      const ema2b = taStep.ema(slowPeriod * 2 - 1);
      const s = {
        ema1a,
        ema1b,
        ema2a,
        ema2b,
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [ema1a, ema1b, ema2a, ema2b],
        vars: { prevSource: NaN, prevFilt: NaN, upward: 0, downward: 0, condIni: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const x = value(b);
      const s1 = i > 0 ? v.prevSource : NaN;
      const absChange = i > 0 ? Math.abs(x - s1) : NaN;
      const smrng1 = s.ema1b.step(s.ema1a.step(absChange)) * fastRange;
      const smrng2 = s.ema2b.step(s.ema2a.step(absChange)) * slowRange;
      const r = (smrng1 + smrng2) / 2;
      const p = Number.isFinite(v.prevFilt) ? v.prevFilt : 0;
      const raw = x > p ? x - r < p ? p : x - r : x + r > p ? p : x + r;
      const filt = Number.isFinite(raw) ? raw : NaN;
      const f1 = i > 0 ? v.prevFilt : NaN;
      const up1 = v.upward, dn1 = v.downward;
      const upward = filt > f1 ? up1 + 1 : filt < f1 ? 0 : up1;
      const downward = filt < f1 ? dn1 + 1 : filt > f1 ? 0 : dn1;
      const longCond = x > filt && x > s1 && upward > 0 || x > filt && x < s1 && upward > 0;
      const shortCond = x < filt && x < s1 && downward > 0 || x < filt && x > s1 && downward > 0;
      const long = longCond && v.condIni === -1;
      const short = shortCond && v.condIni === 1;
      if (long) {
        s.markers.push({ id: "shape0", time: b.time, position: "belowBar", shape: "labelUp", color: "#00E676", text: "Long", textColor: "#000000", size: "tiny" });
      }
      if (short) {
        s.markers.push({ id: "shape1", time: b.time, position: "aboveBar", shape: "labelDown", color: "#FF5252", text: "Short", textColor: "#FFFFFF", size: "tiny" });
      }
      v.condIni = longCond ? 1 : shortCond ? -1 : v.condIni;
      v.prevSource = x;
      v.prevFilt = filt;
      v.upward = upward;
      v.downward = downward;
      [long, short].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        // the original plots only the two labels
        plots: {},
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
var alertConditions = [
  { id: "alert0", title: "Long", message: "Long" },
  { id: "alert1", title: "Short", message: "Short" }
];
var TwinRangeFilter = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  TwinRangeFilter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig,
  rangeFilter,
  smoothRange
};

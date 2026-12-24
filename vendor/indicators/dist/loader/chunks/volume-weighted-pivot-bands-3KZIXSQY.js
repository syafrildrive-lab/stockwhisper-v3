import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-pivot-bands.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 20,
  multR: 0.25,
  multS: 0.25,
  smoothPivot: true,
  pivotSmoothLength: 20,
  offsetPivots: 0
};
var inputConfig = [
  { id: "length", type: "int", title: "Rolling Length", defval: 20 },
  { id: "multR", type: "float", title: "Multiplier for R Levels", defval: 0.25 },
  { id: "multS", type: "float", title: "Multiplier for S Levels", defval: 0.25 },
  { id: "smoothPivot", type: "bool", title: "Smooth Pivot?", defval: true },
  { id: "pivotSmoothLength", type: "int", title: "Pivot Smooth Length (SMA)", defval: 20 },
  { id: "offsetPivots", type: "int", title: "Pivot Plot Offset", defval: 0 }
];
var plotConfig = [
  { id: "plot0", title: "R1", color: color.fuchsia, lineWidth: 2 },
  { id: "plot1", title: "R2", color: color.fuchsia, lineWidth: 2 },
  { id: "plot2", title: "R3", color: color.fuchsia, lineWidth: 2 },
  { id: "plot3", title: "R4", color: color.fuchsia, lineWidth: 2 },
  { id: "plot4", title: "R5", color: color.fuchsia, lineWidth: 2 },
  { id: "plot5", title: "S1", color: color.lime, lineWidth: 2 },
  { id: "plot6", title: "S2", color: color.lime, lineWidth: 2 },
  { id: "plot7", title: "S3", color: color.lime, lineWidth: 2 },
  { id: "plot8", title: "S4", color: color.lime, lineWidth: 2 },
  { id: "plot9", title: "S5", color: color.lime, lineWidth: 2 },
  { id: "plot10", title: "VWAP Pivot", color: color.gray, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Volume-Weighted Pivot Bands",
  shortTitle: "Volume-Weighted Pivot Bands",
  overlay: true
};
var EPS = 1e-10;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var nz = (x) => isNaN(x) ? 0 : x;
var LINE_COLORS = [...new Array(5).fill(color.fuchsia), ...new Array(5).fill(color.lime), color.gray];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length } = cfg;
  const off = cfg.offsetPivots;
  const vol = (b) => {
    const v = b.volume;
    return v === void 0 || v === null ? NaN : v;
  };
  const price = (b) => (b.high + b.low + b.close) / 3;
  return {
    init() {
      const s = {
        sma: cfg.smoothPivot ? new WindowSma(cfg.pivotSmoothLength) : null,
        hh: new WindowExtreme(false, length),
        ll: new WindowExtreme(true, length),
        lines: Array.from({ length: 11 }, () => []),
        points: Array.from({ length: 11 }, () => []),
        flags: Array.from({ length: 10 }, () => []),
        times: Array.from({ length: 10 }, () => []),
        steps: [],
        vars: { volSum: NaN, volPriceSum: NaN },
        lists: [],
        series: []
      };
      s.steps = [...s.sma ? [s.sma] : [], s.hh, s.ll];
      s.lists = s.times;
      s.series = [...s.lines, ...s.points, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const j = i - length;
      const volJ = j >= 0 ? vol(bars[j]) : NaN;
      const priceJ = j >= 0 ? price(bars[j]) : NaN;
      const oldVolume = isNaN(volJ) ? 0 : volJ;
      const oldVolprice = isNaN(volJ) || isNaN(priceJ) ? 0 : volJ * priceJ;
      v.volSum = nz(v.volSum) + vol(b) - oldVolume;
      v.volPriceSum = nz(v.volPriceSum) + price(b) * vol(b) - oldVolprice;
      const vwapPrice = ne(v.volSum, 0) ? v.volPriceSum / v.volSum : NaN;
      const pivot = s.sma ? s.sma.step(vwapPrice) : vwapPrice;
      const range = s.hh.step(b.high) - s.ll.step(b.low);
      let rv = pivot;
      let sv = pivot;
      for (let k = 0; k < 5; k++) {
        rv = rv + range * cfg.multR;
        sv = sv - range * cfg.multS;
        s.lines[k][i] = rv;
        s.lines[k + 5][i] = sv;
      }
      s.lines[10][i] = pivot;
      const c = b.close;
      const pc = i > 0 ? bars[i - 1].close : NaN;
      for (let k = 0; k < 11; k++) {
        const val = s.lines[k][i];
        if (off === 0)
          s.points[k][i] = { time: b.time, value: Number.isFinite(val) ? val : NaN, color: LINE_COLORS[k] };
        if (k === 10)
          break;
        const pv = i > 0 ? s.lines[k][i - 1] : NaN;
        const f = k < 5 ? c > val && pc <= pv : c < val && pc >= pv;
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      if (off === 0) {
        for (let k = 0; k < 11; k++)
          plots[`plot${k}`] = s.points[k].slice();
      } else {
        const interval = barInterval(bars);
        for (let k = 0; k < 11; k++) {
          const vals = s.lines[k];
          const out = [];
          for (let i = 0; i < n; i++) {
            if (i + off < 0)
              continue;
            const val = vals[i];
            out.push({ time: barTime(bars, i + off, interval), value: Number.isFinite(val) ? val : NaN, color: LINE_COLORS[k] });
          }
          plots[`plot${k}`] = out;
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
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
  ...[1, 2, 3, 4, 5].map((k) => ({ id: `alert${k - 1}`, title: `Cross Above R${k}`, message: `Price crossed above R${k}` })),
  ...[1, 2, 3, 4, 5].map((k) => ({ id: `alert${k + 4}`, title: `Cross Below S${k}`, message: `Price crossed below S${k}` }))
];
var VolumeWeightedPivotBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeWeightedPivotBands,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

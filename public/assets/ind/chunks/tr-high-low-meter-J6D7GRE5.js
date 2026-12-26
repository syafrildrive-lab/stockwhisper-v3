import {
  WindowExtreme,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tr-high-low-meter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookBack: 7,
  src: "close",
  emaSmooth: false,
  emaLength: 7,
  colorBars: false,
  useThreshold: false,
  displayTradeZoneLines: false,
  longThreshold: 10,
  shortThreshold: -10
};
var inputConfig = [
  { id: "lookBack", type: "int", title: "Look back", defval: 7 },
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "emaSmooth", type: "bool", title: "EMA smoothing", defval: false },
  { id: "emaLength", type: "int", title: "EMA Length", defval: 7 },
  { id: "colorBars", type: "bool", title: "Color bars", defval: false },
  { id: "useThreshold", type: "bool", title: "Use no trade zone", defval: false, group: "No trade zone" },
  { id: "displayTradeZoneLines", type: "bool", title: "Display trade zones lines", defval: false, group: "No trade zone" },
  { id: "longThreshold", type: "float", title: "High Threshold", defval: 10, step: 0.5, min: 0, group: "No trade zone" },
  { id: "shortThreshold", type: "float", title: "Low Threshold", defval: -10, step: 0.5, max: 0, group: "No trade zone" }
];
var ZONE_COL = String(color.new(color.blue, 44));
var NEUTRAL_COL = String(color.new(color.white, 50));
var plotConfig = [
  { id: "plot0", title: "TR High/Low Meter", color: color.green, lineWidth: 2, style: "area" },
  { id: "plot1", title: "High Threshold", color: ZONE_COL, lineWidth: 2 },
  { id: "plot2", title: "Low Threshold", color: ZONE_COL, lineWidth: 2 },
  { id: "plot3", title: "External Indicator 1 or -1]", color: color.blue, lineWidth: 1 },
  { id: "plot4", title: "Neutral Zone", color: NEUTRAL_COL, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "TR High/Low meter",
  shortTitle: "TR HL meter",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = barSource(cfg.src);
  const zoneLines = cfg.useThreshold && cfg.displayTradeZoneLines;
  const L = cfg.longThreshold;
  const S = cfg.shortThreshold;
  const useT = cfg.useThreshold;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        highest: new WindowExtreme(false, cfg.lookBack),
        lowest: new WindowExtreme(true, cfg.lookBack),
        tr: taStep.tr(false),
        ema: cfg.emaSmooth ? taStep.ema(cfg.emaLength) : null,
        hi: [],
        lo: [],
        result: [],
        plots: Array.from({ length: 5 }, () => []),
        barColors: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [],
        vars: { arr: [], maxAdvDec: 0, qtyAdvDec: 0, ret: null, last: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.highest, s.lowest, s.tr, ...s.ema ? [s.ema] : []];
      s.lists = [s.barColors, ...s.times];
      s.series = [s.hi, s.lo, s.result, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const src = source(b);
      const hi = s.hi;
      const lo = s.lo;
      hi[i] = s.highest.step(src);
      lo[i] = s.lowest.step(src);
      const tr = s.tr.step(b.high, b.low, b.close);
      const arr = v.arr;
      if (i > 0 && gt(hi[i], hi[i - 1])) {
        arr.push(tr);
        while (arr.length > cfg.lookBack)
          arr.shift();
      }
      if (i > 0 && lt(lo[i], lo[i - 1])) {
        arr.push(-tr);
        while (arr.length > cfg.lookBack)
          arr.shift();
      }
      let sum = NaN;
      for (const a of arr)
        if (!isNaN(a))
          sum = isNaN(sum) ? a : sum + a;
      const x = s.ema ? s.ema.step(sum) : sum;
      s.result[i] = x;
      const xUp = !isNaN(x) && !isNaN(v.last) && x > 0 && v.last <= 0;
      const xDn = !isNaN(x) && !isNaN(v.last) && x < 0 && v.last >= 0;
      if (!isNaN(x))
        v.last = x;
      const x1 = i > 0 ? s.result[i - 1] : NaN;
      const chg = i > 0 ? x - x1 : NaN;
      const up = gt(chg, 0);
      const dn = lt(chg, 0);
      const srcBull = gt(x, 0);
      const srcBear = lt(x, 0);
      const qty = v.qtyAdvDec;
      v.qtyAdvDec = srcBull ? xUp ? 1 : up ? qty + 1 : dn ? Math.max(1, qty - 1) : qty : srcBear ? xDn ? 1 : dn ? qty + 1 : up ? Math.max(1, qty - 1) : qty : qty;
      v.maxAdvDec = Math.max(v.maxAdvDec, v.qtyAdvDec);
      const transp = 100 - v.qtyAdvDec * 100 / v.maxAdvDec - 50;
      const withT = (c) => isNaN(transp) ? "transparent" : String(color.new(c, transp));
      v.ret = srcBull ? withT(color.green) : srcBear ? withT(color.red) : v.ret;
      const plotColor = v.ret;
      const t = b.time;
      const p = s.plots;
      p[0][i] = { time: t, value: x, color: plotColor ?? "transparent" };
      if (cfg.colorBars && plotColor !== null)
        s.barColors.push({ time: t, color: plotColor });
      p[1][i] = { time: t, value: zoneLines ? cfg.longThreshold : NaN, color: ZONE_COL };
      p[2][i] = { time: t, value: zoneLines ? cfg.shortThreshold : NaN, color: ZONE_COL };
      p[3][i] = { time: t, value: gt(x, 0) ? 1 : -1, color: color.blue };
      const neutral = lt(x, cfg.longThreshold) && gt(x, cfg.shortThreshold);
      p[4][i] = { time: t, value: cfg.useThreshold && neutral ? 0 : NaN, color: NEUTRAL_COL };
      const flags = [
        ge(x, 0) && gt(x, L) && lt(x1, L) && useT || ge(x, 0) && lt(x1, 0) && !useT,
        le(x, 0) && lt(x, S) && gt(x1, S) && useT || le(x, 0) && gt(x1, 0) && !useT,
        lt(x, L) && gt(x1, L) || gt(x, S) && lt(x1, S) && useT
      ];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    copyVars: (v) => ({ ...v, arr: v.arr.slice() }),
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Buy Signal", message: "Buy Signal" },
  { id: "alert1", title: "Sell Signal", message: "Sell Signal" },
  { id: "alert2", title: "Neutral Signal", message: "Neutral Signal" }
];
var TrHighLowMeter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrHighLowMeter,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

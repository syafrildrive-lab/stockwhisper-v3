import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/twin-range-filter-visualized.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  source: "close",
  showsignals: true,
  per1: 27,
  mult1: 1.6,
  per2: 55,
  mult2: 2
};
var inputConfig = [
  { id: "source", type: "source", title: "Source", defval: "close" },
  { id: "showsignals", type: "bool", title: "Show Buy/Sell Signals ?", defval: true },
  { id: "per1", type: "int", title: "Fast period", defval: 27, min: 1 },
  { id: "mult1", type: "float", title: "Fast range", defval: 1.6, min: 0.1 },
  { id: "per2", type: "int", title: "Slow period", defval: 55, min: 1 },
  { id: "mult2", type: "float", title: "Slow range", defval: 2, min: 0.1 }
];
var BLUE = "#2962FF";
var SIGNAL = "rgb(0, 19, 230)";
var plotConfig = [
  { id: "plot0", title: "Plot", color: BLUE, lineWidth: 1 },
  { id: "plot1", title: "OHLC4", color: BLUE, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Twin Range Filter",
  shortTitle: "Twin Range Filter",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var nz = (v) => isNaN(v) ? 0 : v;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.source);
  const green = String(color.new(color.green, 90));
  const red = String(color.new("#FF5252", 90));
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        emas: [taStep.ema(cfg.per1), taStep.ema(cfg.per1 * 2 - 1), taStep.ema(cfg.per2), taStep.ema(cfg.per2 * 2 - 1)],
        long: taStep.crossover(),
        short: taStep.crossunder(),
        x: [],
        filt: [],
        fub: [],
        flb: [],
        trf: [],
        plot0: [],
        plot1: [],
        upColors: [],
        downColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [...s.emas, s.long, s.short];
      s.lists = [s.markers, ...s.times];
      s.series = [s.x, s.filt, s.fub, s.flb, s.trf, s.plot0, s.plot1, s.upColors, s.downColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const xi = value(b);
      s.x[i] = xi;
      const change = i > 0 ? Math.abs(xi - s.x[i - 1]) : NaN;
      const e = s.emas;
      const smrng1 = e[1].step(e[0].step(change)) * cfg.mult1;
      const smrng2 = e[3].step(e[2].step(change)) * cfg.mult2;
      const r = (smrng1 + smrng2) / 2;
      const prev = nz(i > 0 ? s.filt[i - 1] : NaN);
      const filt = gt(xi, prev) ? lt(xi - r, prev) ? prev : xi - r : gt(xi + r, prev) ? prev : xi + r;
      s.filt[i] = filt;
      const str = filt + r;
      const sts = filt - r;
      const close = b.close;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const fub1 = i > 0 ? s.fub[i - 1] : NaN;
      const flb1 = i > 0 ? s.flb[i - 1] : NaN;
      const fub = lt(str, nz(fub1)) || gt(close1, nz(fub1)) ? str : nz(fub1);
      const flb = gt(sts, nz(flb1)) || lt(close1, nz(flb1)) ? sts : nz(flb1);
      s.fub[i] = fub;
      s.flb[i] = flb;
      const t1 = nz(i > 0 ? s.trf[i - 1] : NaN);
      const trf = eq(t1, fub1) && le(close, fub) ? fub : eq(t1, fub1) && ge(close, fub) ? flb : eq(t1, flb1) && ge(close, flb) ? flb : eq(t1, flb1) && le(close, flb) ? fub : fub;
      s.trf[i] = trf;
      const long = s.long.step(close, trf);
      const short = s.short.step(close, trf);
      if (cfg.showsignals) {
        if (long) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: SIGNAL, text: "BUY", textColor: "#FFFFFF", size: "tiny" });
        }
        if (short) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: SIGNAL, text: "SELL", textColor: "#FFFFFF", size: "tiny" });
        }
      }
      s.upColors[i] = gt(close, trf) ? green : "transparent";
      s.downColors[i] = lt(close, trf) ? red : "transparent";
      s.plot0[i] = { time, value: Number.isFinite(trf) ? trf : NaN, color: BLUE };
      s.plot1[i] = { time, value: (b.open + b.high + b.low + b.close) / 4, color: BLUE };
      s.flags[0][i] = long;
      s.flags[1][i] = short;
      if (long)
        s.times[0].push(time);
      if (short)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { title: "UpTrend Highligter" }, colors: s.upColors.slice() },
          { plot1: "plot1", plot2: "plot0", options: { title: "DownTrend Highligter" }, colors: s.downColors.slice() }
        ],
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
var TwinRangeFilterVisualized = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  TwinRangeFilterVisualized,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

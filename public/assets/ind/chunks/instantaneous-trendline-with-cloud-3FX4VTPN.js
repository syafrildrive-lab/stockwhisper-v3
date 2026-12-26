import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/instantaneous-trendline-with-cloud.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  alphaIT: 0.2,
  itlSrc: "close",
  itlWidth: 2
};
var GROUP = "Instantaneous Trendline Settings";
var inputConfig = [
  { id: "alphaIT", type: "float", title: "Alpha (Smoothing Coeff 0.1-0.3)", defval: 0.2, step: 0.01, group: GROUP },
  { id: "itlSrc", type: "source", title: "Source (any plot / price)", defval: "close", group: GROUP },
  { id: "itlWidth", type: "int", title: "ITL Line Width", defval: 2, min: 1, max: 5, group: GROUP }
];
var plotConfig = [
  { id: "plot0", title: "Price / Source", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Instantaneous Trendline", color: color.lime, lineWidth: 2 }
];
var metadata = {
  title: "Instantaneous Trendline with Cloud v2",
  shortTitle: "ITL_Cloud_v2",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (v, r = 0) => Number.isFinite(v) ? v : r;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const alpha = cfg.alphaIT;
  const value = barSource(cfg.itlSrc);
  const bullFill = String(color.new(color.lime, 80));
  const bearFill = String(color.new(color.red, 80));
  return {
    fullRunReason: () => isBarSource(cfg.itlSrc) ? null : "source of another study",
    init() {
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        over,
        under,
        src: [],
        it: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [s.src, s.it, s.plot0, s.plot1, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = s.src;
      const it = s.it;
      src[i] = value(b) ?? NaN;
      if (i === 0) {
        it[i] = src[i];
      } else {
        const s2 = i >= 2 ? src[i - 2] : NaN;
        it[i] = alpha * ((src[i] + 2 * nz(src[i - 1]) + nz(s2)) / 4) + (1 - alpha) * nz(it[i - 1]);
      }
      s.plot0[i] = { time: b.time, value: src[i], color: color.gray };
      const prev = i > 0 ? nz(it[i - 1], it[i]) : it[i];
      const c = gt(it[i], prev) ? color.lime : lt(it[i], prev) ? color.red : color.yellow;
      s.plot1[i] = { time: b.time, value: Number.isFinite(it[i]) ? it[i] : NaN, color: c };
      s.fillColors[i] = gt(src[i], it[i]) ? bullFill : bearFill;
      const bullCross = s.over.step(src[i], it[i]);
      const bearCross = s.under.step(src[i], it[i]);
      if (i >= 1) {
        if (bullCross) {
          s.markers.push({ time: bars[i - 1].time, position: "belowBar", shape: "triangleUp", color: color.lime, size: "tiny" });
        }
        if (bearCross) {
          s.markers.push({ time: bars[i - 1].time, position: "aboveBar", shape: "triangleDown", color: color.red, size: "tiny" });
        }
      }
      s.flags[0][i] = Boolean(bullCross);
      s.flags[1][i] = Boolean(bearCross);
      if (bullCross)
        s.times[0].push(b.time);
      if (bearCross)
        s.times[1].push(b.time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Trend Cloud" }, colors: s.fillColors.slice() }],
        markers: s.markers.slice(),
        // alertcondition(bullCross, "ITL Bullish Cross", ...) / alertcondition(bearCross, "ITL Bearish Cross", ...)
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
  { id: "alert0", title: "ITL Bullish Cross", message: "Price crossed ABOVE Instantaneous Trendline (bullish signal)." },
  { id: "alert1", title: "ITL Bearish Cross", message: "Price crossed BELOW Instantaneous Trendline (bearish signal)." }
];
var InstantaneousTrendlineWithCloud = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  InstantaneousTrendlineWithCloud,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

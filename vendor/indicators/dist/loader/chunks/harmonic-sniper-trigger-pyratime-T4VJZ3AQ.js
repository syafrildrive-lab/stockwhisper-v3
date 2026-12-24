import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/harmonic-sniper-trigger-pyratime.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len: 9
};
var inputConfig = [
  { id: "len", type: "int", title: "Length", defval: 9, min: 1 }
];
var DRAWING_BLUE = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Fisher", color: String(color.new(color.blue, 0)), lineWidth: 2 },
  { id: "plot1", title: "Trigger", color: String(color.new(color.orange, 0)), lineWidth: 1 },
  // fill(plot(fish1), plot(fish2), ...): plots without a colour, drawn with the Pine default colour
  { id: "plot2", title: "Fisher (fill)", color: DRAWING_BLUE, lineWidth: 1 },
  { id: "plot3", title: "Trigger (fill)", color: DRAWING_BLUE, lineWidth: 1 }
];
var metadata = {
  title: "Harmonic Sniper Trigger [Fisher]",
  shortTitle: "PyraFish",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const nz = (x) => Number.isFinite(x) ? x : 0;
  const fin = (x) => Number.isFinite(x) ? x : NaN;
  const fishColor = String(color.new(color.blue, 0));
  const trigColor = String(color.new(color.orange, 0));
  const upFill = String(color.new(color.green, 80));
  const dnFill = String(color.new(color.red, 80));
  return {
    init() {
      const s = {
        hi: new WindowExtreme(false, cfg.len),
        lo: new WindowExtreme(true, cfg.len),
        up: taStep.crossover(),
        dn: taStep.crossunder(),
        plots: [[], [], [], []],
        fillColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { prevValue: NaN, prevFish: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.hi, s.lo, s.up, s.dn];
      s.lists = [s.markers, ...s.times];
      s.series = [...s.plots, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const high = s.hi.step(b.high);
      const low = s.lo.step(b.low);
      const hl2 = (b.high + b.low) / 2;
      let value = 0.66 * ((hl2 - low) / (high - low) - 0.5) + 0.67 * nz(v.prevValue);
      value = gt(value, 0.99) ? 0.999 : lt(value, -0.99) ? -0.999 : value;
      const fish1 = 0.5 * Math.log((1 + value) / (1 - value)) + 0.5 * nz(v.prevFish);
      const fish2 = v.prevFish;
      v.prevValue = value;
      v.prevFish = fish1;
      const time = b.time;
      s.plots[0][i] = { time, value: fin(fish1), color: fishColor };
      s.plots[1][i] = { time, value: fin(fish2), color: trigColor };
      s.plots[2][i] = { time, value: fin(fish1) };
      s.plots[3][i] = { time, value: fin(fish2) };
      s.fillColors[i] = gt(fish1, fish2) ? upFill : dnFill;
      const crossUp = !!s.up.step(fish1, fish2);
      const crossDn = !!s.dn.step(fish1, fish2);
      if (crossUp) {
        s.markers.push({
          time,
          position: "bottom",
          shape: "labelUp",
          color: color.green,
          text: "B",
          textColor: color.white,
          size: "tiny"
        });
      }
      if (crossDn) {
        s.markers.push({
          time,
          position: "top",
          shape: "labelDown",
          color: color.red,
          text: "S",
          textColor: color.white,
          size: "tiny"
        });
      }
      s.flags[0][i] = crossUp;
      s.flags[1][i] = crossDn;
      if (crossUp)
        s.times[0].push(time);
      if (crossDn)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        hlines: [
          { value: 1.5, options: { title: "Overbought", color: String(color.new(color.red, 50)), linestyle: "dotted" } },
          { value: -1.5, options: { title: "Oversold", color: String(color.new(color.green, 50)), linestyle: "dotted" } },
          { value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed" } }
        ],
        fills: [{ plot1: "plot2", plot2: "plot3", options: { title: "Trend Fill" }, colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Fisher Buy Signal", message: "Fisher Cross UP (Green) - Check for GPM Time Line!" },
  { id: "alert1", title: "Fisher Sell Signal", message: "Fisher Cross DOWN (Red) - Check for GPM Time Line!" }
];
var HarmonicSniperTriggerPyratime = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  HarmonicSniperTriggerPyratime,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

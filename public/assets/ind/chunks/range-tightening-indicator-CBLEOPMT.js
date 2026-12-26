import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/range-tightening-indicator.ts
import { color } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "Orange Dot Triggered", message: "Orange Dot Condition Met!" },
  { id: "alert1", title: "RTI Below 20 Triggered", message: "RTI is Below 20!" },
  { id: "alert2", title: "Range Expansion Triggered", message: "RTI Range Expansion Condition Met!" }
];
var defaultInputs = {
  lookbackOption: "5",
  customLength: 50
};
var inputConfig = [
  { id: "lookbackOption", type: "string", title: "Lookback Period", defval: "5", options: ["5", "15", "Custom Lookback"] },
  { id: "customLength", type: "int", title: "Custom Lookback Period", defval: 50, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "RTI", color: color.blue, lineWidth: 2 },
  { id: "plot1", title: "Zone 1 (0-5)", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Lower Bound", color: color.red, lineWidth: 1 },
  { id: "plot3", title: "Zone 2 (5-20)", color: color.green, lineWidth: 1 },
  { id: "plot4", title: "Zone 1 (0-5)", color: color.green, lineWidth: 1 },
  { id: "plot5", title: "Zone 1 Line (0-5)", color: color.gray, lineWidth: 1 },
  { id: "plot6", title: "Zone 2 Line (5-20)", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Range Tightening Indicator (RTI)+",
  shortTitle: "RTI+",
  overlay: false
};
var EPS = 1e-10;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const { lookbackOption, customLength } = { ...defaultInputs, ...inputs };
  const length = lookbackOption === "5" ? 5 : lookbackOption === "15" ? 15 : customLength;
  const levels = [5, 0, 20, 5, 5, 20];
  return {
    init() {
      const maxVol = new WindowExtreme(false, length);
      const minVol = new WindowExtreme(true, length);
      const s = {
        maxVol,
        minVol,
        rti: [],
        rtiPlot: [],
        constants: levels.map(() => []),
        markers: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [maxVol, minVol],
        vars: { consecutiveCount: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.rti, s.rtiPlot, ...s.constants, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const v = bars[i].high - bars[i].low;
      const maxVol = s.maxVol.step(v);
      const minVol = s.minVol.step(v);
      const den = maxVol - minVol;
      const r = den === 0 || isNaN(den) ? NaN : 100 * (v - minVol) / den;
      s.rti[i] = r;
      const prev = i > 0 ? s.rti[i - 1] : NaN;
      const expansion = le(prev, 20) && ge(r, 2 * prev);
      s.rtiPlot[i] = { time: t, value: r, color: expansion ? color.green : color.blue };
      const consecutiveCount = lt(r, 20) ? s.vars.consecutiveCount + 1 : 0;
      s.vars.consecutiveCount = consecutiveCount;
      const flags = [consecutiveCount >= 2, lt(r, 20), expansion];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      if (consecutiveCount >= 2 && !isNaN(r)) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: r, shape: "circle", color: color.orange, size: "tiny" });
      }
      for (let k = 0; k < levels.length; k++)
        s.constants[k][i] = { time: t, value: levels[k] };
    },
    result(s, bars) {
      const n = bars.length;
      const c = s.constants;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.rtiPlot.slice(),
          plot1: c[0].slice(),
          plot2: c[1].slice(),
          plot3: c[2].slice(),
          plot4: c[3].slice(),
          plot5: c[4].slice(),
          plot6: c[5].slice()
        },
        // fill(plot(5), plot(0), color.new(color.red, 90)); fill(plot(20), plot(5), color.new(color.green, 80))
        fills: [
          { plot1: "plot1", plot2: "plot2", options: { color: String(color.new(color.red, 90)) } },
          { plot1: "plot3", plot2: "plot4", options: { color: String(color.new(color.green, 80)) } }
        ],
        // hline(100) / hline(0): default hline style (dashed)
        hlines: [
          { value: 100, options: { title: "RTI Upper Bound", color: color.gray, linestyle: "dashed" } },
          { value: 0, options: { title: "RTI Lower Bound", color: color.gray, linestyle: "dashed" } }
        ],
        markers: s.markers.slice(),
        // alertcondition(dot_condition), (below_20_condition), (range_expansion_condition)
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
var RangeTighteningIndicator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RangeTighteningIndicator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

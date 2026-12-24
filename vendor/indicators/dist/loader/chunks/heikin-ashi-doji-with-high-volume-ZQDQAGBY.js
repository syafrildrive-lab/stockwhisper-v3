import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/heikin-ashi-doji-with-high-volume.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  bodyThresholdPct: 10,
  volLength: 20,
  volMultiplier: 1.5
};
var inputConfig = [
  { id: "bodyThresholdPct", type: "float", title: "Max Body % of Candle Range", defval: 10, min: 0, step: 0.1 },
  { id: "volLength", type: "int", title: "Volume MA Length", defval: 20, min: 1 },
  { id: "volMultiplier", type: "float", title: "Volume Multiplier", defval: 1.5, min: 0.1, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Heikin Ashi Doji with High Volume",
  shortTitle: "Heikin Ashi Doji with High Volume",
  overlay: true
};
var EPS = 1e-10;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const { bodyThresholdPct, volLength, volMultiplier } = { ...defaultInputs, ...inputs };
  const gray = color.gray;
  return {
    init() {
      const volMA = new WindowSma(volLength);
      const s = {
        volMA,
        flags: [[]],
        times: [[]],
        markers: [],
        steps: [volMA],
        vars: { haOpenPrev: NaN, haClosePrev: NaN },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const volMA = s.volMA.step(volume);
      const haClose = (b.open + b.high + b.low + b.close) / 4;
      const haOpen = isNaN(v.haOpenPrev) ? (b.open + b.close) / 2 : (v.haOpenPrev + v.haClosePrev) / 2;
      const haHigh = Math.max(b.high, Math.max(haOpen, haClose));
      const haLow = Math.min(b.low, Math.min(haOpen, haClose));
      v.haOpenPrev = haOpen;
      v.haClosePrev = haClose;
      const haBodySize = Math.abs(haClose - haOpen);
      const haRange = haHigh - haLow;
      const bodyPct = ne(haRange, 0) ? haBodySize / haRange * 100 : 0;
      const isDoji = le(bodyPct, bodyThresholdPct);
      const highVol = ge(volume, volMA * volMultiplier);
      const signal = isDoji && highVol;
      s.flags[0][i] = signal;
      if (signal)
        s.times[0].push(b.time);
      if (signal) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "circle", color: gray, size: "tiny" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        // alertcondition(signal, title = "Doji + High Volume")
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
  { id: "alert0", title: "Doji + High Volume", message: "Heikin Ashi Doji with High Volume detected" }
];
var HeikinAshiDojiHighVolume = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  HeikinAshiDojiHighVolume,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

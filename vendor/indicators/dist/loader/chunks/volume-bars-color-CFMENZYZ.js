import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-bars-color.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  meanPeriod: 30,
  devK: 1,
  candles: true,
  candlesClr: "#1320d3"
};
var inputConfig = [
  { id: "meanPeriod", type: "int", title: "Mean period", defval: 30 },
  { id: "devK", type: "float", title: "Std deviation multiplier for volume bands", defval: 1 },
  { id: "candles", type: "bool", title: "Colour extreme volume candles?", defval: true },
  { id: "candlesClr", type: "color", title: "High volume candles color", defval: "#1320d3" }
];
var HIGH_VOLUME = color.rgb(207, 9, 9);
var LOW_VOLUME = color.rgb(250, 202, 46);
var AVERAGE_VOLUME = color.rgb(223, 223, 223);
var BAND = String(color.new("#9ad1ff", 0));
var plotConfig = [
  { id: "plot0", title: "Volume Bars", color: HIGH_VOLUME, lineWidth: 3, style: "columns" },
  { id: "plot1", title: "Mean Volume", color: color.blue, lineWidth: 1 },
  { id: "plot2", title: "High Band", color: BAND, lineWidth: 1 },
  { id: "plot3", title: "Low Band", color: BAND, lineWidth: 1 }
];
var metadata = {
  title: "Volume Bars Color",
  shortTitle: "Volume Bars Color",
  overlay: false,
  precision: 0
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const bandFill = String(color.new("#9ad1ff", 90));
  return {
    init() {
      const s = {
        mean: new WindowSma(cfg.meanPeriod),
        dev: new WindowStdev(cfg.meanPeriod),
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        barColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.mean, s.dev];
      s.lists = [s.barColors, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      const meanVolume = s.mean.step(volume);
      const stdDevVolume = s.dev.step(volume);
      const hiBand = meanVolume + stdDevVolume;
      const lowBand = meanVolume - stdDevVolume;
      const highThreshold = meanVolume + stdDevVolume * cfg.devK;
      const lowThreshold = meanVolume - stdDevVolume * cfg.devK;
      const isHigh = ge(volume, highThreshold);
      const isLow = le(volume, lowThreshold);
      const volumeColor = isHigh ? HIGH_VOLUME : isLow ? LOW_VOLUME : AVERAGE_VOLUME;
      if (isHigh && cfg.candles)
        s.barColors.push({ time: b.time, color: cfg.candlesClr });
      s.plot0[i] = { time, value: volume, color: volumeColor };
      s.plot1[i] = { time, value: meanVolume, color: color.blue };
      s.plot2[i] = { time, value: hiBand, color: BAND };
      s.plot3[i] = { time, value: lowBand, color: BAND };
      s.flags[0][i] = isHigh;
      s.flags[1][i] = isLow;
      if (isHigh)
        s.times[0].push(time);
      if (isLow)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: metadata.precision },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        // fill(High Band, Low Band, color.new(#9ad1ff, 90), title = 'Band Fill')
        fills: [{ plot1: "plot2", plot2: "plot3", options: { title: "Band Fill", color: bandFill }, colors: new Array(n).fill(bandFill) }],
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
  { id: "alert0", title: "High Volume Alert", message: "Anomalous High Volume detected!" },
  { id: "alert1", title: "Low Volume Alert", message: "Anomalous Low Volume detected!" }
];
var VolumeBarsColor = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeBarsColor,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buy-on-volume.ts
import { taStep, color } from "oakscriptjs";
var alertConditions = [
  {
    id: "alert0",
    title: "Buy Signal",
    message: "Buy Signal! DEMA crossed above Lorentzian Line, and volume is 50% higher than average."
  }
];
var defaultInputs = {
  demaPeriod: 6,
  volumeLookback: 20,
  lorentzianLength: 21
};
var inputConfig = [
  { id: "demaPeriod", type: "int", title: "DEMA Period", defval: 6 },
  { id: "volumeLookback", type: "int", title: "Volume Lookback Period", defval: 20 },
  { id: "lorentzianLength", type: "int", title: "Lorentzian Length", defval: 21, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Lorentzian Line", color: String(color.new(color.aqua, 45)), lineWidth: 2, style: "stepline" },
  { id: "plot1", title: "DEMA", color: color.blue, lineWidth: 2 }
];
var metadata = {
  title: "Buy Signal with DEMA and Volume Confirmation",
  shortTitle: "Buy Signal with DEMA and Volume Confirmation",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const sensitiveLength = Math.max(1, Math.trunc(cfg.lorentzianLength * 0.8));
  const signalColor = String(color.new(color.green, 75));
  return {
    init() {
      const ema1 = taStep.ema(cfg.demaPeriod);
      const ema2 = taStep.ema(cfg.demaPeriod);
      const line = new WindowSma(sensitiveLength);
      const avgVol = new WindowSma(cfg.volumeLookback);
      const cross = taStep.crossover();
      const s = {
        ema1,
        ema2,
        line,
        avgVol,
        cross,
        plot0: [],
        plot1: [],
        markers: [],
        flags: [[]],
        times: [[]],
        steps: [ema1, ema2, line, avgVol, cross],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const e1 = s.ema1.step(b.close);
      const e2 = s.ema2.step(e1);
      const dema = 2 * e1 - e2;
      const line = s.line.step(b.close);
      const avgVol = s.avgVol.step(b.volume ?? NaN);
      const crossUp = s.cross.step(dema, line);
      const buySignal = Boolean(crossUp) && gt(b.volume ?? NaN, avgVol * 1.3);
      if (buySignal) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: signalColor,
          text: "BUY",
          textColor: color.blue,
          size: "small"
        });
      }
      s.flags[0][i] = buySignal;
      if (buySignal)
        s.times[0].push(time);
      s.plot0[i] = { time, value: line };
      s.plot1[i] = { time, value: dema };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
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
var BuyOnVolume = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BuyOnVolume,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pump-dump-detector.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  pumpThreshold: 2.5,
  dumpThreshold: -2.5,
  volumeMultiplier: 1.8,
  volatilityMultiplier: 1.4,
  natrMultiplier: 1.2,
  natrLength: 7,
  lookback: 5,
  minVolume: 1e4
};
var inputConfig = [
  { id: "pumpThreshold", type: "float", title: "Pump Threshold %", defval: 2.5, min: 0.1 },
  { id: "dumpThreshold", type: "float", title: "Dump Threshold %", defval: -2.5, max: -0.1 },
  { id: "volumeMultiplier", type: "float", title: "Volume Multiplier", defval: 1.8, min: 1 },
  { id: "volatilityMultiplier", type: "float", title: "Volatility Multiplier", defval: 1.4, min: 1 },
  { id: "natrMultiplier", type: "float", title: "NATR Spike Multiplier", defval: 1.2, min: 1 },
  { id: "natrLength", type: "int", title: "NATR Period", defval: 7 },
  { id: "lookback", type: "int", title: "Lookback Period", defval: 5 },
  { id: "minVolume", type: "int", title: "Min Volume Filter", defval: 1e4 }
];
var plotConfig = [];
var metadata = {
  title: "Pump & Dump Detector (sensitive)",
  shortTitle: "Pump & Dump Detector (sensitive)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const earlyPumpBg = String(color.new(color.orange, 85));
  const confirmedPumpBg = String(color.new(color.green, 85));
  const earlyDumpBg = String(color.new(color.red, 85));
  const confirmedDumpBg = String(color.new(color.maroon, 85));
  const textColor = color.blue;
  return {
    init() {
      const volumeAvg = new WindowSma(cfg.lookback);
      const avgBarRange = new WindowSma(cfg.lookback);
      const atr = taStep.atr(cfg.natrLength);
      const avgNatr = new WindowSma(cfg.lookback);
      const s = {
        volumeAvg,
        avgBarRange,
        atr,
        avgNatr,
        markers: [],
        bgColors: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [volumeAvg, avgBarRange, atr, avgNatr],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const volumeAvg = s.volumeAvg.step(volume);
      const barRange = b.high - b.low;
      const avgBarRange = s.avgBarRange.step(barRange);
      const atr = s.atr.step(b.high, b.low, b.close);
      const natr = atr / b.close * 100;
      const avgNatr = s.avgNatr.step(natr);
      const close = b.close;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const priceChange = (close - close1) / close1 * 100;
      const pricePump = ge(priceChange, cfg.pumpThreshold);
      const priceDump = le(priceChange, cfg.dumpThreshold);
      const volumeSpike = gt(volume, volumeAvg * cfg.volumeMultiplier);
      const volatilitySpike = gt(barRange, avgBarRange * cfg.volatilityMultiplier);
      const natrSpike = gt(natr, avgNatr * cfg.natrMultiplier);
      const base = gt(volume, cfg.minVolume) && volumeSpike && volatilitySpike && natrSpike;
      const earlyPump = base && gt(close, close1);
      const earlyDump = base && lt(close, close1);
      const confirmedPump = pricePump && earlyPump;
      const confirmedDump = priceDump && earlyDump;
      const t = b.time;
      const flags = [earlyPump, confirmedPump, earlyDump, confirmedDump];
      for (let k = 0; k < 4; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
      const { markers, bgColors } = s;
      if (earlyPump) {
        bgColors.push({ time: t, color: earlyPumpBg });
        markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: color.orange, text: "EARLY \u2191", textColor, size: "auto" });
      }
      if (confirmedPump) {
        bgColors.push({ time: t, color: confirmedPumpBg });
        markers.push({ time: t, position: "aboveBar", shape: "labelUp", color: color.lime, text: "PUMP", textColor, size: "auto" });
      }
      if (earlyDump) {
        bgColors.push({ time: t, color: earlyDumpBg });
        markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: color.red, text: "EARLY \u2193", textColor, size: "auto" });
      }
      if (confirmedDump) {
        bgColors.push({ time: t, color: confirmedDumpBg });
        markers.push({ time: t, position: "belowBar", shape: "labelDown", color: color.red, text: "DUMP", textColor, size: "auto" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        // alertcondition(earlyPumpSignal / confirmedPumpSignal / earlyDumpSignal / confirmedDumpSignal)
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
  { id: "alert0", title: "\u{1F6A8} Early Pump", message: "EARLY PUMP signal on {{ticker}}" },
  { id: "alert1", title: "\u{1F4A5} Confirmed Pump", message: "CONFIRMED PUMP on {{ticker}}" },
  { id: "alert2", title: "\u{1F53B} Early Dump", message: "EARLY DUMP signal on {{ticker}}" },
  { id: "alert3", title: "\u{1F525} Confirmed Dump", message: "CONFIRMED DUMP on {{ticker}}" }
];
var PumpDumpDetector = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  PumpDumpDetector,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/volume-spike-and-contraction-indicator.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  maLength: 20,
  mult: 3,
  mult2: 1
};
var inputConfig = [
  { id: "maLength", type: "int", title: "Volume MA length", defval: 20 },
  { id: "mult", type: "float", title: "Sensitivity of Spikes", defval: 3, min: 0.1, step: 0.1 },
  { id: "mult2", type: "float", title: "Sensitivity of Contractions", defval: 1, min: 0.1, step: 0.1 }
];
var plotConfig = [];
var metadata = {
  title: "Volume Spike and Contraction Indicator",
  shortTitle: "Volume Spike and Contraction Indicator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const volume = new Series(bars, (b) => b.volume ?? NaN);
  const volMA = A(ta.sma(volume, cfg.maLength));
  const volDev = A(ta.stdev(volume, cfg.maLength)).map((v) => cfg.mult * v);
  const volDev2 = A(ta.stdev(volume, cfg.maLength)).map((v) => cfg.mult2 * v);
  const upperDevVol1 = volMA.map((v, i) => v + volDev[i]);
  const lowerDevVol1 = volMA.map((v, i) => v - volDev2[i]);
  const volumeSpike = ta.crossover(volume, S(upperDevVol1)).toArray();
  const volumeContraction = ta.crossunder(volume, S(lowerDevVol1)).toArray().map((v, i) => !!v && barIsConfirmed(i));
  const yellow = String(color.yellow);
  const aqua = String(color.aqua);
  const markers = [];
  const mark = (id, time, position, text, textColor) => markers.push({
    id,
    time,
    position,
    shape: "circle",
    color: "transparent",
    text,
    textColor,
    size: "small",
    forceOverlay: true
  });
  const spikeFlags = [];
  const contractionFlags = [];
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const isBullCandle = gt(b.close, b.open);
    const spike = !!volumeSpike[i];
    const contraction = !!volumeContraction[i];
    spikeFlags.push(spike);
    contractionFlags.push(contraction);
    if (spike && isBullCandle)
      mark("char0", b.time, "belowBar", "\u{1F4A5}", yellow);
    if (spike && !isBullCandle)
      mark("char1", b.time, "aboveBar", "\u{1F4A5}", yellow);
    if (contraction && isBullCandle)
      mark("char2", b.time, "belowBar", "\u2197", aqua);
    if (contraction && !isBullCandle)
      mark("char3", b.time, "aboveBar", "\u2935", aqua);
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    // alertcondition(volumeSpike, 'Volume Spike') / alertcondition(volumeContraction, 'Volume Contraction')
    alerts: alertStates(alertConditions, bars, [spikeFlags, contractionFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Volume Spike", message: "Alert Fired!" },
  { id: "alert1", title: "Volume Contraction", message: "Alert Fired!" }
];
var VolumeSpikeAndContractionIndicator = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeSpikeAndContractionIndicator,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

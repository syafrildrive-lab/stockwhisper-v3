import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/entry-signals-long-short.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  emaFastLength: 5,
  emaSlowLength: 20
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Period", defval: 14, min: 2 },
  { id: "emaFastLength", type: "int", title: "Fast EMA (Short-Term)", defval: 5, min: 1 },
  { id: "emaSlowLength", type: "int", title: "Slow EMA (Long-Term)", defval: 20, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Fast EMA (5)", color: color.black, lineWidth: 1 },
  { id: "plot1", title: "Slow EMA (20)", color: color.blue, lineWidth: 1 }
];
var metadata = {
  title: "Entry Signals (Long/Short)",
  shortTitle: "Entry Signals",
  overlay: true
};
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const { rsiLength, emaFastLength, emaSlowLength } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const close = new Series(bars, (b) => b.close);
  const rsi = ta.rsi(close, rsiLength).toArray();
  const rsiSignal = ta.sma(Series.fromArray(bars, rsi), rsiLength).toArray();
  const emaFast = ta.ema(close, emaFastLength).toArray();
  const emaSlow = ta.ema(close, emaSlowLength).toArray();
  const crossover = (a, b, i) => i > 0 && a[i] > b[i] && a[i - 1] <= b[i - 1];
  const crossunder = (a, b, i) => i > 0 && a[i] < b[i] && a[i - 1] >= b[i - 1];
  const markers = [];
  let pendingLong = false;
  let pendingShort = false;
  for (let i = 0; i < n; i++) {
    const bullishRsiCross = crossover(rsi, rsiSignal, i);
    const bearishRsiCross = crossunder(rsi, rsiSignal, i);
    const bullishEmaCross = crossover(emaFast, emaSlow, i);
    const bearishEmaCross = crossunder(emaFast, emaSlow, i);
    if (bullishRsiCross)
      pendingLong = true;
    if (pendingLong && (bearishRsiCross || bearishEmaCross))
      pendingLong = false;
    const longSignal = pendingLong && bullishEmaCross && barIsConfirmed(i);
    if (longSignal)
      pendingLong = false;
    if (bearishRsiCross)
      pendingShort = true;
    if (pendingShort && (bullishRsiCross || bullishEmaCross))
      pendingShort = false;
    const shortSignal = pendingShort && bearishEmaCross && barIsConfirmed(i);
    if (shortSignal)
      pendingShort = false;
    if (longSignal) {
      markers.push({
        time: bars[i].time,
        position: "belowBar",
        shape: "triangleUp",
        color: color.green,
        text: "Long",
        textColor: color.green,
        size: "small"
      });
    }
    if (shortSignal) {
      markers.push({
        time: bars[i].time,
        position: "aboveBar",
        shape: "triangleDown",
        color: color.red,
        text: "Short",
        textColor: color.red,
        size: "small"
      });
    }
  }
  const plotOf = (vals) => vals.map((v, i) => ({ time: bars[i].time, value: v ?? NaN }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: plotOf(emaFast), plot1: plotOf(emaSlow) },
    markers
  };
}
var EntrySignalsLongShort = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EntrySignalsLongShort,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

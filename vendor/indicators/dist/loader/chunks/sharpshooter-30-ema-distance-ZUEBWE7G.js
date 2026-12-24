import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/sharpshooter-30-ema-distance.ts
import { ta, Series, color } from "oakscriptjs";
var defaultInputs = {
  fastLength: 7,
  slowLength: 200,
  distUSD: 20
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast MA Length", defval: 7, min: 1 },
  { id: "slowLength", type: "int", title: "Slow MA Length", defval: 200, min: 2 },
  { id: "distUSD", type: "float", title: "USD Distance below Slow MA", defval: 20, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "EMA Fast", color: color.teal, lineWidth: 2 },
  { id: "plot1", title: "EMA Slow", color: color.orange, lineWidth: 2 }
];
var metadata = {
  title: "Sharpshooter 30",
  shortTitle: "Sharpshooter 30",
  overlay: true
};
var EPS = 1e-10;
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const close = Series.fromArray(bars, bars.map((b) => b.close));
  const fastSeries = ta.ema(close, cfg.fastLength);
  const slowSeries = ta.ema(close, cfg.slowLength);
  const fastMa = fastSeries.toArray().map((v) => v ?? NaN);
  const slowMa = slowSeries.toArray().map((v) => v ?? NaN);
  const deathCross = ta.crossunder(fastSeries, slowSeries).toArray();
  const markers = [];
  const buyFlags = [];
  let armed = false;
  for (let i = 0; i < bars.length; i++) {
    armed = deathCross[i] ? true : armed;
    const buySignal = barIsConfirmed(i) && armed && le(fastMa[i], slowMa[i] - cfg.distUSD);
    buyFlags.push(buySignal);
    if (buySignal) {
      armed = false;
      markers.push({
        time: bars[i].time,
        position: "belowBar",
        shape: "labelUp",
        color: color.lime,
        text: "BUY",
        textColor: color.black,
        size: "tiny"
      });
    }
  }
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: fin(fastMa[i]) })),
      plot1: bars.map((b, i) => ({ time: b.time, value: fin(slowMa[i]) }))
    },
    markers,
    // alertcondition(buySignal, title="BUY", ...)
    alerts: alertStates(alertConditions, bars, [buyFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "BUY", message: "BUY: One signal per death cross (fast MA below slow MA by set USD distance)" }
];
var Sharpshooter30EmaDistance = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  Sharpshooter30EmaDistance,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

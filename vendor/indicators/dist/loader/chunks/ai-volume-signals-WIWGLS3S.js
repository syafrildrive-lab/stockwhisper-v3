import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ai-volume-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  volumeEmaLength: 20,
  volumeMultiplier: 2,
  showVolumeEMA: false
};
var inputConfig = [
  { id: "volumeEmaLength", type: "int", title: "Volume EMA Length", defval: 20 },
  { id: "volumeMultiplier", type: "float", title: "Multiplier (for spike detection)", defval: 2 },
  { id: "showVolumeEMA", type: "bool", title: "Show Volume EMA", defval: false, tooltip: "Check to show the Volume EMA on the chart" }
];
var plotConfig = [
  { id: "plot0", title: "Volume EMA", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "AI Volume Signals",
  shortTitle: "AI Volume Signals",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const volEma = taStep.ema(cfg.volumeEmaLength);
      const priceEma = taStep.ema(50);
      const s = {
        volEma,
        priceEma,
        plot0: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [volEma, priceEma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volumeEMA = s.volEma.step(b.volume ?? NaN);
      const priceMA = s.priceEma.step(b.close);
      const volumeSpike = gt(b.volume ?? NaN, volumeEMA * cfg.volumeMultiplier);
      const trendUp = gt(b.close, priceMA);
      const trendDown = lt(b.close, priceMA);
      const buySignal = volumeSpike && trendUp && gt(b.close, b.open);
      const sellSignal = volumeSpike && trendDown && lt(b.close, b.open);
      s.flags[0][i] = buySignal;
      s.flags[1][i] = sellSignal;
      if (buySignal)
        s.times[0].push(b.time);
      if (sellSignal)
        s.times[1].push(b.time);
      if (buySignal) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: color.green, text: "BUY", textColor: color.blue });
      }
      if (sellSignal) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "labelDown", color: color.red, text: "SELL", textColor: color.blue });
      }
      s.plot0[i] = { time: b.time, value: cfg.showVolumeEMA ? volumeEMA : NaN };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        // alertcondition(buySignal, "Buy Alert") / alertcondition(sellSignal, "Sell Alert")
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
  { id: "alert0", title: "Buy Alert", message: "AI Volume Signal: BUY" },
  { id: "alert1", title: "Sell Alert", message: "AI Volume Signal: SELL" }
];
var AiVolumeSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AiVolumeSignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

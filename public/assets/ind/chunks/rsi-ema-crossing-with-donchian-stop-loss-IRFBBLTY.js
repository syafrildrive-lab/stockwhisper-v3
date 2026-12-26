import {
  WindowExtreme,
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-ema-crossing-with-donchian-stop-loss.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lenDonchian: 48,
  lenRSI: 7,
  lenSMARSI: 14,
  maTypeRSI: "SMA",
  lenMAPrice: 50,
  maTypePrice: "SMA"
};
var MA_OPTIONS = ["SMA", "EMA", "WMA", "VWMA", "HMA"];
var inputConfig = [
  { id: "lenDonchian", type: "int", title: "Donchian Kanal L\xE4nge", defval: 48 },
  { id: "lenRSI", type: "int", title: "RSI L\xE4nge", defval: 7 },
  { id: "lenSMARSI", type: "int", title: "SMA RSI L\xE4nge", defval: 14 },
  { id: "maTypeRSI", type: "string", title: "RSI MA-Typ", defval: "SMA", options: MA_OPTIONS },
  { id: "lenMAPrice", type: "int", title: "Preis MA L\xE4nge", defval: 50 },
  { id: "maTypePrice", type: "string", title: "Preis MA-Typ", defval: "SMA", options: MA_OPTIONS }
];
var STOP_COL = String(color.new(color.red, 60));
var SIGNAL_BG = String(color.new(color.yellow, 80));
var plotConfig = [
  { id: "plot0", title: "Donchian Upper", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Donchian Lower", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Donchian Basis", color: color.green, lineWidth: 1 },
  { id: "plot3", title: "Preis MA", color: color.orange, lineWidth: 1 },
  { id: "plot4", title: "Stop-Loss", color: STOP_COL, lineWidth: 1 }
];
var metadata = {
  title: "RSI-EMA-Crossing with Donchian-Stop-Loss",
  shortTitle: "RSI-EMA-Crossing with Donchian-Stop-Loss",
  overlay: true
};
var gt = (a, b) => a - b > 1e-10;
function maStep(len, type) {
  switch (type) {
    case "EMA": {
      const m = taStep.ema(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "VWMA":
      return new WindowVwma(len);
    case "HMA": {
      const m = taStep.hma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    default: {
      const m = new WindowSma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        upper: new WindowExtreme(false, cfg.lenDonchian),
        lower: new WindowExtreme(true, cfg.lenDonchian),
        rsi: taStep.rsi(cfg.lenRSI),
        rsiMa: maStep(cfg.lenSMARSI, cfg.maTypeRSI),
        priceMa: maStep(cfg.lenMAPrice, cfg.maTypePrice),
        cross: taStep.crossover(),
        plots: [[], [], [], [], []],
        markers: [],
        bgColors: [],
        steps: [],
        vars: { signalHigh: NaN, isSignalActive: false },
        lists: [],
        series: []
      };
      s.steps = [s.upper, s.lower, s.rsi, s.rsiMa, s.priceMa, s.cross];
      s.lists = [s.markers, s.bgColors];
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const volume = b.volume ?? NaN;
      const upperBand = s.upper.step(b.high);
      const lowerBand = s.lower.step(b.low);
      const basisBand = (upperBand + lowerBand) / 2;
      const rsiValue = s.rsi.step(b.close);
      const smaRSI = s.rsiMa.step(rsiValue, volume);
      const priceMA = s.priceMa.step(b.close, volume);
      const cross = s.cross.step(rsiValue, smaRSI);
      const crossUp = cross && gt(b.close, priceMA);
      if (crossUp) {
        v.signalHigh = b.high;
        v.isSignalActive = true;
      }
      const entryCondition = v.isSignalActive && gt(b.close, v.signalHigh);
      if (entryCondition)
        v.isSignalActive = false;
      if (crossUp)
        s.bgColors.push({ time: b.time, color: SIGNAL_BG });
      if (entryCondition)
        s.markers.push({ time: b.time, position: "belowBar", shape: "labelUp", color: color.green });
      const t = b.time;
      s.plots[0][i] = { time: t, value: upperBand, color: color.blue };
      s.plots[1][i] = { time: t, value: lowerBand, color: color.red };
      s.plots[2][i] = { time: t, value: basisBand, color: color.green };
      s.plots[3][i] = { time: t, value: priceMA, color: color.orange };
      s.plots[4][i] = { time: t, value: lowerBand, color: STOP_COL };
    },
    result(s) {
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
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
var RsiEmaCrossingWithDonchianStopLoss = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiEmaCrossingWithDonchianStopLoss,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

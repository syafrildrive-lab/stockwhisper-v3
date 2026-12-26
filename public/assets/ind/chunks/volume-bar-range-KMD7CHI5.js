import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-bar-range.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 55,
  volMaPeriod: 21,
  showReversalSignals: true,
  signalText: "\u4E70/\u5356"
};
var inputConfig = [
  { id: "lookback", type: "int", title: "Lookback Period", defval: 55, min: 10, max: 200, step: 5 },
  { id: "volMaPeriod", type: "int", title: "Volume MA Period", defval: 21, min: 5, max: 50, step: 1 },
  { id: "showReversalSignals", type: "bool", title: "Show Reversal Signals", defval: true },
  { id: "signalText", type: "string", title: "Signal Text", defval: "\u4E70/\u5356", options: ["\u4E70/\u5356", "B/S", "BUY/SELL"] }
];
var INVISIBLE = String(color.new(color.white, 100));
var plotConfig = [
  { id: "plot0", title: "Candle high", color: INVISIBLE, lineWidth: 1 },
  { id: "plot1", title: "Candle low", color: INVISIBLE, lineWidth: 1 }
];
var metadata = {
  title: "Volume bar range",
  shortTitle: "VBR",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const aquaFill = String(color.new(color.aqua, 80));
  const whiteFill = String(color.new(color.white, 80));
  const [buyText, sellText] = cfg.signalText === "B/S" ? ["B", "S"] : cfg.signalText === "BUY/SELL" ? ["BUY", "SELL"] : ["\u4E70", "\u5356"];
  const known = cfg.signalText === "\u4E70/\u5356" || cfg.signalText === "B/S" || cfg.signalText === "BUY/SELL";
  const idBase = cfg.signalText === "B/S" ? 4 : cfg.signalText === "BUY/SELL" ? 8 : 0;
  return {
    init() {
      const highestVol = new WindowExtreme(false, cfg.lookback);
      const volMa = new WindowSma(cfg.volMaPeriod);
      const crossOverHigh = taStep.crossover();
      const crossUnderLow = taStep.crossunder();
      const crossOverLow = taStep.crossover();
      const crossUnderHigh = taStep.crossunder();
      const s = {
        highestVol,
        volMa,
        crossOverHigh,
        crossUnderLow,
        crossOverLow,
        crossUnderHigh,
        highVB: [],
        plot0: [],
        plot1: [],
        fillColors: [],
        markers: [],
        steps: [highestVol, volMa, crossOverHigh, crossUnderLow, crossOverLow, crossUnderHigh],
        vars: { hi: NaN, lo: NaN },
        lists: [],
        series: []
      };
      s.series = [s.highVB, s.plot0, s.plot1, s.fillColors];
      s.lists = [s.markers];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const highestVol = s.highestVol.step(volume);
      const volMa = s.volMa.step(volume);
      if (i === 0) {
        v.hi = b.high;
        v.lo = b.low;
      }
      if (eq(volume, highestVol)) {
        v.hi = b.high;
        v.lo = b.low;
      }
      const highVB = v.hi;
      const lowVB = v.lo;
      s.highVB[i] = highVB;
      const crossOverHigh = s.crossOverHigh.step(b.close, highVB);
      const crossUnderLow = s.crossUnderLow.step(b.close, lowVB);
      const crossOverLow = s.crossOverLow.step(b.close, lowVB);
      const crossUnderHigh = s.crossUnderHigh.step(b.close, highVB);
      s.plot0[i] = { time: t, value: highVB };
      s.plot1[i] = { time: t, value: lowVB };
      s.fillColors[i] = i > 0 && eq(highVB, s.highVB[i - 1]) ? aquaFill : whiteFill;
      const range = b.high - b.low;
      const prevVolume = i > 0 ? bars[i - 1].volume ?? NaN : NaN;
      const volOk = gt(volume, volMa) && i > 0 && gt(volume, prevVolume) && gt(range, 0);
      const upperClose = gt((b.close - b.low) / range, 0.5);
      const lowerClose = gt((b.high - b.close) / range, 0.5);
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const breakout = crossOverHigh && volOk && upperClose;
      const breakdown = crossUnderLow && volOk && lowerClose;
      const reversalBreakout = crossOverLow && volOk && upperClose && lt(prevClose, lowVB);
      const reversalBreakdown = crossUnderHigh && volOk && lowerClose && gt(prevClose, highVB);
      if (!known)
        return;
      const buy = (on, c, k) => {
        if (on)
          s.markers.push({ time: t, position: "belowBar", shape: "labelUp", color: c, size: "tiny", text: buyText, textColor: color.white, id: `shape${idBase + k}` });
      };
      const sell = (on, c, k) => {
        if (on)
          s.markers.push({ time: t, position: "aboveBar", shape: "labelDown", color: c, size: "tiny", text: sellText, textColor: color.white, id: `shape${idBase + k}` });
      };
      buy(breakout, color.blue, 0);
      sell(breakdown, color.black, 1);
      buy(cfg.showReversalSignals && reversalBreakout, color.purple, 2);
      sell(cfg.showReversalSignals && reversalBreakdown, color.orange, 3);
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Range of Volume bar" }, colors: s.fillColors.slice() }],
        markers: s.markers.slice()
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
var VolumeBarRange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeBarRange,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

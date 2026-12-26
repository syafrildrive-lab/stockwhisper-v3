import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/slow-heiken-ashi.ts
var defaultInputs = {
  length: 6,
  fastend: 0.666,
  slowend: 0.0645,
  signal: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Period", defval: 6 },
  { id: "fastend", type: "float", title: "fastend", defval: 0.666, step: 1e-3 },
  { id: "slowend", type: "float", title: "slowend", defval: 0.0645, step: 1e-4 },
  { id: "signal", type: "bool", title: "Signal", defval: true }
];
var plotConfig = [];
var plotCandleConfig = [
  { id: "candle0", title: "PlotCandle" }
];
var metadata = {
  title: "Slow Heiken Ashi",
  shortTitle: "SlowHA",
  overlay: true
};
var RED = "#FF0000";
var GREEN = "#008000";
var WHITE = "#FFFFFF";
var WICK = "#737375";
var BORDER = "#000000";
var HA_KAMA_PER = Math.trunc(1 / 2);
function study(inputs) {
  const { length, fastend, slowend, signal } = { ...defaultInputs, ...inputs };
  const amaLength = HA_KAMA_PER;
  return {
    init() {
      const om = new WindowSma(length);
      const hm = new WindowSma(length);
      const lm = new WindowSma(length);
      const cm = new WindowSma(length);
      const s = {
        om,
        hm,
        lm,
        cm,
        x: [],
        diff: [],
        vOpen: [],
        vClose: [],
        candles: [],
        markers: [],
        steps: [om, hm, lm, cm],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.x, s.diff, s.vOpen, s.vClose, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const hm = s.hm.step(b.high);
      const lm = s.lm.step(b.low);
      const om = s.om.step(b.open);
      const cm = s.cm.step(b.close);
      const vClose = (om + hm + lm + cm) / 4;
      s.vClose[i] = vClose;
      const x = s.x;
      const xi = i > 0 ? s.vClose[i - 1] : NaN;
      x[i] = xi;
      s.diff[i] = i > 0 ? Math.abs(xi - x[i - 1]) : NaN;
      const sig = Math.abs(xi - (i - amaLength >= 0 ? x[i - amaLength] : NaN));
      let noise = 0;
      for (let k = 0; k < amaLength; k++)
        noise += i - k >= 0 ? s.diff[i - k] : NaN;
      if (amaLength > 0 && i < amaLength - 1)
        noise = NaN;
      const efratio = noise !== 0 && Number.isFinite(noise) ? sig / noise : 1;
      const smooth = Math.pow(efratio * (fastend - slowend) + slowend, 2);
      const prev = i > 0 ? s.vOpen[i - 1] : NaN;
      const base = Number.isFinite(prev) ? prev : xi;
      const vOpen = base + smooth * (xi - base);
      s.vOpen[i] = vOpen;
      const vHigh = Math.max(hm, vClose, vOpen);
      const vLow = Math.min(lm, vClose, vOpen);
      const time = b.time;
      const ok = Number.isFinite(vOpen) && Number.isFinite(vHigh) && Number.isFinite(vLow) && Number.isFinite(vClose);
      if (!ok) {
        s.candles[i] = { time, open: NaN, high: NaN, low: NaN, close: NaN };
      } else {
        s.candles[i] = {
          time,
          open: vOpen,
          high: vHigh,
          low: vLow,
          close: vClose,
          color: vOpen > vClose ? RED : GREEN,
          wickColor: WICK,
          borderColor: BORDER
        };
      }
      if (signal && i >= 1) {
        const o = vOpen, c = vClose, po = s.vOpen[i - 1], pc = s.vClose[i - 1];
        const cross = o > c && po <= pc || o < c && po >= pc;
        if (cross && po < pc && Number.isFinite(vHigh)) {
          s.markers.push({ id: "char0", time: b.time, position: "atPriceMiddle", price: vHigh, shape: "circle", char: "\u25BC", color: WHITE });
        }
        if (cross && po > pc && Number.isFinite(vLow)) {
          s.markers.push({ id: "char1", time: b.time, position: "atPriceMiddle", price: vLow, shape: "circle", char: "\u25B2", color: WHITE });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        plotCandles: { candle0: s.candles.slice() },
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
var SlowHeikenAshi = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, plotCandleConfig };
export {
  SlowHeikenAshi,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig
};

import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-candle-highlighter.ts
import { color } from "oakscriptjs";
var WHITE = String(color.new(color.white, 0));
var GOLD = String(color.new("#FFD700", 0));
var GOLD_BG = String(color.new("#FFD700", 85));
var defaultInputs = {
  abnormalMul: 2,
  volMaLen: 20,
  bullColor: WHITE,
  bearColor: WHITE,
  abnColor: GOLD,
  bullBorder: WHITE,
  bearBorder: WHITE,
  abnBorder: GOLD,
  bullWick: WHITE,
  bearWick: WHITE,
  abnWick: GOLD,
  showMarker: true,
  markerColor: GOLD,
  markerSize: "Normal",
  showBg: false,
  abnBg: GOLD_BG
};
var inputConfig = [
  { id: "abnormalMul", type: "float", title: "Abnormal Volume Multiplier", defval: 2, min: 1.1, max: 5, step: 0.1, group: "\u2500\u2500 Volume \u2500\u2500" },
  { id: "volMaLen", type: "int", title: "Volume MA Length", defval: 20, min: 5, max: 50, group: "\u2500\u2500 Volume \u2500\u2500" },
  { id: "bullColor", type: "color", title: "Normal Bull Candle", defval: WHITE, group: "\u2500\u2500 Candle Colors \u2500\u2500" },
  { id: "bearColor", type: "color", title: "Normal Bear Candle", defval: WHITE, group: "\u2500\u2500 Candle Colors \u2500\u2500" },
  { id: "abnColor", type: "color", title: "Abnormal Candle", defval: GOLD, group: "\u2500\u2500 Candle Colors \u2500\u2500" },
  { id: "bullBorder", type: "color", title: "Normal Bull Border", defval: WHITE, group: "\u2500\u2500 Border Colors \u2500\u2500" },
  { id: "bearBorder", type: "color", title: "Normal Bear Border", defval: WHITE, group: "\u2500\u2500 Border Colors \u2500\u2500" },
  { id: "abnBorder", type: "color", title: "Abnormal Border", defval: GOLD, group: "\u2500\u2500 Border Colors \u2500\u2500" },
  { id: "bullWick", type: "color", title: "Normal Bull Wick", defval: WHITE, group: "\u2500\u2500 Wick Colors \u2500\u2500" },
  { id: "bearWick", type: "color", title: "Normal Bear Wick", defval: WHITE, group: "\u2500\u2500 Wick Colors \u2500\u2500" },
  { id: "abnWick", type: "color", title: "Abnormal Wick", defval: GOLD, group: "\u2500\u2500 Wick Colors \u2500\u2500" },
  { id: "showMarker", type: "bool", title: "Show Marker", defval: true, group: "\u2500\u2500 Marker \u2500\u2500" },
  { id: "markerColor", type: "color", title: "Marker Color", defval: GOLD, group: "\u2500\u2500 Marker \u2500\u2500" },
  { id: "markerSize", type: "string", title: "Marker Size", defval: "Normal", options: ["Tiny", "Small", "Normal", "Large"], group: "\u2500\u2500 Marker \u2500\u2500" },
  { id: "showBg", type: "bool", title: "Flash Background", defval: false, group: "\u2500\u2500 Marker \u2500\u2500" },
  { id: "abnBg", type: "color", title: "Background Color", defval: GOLD_BG, group: "\u2500\u2500 Marker \u2500\u2500" }
];
var plotConfig = [
  // plot(na, display = display.none)
  { id: "plot0", title: "Empty Plot", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Volume Candle Highlighter",
  shortTitle: "VolCandles",
  overlay: true
};
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > 1e-10);
var SIZES = {
  Tiny: "tiny",
  Small: "small",
  Normal: "normal",
  Large: "large"
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const size = SIZES[cfg.markerSize];
  const sizeIndex = ["Tiny", "Small", "Normal", "Large"].indexOf(cfg.markerSize);
  return {
    init() {
      const avg = new WindowSma(cfg.volMaLen);
      const s = {
        avg,
        plot0: [],
        candles: [],
        markers: [],
        bgColors: [],
        steps: [avg],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors];
      s.series = [s.plot0, s.candles];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const avgVol = s.avg.step(volume) ?? NaN;
      const abnormal = ge(volume, avgVol * cfg.abnormalMul);
      const bull = ge(b.close, b.open);
      s.candles[i] = {
        time: b.time,
        open: b.open,
        high: b.high,
        low: b.low,
        close: b.close,
        color: abnormal ? cfg.abnColor : bull ? cfg.bullColor : cfg.bearColor,
        wickColor: abnormal ? cfg.abnWick : bull ? cfg.bullWick : cfg.bearWick,
        borderColor: abnormal ? cfg.abnBorder : bull ? cfg.bullBorder : cfg.bearBorder
      };
      if (cfg.showMarker && abnormal && size) {
        s.markers.push(bull ? { time: b.time, position: "belowBar", shape: "triangleUp", color: cfg.markerColor, size, id: `shape${sizeIndex}` } : { time: b.time, position: "aboveBar", shape: "triangleDown", color: cfg.markerColor, size, id: `shape${4 + sizeIndex}` });
      }
      if (cfg.showBg && abnormal)
        s.bgColors.push({ time: b.time, color: cfg.abnBg });
      s.plot0[i] = { time: b.time, value: NaN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
        plotCandles: { candles: s.candles.slice() }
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
var VolumeCandleHighlighter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VolumeCandleHighlighter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

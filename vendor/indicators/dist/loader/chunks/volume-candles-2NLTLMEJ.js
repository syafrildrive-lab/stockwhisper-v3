import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-candles.ts
var defaultInputs = {
  mode: "Percentile Ranking",
  length: 20,
  bullishHigh: "rgba(10, 153, 134, 1)",
  bullishMedium: "rgba(10, 153, 134, 0.6)",
  bullishLow: "rgba(10, 153, 134, 0)",
  bearishHigh: "rgba(242, 54, 69, 1)",
  bearishMedium: "rgba(242, 54, 69, 0.6)",
  bearishLow: "rgba(242, 54, 69, 0)"
};
var inputConfig = [
  { id: "mode", type: "string", title: "mode", defval: "Percentile Ranking", options: ["Percentile Ranking", "Volume Average"] },
  { id: "length", type: "int", title: "Ranking Lookback", defval: 20 },
  { id: "bullishHigh", type: "color", title: "Bright Green", defval: defaultInputs.bullishHigh },
  { id: "bullishMedium", type: "color", title: "Medium Green", defval: defaultInputs.bullishMedium },
  { id: "bullishLow", type: "color", title: "Dark Green", defval: defaultInputs.bullishLow },
  { id: "bearishHigh", type: "color", title: "Bright Red", defval: defaultInputs.bearishHigh },
  { id: "bearishMedium", type: "color", title: "Medium Red", defval: defaultInputs.bearishMedium },
  { id: "bearishLow", type: "color", title: "Dark Red", defval: defaultInputs.bearishLow }
];
var plotConfig = [];
var metadata = {
  title: "Volume Candles",
  shortTitle: "VC",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const avrg = new WindowSma(cfg.length);
      const s = { avrg, volume: [], barColors: [], steps: [avrg], vars: {}, lists: [], series: [] };
      s.series = [s.volume, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = s.volume;
      volume[i] = b.volume ?? NaN;
      const a = s.avrg.step(volume[i]);
      let bullColor;
      let bearColor;
      if (cfg.mode === "Percentile Ranking") {
        let rank = 0;
        for (let k = 0; k <= cfg.length - 1; k++) {
          if (i - k >= 0 && gt(volume[i], volume[i - k]))
            rank += 1;
        }
        const volPercentile = rank / cfg.length * 100;
        bullColor = lt(volPercentile, 50) ? cfg.bullishLow : lt(volPercentile, 80) ? cfg.bullishMedium : cfg.bullishHigh;
        bearColor = lt(volPercentile, 50) ? cfg.bearishLow : lt(volPercentile, 80) ? cfg.bearishMedium : cfg.bearishHigh;
      } else {
        const v = volume[i];
        const low = lt(v, a * 0.5);
        const medium = ge(v, a * 0.5) && le(v, a * 1.5);
        bullColor = low ? cfg.bullishLow : medium ? cfg.bullishMedium : cfg.bullishHigh;
        bearColor = low ? cfg.bearishLow : medium ? cfg.bearishMedium : cfg.bearishHigh;
      }
      s.barColors[i] = { time: b.time, color: ge(b.close, b.open) ? bullColor : bearColor };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        barColors: s.barColors.slice()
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
var VolumeCandles = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VolumeCandles,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

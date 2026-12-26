import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/effective-fvg-indicator-imran.ts
import { color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var plotConfig = [];
var metadata = {
  title: "Effective FVG Indicator",
  shortTitle: "Effective FVG Indicator",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var PINE_TEXT = "#2962FF";
var green = String(color.green);
var red = String(color.red);
var purple = String(color.purple);
var bullBg = String(color.new(color.green, 85));
var bearBg = String(color.new(color.red, 85));
function study() {
  return {
    init() {
      const volumeSma = new WindowSma(20);
      const bodySma = new WindowSma(20);
      const s = { volumeSma, bodySma, markers: [], bgColors: [], steps: [volumeSma, bodySma], vars: {}, lists: [], series: [] };
      s.lists = [s.markers, s.bgColors];
      return s;
    },
    bar(s, i, bars) {
      const { high, low, time } = bars[i];
      const volume = bars[i].volume ?? NaN;
      const body = Math.abs(bars[i].close - bars[i].open);
      const highVolume = gt(volume, s.volumeSma.step(volume) * 1.5);
      const strongImbalance = gt(body, s.bodySma.step(body));
      const fvgUp = i >= 2 && gt(bars[i - 2].low, high);
      const fvgDown = i >= 2 && gt(low, bars[i - 2].high);
      const validBullFVG = fvgUp && highVolume && strongImbalance;
      const validBearFVG = fvgDown && highVolume && strongImbalance;
      if (validBullFVG) {
        s.markers.push({
          time,
          position: "belowBar",
          shape: "labelUp",
          color: green,
          text: "BUY",
          textColor: PINE_TEXT,
          size: "auto"
        });
      }
      if (validBearFVG) {
        s.markers.push({
          time,
          position: "aboveBar",
          shape: "labelDown",
          color: red,
          text: "SELL",
          textColor: PINE_TEXT,
          size: "auto"
        });
      }
      if (validBullFVG)
        s.bgColors.push({ time, color: bullBg });
      if (validBearFVG)
        s.bgColors.push({ time, color: bearBg });
      if (validBullFVG || validBearFVG) {
        s.markers.push({ time, position: "belowBar", shape: "circle", color: purple, size: "auto" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice()
      };
    }
  };
}
function createRun(_inputs = {}, chart = {}) {
  return createBarRun(study(), chart);
}
function calculate(bars, _inputs = {}) {
  return fullResult(createRun(_inputs).update(bars));
}
var EffectiveFVGIndicator = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  EffectiveFVGIndicator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

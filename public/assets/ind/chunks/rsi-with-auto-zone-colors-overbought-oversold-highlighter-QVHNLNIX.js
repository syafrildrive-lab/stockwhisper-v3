import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-with-auto-zone-colors-overbought-oversold-highlighter.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {};
var inputConfig = [];
var UP_COL = String(color.rgb(7, 243, 15));
var DOWN_COL = String(color.rgb(246, 2, 2));
var MID_COL = String(color.rgb(15, 66, 248));
var BG_UP = String(color.new(color.green, 85));
var BG_DOWN = String(color.new(color.red, 85));
var plotConfig = [
  { id: "plot0", title: "RSI", color: MID_COL, lineWidth: 2 }
];
var metadata = {
  title: "my RSI",
  shortTitle: "my RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => ge(b, a);
function study() {
  return {
    init() {
      const rsi = taStep.rsi(14);
      const s = { rsi, plot0: [], bgColors: [], steps: [rsi], vars: {}, lists: [], series: [] };
      s.lists = [s.bgColors];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const rsi = s.rsi.step(b.close) ?? NaN;
      s.plot0[i] = { time: b.time, value: rsi, color: ge(rsi, 70) ? UP_COL : le(rsi, 30) ? DOWN_COL : MID_COL };
      if (gt(rsi, 70))
        s.bgColors.push({ time: b.time, color: BG_UP });
      if (lt(rsi, 30))
        s.bgColors.push({ time: b.time, color: BG_DOWN });
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 70, options: { title: "overbought", color: color.green, linestyle: "dashed" } },
          { value: 30, options: { title: "oversold", color: color.red, linestyle: "dashed" } },
          { value: 50, options: { title: "oversold", color: color.gray, linestyle: "dashed" } }
        ],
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
var RsiWithAutoZoneColorsOverboughtOversoldHighlighter = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiWithAutoZoneColorsOverboughtOversoldHighlighter,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

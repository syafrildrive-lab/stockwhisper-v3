import {
  PivotStep,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/granville-entry-guide.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  startDate: 16727904e5,
  // timestamp("2023-01-04 00:00")
  stopDate: 2534022144e5,
  // timestamp("9999-12-31 00:00")
  len1: 5,
  col1: color.red,
  len2: 25,
  col2: color.green,
  len3: 75,
  col3: color.blue,
  trendFilter: true,
  slopeCondition: true,
  showTrend: true,
  source: "short ma",
  leftBars: 3,
  rightBars: 1,
  showEntryPoint: true,
  deviationFilter: true,
  deviationRate: 2,
  showEnvelope: false
};
var inputConfig = [
  { id: "startDate", type: "time", title: "start date", defval: 16727904e5, group: "period" },
  { id: "stopDate", type: "time", title: "stop date", defval: 2534022144e5, group: "period" },
  { id: "len1", type: "int", title: "\u77ED\u671F", defval: 5, inline: "short", group: "moving average" },
  { id: "col1", type: "color", title: "", defval: color.red, inline: "short", group: "moving average" },
  { id: "len2", type: "int", title: "\u4E2D\u671F", defval: 25, inline: "middle", group: "moving average" },
  { id: "col2", type: "color", title: "", defval: color.green, inline: "middle", group: "moving average" },
  { id: "len3", type: "int", title: "\u9577\u671F", defval: 75, inline: "long", group: "moving average" },
  { id: "col3", type: "color", title: "", defval: color.blue, inline: "long", group: "moving average" },
  { id: "trendFilter", type: "bool", title: "trend filter", defval: true, group: "trend filter" },
  { id: "slopeCondition", type: "bool", title: "slope condition", defval: true, group: "trend filter" },
  { id: "showTrend", type: "bool", title: "visible trend", defval: true, group: "trend filter" },
  { id: "source", type: "string", title: "source", defval: "short ma", options: ["candle", "short ma"], group: "judge dip and retracement" },
  { id: "leftBars", type: "int", title: "left bars", defval: 3, min: 1, display: "data_window", group: "judge dip and retracement" },
  { id: "rightBars", type: "int", title: "right bars", defval: 1, min: 1, display: "data_window", group: "judge dip and retracement" },
  { id: "showEntryPoint", type: "bool", title: "show entry point", defval: true, group: "judge dip and retracement" },
  { id: "deviationFilter", type: "bool", title: "deviation filter", defval: true, group: "deviation filter" },
  { id: "deviationRate", type: "float", title: "deviation rate(%)\xB1", defval: 2, min: 0, step: 0.1, display: "data_window", group: "deviation filter" },
  { id: "showEnvelope", type: "bool", title: "show envelope", defval: false, group: "deviation filter" }
];
var plotConfig = [
  { id: "plot0", title: "short", color: color.red, lineWidth: 2 },
  { id: "plot1", title: "middle", color: color.green, lineWidth: 2 },
  { id: "plot2", title: "long", color: color.blue, lineWidth: 2 },
  { id: "plot3", title: "short slope", color: color.red, lineWidth: 1, display: "data_window" },
  { id: "plot4", title: "middle slope", color: color.green, lineWidth: 1, display: "data_window" },
  { id: "plot5", title: "long slope", color: color.blue, lineWidth: 1, display: "data_window" },
  { id: "plot6", title: "deviation(%)", color: color.black, lineWidth: 1, display: "data_window" },
  { id: "plot7", title: "deviation+", color: String(color.new(color.green, 70)), lineWidth: 1 },
  { id: "plot8", title: "deviation-", color: String(color.new(color.green, 70)), lineWidth: 1 }
];
var metadata = {
  title: "Granville Entry Guide",
  shortTitle: "Granville Entry Guide",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const candle = cfg.source === "candle";
  const bool = (x) => !isNaN(x) && x !== 0;
  const bgUp = String(color.new(color.red, 90));
  const bgDown = String(color.new(color.blue, 90));
  const envColor = String(color.new(cfg.col2, 70));
  const plotColors = [cfg.col1, cfg.col2, cfg.col3, cfg.col1, cfg.col2, cfg.col3, color.black, envColor, envColor];
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        sma1: new WindowSma(cfg.len1),
        sma2: new WindowSma(cfg.len2),
        sma3: new WindowSma(cfg.len3),
        pl: new PivotStep(cfg.leftBars, cfg.rightBars, false),
        ph: new PivotStep(cfg.leftBars, cfg.rightBars, true),
        ma1: [],
        ma2: [],
        ma3: [],
        deviation: [],
        plots: plotColors.map(() => []),
        bgColors: [],
        markers: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.sma1, s.sma2, s.sma3, s.pl, s.ph];
      s.lists = [s.bgColors, s.markers];
      s.series = [s.ma1, s.ma2, s.ma3, s.deviation, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const ma1 = s.sma1.step(close);
      const ma2 = s.sma2.step(close);
      const ma3 = s.sma3.step(close);
      const slope1 = i > 0 ? ma1 - s.ma1[i - 1] : NaN;
      const slope2 = i > 0 ? ma2 - s.ma2[i - 1] : NaN;
      const slope3 = i > 0 ? ma3 - s.ma3[i - 1] : NaN;
      s.ma1[i] = ma1;
      s.ma2[i] = ma2;
      s.ma3[i] = ma3;
      const deviation = (ma1 - ma2) / ma2 * 100;
      s.deviation[i] = deviation;
      const upper = ma2 * (1 + cfg.deviationRate / 100);
      const lower = ma2 * (1 - cfg.deviationRate / 100);
      const pl = s.pl.step(i, candle ? b.low : ma1);
      const ph = s.ph.step(i, candle ? b.high : ma1);
      const tMs = t * 1e3;
      const inDateRange = tMs >= cfg.startDate && tMs <= cfg.stopDate;
      const uptrend = cfg.slopeCondition ? gt(ma2, ma3) && gt(slope2, 0) && gt(slope3, 0) : gt(ma2, ma3);
      const downtrend = cfg.slopeCondition ? lt(ma2, ma3) && lt(slope2, 0) && lt(slope3, 0) : lt(ma2, ma3);
      if (cfg.showTrend && downtrend)
        s.bgColors.push({ id: "bgcolor1", time: t, color: bgDown });
      else if (cfg.showTrend && uptrend)
        s.bgColors.push({ id: "bgcolor0", time: t, color: bgUp });
      const devPast = i - cfg.rightBars >= 0 ? s.deviation[i - cfg.rightBars] : NaN;
      const inRange = lt(Math.abs(devPast), cfg.deviationRate);
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const dip = bool(pl) && gt(b.close, b.open) && gt(b.close, prevClose) && gt(slope1, 0);
      const trueDip = cfg.deviationFilter ? inRange && dip : dip;
      const longCondition = cfg.trendFilter ? inDateRange && uptrend && trueDip : inDateRange && trueDip;
      const retracement = bool(ph) && lt(b.close, b.open) && lt(b.close, prevClose) && lt(slope1, 0);
      const trueRetracement = cfg.deviationFilter ? inRange && retracement : retracement;
      const shortCondition = cfg.trendFilter ? inDateRange && downtrend && trueRetracement : inDateRange && trueRetracement;
      if (cfg.showEntryPoint && longCondition) {
        s.markers.push({ time: t, position: "aboveBar", shape: "circle", color: color.red, size: "tiny" });
      }
      if (cfg.showEntryPoint && shortCondition) {
        s.markers.push({ time: t, position: "belowBar", shape: "circle", color: color.blue, size: "tiny" });
      }
      const vals = [
        ma1,
        ma2,
        ma3,
        slope1,
        slope2,
        slope3,
        deviation,
        cfg.showEnvelope ? upper : NaN,
        cfg.showEnvelope ? lower : NaN
      ];
      for (let k = 0; k < vals.length; k++)
        s.plots[k][i] = { time: t, value: fin(vals[k]), color: plotColors[k] };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        // fill(p1, p2, color.new(col2, 90))
        fills: [{ plot1: "plot7", plot2: "plot8", colors: new Array(n).fill(String(color.new(cfg.col2, 90))) }],
        bgColors: s.bgColors.slice(),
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
var GranvilleEntryGuide = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  GranvilleEntryGuide,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/relative-valuation-oscillator.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  lookbackPeriod: 34,
  thresholdMult: 2,
  presetConfig: "Default",
  colorPreset: "Custom",
  bullishInput: "#00ffaa",
  bearishInput: "#ff0000",
  neutralInput: "#787b86",
  enableOverlaySignals: true,
  enableBgSignals: false,
  bgTransparency: 70
};
var inputConfig = [
  { id: "lookbackPeriod", type: "int", title: "Lookback Period", defval: 34 },
  { id: "thresholdMult", type: "float", title: "Deviation Threshold", defval: 2, min: 0.5, step: 0.1 },
  { id: "presetConfig", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"] },
  { id: "bullishInput", type: "color", title: "Undervalued Color", defval: "#00ffaa" },
  { id: "bearishInput", type: "color", title: "Overvalued Color", defval: "#ff0000" },
  { id: "neutralInput", type: "color", title: "Fair Value Color", defval: "#787b86" },
  { id: "enableOverlaySignals", type: "bool", title: "Show Valuation Extremes", defval: true },
  { id: "enableBgSignals", type: "bool", title: "Enable Background Signals", defval: false },
  { id: "bgTransparency", type: "int", title: "Background Transparency", defval: 70, min: 0, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Overvalued Threshold", color: String(color.new("#ff0000", 60)), lineWidth: 3 },
  { id: "plot1", title: "Undervalued Threshold", color: String(color.new("#00ffaa", 60)), lineWidth: 3 },
  { id: "plot2", title: "Valuation Score", color: String(color.new("#787b86", 50)), lineWidth: 2 },
  { id: "plot3", title: "Fair Value", color: String(color.new("#787b86", 80)), lineWidth: 1 }
];
var metadata = {
  title: "Relative Valuation Oscillator [QuantAlgo]",
  shortTitle: "Relative Valuation Oscillator [QuantAlgo]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function presetColors(cfg) {
  switch (cfg.colorPreset) {
    case "Classic":
      return ["#00ff00", "#ff0000", "#787b86"];
    case "Aqua":
      return ["#00d4ff", "#ff8c00", "#5f6368"];
    case "Cosmic":
      return ["#49ffce", "#9932cc", "#6b6d76"];
    case "Cyber":
      return ["#00cccc", "#ff6600", "#7a7d85"];
    case "Neon":
      return ["#ffff00", "#ff00ff", "#808080"];
    default:
      return [cfg.bullishInput, cfg.bearishInput, cfg.neutralInput];
  }
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let lookback = cfg.lookbackPeriod;
  let threshold = cfg.thresholdMult;
  if (cfg.presetConfig === "Fast Response") {
    lookback = 21;
    threshold = 1.5;
  } else if (cfg.presetConfig === "Smooth Trend") {
    lookback = 60;
    threshold = 2;
  }
  const [bullish, bearish, neutral] = presetColors(cfg);
  const overColor = String(color.new(bearish, 60));
  const underColor = String(color.new(bullish, 60));
  const neutralFaded = String(color.new(neutral, 50));
  const fairColor = String(color.new(neutral, 80));
  const bgOver = String(color.new(bearish, cfg.bgTransparency));
  const bgUnder = String(color.new(bullish, cfg.bgTransparency));
  return {
    init() {
      const mean = new WindowSma(lookback);
      const sd = new WindowStdev(lookback);
      const s = {
        mean,
        sd,
        score: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        markers: [],
        bgColors: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [mean, sd],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.score, s.plot0, s.plot1, s.plot2, s.plot3, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const t = bars[i].time;
      const logPrice = Math.log(bars[i].close);
      const mean = s.mean.step(logPrice);
      const sd = s.sd.step(logPrice);
      const v = (logPrice - mean) / sd;
      s.score[i] = v;
      const isOver = gt(v, threshold);
      const isUnder = lt(v, -threshold);
      const shown = Number.isFinite(v) ? v : NaN;
      s.plot0[i] = { time: t, value: threshold, color: overColor };
      s.plot1[i] = { time: t, value: -threshold, color: underColor };
      s.plot2[i] = { time: t, value: shown, color: isOver ? bearish : isUnder ? bullish : neutralFaded };
      s.plot3[i] = { time: t, value: 0, color: fairColor };
      if (!isNaN(shown)) {
        if (isOver)
          s.markers.push({ time: t, position: "atPriceMiddle", price: shown, shape: "circle", color: bearish, size: "tiny", id: "shape0" });
        if (isUnder)
          s.markers.push({ time: t, position: "atPriceMiddle", price: shown, shape: "circle", color: bullish, size: "tiny", id: "shape1" });
        if (cfg.enableOverlaySignals && isOver) {
          s.markers.push({ time: t, position: "aboveBar", shape: "circle", color: bearish, size: "tiny", forceOverlay: true, id: "shape2" });
        }
        if (cfg.enableOverlaySignals && isUnder) {
          s.markers.push({ time: t, position: "belowBar", shape: "circle", color: bullish, size: "tiny", forceOverlay: true, id: "shape3" });
        }
      }
      if (cfg.enableBgSignals && isOver)
        s.bgColors.push({ time: t, color: bgOver, forceOverlay: true, id: "bgcolor0" });
      if (cfg.enableBgSignals && isUnder)
        s.bgColors.push({ time: t, color: bgUnder, forceOverlay: true, id: "bgcolor1" });
      const pv = i > 0 ? s.score[i - 1] : NaN;
      const overCross = v > threshold && pv <= threshold;
      const underCross = v < -threshold && pv >= -threshold;
      const above = v > 0 && pv <= 0;
      const below = v < 0 && pv >= 0;
      const any = overCross || underCross;
      s.flags[0][i] = overCross;
      s.flags[1][i] = underCross;
      s.flags[2][i] = above;
      s.flags[3][i] = below;
      s.flags[4][i] = any;
      if (overCross)
        s.times[0].push(t);
      if (underCross)
        s.times[1].push(t);
      if (above)
        s.times[2].push(t);
      if (below)
        s.times[3].push(t);
      if (any)
        s.times[4].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const fillArr = (x) => new Array(n).fill(x);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [
          // fill(upper_threshold, lower_threshold, color = color.new(neutral, 100))
          { plot1: "plot0", plot2: "plot1", options: { title: "Fair Value Zone" }, colors: fillArr(String(color.new(neutral, 100))) },
          // fill(main_plot, fair_value_line, top_value = 0.5, bottom_value = -0.5, top_color = color.new(bearish, 80),
          //      bottom_color = color.new(bullish, 80))
          {
            plot1: "plot2",
            plot2: "plot3",
            options: { title: "Valuation Glow" },
            gradient: {
              topValue: fillArr(0.5),
              bottomValue: fillArr(-0.5),
              topColor: fillArr(String(color.new(bearish, 80))),
              bottomColor: fillArr(String(color.new(bullish, 80)))
            }
          }
        ],
        markers: s.markers.slice(),
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Overvalued Threshold Crossed", message: "Relative Valuation Oscillator: OVERVALUED threshold crossed on {{exchange}}:{{ticker}} - {{interval}}. Price may be statistically stretched to the upside." },
  { id: "alert1", title: "Undervalued Threshold Crossed", message: "Relative Valuation Oscillator: UNDERVALUED threshold crossed on {{exchange}}:{{ticker}} - {{interval}}. Price may be statistically stretched to the downside." },
  { id: "alert2", title: "Crossed Above Fair Value (0)", message: "Relative Valuation Oscillator: Crossed ABOVE Fair Value (0) on {{exchange}}:{{ticker}} - {{interval}}. Transitioning to overvaluation zone." },
  { id: "alert3", title: "Crossed Below Fair Value (0)", message: "Relative Valuation Oscillator: Crossed BELOW Fair Value (0) on {{exchange}}:{{ticker}} - {{interval}}. Transitioning to undervaluation zone." },
  { id: "alert4", title: "Any Extreme Valuation", message: "Relative Valuation Oscillator: Extreme valuation detected! Check chart {{exchange}}:{{ticker}} - {{interval}}" }
];
var RelativeValuationOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  RelativeValuationOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

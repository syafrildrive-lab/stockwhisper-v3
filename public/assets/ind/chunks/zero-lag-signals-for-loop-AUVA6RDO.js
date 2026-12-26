import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zero-lag-signals-for-loop.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  presetConfig: "Default",
  length: 50,
  volatilityMult: 1.5,
  loopStart: 1,
  loopEnd: 70,
  thresholdUp: 5,
  thresholdDown: -5,
  colorPreset: "Custom",
  bullColor: "#00ffaa",
  bearColor: "#ff0000",
  showSignals: true,
  paintCandles: true,
  showBgLines: false
};
var inputConfig = [
  { id: "presetConfig", type: "string", title: "Preset Configuration", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "length", type: "int", title: "Zero Lag Length", defval: 50, min: 1 },
  { id: "volatilityMult", type: "float", title: "Volatility Multiplier", defval: 1.5, min: 0.1 },
  { id: "loopStart", type: "int", title: "Loop Start", defval: 1, min: 1 },
  { id: "loopEnd", type: "int", title: "Loop End", defval: 70, min: 1 },
  { id: "thresholdUp", type: "int", title: "Threshold Uptrend", defval: 5 },
  { id: "thresholdDown", type: "int", title: "Threshold Downtrend", defval: -5 },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Cyber", "Neon", "Custom"] },
  { id: "bullColor", type: "color", title: "Bullish Color", defval: "#00ffaa" },
  { id: "bearColor", type: "color", title: "Bearish Color", defval: "#ff0000" },
  { id: "showSignals", type: "bool", title: "Show Signal Markers", defval: true },
  { id: "paintCandles", type: "bool", title: "Color Candles", defval: true },
  { id: "showBgLines", type: "bool", title: "Signal Change Lines", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Zero Lag Basis", color: "#00ffaa", lineWidth: 3 },
  { id: "plot1", title: "Price", color: color.blue, lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Zero Lag Signals For Loop",
  shortTitle: "ZL Signals Loop",
  overlay: true
};
var COLOR_PRESETS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00d4ff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Cyber: ["#00cccc", "#ff6600"],
  Neon: ["#ffff00", "#ff00ff"]
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { length, volatilityMult, loopEnd, thresholdUp, thresholdDown } = cfg;
  const { presetConfig, loopStart, colorPreset, paintCandles, showBgLines } = cfg;
  if (presetConfig === "Fast Response") {
    length = 30;
    volatilityMult = 1.2;
    loopEnd = 45;
    thresholdUp = 3;
    thresholdDown = -3;
  } else if (presetConfig === "Smooth Trend") {
    length = 70;
    volatilityMult = 2;
    loopEnd = 100;
    thresholdUp = 8;
    thresholdDown = -8;
  }
  const [bullColor, bearColor] = colorPreset === "Custom" ? [cfg.bullColor, cfg.bearColor] : COLOR_PRESETS[colorPreset];
  const lag = Math.floor((length - 1) / 2);
  return {
    init() {
      const ema = taStep.ema(length);
      const atr = taStep.atr(length);
      const hi = new WindowExtreme(false, length * 3);
      const s = {
        ema,
        atr,
        hi,
        zlBasis: [],
        trend: [],
        hl2: [],
        bottomColor: [],
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [ema, atr, hi],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.barColors, s.bgColors, ...s.times];
      s.series = [s.zlBasis, s.trend, s.hl2, s.bottomColor, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const close = b.close;
      const zlSrc = i >= lag ? close + (close - bars[i - lag].close) : NaN;
      const basis = s.ema.step(zlSrc) ?? NaN;
      s.zlBasis[i] = basis;
      const volatility = (s.hi.step(s.atr.step(b.high, b.low, close)) ?? NaN) * volatilityMult;
      let score = 0;
      for (let k = loopStart; k <= loopEnd; k++) {
        const past = i - k >= 0 ? s.zlBasis[i - k] : NaN;
        score += basis > past ? 1 : -1;
      }
      const longSignal = score > thresholdUp && close > basis + volatility;
      const shortSignal = score < thresholdDown && close < basis - volatility;
      const prevTrend = i > 0 ? s.trend[i - 1] : 0;
      let trend = prevTrend;
      if (longSignal)
        trend = 1;
      else if (shortSignal)
        trend = -1;
      s.trend[i] = trend;
      const trendChanged = trend !== prevTrend;
      const c = trend === 1 ? bullColor : trend === -1 ? bearColor : null;
      s.plot0[i] = { time: t, value: basis, color: c ?? "transparent" };
      const hl2 = (b.high + b.low) / 2;
      s.hl2[i] = hl2;
      s.plot1[i] = { time: t, value: hl2 };
      s.bottomColor[i] = c === null ? "#000000CC" : String(color.new(c, 20));
      if (trendChanged && trend === 1 && !isNaN(basis)) {
        s.markers.push({
          time: t,
          position: "atPriceBottom",
          price: basis,
          shape: "labelUp",
          color: bullColor,
          text: "\u{1D473}",
          textColor: "#000000",
          size: "small",
          forceOverlay: true
        });
      }
      if (trendChanged && trend === -1 && !isNaN(basis)) {
        s.markers.push({
          time: t,
          position: "atPriceTop",
          price: basis,
          shape: "labelDown",
          color: bearColor,
          text: "\u{1D47A}",
          textColor: "#ffffff",
          size: "small",
          forceOverlay: true
        });
      }
      const up = i > 0 && trend > 0 && prevTrend <= 0;
      const down = i > 0 && trend < 0 && prevTrend >= 0;
      if (showBgLines && i > 0) {
        if (up)
          s.bgColors.push({ time: t, color: bullColor });
        else if (down)
          s.bgColors.push({ time: t, color: bearColor });
      }
      if (paintCandles && c !== null)
        s.barColors.push({ time: t, color: c });
      s.flags[0][i] = up;
      if (up)
        s.times[0].push(t);
      s.flags[1][i] = down;
      if (down)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        fills: [
          {
            plot1: "plot0",
            plot2: "plot1",
            gradient: { topValue: s.hl2.slice(), bottomValue: s.zlBasis.slice(), topColor: new Array(n).fill(null), bottomColor: s.bottomColor.slice() }
          }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Zero Lag Signals Long", message: "Zero Lag Signals Long {{exchange}}:{{ticker}}" },
  { id: "alert1", title: "Zero Lag Signals Short", message: "Zero Lag Signals Short {{exchange}}:{{ticker}}" }
];
var ZeroLagSignalsForLoop = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ZeroLagSignalsForLoop,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

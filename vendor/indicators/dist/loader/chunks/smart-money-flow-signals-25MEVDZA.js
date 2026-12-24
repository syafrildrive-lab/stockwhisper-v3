import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smart-money-flow-signals.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  source: "hlc3",
  momentumChannelPeriod: 10,
  trendPeriod: 21,
  mfiPeriod: 14,
  signalSmoothing: 4,
  presetConfig: "Default",
  overboughtLevel: 60,
  oversoldLevel: -60,
  colorPreset: "Custom",
  bullColor: "#00ffaa",
  bearColor: "#ff0000",
  enableBarColoring: true,
  showSmoothedLine: true
};
var inputConfig = [
  { id: "source", type: "source", title: "Price Source", defval: "hlc3" },
  { id: "momentumChannelPeriod", type: "int", title: "Momentum Channel Period", defval: 10, min: 1 },
  { id: "trendPeriod", type: "int", title: "Trend Period", defval: 21, min: 1 },
  { id: "mfiPeriod", type: "int", title: "Money Flow Index Period", defval: 14, min: 1 },
  { id: "signalSmoothing", type: "int", title: "Signal Smoothing", defval: 4, min: 1 },
  { id: "presetConfig", type: "string", title: "Preconfigured Preset", defval: "Default", options: ["Default", "Fast Response", "Smooth Trend"] },
  { id: "overboughtLevel", type: "float", title: "Overbought Level", defval: 60, min: 20, max: 100, step: 5 },
  { id: "oversoldLevel", type: "float", title: "Oversold Level", defval: -60, min: -100, max: -20, step: 5 },
  { id: "colorPreset", type: "string", title: "Color Preset", defval: "Custom", options: ["Classic", "Aqua", "Cosmic", "Ember", "Neon", "Custom"] },
  { id: "bullColor", type: "color", title: "Bullish Flow Color", defval: "#00ffaa" },
  { id: "bearColor", type: "color", title: "Bearish Flow Color", defval: "#ff0000" },
  { id: "enableBarColoring", type: "bool", title: "Enable Bar Coloring", defval: true },
  { id: "showSmoothedLine", type: "bool", title: "Show Smoothed Trend Line", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Zero", color: color.gray, lineWidth: 1 },
  { id: "plot1", title: "Smart Money Flow", color: "#00ffaa", lineWidth: 3 },
  { id: "plot2", title: "Smoothed Trend", color: color.white, lineWidth: 1 },
  { id: "plot3", title: "Overbought", color: color.gray, lineWidth: 1 },
  { id: "plot4", title: "Oversold", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "Smart Money Flow Signals [QuantAlgo]",
  shortTitle: "Smart Money Flow Signals",
  overlay: false
};
var COLOR_PRESETS = {
  Classic: ["#00ff00", "#ff0000"],
  Aqua: ["#00bfff", "#ff8c00"],
  Cosmic: ["#49ffce", "#9932cc"],
  Ember: ["#ff6600", "#00cccc"],
  Neon: ["#ffff00", "#ff00ff"]
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne = (a, b) => Math.abs(a - b) > EPS;
var div = (a, b) => b === 0 ? NaN : a / b;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let { momentumChannelPeriod, trendPeriod, mfiPeriod, signalSmoothing } = cfg;
  if (cfg.presetConfig === "Fast Response") {
    momentumChannelPeriod = 7;
    trendPeriod = 14;
    mfiPeriod = 10;
    signalSmoothing = 2;
  } else if (cfg.presetConfig === "Smooth Trend") {
    momentumChannelPeriod = 14;
    trendPeriod = 30;
    mfiPeriod = 21;
    signalSmoothing = 7;
  }
  const { overboughtLevel, oversoldLevel } = cfg;
  const [bullishColor, bearishColor] = cfg.colorPreset === "Custom" ? [cfg.bullColor, cfg.bearColor] : COLOR_PRESETS[cfg.colorPreset];
  const source = barSource(cfg.source);
  const trendLen = Math.floor(trendPeriod);
  const bullLow = String(color.new(bullishColor, 85));
  const bullHigh = String(color.new(bullishColor, 20));
  const bearLow = String(color.new(bearishColor, 85));
  const bearHigh = String(color.new(bearishColor, 20));
  const bullLine = String(color.new(bullishColor, 0));
  const bearLine = String(color.new(bearishColor, 0));
  return {
    fullRunReason: () => isBarSource(cfg.source) ? null : "source of another study",
    init() {
      const s = {
        posSum: taStep.sum(),
        negSum: taStep.sum(),
        volumeSma: taStep.sma(),
        mfvSum: taStep.sum(),
        esa: taStep.ema(momentumChannelPeriod),
        deviation: taStep.ema(momentumChannelPeriod),
        momentum: taStep.ema(trendPeriod),
        smoothed: taStep.sma(),
        src: [],
        wave: [],
        zeroPlot: [],
        wavePlot: [],
        smoothPlot: [],
        obPlot: [],
        osPlot: [],
        fillColors: [],
        barColors: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.posSum, s.negSum, s.volumeSma, s.mfvSum, s.esa, s.deviation, s.momentum, s.smoothed];
      s.lists = [s.barColors, ...s.times];
      s.series = [s.src, s.wave, s.zeroPlot, s.wavePlot, s.smoothPlot, s.obPlot, s.osPlot, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const src = source(b) ?? NaN;
      s.src[i] = src;
      const volume = b.volume ?? NaN;
      const prevSrc = i > 0 ? s.src[i - 1] : NaN;
      const rawMoneyFlow = src * volume;
      const positiveFlow = i > 0 && ge(src, prevSrc) ? rawMoneyFlow : 0;
      const negativeFlow = i > 0 && lt(src, prevSrc) ? rawMoneyFlow : 0;
      const positiveMoneyFlow = s.posSum.step(positiveFlow, mfiPeriod) ?? NaN;
      const negativeMoneyFlow = s.negSum.step(negativeFlow, mfiPeriod) ?? NaN;
      const moneyFlowIndex = ne(negativeMoneyFlow, 0) ? 100 - div(100, 1 + div(positiveMoneyFlow, negativeMoneyFlow)) : 100;
      const moneyFlowVolume = (ne(b.high, b.low) ? div(b.close - b.low - (b.high - b.close), b.high - b.low) : 0) * volume;
      const volumeSma = s.volumeSma.step(volume, trendPeriod) ?? NaN;
      let chaikinMoneyFlow;
      if (ne(volumeSma, 0)) {
        const mfvSma = (s.mfvSum.step(moneyFlowVolume, trendPeriod) ?? NaN) / trendLen;
        chaikinMoneyFlow = div(mfvSma, volumeSma);
      } else {
        s.mfvSum.discard();
        chaikinMoneyFlow = 0;
      }
      const volumeStrength = ne(volumeSma, 0) ? div(volume, volumeSma) : 1;
      const volumeWeight = Math.log(volumeStrength + 1);
      const esa = s.esa.step(src) ?? NaN;
      const deviation = s.deviation.step(Math.abs(src - esa)) ?? NaN;
      const channelIndex = ne(deviation, 0) ? div(src - esa, 0.015 * deviation) * (1 + volumeWeight * 0.5) : 0;
      const momentumWave = s.momentum.step(channelIndex) ?? NaN;
      const w = momentumWave * 0.5 + chaikinMoneyFlow * 100 * 0.3 + (moneyFlowIndex - 50) * 1.2 * 0.2;
      s.wave[i] = w;
      const smoothedWave = s.smoothed.step(w, signalSmoothing) ?? NaN;
      const waveStrength = div(Math.abs(w), Math.abs(overboughtLevel)) * 100;
      const volumeIntensity = Math.min(volumeStrength, 2.5) / 2.5 * 100;
      const flowAlignment = gt(chaikinMoneyFlow, 0) && gt(w, 0) || lt(chaikinMoneyFlow, 0) && lt(w, 0) ? 100 : 50;
      const totalStrength = waveStrength * 0.4 + volumeIntensity * 0.4 + flowAlignment * 0.2;
      const up = gt(w, 0);
      s.fillColors[i] = String(up ? color.from_gradient(totalStrength, 0, 100, bullLow, bullHigh) : color.from_gradient(totalStrength, 0, 100, bearLow, bearHigh));
      s.wavePlot[i] = { time: t, value: w, color: up ? bullLine : bearLine };
      if (cfg.enableBarColoring) {
        s.barColors.push({ time: t, color: String(color.from_gradient(w, -70, 70, bearishColor, bullishColor)) });
      }
      s.zeroPlot[i] = { time: t, value: 0 };
      s.smoothPlot[i] = { time: t, value: cfg.showSmoothedLine ? smoothedWave : NaN };
      s.obPlot[i] = { time: t, value: overboughtLevel };
      s.osPlot[i] = { time: t, value: oversoldLevel };
      const pw = i > 0 ? s.wave[i - 1] ?? NaN : NaN;
      const over = (level) => w > level && pw <= level;
      const under = (level) => w < level && pw >= level;
      const bullishSignal = over(0);
      const bearishSignal = under(0);
      const extremeOverbought = ge(w, overboughtLevel);
      const extremeOversold = le(w, oversoldLevel);
      const overboughtReversal = extremeOverbought && under(overboughtLevel);
      const oversoldReversal = extremeOversold && over(oversoldLevel);
      const anyChange = bullishSignal || bearishSignal;
      const flags = [
        bullishSignal,
        bearishSignal,
        anyChange,
        overboughtReversal,
        oversoldReversal,
        extremeOverbought,
        extremeOversold
      ];
      for (let k = 0; k < flags.length; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.zeroPlot.slice(),
          plot1: s.wavePlot.slice(),
          plot2: s.smoothPlot.slice(),
          plot3: s.obPlot.slice(),
          plot4: s.osPlot.slice()
        },
        // fill(wave_plot, zero_line_plot, color = wave_fill_color, title = 'Flow Gradient')
        fills: [{ plot1: "plot1", plot2: "plot0", options: { title: "Flow Gradient" }, colors: s.fillColors.slice() }],
        markers: [],
        barColors: s.barColors.slice(),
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
  { id: "alert0", title: "Bullish Flow", message: "Smart Money Flow: BULLISH crossover detected! Money flowing INTO {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert1", title: "Bearish Flow", message: "Smart Money Flow: BEARISH crossover detected! Money flowing OUT of {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert2", title: "Any Flow Direction Change", message: "Smart Money Flow: Direction change detected! Check chart {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert3", title: "Overbought Reversal", message: "Smart Money Flow: OVERBOUGHT reversal signal! Potential bearish reversal {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert4", title: "Oversold Reversal", message: "Smart Money Flow: OVERSOLD reversal signal! Potential bullish reversal {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert5", title: "Extreme Overbought", message: "Smart Money Flow: EXTREME overbought conditions! {{exchange}}:{{ticker}} - {{interval}}" },
  { id: "alert6", title: "Extreme Oversold", message: "Smart Money Flow: EXTREME oversold conditions! {{exchange}}:{{ticker}} - {{interval}}" }
];
var SmartMoneyFlowSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  SmartMoneyFlowSignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

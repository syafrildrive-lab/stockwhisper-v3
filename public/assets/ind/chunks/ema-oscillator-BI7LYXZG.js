import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ema-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  emaPeriod: 50,
  limitFactor: 2,
  mildThreshold: 1,
  moderateThreshold: 2,
  extremeThreshold: 3,
  usePercentage: true,
  mildPct: 25,
  moderatePct: 50,
  extremePct: 95,
  lookbackPeriod: 43,
  showBackground: true,
  showThresholdLines: true,
  bgcolorTransparency: 92,
  showSignals: true
};
var inputConfig = [
  { id: "emaPeriod", type: "int", title: "EMA Period", defval: 50, min: 2, max: 50 },
  { id: "limitFactor", type: "float", title: "Limit Factor", defval: 2, min: 0.5, max: 5, step: 0.1 },
  { id: "mildThreshold", type: "float", title: "Mild Threshold (\xB11\u03C3)", defval: 1, min: 0.1, max: 5, step: 0.1 },
  { id: "moderateThreshold", type: "float", title: "Moderate Threshold (\xB12\u03C3)", defval: 2, min: 0.1, max: 5, step: 0.1 },
  { id: "extremeThreshold", type: "float", title: "Extreme Threshold (\xB13\u03C3)", defval: 3, min: 0.1, max: 5, step: 0.1 },
  { id: "usePercentage", type: "bool", title: "Use Percentage Thresholds", defval: true },
  { id: "mildPct", type: "float", title: "Mild Threshold (%)", defval: 25, min: 5, max: 100, step: 5 },
  { id: "moderatePct", type: "float", title: "Moderate Threshold (%)", defval: 50, min: 5, max: 100, step: 5 },
  { id: "extremePct", type: "float", title: "Extreme Threshold (%)", defval: 95, min: 5, max: 100, step: 5 },
  { id: "lookbackPeriod", type: "int", title: "Range Lookback Period", defval: 43, min: 10, max: 200 },
  { id: "showBackground", type: "bool", title: "Show Background Colors", defval: true },
  { id: "showThresholdLines", type: "bool", title: "Show Threshold Lines", defval: true },
  { id: "bgcolorTransparency", type: "int", title: "Background Transparency", defval: 92, min: 0, max: 95, step: 5 },
  { id: "showSignals", type: "bool", title: "Show Buy/Sell Signals", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Extremely Overbought", color: "#ff0303", lineWidth: 2 },
  { id: "plot1", title: "Overbought", color: "rgb(255, 106, 106)", lineWidth: 1 },
  { id: "plot2", title: "Mildly Overbought", color: "rgb(184, 100, 86)", lineWidth: 1 },
  { id: "plot3", title: "Mildly Oversold", color: "#01b844", lineWidth: 1 },
  { id: "plot4", title: "Oversold", color: "#00ff66", lineWidth: 1 },
  { id: "plot5", title: "Extremely Oversold", color: "#00ff66", lineWidth: 2 },
  { id: "plot6", title: "EMA Oscillator Z-Score", color: "#a1a1a1", lineWidth: 2, style: "histogram" }
];
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero Line", color: "#005720", linestyle: "solid", linewidth: 2 }
];
var metadata = {
  title: "EMA Oscillator [Alpha Extract]",
  shortTitle: "EMA Oscillator [Alpha Extract]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const t = cfg.bgcolorTransparency;
  const bg = (c) => String(color.new(c, t));
  const bgExtremeOb = bg("#ff0303");
  const bgModerateOb = bg("#ff6a6a");
  const bgMildOb = bg("#b86456");
  const bgNeutral = bg("#005720");
  const bgMildOs = bg("#01b844");
  const bgOs = bg("#00ff66");
  const sellColor = String(color.rgb(255, 3, 3, 37));
  const buyColor = String(color.rgb(0, 255, 102, 43));
  const finite = (v) => Number.isFinite(v) ? v : NaN;
  const lineColors = ["#ff0303", "rgb(255, 106, 106)", "rgb(184, 100, 86)", "#01b844", "#00ff66", "#00ff66"];
  return {
    init() {
      const ema = taStep.ema(cfg.emaPeriod);
      const dev = taStep.stdev();
      const high = taStep.highest();
      const crosses = [taStep.crossover(), taStep.crossunder(), taStep.crossover(), taStep.crossunder()];
      const s = {
        ema,
        dev,
        high,
        crosses,
        lines: [[], [], [], [], [], []],
        zData: [],
        bgColors: [],
        markers: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [ema, dev, high, ...crosses],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers, ...s.times];
      s.series = [...s.lines, s.zData, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const osc = b.close - s.ema.step(b.close);
      const sd = s.dev.step(osc, cfg.emaPeriod);
      const z = osc / sd;
      const h = s.high.step(Math.abs(z), cfg.lookbackPeriod);
      const mild = cfg.usePercentage ? h * (cfg.mildPct / 100) : cfg.mildThreshold;
      const moderate = cfg.usePercentage ? h * (cfg.moderatePct / 100) : cfg.moderateThreshold;
      const extreme = cfg.usePercentage ? h * (cfg.extremePct / 100) : cfg.extremeThreshold;
      let signalColor;
      if (ge(z, extreme))
        signalColor = "#ff0303";
      else if (ge(z, moderate))
        signalColor = "#ff6a6a";
      else if (ge(z, mild))
        signalColor = "#b86456";
      else if (gt(z, -mild))
        signalColor = "#a1a1a1";
      else if (gt(z, -moderate))
        signalColor = "#01b844";
      else if (gt(z, -extreme))
        signalColor = "#00ff66";
      else
        signalColor = "#00ff66";
      if (cfg.showBackground) {
        let c;
        if (ge(z, extreme))
          c = bgExtremeOb;
        else if (ge(z, moderate))
          c = bgModerateOb;
        else if (ge(z, mild))
          c = bgMildOb;
        else if (gt(z, -mild))
          c = bgNeutral;
        else if (gt(z, -moderate))
          c = bgMildOs;
        else
          c = bgOs;
        s.bgColors.push({ time, color: c });
      }
      const show = cfg.showThresholdLines;
      s.lines[0][i] = { time, value: show ? finite(extreme) : NaN, color: lineColors[0] };
      s.lines[1][i] = { time, value: show ? finite(moderate) : NaN, color: lineColors[1] };
      s.lines[2][i] = { time, value: show ? finite(mild) : NaN, color: lineColors[2] };
      s.lines[3][i] = { time, value: show ? finite(-1 * mild) : NaN, color: lineColors[3] };
      s.lines[4][i] = { time, value: show ? finite(-1 * moderate) : NaN, color: lineColors[4] };
      s.lines[5][i] = { time, value: show ? finite(-1 * extreme) : NaN, color: lineColors[5] };
      s.zData[i] = { time, value: finite(z), color: signalColor };
      const sell = s.crosses[0].step(z, extreme);
      const buy = s.crosses[1].step(z, -extreme);
      if (cfg.showSignals) {
        if (sell)
          s.markers.push({ time, position: "aboveBar", shape: "circle", color: sellColor, size: "tiny", forceOverlay: true });
        if (buy)
          s.markers.push({ time, position: "belowBar", shape: "circle", color: buyColor, size: "tiny", forceOverlay: true });
      }
      const over = s.crosses[2].step(z, moderate);
      const under = s.crosses[3].step(z, -moderate);
      s.flags[0][i] = sell;
      s.flags[1][i] = buy;
      s.flags[2][i] = over;
      s.flags[3][i] = under;
      if (sell)
        s.times[0].push(time);
      if (buy)
        s.times[1].push(time);
      if (over)
        s.times[2].push(time);
      if (under)
        s.times[3].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.lines[0].slice(),
          plot1: s.lines[1].slice(),
          plot2: s.lines[2].slice(),
          plot3: s.lines[3].slice(),
          plot4: s.lines[4].slice(),
          plot5: s.lines[5].slice(),
          plot6: s.zData.slice()
        },
        hlines: [{ value: 0, options: { title: "Zero Line", color: "#005720", linestyle: "solid", linewidth: 2 } }],
        bgColors: s.bgColors.slice(),
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Extremely Overbought Alert", message: "EMA Oscillator reached extremely overbought levels" },
  { id: "alert1", title: "Extremely Oversold Alert", message: "EMA Oscillator reached extremely oversold levels" },
  { id: "alert2", title: "Overbought Alert", message: "EMA Oscillator reached overbought levels" },
  { id: "alert3", title: "Oversold Alert", message: "EMA Oscillator reached oversold levels" }
];
var EMAOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  alertConditions
};
export {
  EMAOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowExtreme,
  WindowSma,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/source-aligned-oscillators.ts
import { taStep, taCore, color } from "oakscriptjs";
var defaultInputs = {
  oscType: "RSI",
  srcMode: "Close",
  showBull: true,
  showBear: true,
  showStochD: true,
  rsiLen: 14,
  rocLen: 14,
  momLen: 10,
  cmoLen: 14,
  stochLen: 14,
  smoothK: 3,
  smoothD: 3,
  macdFast: 12,
  macdSlow: 26,
  macdSignal: 9
};
var inputConfig = [
  { id: "oscType", type: "string", title: "Oscillator", defval: "RSI", options: ["RSI", "ROC", "Momentum", "MACD", "CMO", "Stoch RSI"] },
  { id: "srcMode", type: "string", title: "Source Mode", defval: "Close", options: ["Close", "HL2", "HLC3", "OHLC4", "High/Low Split", "Body High/Low Split"] },
  { id: "showBull", type: "bool", title: "Show Bullish Line", defval: true },
  { id: "showBear", type: "bool", title: "Show Bearish Line", defval: true },
  { id: "showStochD", type: "bool", title: "Show Stoch RSI %D", defval: true },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "rocLen", type: "int", title: "ROC Length", defval: 14, min: 1 },
  { id: "momLen", type: "int", title: "Momentum Length", defval: 10, min: 1 },
  { id: "cmoLen", type: "int", title: "CMO Length", defval: 14, min: 1 },
  { id: "stochLen", type: "int", title: "Stoch RSI Length", defval: 14, min: 1 },
  { id: "smoothK", type: "int", title: "Stoch RSI %K Smoothing", defval: 3, min: 1 },
  { id: "smoothD", type: "int", title: "Stoch RSI %D Smoothing", defval: 3, min: 1 },
  { id: "macdFast", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "macdSlow", type: "int", title: "Slow Length", defval: 26, min: 1 },
  { id: "macdSignal", type: "int", title: "Signal Length", defval: 9, min: 1 }
];
var MID_COL = String(color.new(color.gray, 60));
var RSI_LEVEL_COL = String(color.new(color.gray, 80));
var CMO_LEVEL_COL = String(color.new(color.gray, 85));
var OSC_COL = String(color.new(color.aqua, 0));
var BULL_COL = String(color.new(color.lime, 0));
var BEAR_COL = String(color.new(color.red, 0));
var D_COL = String(color.new(color.orange, 0));
var D_BULL_COL = String(color.new(color.green, 50));
var D_BEAR_COL = String(color.new(color.maroon, 50));
var plotConfig = [
  { id: "plot0", title: "Midline", color: MID_COL, lineWidth: 1 },
  { id: "plot1", title: "Upper 70", color: RSI_LEVEL_COL, lineWidth: 1 },
  { id: "plot2", title: "Lower 30", color: RSI_LEVEL_COL, lineWidth: 1 },
  { id: "plot3", title: "CMO +50", color: CMO_LEVEL_COL, lineWidth: 1 },
  { id: "plot4", title: "CMO -50", color: CMO_LEVEL_COL, lineWidth: 1 },
  { id: "plot5", title: "Oscillator", color: OSC_COL, lineWidth: 2 },
  { id: "plot6", title: "Bullish Source Line", color: BULL_COL, lineWidth: 2 },
  { id: "plot7", title: "Bearish Source Line", color: BEAR_COL, lineWidth: 2 },
  { id: "plot8", title: "Stoch RSI %D", color: D_COL, lineWidth: 1 },
  { id: "plot9", title: "Stoch RSI %D Bull", color: D_BULL_COL, lineWidth: 1 },
  { id: "plot10", title: "Stoch RSI %D Bear", color: D_BEAR_COL, lineWidth: 1 }
];
var metadata = {
  title: "Oscillators for Divergences",
  shortTitle: "OscDiv",
  overlay: false
};
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > 1e-10;
var CmoStep = class {
  up;
  down;
  prev = NaN;
  pending = NaN;
  stepped = false;
  constructor(length) {
    taCore.cmo([], length);
    this.up = new WindowSum(length);
    this.down = new WindowSum(length);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const mom = value - this.prev;
    const s1 = this.up.step(mom >= 0 ? mom : 0);
    const s2 = this.down.step(mom >= 0 ? 0 : -mom);
    return 100 * (s1 - s2) / (s1 + s2);
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.prev = this.pending;
    this.up.commit();
    this.down.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const isSplitSource = cfg.srcMode === "High/Low Split" || cfg.srcMode === "Body High/Low Split";
  const pick = (b, split) => {
    switch (cfg.srcMode) {
      case "HL2":
        return (b.high + b.low) / 2;
      case "HLC3":
        return (b.high + b.low + b.close) / 3;
      case "OHLC4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "High/Low Split":
        return split === "bull" ? b.low : b.high;
      case "Body High/Low Split":
        return split === "bull" ? Math.min(b.open, b.close) : Math.max(b.open, b.close);
      default:
        return b.close;
    }
  };
  const getOsc = () => {
    switch (cfg.oscType) {
      case "RSI":
        return taStep.rsi(cfg.rsiLen);
      case "ROC":
        return taStep.roc(cfg.rocLen);
      case "Momentum":
        return taStep.mom(cfg.momLen);
      case "MACD": {
        const fast = taStep.ema(cfg.macdFast);
        const slow = taStep.ema(cfg.macdSlow);
        const signal = taStep.ema(cfg.macdSignal);
        return {
          step: (v) => {
            const macdLine = fast.step(v) - slow.step(v);
            return macdLine - signal.step(macdLine);
          },
          commit: () => {
            fast.commit();
            slow.commit();
            signal.commit();
          }
        };
      }
      case "CMO":
        return new CmoStep(cfg.cmoLen);
      case "Stoch RSI": {
        const rsi = taStep.rsi(cfg.rsiLen);
        const lowest = new WindowExtreme(true, cfg.stochLen);
        const highest = new WindowExtreme(false, cfg.stochLen);
        const k = new WindowSma(cfg.smoothK);
        return {
          step: (v) => {
            const rsiValue = rsi.step(v);
            const lowestRsi = lowest.step(rsiValue);
            const highestRsi = highest.step(rsiValue);
            const rawK = ne(highestRsi, lowestRsi) ? 100 * (rsiValue - lowestRsi) / (highestRsi - lowestRsi) : NaN;
            return k.step(rawK);
          },
          commit: () => {
            rsi.commit();
            lowest.commit();
            highest.commit();
            k.commit();
          }
        };
      }
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  const isStoch = cfg.oscType === "Stoch RSI";
  const isRsiFamily = cfg.oscType === "RSI" || isStoch;
  const isCMO = cfg.oscType === "CMO";
  const isZeroBased = cfg.oscType === "ROC" || cfg.oscType === "Momentum" || cfg.oscType === "MACD" || isCMO;
  const midValue = isZeroBased ? 0 : 50;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const showOsc = !isSplitSource && cfg.showBull;
  const showBullLine = isSplitSource && cfg.showBull;
  const showBearLine = isSplitSource && cfg.showBear;
  const showD = isStoch && cfg.showStochD;
  const colors = [MID_COL, RSI_LEVEL_COL, RSI_LEVEL_COL, CMO_LEVEL_COL, CMO_LEVEL_COL, OSC_COL, BULL_COL, BEAR_COL, D_COL, D_BULL_COL, D_BEAR_COL];
  return {
    init() {
      const bullOsc = getOsc();
      const bearOsc = getOsc();
      const bullD = isStoch ? new WindowSma(cfg.smoothD) : null;
      const bearD = isStoch ? new WindowSma(cfg.smoothD) : null;
      const s = {
        bullOsc,
        bearOsc,
        bullD,
        bearD,
        plots: colors.map(() => []),
        steps: [bullOsc, bearOsc, ...bullD ? [bullD] : [], ...bearD ? [bearD] : []],
        vars: {},
        lists: [],
        series: []
      };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const bullOsc = s.bullOsc.step(pick(b, "bull"));
      const bearOsc = s.bearOsc.step(pick(b, "bear"));
      const stochBullD = s.bullD ? s.bullD.step(bullOsc) : NaN;
      const stochBearD = s.bearD ? s.bearD.step(bearOsc) : NaN;
      const put = (k, v) => {
        s.plots[k][i] = { time, value: fin(v), color: colors[k] };
      };
      put(0, midValue);
      put(1, isRsiFamily ? 70 : NaN);
      put(2, isRsiFamily ? 30 : NaN);
      put(3, isCMO ? 50 : NaN);
      put(4, isCMO ? -50 : NaN);
      put(5, showOsc ? bullOsc : NaN);
      put(6, showBullLine ? bullOsc : NaN);
      put(7, showBearLine ? bearOsc : NaN);
      put(8, showD && !isSplitSource && cfg.showBull ? stochBullD : NaN);
      put(9, showD && isSplitSource && cfg.showBull ? stochBullD : NaN);
      put(10, showD && isSplitSource && cfg.showBear ? stochBearD : NaN);
    },
    result(s) {
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots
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
var SourceAlignedOscillators = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SourceAlignedOscillators,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

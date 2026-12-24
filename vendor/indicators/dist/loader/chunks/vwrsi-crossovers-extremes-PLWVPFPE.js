import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vwrsi-crossovers-extremes.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLen: 14,
  maLen: 9,
  obLevel: 70,
  osLevel: 30
};
var inputConfig = [
  { id: "rsiLen", type: "int", title: "VWRSI Length", defval: 14, min: 1 },
  { id: "maLen", type: "int", title: "MA Length", defval: 9, min: 1 },
  { id: "obLevel", type: "int", title: "Overbought Level", defval: 70, min: 60, max: 90 },
  { id: "osLevel", type: "int", title: "Oversold Level", defval: 30, min: 10, max: 40 }
];
var RSI_COLOR = String(color.new(color.blue, 0));
var MA_COLOR = String(color.new(color.gray, 20));
var MID_COLOR = String(color.new(color.yellow, 0));
var FILL_UP = String(color.new(color.green, 50));
var FILL_DOWN = String(color.new(color.red, 50));
var FLASH = String(color.new(color.orange, 40));
var plotConfig = [
  { id: "plot0", title: "VWRSI", color: RSI_COLOR, lineWidth: 2 },
  { id: "plot1", title: "MA", color: MA_COLOR, lineWidth: 1, linestyle: "dotted" },
  { id: "plot2", title: "Mid", color: MID_COLOR, lineWidth: 1 }
];
var metadata = {
  title: "VWRSI Crossovers & Extremes [The AI Trading Desk]",
  shortTitle: "VWRSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const s = {
        upNum: taStep.rma(cfg.rsiLen),
        downNum: taStep.rma(cfg.rsiLen),
        den: taStep.rma(cfg.rsiLen),
        ma: taStep.ema(cfg.maLen),
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        bgColors: [],
        markers: [],
        steps: [],
        vars: { prevRsi: NaN },
        lists: [],
        series: []
      };
      s.steps = [s.upNum, s.downNum, s.den, s.ma];
      s.lists = [s.bgColors, s.markers];
      s.series = [s.plot0, s.plot1, s.plot2, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const volume = b.volume ?? NaN;
      const change = i > 0 ? b.close - bars[i - 1].close : NaN;
      const den = s.den.step(volume);
      const u = s.upNum.step(Math.max(change, 0) * volume) / den;
      const d = s.downNum.step(Math.max(-change, 0) * volume) / den;
      const rsi = eq(d, 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
      const rsiMa = s.ma.step(rsi);
      s.plot0[i] = { time: t, value: fin(rsi), color: RSI_COLOR };
      s.plot1[i] = { time: t, value: fin(rsiMa), color: MA_COLOR };
      s.plot2[i] = { time: t, value: 50, color: MID_COLOR };
      s.fillColors[i] = gt(rsi, rsiMa) ? FILL_UP : FILL_DOWN;
      const prev = s.vars.prevRsi;
      s.vars.prevRsi = rsi;
      const releaseUp = le(prev, cfg.osLevel) && gt(rsi, cfg.osLevel);
      const releaseDn = ge(prev, cfg.obLevel) && lt(rsi, cfg.obLevel);
      if (releaseUp || releaseDn)
        s.bgColors.push({ time: t, color: FLASH });
      if (releaseDn) {
        s.markers.push({
          time: t,
          position: "top",
          shape: "triangleDown",
          color: color.red,
          size: "small",
          text: "Dn",
          textColor: color.blue
        });
      }
      if (releaseUp) {
        s.markers.push({
          time: t,
          position: "bottom",
          shape: "triangleUp",
          color: color.green,
          size: "small",
          text: "Up",
          textColor: color.blue
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: cfg.obLevel, options: { title: "OB Level", color: String(color.new(color.red, 40)), linestyle: "dashed" } },
          { value: cfg.osLevel, options: { title: "OS Level", color: String(color.new(color.green, 40)), linestyle: "dashed" } }
        ],
        // fill(rsiPlot, maPlot, color = rsi > rsiMA ? color.new(color.green, 50) : color.new(color.red, 50))
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Momentum Spread Fill" }, colors: s.fillColors.slice() }],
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
var VwrsiCrossoversExtremes = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  VwrsiCrossoversExtremes,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

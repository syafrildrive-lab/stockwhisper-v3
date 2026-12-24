import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trend-pulse-oscillator.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  fastLen: 9,
  slowLen: 21,
  atrLen: 14,
  speed: 2,
  sigLen: 9,
  ob: 80,
  os: 20,
  showFill: true,
  fillOpacity: 85,
  showHist: true,
  showBars: false,
  bullCol: color.lime,
  bearCol: color.red,
  sigCol: color.aqua,
  oscCol: color.teal
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "fastLen", type: "int", title: "Fast EMA", defval: 9, min: 1 },
  { id: "slowLen", type: "int", title: "Slow EMA", defval: 21, min: 1 },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 14, min: 1 },
  { id: "speed", type: "float", title: "Speed (Sensitivity)", defval: 2, min: 0.1, step: 0.1 },
  { id: "sigLen", type: "int", title: "Signal Length", defval: 9, min: 1 },
  { id: "ob", type: "float", title: "Overbought", defval: 80, min: 0, max: 100 },
  { id: "os", type: "float", title: "Oversold", defval: 20, min: 0, max: 100 },
  { id: "showFill", type: "bool", title: "Fill Between Osc & Signal", defval: true },
  { id: "fillOpacity", type: "int", title: "Fill Opacity", defval: 85, min: 0, max: 100 },
  { id: "showHist", type: "bool", title: "Show Pulse Histogram (Osc - Signal)", defval: true },
  { id: "showBars", type: "bool", title: "Color Price Bars (on chart)", defval: false },
  { id: "bullCol", type: "color", title: "Bull Color", defval: color.lime },
  { id: "bearCol", type: "color", title: "Bear Color", defval: color.red },
  { id: "sigCol", type: "color", title: "Signal Color", defval: color.aqua },
  { id: "oscCol", type: "color", title: "Osc Color", defval: color.teal }
];
var plotConfig = [
  { id: "plot0", title: "Osc", color: color.teal, lineWidth: 2 },
  { id: "plot1", title: "Signal", color: color.aqua, lineWidth: 2 },
  { id: "plot2", title: "Pulse (Osc - Signal)", color: color.lime, lineWidth: 2, style: "histogram" }
];
var hlineConfig = [
  { id: "hline_mid", price: 50, title: "Mid", color: String(color.new(color.gray, 60)), linestyle: "dashed" },
  { id: "hline_ob", price: 80, title: "Overbought", color: String(color.new(color.gray, 70)), linestyle: "dashed" },
  { id: "hline_os", price: 20, title: "Oversold", color: String(color.new(color.gray, 70)), linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_osc_sig", plot1: "plot0", plot2: "plot1", color: String(color.new(color.lime, 85)), title: "Osc/Signal Fill" }
];
var metadata = {
  title: "[CT] Trend Pulse Oscillator",
  shortTitle: "[CT] TPO",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const fillBull = String(color.new(cfg.bullCol, cfg.fillOpacity));
  const fillBear = String(color.new(cfg.bearCol, cfg.fillOpacity));
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const fast = taStep.ema(cfg.fastLen);
      const slow = taStep.ema(cfg.slowLen);
      const atr = taStep.atr(cfg.atrLen);
      const sigMa = taStep.ema(cfg.sigLen);
      const s = {
        fast,
        slow,
        atr,
        sigMa,
        osc: [],
        sig: [],
        plot0: [],
        plot1: [],
        plot2: [],
        fillColors: [],
        barColors: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        steps: [fast, slow, atr, sigMa],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors, ...s.times];
      s.series = [s.osc, s.sig, s.plot0, s.plot1, s.plot2, s.fillColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = value(b);
      const fast = s.fast.step(v);
      const slow = s.slow.step(v);
      const atr = s.atr.step(b.high, b.low, b.close);
      const spread = fast - slow;
      const norm = gt(atr, 0) ? spread / atr : 0;
      const osc = 50 + 50 * (2 / Math.PI) * Math.atan(norm * cfg.speed);
      const sig = s.sigMa.step(osc);
      s.osc[i] = osc;
      s.sig[i] = sig;
      const pulse = osc - sig;
      const bull = ge(osc, sig);
      const dirColor = bull ? cfg.bullCol : cfg.bearCol;
      if (cfg.showBars)
        s.barColors.push({ time: t, color: dirColor });
      s.plot0[i] = { time: t, value: osc, color: cfg.oscCol };
      s.plot1[i] = { time: t, value: sig, color: cfg.sigCol };
      s.plot2[i] = { time: t, value: cfg.showHist ? pulse : NaN, color: dirColor };
      s.fillColors[i] = cfg.showFill ? bull ? fillBull : fillBear : "transparent";
      const po = i > 0 ? s.osc[i - 1] : NaN;
      const ps = i > 0 ? s.sig[i - 1] : NaN;
      const pl = i > 0 ? 50 : NaN;
      const pob = i > 0 ? cfg.ob : NaN;
      const pos = i > 0 ? cfg.os : NaN;
      const flags = [
        osc > sig && po <= ps,
        osc < sig && po >= ps,
        osc > 50 && po <= pl,
        osc < 50 && po >= pl,
        osc > cfg.ob && po <= pob,
        osc < cfg.os && po >= pos
      ];
      for (let k = 0; k < 6; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        hlines: [
          { value: 50, options: { title: "Mid", color: String(color.new(color.gray, 60)), linestyle: "dashed" } },
          { value: cfg.ob, options: { title: "Overbought", color: String(color.new(color.gray, 70)), linestyle: "dashed" } },
          { value: cfg.os, options: { title: "Oversold", color: String(color.new(color.gray, 70)), linestyle: "dashed" } }
        ],
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Osc/Signal Fill" }, colors: s.fillColors.slice() }],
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
  { id: "alert0", title: "Osc Cross Up Signal", message: "TPO: Osc crossed ABOVE Signal (bull)" },
  { id: "alert1", title: "Osc Cross Down Signal", message: "TPO: Osc crossed BELOW Signal (bear)" },
  { id: "alert2", title: "Osc Cross Up 50", message: "TPO: Osc crossed ABOVE 50" },
  { id: "alert3", title: "Osc Cross Down 50", message: "TPO: Osc crossed BELOW 50" },
  { id: "alert4", title: "Osc Cross Up OB", message: "TPO: Osc crossed ABOVE Overbought" },
  { id: "alert5", title: "Osc Cross Down OS", message: "TPO: Osc crossed BELOW Oversold" }
];
var TrendPulseOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TrendPulseOscillator,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

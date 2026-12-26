import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ift-stoch-rsi-cci.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  showSto: false,
  showRsi: false,
  showCci: true,
  showMfi: false,
  showAverage: false,
  cciLength: 5,
  wmaLength: 9,
  rsiLength: 5,
  stochLength: 5,
  mfiLength: 5
};
var inputConfig = [
  { id: "showSto", type: "bool", title: "Show INVERSE FISHER TRANSFORM on STOCHASTIC Line?", defval: false },
  { id: "showRsi", type: "bool", title: "Show INVERSE FISHER TRANSFORM on RSI Line?", defval: false },
  { id: "showCci", type: "bool", title: "Show INVERSE FISHER TRANSFORM on CCI Line?", defval: true },
  { id: "showMfi", type: "bool", title: "Show INVERSE FISHER TRANSFORM on MFI Line?", defval: false },
  { id: "showAverage", type: "bool", title: "Show INVERSE FISHER TRANSFORM AVERAGE Line?", defval: false },
  { id: "cciLength", type: "int", title: "CCI Length", defval: 5 },
  { id: "wmaLength", type: "int", title: "Smoothing Length", defval: 9 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 5 },
  { id: "stochLength", type: "int", title: "STOCH Length", defval: 5 },
  { id: "mfiLength", type: "int", title: "MFI Length", defval: 5 }
];
var plotConfig = [
  { id: "plot0", title: "AVERAGE", color: "#9C27B0", lineWidth: 3 },
  { id: "plot1", title: "STOCH", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "CCIv2", color: "#FF5252", lineWidth: 3 },
  { id: "plot3", title: "RSI", color: "#363A45", lineWidth: 2 },
  { id: "plot4", title: "MFI", color: "#9C27B0", lineWidth: 2 }
];
var hlineConfig = [
  { id: "hline_upper", price: 0.5, title: "Level", color: "#FF5252", linestyle: "dashed" },
  { id: "hline_lower", price: -0.5, title: "Level", color: "#4CAF50", linestyle: "dashed" }
];
var metadata = {
  title: "Inverse Fisher Transform COMBO",
  shortTitle: "IFTCOMBO",
  overlay: false
};
var EPS = 1e-10;
var ift = (x) => (Math.exp(2 * x) - 1) / (Math.exp(2 * x) + 1);
var num = (v) => v == null ? NaN : v;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const line = (show, time, v) => ({ time, value: show && Number.isFinite(v) && v !== 0 ? v : NaN });
  return {
    init() {
      const s = {
        cci: taStep.cci(cfg.cciLength),
        rsi: taStep.rsi(cfg.rsiLength),
        stoch: taStep.stoch(cfg.stochLength),
        up: new WindowSum(cfg.mfiLength),
        lo: new WindowSum(cfg.mfiLength),
        wmas: [taStep.wma(), taStep.wma(), taStep.wma(), taStep.wma()],
        src: [],
        plots: [[], [], [], [], []],
        vars: {},
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.cci, s.rsi, s.stoch, s.up, s.lo, ...s.wmas];
      s.series = [s.src, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const wmaOf = (k, v) => ift(num(s.wmas[k].step(v, cfg.wmaLength)));
      const cci = num(s.cci.step(b.close));
      const inv1 = wmaOf(0, 0.1 * (cci / 4));
      const rsi = num(s.rsi.step(b.close));
      const inv2 = wmaOf(1, 0.1 * (rsi - 50));
      const stoch = num(s.stoch.step(b.close, b.high, b.low));
      const invLine = wmaOf(2, 0.1 * (stoch - 50));
      const src = (b.high + b.low + b.close) / 3;
      s.src[i] = src;
      const ch = i > 0 ? src - s.src[i - 1] : NaN;
      const vol = num(b.volume);
      const up = num(s.up.step(vol * (ch <= EPS ? 0 : src)));
      const lo = num(s.lo.step(vol * (ch >= -EPS ? 0 : src)));
      const mfi = 100 - 100 / (1 + up / lo);
      const inv3 = wmaOf(3, 0.1 * (mfi - 50));
      const avg = (inv1 + inv2 + invLine + inv3) / 4;
      s.plots[0][i] = line(cfg.showAverage, time, avg);
      s.plots[1][i] = line(cfg.showSto, time, invLine);
      s.plots[2][i] = line(cfg.showCci, time, inv1);
      s.plots[3][i] = line(cfg.showRsi, time, inv2);
      s.plots[4][i] = line(cfg.showMfi, time, inv3);
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice()
        },
        hlines: [
          { value: 0.5, options: { color: "#FF5252", linestyle: "dashed", title: "Level" } },
          { value: -0.5, options: { color: "#4CAF50", linestyle: "dashed", title: "Level" } }
        ]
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
var IFTStochRSICCI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig };
export {
  IFTStochRSICCI,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

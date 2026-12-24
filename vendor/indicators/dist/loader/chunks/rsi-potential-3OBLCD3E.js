import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-potential.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  rsiLength: 14,
  obLevel: 75,
  osLevel: 25
};
var inputConfig = [
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "obLevel", type: "int", title: "Overbought Level", defval: 75 },
  { id: "osLevel", type: "int", title: "Oversold Level", defval: 25 }
];
var NET_UP = String(color.new(color.green, 30));
var NET_DOWN = String(color.new(color.red, 30));
var plotConfig = [
  { id: "plot0", title: "Upside Potential", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Downside Potential", color: color.red, lineWidth: 1 },
  { id: "plot2", title: "Net Potential", color: NET_UP, lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "RSI Potential",
  shortTitle: "RSI Potential",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.rsiLength;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const avgUp = taStep.rma(len);
      const avgDown = taStep.rma(len);
      const rsi = taStep.rsi(len);
      const s = { avgUp, avgDown, rsi, plots: [[], [], []], steps: [avgUp, avgDown, rsi], vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const close = bars[i].close;
      const t = bars[i].time;
      const close1 = i > 0 ? bars[i - 1].close : NaN;
      const up = i > 0 ? Math.max(close - close1, 0) : NaN;
      const down = i > 0 ? Math.max(close1 - close, 0) : NaN;
      const avgUp = s.avgUp.step(up);
      const avgDown = s.avgDown.step(down);
      const rsi = s.rsi.step(close);
      const invRsi = (target) => {
        const targetRs = target / (100 - target);
        const priceUp = targetRs * (avgDown * (len - 1)) - avgUp * (len - 1) + close;
        const priceDown = avgDown * (len - 1) - avgUp * (len - 1) / targetRs + close;
        return gt(target, rsi) ? priceUp : priceDown;
      };
      const priceOb = invRsi(cfg.obLevel);
      const priceOs = invRsi(cfg.osLevel);
      const upside = (priceOb - close) / close * 100;
      const downside = (close - priceOs) / close * 100;
      const net = upside - downside;
      s.plots[0][i] = { time: t, value: fin(upside), color: color.green };
      s.plots[1][i] = { time: t, value: fin(downside), color: color.red };
      s.plots[2][i] = { time: t, value: fin(net), color: gt(net, 0) ? NET_UP : NET_DOWN };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: "#787B86", linestyle: "dashed" } }]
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
var RsiPotential = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  RsiPotential,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

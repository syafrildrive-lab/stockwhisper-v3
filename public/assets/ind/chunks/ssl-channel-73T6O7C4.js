import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ssl-channel.ts
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var defaultInputs = {
  period: 10
};
var inputConfig = [
  { id: "period", type: "int", title: "Period", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "SSL Down", color: "#EF5350", lineWidth: 2 },
  { id: "plot1", title: "SSL Up", color: "#26A69A", lineWidth: 2 }
];
var metadata = {
  title: "SSL Channel",
  shortTitle: "SSL",
  overlay: true
};
function study(inputs) {
  const { period } = { ...defaultInputs, ...inputs };
  const warmup = period;
  return {
    init() {
      const smaHigh = new WindowSma(period);
      const smaLow = new WindowSma(period);
      const s = { smaHigh, smaLow, plot0: [], plot1: [], steps: [smaHigh, smaLow], vars: { hlv: 0 }, lists: [], series: [] };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const smaH = s.smaHigh.step(b.high) ?? 0;
      const smaL = s.smaLow.step(b.low) ?? 0;
      const c = b.close;
      if (gt(c, smaH))
        s.vars.hlv = 1;
      else if (lt(c, smaL))
        s.vars.hlv = -1;
      const hlv = s.vars.hlv;
      const sslDown = hlv < 0 ? smaH : smaL;
      const sslUp = hlv < 0 ? smaL : smaH;
      s.plot0[i] = { time: b.time, value: i < warmup ? NaN : sslDown };
      s.plot1[i] = { time: b.time, value: i < warmup ? NaN : sslUp };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() }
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
var SSLChannel = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SSLChannel,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

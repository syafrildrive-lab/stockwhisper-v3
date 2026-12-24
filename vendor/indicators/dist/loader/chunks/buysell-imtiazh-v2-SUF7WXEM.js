import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buysell-imtiazh-v2.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  breakoutThreshold: 40
};
var inputConfig = [
  { id: "breakoutThreshold", type: "float", title: "Breakout Threshold (%)", defval: 40, min: 0 }
];
var plotConfig = [
  { id: "plot0", title: "SELL V", color: color.red, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "BUY V", color: color.teal, lineWidth: 1, style: "columns" },
  { id: "plot2", title: "Buy %", color: String(color.new(color.yellow, 0)), lineWidth: 1 },
  { id: "plot3", title: "30-Day Avg Vol Line", color: color.blue, lineWidth: 2 },
  { id: "plot4", title: "Breakout Vol Line", color: color.white, lineWidth: 2 }
];
var metadata = {
  title: "BuySell%_ImtiazH",
  shortTitle: "BuySell%_ImtiazH",
  overlay: false
};
var EPS = 1e-10;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var fin = (x) => Number.isFinite(x) ? x : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const threshold = cfg.breakoutThreshold / 100;
  return {
    init() {
      const avg = new WindowSma(30);
      const s = { avg, plots: [[], [], [], [], []], steps: [avg], vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      const buyVolume = eq(b.high, b.low) ? 0 : volume * (b.close - b.low) / (b.high - b.low);
      const buyPercent = buyVolume / volume * 100;
      const avgVolume30 = s.avg.step(volume) ?? NaN;
      const breakoutVolume = avgVolume30 * (1 + threshold);
      const time = b.time;
      const [p0, p1, p2, p3, p4] = s.plots;
      p0[i] = { time, value: fin(volume) };
      p1[i] = { time, value: fin(buyVolume) };
      p2[i] = { time, value: fin(buyPercent) };
      p3[i] = { time, value: fin(avgVolume30) };
      p4[i] = { time, value: fin(breakoutVolume) };
    },
    result(s) {
      const [plot0, plot1, plot2, plot3, plot4] = s.plots.map((p) => p.slice());
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1, plot2, plot3, plot4 }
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
var BuySellImtiazhV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuySellImtiazhV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

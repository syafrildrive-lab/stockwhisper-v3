import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-cipher-b-free-version-with-buy-and-sell.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  n1: 10,
  n2: 21,
  obLevel1: 60,
  obLevel2: 53,
  osLevel1: -60,
  osLevel2: -53
};
var inputConfig = [
  { id: "n1", type: "int", title: "Channel Length", defval: 10 },
  { id: "n2", type: "int", title: "Average Length", defval: 21 },
  { id: "obLevel1", type: "int", title: "Over Bought Level 1", defval: 60 },
  { id: "obLevel2", type: "int", title: "Over Bought Level 2", defval: 53 },
  { id: "osLevel1", type: "int", title: "Over Sold Level 1", defval: -60 },
  { id: "osLevel2", type: "int", title: "Over Sold Level 2", defval: -53 }
];
var V1 = (hex, transp = 35) => String(color.new(hex, transp));
var GRAY = V1("#808080");
var RED = V1("#FF0000");
var GREEN = V1("#008000");
var BLACK = V1("#000000");
var LIME = V1("#00FF00");
var WT1_COL = V1("#2196F3", 10);
var WT2_COL = V1("#0000FF", 10);
var DIFF_COL = V1("#FFFF00", 0);
var plotConfig = [
  { id: "plot0", title: "Zero", color: GRAY, lineWidth: 1 },
  { id: "plot1", title: "Over Bought Level 1", color: RED, lineWidth: 1 },
  { id: "plot2", title: "Over Sold Level 1", color: GREEN, lineWidth: 1 },
  { id: "plot3", title: "Over Bought Level 2", color: RED, lineWidth: 1 },
  { id: "plot4", title: "Over Sold Level 2", color: GREEN, lineWidth: 1 },
  { id: "plot5", title: "wt1", color: WT1_COL, lineWidth: 1, style: "area" },
  { id: "plot6", title: "wt2", color: WT2_COL, lineWidth: 1, style: "area" },
  { id: "plot7", title: "wt1 - wt2", color: DIFF_COL, lineWidth: 1, style: "area" },
  { id: "plot8", title: "Cross Line", color: BLACK, lineWidth: 5 },
  { id: "plot9", title: "Cross Circle", color: RED, lineWidth: 6, style: "circles" }
];
var metadata = {
  title: "Market Cipher B  Free version with Buy and sell",
  shortTitle: "Cipher_B_free",
  overlay: false
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    init() {
      const esa = taStep.ema(cfg.n1);
      const dev = taStep.ema(cfg.n1);
      const tci = taStep.ema(cfg.n2);
      const wt2Sma = new WindowSma(4);
      const cross = taStep.cross();
      const s = {
        esa,
        dev,
        tci,
        wt2Sma,
        cross,
        plots: Array.from({ length: 10 }, () => []),
        steps: [esa, dev, tci, wt2Sma, cross],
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
      const ap = (b.high + b.low + b.close) / 3;
      const esa = s.esa.step(ap);
      const dev = s.dev.step(Math.abs(ap - esa));
      const ci = (ap - esa) / (0.015 * dev);
      const wt1 = s.tci.step(ci);
      const wt2 = s.wt2Sma.step(wt1);
      const crossed = s.cross.step(wt1, wt2);
      const p = s.plots;
      p[0][i] = { time, value: 0, color: GRAY };
      p[1][i] = { time, value: cfg.obLevel1, color: RED };
      p[2][i] = { time, value: cfg.osLevel1, color: GREEN };
      p[3][i] = { time, value: cfg.obLevel2, color: RED };
      p[4][i] = { time, value: cfg.osLevel2, color: GREEN };
      p[5][i] = { time, value: fin(wt1), color: WT1_COL };
      p[6][i] = { time, value: fin(wt2), color: WT2_COL };
      p[7][i] = { time, value: fin(wt1 - wt2), color: DIFF_COL };
      p[8][i] = { time, value: crossed ? fin(wt2) : NaN, color: BLACK };
      p[9][i] = { time, value: crossed ? fin(wt2) : NaN, color: wt2 - wt1 > 1e-10 ? RED : LIME };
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
var MarketCipherBFreeVersionWithBuyAndSell = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MarketCipherBFreeVersionWithBuyAndSell,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

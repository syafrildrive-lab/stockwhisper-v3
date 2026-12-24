import {
  WindowStdev,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-levels.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastPeriod: 50,
  emaPeriod: 100
};
var inputConfig = [
  { id: "fastPeriod", type: "int", title: "50 MA", defval: 50, min: 1 },
  { id: "emaPeriod", type: "int", title: "100 MA", defval: 100, min: 2 }
];
var plotConfig = [
  { id: "midline", title: "Mid Line", color: "#FF0000", lineWidth: 2 },
  { id: "up1", title: "1 Up", color: "#787B86", lineWidth: 1 },
  { id: "up2", title: "2 Up", color: "#787B86", lineWidth: 1 },
  { id: "up3", title: "3 Up", color: "#787B86", lineWidth: 1 },
  { id: "up4", title: "4 Up", color: "#787B86", lineWidth: 1 },
  { id: "up5", title: "5 Up", color: "#787B86", lineWidth: 1 },
  { id: "up6", title: "6 Up", color: "#787B86", lineWidth: 1 },
  { id: "down1", title: "1 Down", color: "#787B86", lineWidth: 1 },
  { id: "down2", title: "2 Down", color: "#787B86", lineWidth: 1 },
  { id: "down3", title: "3 Down", color: "#787B86", lineWidth: 1 },
  { id: "down4", title: "4 Down", color: "#787B86", lineWidth: 1 },
  { id: "down5", title: "5 Down", color: "#787B86", lineWidth: 1 },
  { id: "down6", title: "6 Down", color: "#787B86", lineWidth: 1 }
];
var metadata = {
  title: "Fibonacci Levels",
  shortTitle: "FibLvl",
  overlay: true
};
var PLOT_IDS = ["midline", "up1", "up2", "up3", "up4", "up5", "up6", "down1", "down2", "down3", "down4", "down5", "down6"];
function study(inputs) {
  const { emaPeriod } = { ...defaultInputs, ...inputs };
  const warmup = emaPeriod;
  return {
    init() {
      const mid = taStep.ema(emaPeriod);
      const dev = new WindowStdev(emaPeriod);
      const lm = taStep.ema(emaPeriod);
      const s = { mid, dev, lm, plots: PLOT_IDS.map(() => []), steps: [mid, dev, lm], vars: {}, lists: [], series: [] };
      s.series = s.plots;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const effClose = b.close >= b.open ? Math.max(b.open, b.close) : Math.min(b.open, b.close);
      const mid = s.mid.step(effClose);
      const dev = s.dev.step(effClose);
      const toc = Math.max(b.open, b.close);
      const boc = Math.min(b.open, b.close);
      let maxMult;
      if (dev === 0 || isNaN(mid) || isNaN(dev)) {
        maxMult = 0;
      } else {
        const plusDevMult = toc > mid ? (toc - mid) / dev : 0;
        const minusDevMult = boc < mid ? (mid - boc) / dev : 0;
        maxMult = Math.max(plusDevMult, minusDevMult);
      }
      const lm = s.lm.step(maxMult);
      const p = s.plots;
      const time = b.time;
      if (i < warmup || isNaN(mid) || isNaN(dev) || isNaN(lm)) {
        for (let k = 0; k < p.length; k++)
          p[k][i] = { time, value: NaN };
      } else {
        const lm2 = lm / 2;
        const lm3 = lm2 * 0.38196601;
        const lm4 = lm * 1.38196601;
        const lm5 = lm * 1.61803399;
        const lm6 = (lm + lm2) / 2;
        p[0][i] = { time, value: mid };
        p[1][i] = { time, value: mid + dev * lm3 };
        p[2][i] = { time, value: mid + dev * lm2 };
        p[3][i] = { time, value: mid + dev * lm6 };
        p[4][i] = { time, value: mid + dev * lm };
        p[5][i] = { time, value: mid + dev * lm4 };
        p[6][i] = { time, value: mid + dev * lm5 };
        p[7][i] = { time, value: mid - dev * lm3 };
        p[8][i] = { time, value: mid - dev * lm2 };
        p[9][i] = { time, value: mid - dev * lm6 };
        p[10][i] = { time, value: mid - dev * lm };
        p[11][i] = { time, value: mid - dev * lm4 };
        p[12][i] = { time, value: mid - dev * lm5 };
      }
    },
    result(s) {
      const plots = {};
      PLOT_IDS.forEach((id, k) => {
        plots[id] = s.plots[k].slice();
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
var FibonacciLevels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FibonacciLevels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

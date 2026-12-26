import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fxshare-cc-reversal.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  minCount: 4,
  minBody: 20,
  emaLen: 2
};
var inputConfig = [
  { id: "minCount", type: "int", title: "Min consecutive candles", defval: 4, min: 2 },
  { id: "minBody", type: "float", title: "Min candle body (points)", defval: 20, step: 0.1 },
  { id: "emaLen", type: "int", title: "EMA length", defval: 2 }
];
var plotConfig = [
  { id: "plot0", title: "EMA", color: color.gray, lineWidth: 1 }
];
var metadata = {
  title: "FxShare - CC Reversal",
  shortTitle: "FxShare - CC Reversal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const buyColor = String(color.new(color.green, 0));
  const sellColor = String(color.new(color.red, 0));
  return {
    init() {
      const ema = taStep.ema(cfg.emaLen);
      const s = { ema, markers: [], plot0: [], steps: [ema], vars: { bullCount: 0, bearCount: 0 }, lists: [], series: [] };
      s.lists = [s.markers];
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const ema = s.ema.step(b.close) ?? NaN;
      const valid = ge(Math.abs(b.close - b.open), cfg.minBody);
      const isBull = gt(b.close, b.open);
      const isBear = lt(b.close, b.open);
      const prevBull = i > 0 ? v.bullCount : NaN;
      const prevBear = i > 0 ? v.bearCount : NaN;
      v.bullCount = valid && isBull ? v.bullCount + 1 : 0;
      v.bearCount = valid && isBear ? v.bearCount + 1 : 0;
      const sellCond = ge(prevBull, cfg.minCount) && isBear && lt(b.close, ema);
      const buyCond = ge(prevBear, cfg.minCount) && isBull && gt(b.close, ema);
      if (buyCond) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "labelUp",
          color: buyColor,
          text: "BUY",
          textColor: color.white,
          size: "small"
        });
      }
      if (sellCond) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "labelDown",
          color: sellColor,
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
      s.plot0[i] = { time: b.time, value: ema, color: color.gray };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
var FxShareCcReversal = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  FxShareCcReversal,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

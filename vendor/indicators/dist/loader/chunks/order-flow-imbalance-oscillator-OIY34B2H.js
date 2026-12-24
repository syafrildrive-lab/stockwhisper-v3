import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/order-flow-imbalance-oscillator.ts
import { taStep, array, color } from "oakscriptjs";
var defaultInputs = {
  colSupply: color.orange,
  colDemand: "#009fd4"
};
var inputConfig = [
  { id: "colSupply", type: "color", title: "Supply", defval: color.orange },
  { id: "colDemand", type: "color", title: "Demand", defval: "#009fd4" }
];
var plotConfig = [
  { id: "plot0", title: "Order Flow Imbalance (-100 to +100)", color: "#009fd4", lineWidth: 1, style: "area" }
];
var metadata = {
  title: "Order Flow Imbalance Oscillator [StrikePriceLabs]",
  shortTitle: "Order Flow Imbalance Oscillator [StrikePriceLabs]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr = taStep.atr(200);
      const s = {
        atr,
        volume: [],
        bear: [],
        bull: [],
        extraVol: [],
        plot0: [],
        steps: [atr],
        vars: {
          vol: array.new_float(0),
          bearTop: [],
          bearBot: [],
          bearDelta: [],
          bullTop: [],
          bullBot: [],
          bullDelta: [],
          countBear: 0,
          countBull: 0
        },
        lists: [],
        series: []
      };
      s.series = [s.volume, s.bear, s.bull, s.extraVol, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const bi = bars[i];
      const atr = s.atr.step(bi.high, bi.low, bi.close) * 2;
      const { volume, bear, bull, extraVol } = s;
      volume[i] = bi.volume === void 0 || bi.volume === null ? NaN : bi.volume;
      bear[i] = lt(bi.close, bi.open);
      bull[i] = gt(bi.close, bi.open);
      const bearAt = (i2, k) => i2 - k >= 0 ? bear[i2 - k] : false;
      const bullAt = (i2, k) => i2 - k >= 0 ? bull[i2 - k] : false;
      const volAt = (i2, k) => i2 - k >= 0 ? volume[i2 - k] : NaN;
      const extraAt = (i2, k) => i2 - k >= 0 ? extraVol[i2 - k] : false;
      const v = s.vars;
      const { vol, bearTop, bearBot, bearDelta, bullTop, bullBot, bullDelta } = v;
      let { countBear, countBull } = v;
      const b = bars[i];
      array.push(vol, volume[i]);
      if (array.size(vol) > 1e3)
        array.shift(vol);
      extraVol[i] = gt(volume[i], array.avg(vol));
      const anyExtra = extraAt(i, 0) || extraAt(i, 1) || extraAt(i, 2);
      if (bear[i] && bearAt(i, 1) && bearAt(i, 2) && anyExtra && countBear === 0) {
        let delta = 0;
        for (let k = 0; k <= 5; k++) {
          if (bullAt(i, k)) {
            countBear = 1;
            bearTop.push(bars[i - k].low + atr);
            bearBot.push(bars[i - k].low);
            bearDelta.push(delta);
            break;
          }
          delta += bearAt(i, k) ? -volAt(i, k) : volAt(i, k);
        }
      }
      if (countBear >= 1)
        countBear += 1;
      if (countBear >= 15)
        countBear = 0;
      if (bull[i] && bullAt(i, 1) && bullAt(i, 2) && anyExtra && countBull === 0) {
        let delta = 0;
        for (let k = 0; k <= 5; k++) {
          if (bearAt(i, k)) {
            countBull = 1;
            bullTop.push(bars[i - k].high);
            bullBot.push(bars[i - k].high - atr);
            bullDelta.push(delta);
            break;
          }
          delta += bullAt(i, k) ? volAt(i, k) : -volAt(i, k);
        }
      }
      if (countBull >= 1)
        countBull += 1;
      if (countBull >= 15)
        countBull = 0;
      for (let s2 = 0; s2 < bearTop.length; ) {
        if (gt(b.close, bearTop[s2])) {
          bearTop.splice(s2, 1);
          bearBot.splice(s2, 1);
          bearDelta.splice(s2, 1);
        } else
          s2 += 1;
      }
      for (let d = 0; d < bullTop.length; ) {
        if (lt(b.close, bullBot[d])) {
          bullTop.splice(d, 1);
          bullBot.splice(d, 1);
          bullDelta.splice(d, 1);
        } else
          d += 1;
      }
      if (bearTop.length > 0) {
        let z = 0;
        while (z < bearTop.length) {
          const top = bearTop[z];
          const bot = bearBot[z];
          let removed = false;
          for (let j = 0; j < bearTop.length; j++) {
            if (z !== j && lt(bearTop[j], top) && gt(bearTop[j], bot)) {
              bearTop.splice(z, 1);
              bearBot.splice(z, 1);
              bearDelta.splice(z, 1);
              removed = true;
              break;
            }
          }
          if (!removed)
            z += 1;
        }
        while (bearTop.length > 5) {
          bearTop.shift();
          bearBot.shift();
          bearDelta.shift();
        }
      }
      if (bullTop.length > 0) {
        let z = 0;
        while (z < bullTop.length) {
          const top = bullTop[z];
          const bot = bullBot[z];
          let removed = false;
          for (let j = 0; j < bullTop.length; j++) {
            if (z !== j && lt(bullBot[j], top) && gt(bullBot[j], bot)) {
              bullTop.splice(z, 1);
              bullBot.splice(z, 1);
              bullDelta.splice(z, 1);
              removed = true;
              break;
            }
          }
          if (!removed)
            z += 1;
        }
        while (bullTop.length > 5) {
          bullTop.shift();
          bullBot.shift();
          bullDelta.shift();
        }
      }
      let supplySum = 0;
      for (const dl of bearDelta)
        supplySum += Math.abs(dl);
      let demandSum = 0;
      for (const dl of bullDelta)
        demandSum += Math.abs(dl);
      const denom = demandSum + supplySum;
      v.countBear = countBear;
      v.countBull = countBull;
      const out = ne(denom, 0) ? (demandSum - supplySum) / denom * 100 : 0;
      s.plot0[i] = { time: b.time, value: out, color: ge(out, 0) ? cfg.colDemand : cfg.colSupply };
    },
    copyVars: (v) => ({
      vol: v.vol.slice(),
      bearTop: v.bearTop.slice(),
      bearBot: v.bearBot.slice(),
      bearDelta: v.bearDelta.slice(),
      bullTop: v.bullTop.slice(),
      bullBot: v.bullBot.slice(),
      bullDelta: v.bullDelta.slice(),
      countBear: v.countBear,
      countBull: v.countBull
    }),
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
        hlines: [
          { value: 0, options: { title: "Balance", color: String(color.new(color.gray, 70)), linestyle: "dashed" } },
          { value: 50, options: { title: "+50 Strong Demand", color: String(color.new(cfg.colDemand, 50)), linestyle: "dashed" } },
          { value: -50, options: { title: "-50 Strong Supply", color: String(color.new(cfg.colSupply, 50)), linestyle: "dashed" } }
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
var OrderFlowImbalanceOscillator = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  OrderFlowImbalanceOscillator,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

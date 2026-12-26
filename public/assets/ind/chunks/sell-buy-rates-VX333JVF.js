import {
  LinregStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/sell-buy-rates.ts
var defaultInputs = {
  period: 34
};
var inputConfig = [
  { id: "period", type: "int", title: "Period", defval: 34, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Rate", color: "#26A69A", lineWidth: 2, style: "columns" }
];
var metadata = {
  title: "Sell & Buy Rates",
  shortTitle: "SBR",
  overlay: false
};
function study(inputs) {
  const { period } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const linreg = new LinregStep(period, 0);
      const s = { linreg, rateArr: [], plot0: [], steps: [linreg], vars: {}, lists: [], series: [] };
      s.series = [s.rateArr, s.plot0];
      return s;
    },
    bar(s, i, bars) {
      const { open, high, low, close, volume: vol, time } = bars[i];
      const v = vol ?? 0;
      const tw = high - Math.max(open, close);
      const bw = Math.min(open, close) - low;
      const body = Math.abs(close - open);
      const denom = tw + bw + body;
      let diff;
      if (denom === 0) {
        diff = 0;
      } else {
        const rateUp = 0.5 * (tw + bw + (open <= close ? 2 * body : 0)) / denom;
        const rateDn = 0.5 * (tw + bw + (open >= close ? 2 * body : 0)) / denom;
        diff = v * rateUp - v * rateDn;
      }
      const rateArr = s.rateArr;
      const rate = s.linreg.step(diff);
      rateArr[i] = rate;
      const warmup = period;
      if (i < warmup || rate == null || isNaN(rate)) {
        s.plot0[i] = { time, value: NaN };
        return;
      }
      let isFalling = true;
      let isRising = true;
      for (let j = 0; j < 5; j++) {
        const idx = i - j;
        const prev = idx > 0 ? rateArr[idx - 1] ?? 0 : 0;
        const curr = rateArr[idx] ?? 0;
        if (curr >= prev)
          isFalling = false;
        if (curr <= prev)
          isRising = false;
      }
      let color;
      if (rate > 0) {
        color = isFalling ? "#008000" : "#00FF00";
      } else if (rate < 0) {
        color = isRising ? "#800000" : "#FF0000";
      } else {
        color = "#787B86";
      }
      s.plot0[i] = { time, value: rate, color };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice() }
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
var SellBuyRates = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SellBuyRates,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ppo-divergence.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  fastLength: 12,
  slowLength: 26,
  smoother: 2,
  divLookbackPeriod: 55,
  longTermDiv: true,
  src: "close"
};
var inputConfig = [
  { id: "fastLength", type: "int", title: "Fast Length", defval: 12, min: 1 },
  { id: "slowLength", type: "int", title: "Slow Length", defval: 26, min: 1 },
  { id: "smoother", type: "int", title: "Smoother", defval: 2, min: 1 },
  { id: "divLookbackPeriod", type: "int", title: "Lookback Period", defval: 55, min: 1 },
  { id: "longTermDiv", type: "bool", title: "Use Long Term Divergences?", defval: true },
  { id: "src", type: "source", title: "Source", defval: "close" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "#FFFFFF", lineWidth: 1 },
  { id: "plot1", title: "Tops", color: "#00FFFF", lineWidth: 4, style: "circles" },
  { id: "plot2", title: "Bottoms", color: "#FF0000", lineWidth: 4, style: "circles" },
  { id: "plot3", title: "Bearish Divergence2", color: "#FF7F00", lineWidth: 4, style: "circles" },
  { id: "plot4", title: "Bullish Divergence2", color: "#800080", lineWidth: 4, style: "circles" },
  { id: "plot5", title: "Bullish Divergence2", color: "#800080", lineWidth: 4, style: "circles" },
  { id: "plot6", title: "Bearish Divergence2", color: "#FF7F00", lineWidth: 4, style: "circles" },
  { id: "plot7", title: "Bearish Divergence2", color: "#FF7F00", lineWidth: 4, style: "circles" },
  { id: "plot8", title: "Bullish Divergence2", color: "#800080", lineWidth: 4, style: "circles" },
  { id: "plot9", title: "Bearish Divergence2", color: "#FF7F00", lineWidth: 4, style: "circles" },
  { id: "plot10", title: "Bullish Divergence2", color: "#800080", lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "PPO Divergence",
  shortTitle: "PPODiv",
  overlay: false
};
var gt = (a, b) => a > b;
var lt = (a, b) => a < b;
function study(inputs) {
  const { fastLength, slowLength, smoother, divLookbackPeriod, longTermDiv, src } = { ...defaultInputs, ...inputs };
  const value = barSource(src);
  return {
    fullRunReason: () => isBarSource(src) ? null : "source of another study",
    init() {
      const vw = {
        ct4: taStep.valuewhen(0),
        ct5: taStep.valuewhen(0),
        ct6: taStep.valuewhen(0),
        ct7: taStep.valuewhen(0),
        y2: taStep.valuewhen(1),
        y6: taStep.valuewhen(1),
        bull: taStep.valuewhen(1),
        bear: taStep.valuewhen(1),
        y3: taStep.valuewhen(0),
        y4: taStep.valuewhen(1),
        y7: taStep.valuewhen(0),
        y8: taStep.valuewhen(1),
        y9: taStep.valuewhen(0),
        y10: taStep.valuewhen(0)
      };
      const s = {
        emaFast: taStep.ema(fastLength),
        emaSlow: taStep.ema(slowLength),
        dSma: taStep.sma(),
        low6: taStep.lowest(),
        high7: taStep.highest(),
        lowestLow: taStep.lowest(),
        highestHigh: taStep.highest(),
        highestD: taStep.highest(),
        lowestD: taStep.lowest(),
        vw,
        d: [],
        plot0: [],
        plot1: [],
        plot2: [],
        divPlots: Array.from({ length: 8 }, () => []),
        steps: [],
        vars: { bsOscMins: NaN, bsOscMax: NaN, bsPriceMins: NaN, bsPriceMax: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.emaFast,
        s.emaSlow,
        s.dSma,
        s.low6,
        s.high7,
        s.lowestLow,
        s.highestHigh,
        s.highestD,
        s.lowestD,
        ...Object.values(vw)
      ];
      s.series = [s.d, s.plot0, s.plot1, s.plot2, ...s.divPlots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const vw = s.vw;
      const source = value(b);
      const f = s.emaFast.step(source);
      const sl = s.emaSlow.step(source);
      const macd2 = f == null || sl == null || sl === 0 ? NaN : (f - sl) / sl * 100;
      const d = s.dSma.step(macd2, smoother) ?? NaN;
      const dArr = s.d;
      dArr[i] = d;
      const at = (k) => i - k >= 0 ? dArr[i - k] : NaN;
      const L = (k) => i - k >= 0 ? bars[i - k].low : NaN;
      const H = (k) => i - k >= 0 ? bars[i - k].high : NaN;
      const priceMins = L(0) > L(1) && L(1) < L(2) || L(1) === L(2) && L(1) < L(0) && L(1) < L(3) || L(1) === L(2) && L(1) === L(3) && L(1) < L(0) && L(1) < L(4) || L(1) === L(2) && L(1) === L(3) && L(1) !== 0 && L(1) === L(4) && L(1) < L(0) && L(1) < L(5);
      const priceMax = H(0) < H(1) && H(1) > H(2) || H(1) === H(2) && H(1) > H(0) && H(1) > H(3) || H(1) === H(2) && H(1) === H(3) && H(1) > H(0) && H(1) > H(4) || H(1) === H(2) && H(1) === H(3) && H(1) !== 0 && H(1) === H(4) && H(1) > H(0) && H(1) > H(5);
      const oscMins = gt(d, at(1)) && lt(at(1), at(2));
      const oscMax = lt(d, at(1)) && gt(at(1), at(2));
      const d1 = at(1);
      const low1 = L(1);
      const high1 = H(1);
      const ct4 = vw.ct4.step(oscMins, d1);
      const ct5 = vw.ct5.step(oscMax, d1);
      const ct6 = vw.ct6.step(priceMins, low1);
      const ct7 = vw.ct7.step(priceMax, high1);
      const since = (c, prev) => c ? 0 : isNaN(prev) ? NaN : prev + 1;
      v.bsOscMins = since(oscMins, v.bsOscMins);
      v.bsOscMax = since(oscMax, v.bsOscMax);
      v.bsPriceMins = since(priceMins, v.bsPriceMins);
      v.bsPriceMax = since(priceMax, v.bsPriceMax);
      const delayedlow = priceMins && v.bsOscMins < 3 ? low1 : NaN;
      const delayedhigh = priceMax && v.bsOscMax < 3 ? high1 : NaN;
      const low6 = s.low6.step(ct6, 4) ?? NaN;
      const high7 = s.high7.step(ct7, 4) ?? NaN;
      const filter = v.bsPriceMins < 5 ? low6 : NaN;
      const filter2 = v.bsPriceMax < 5 ? high7 : NaN;
      const y2 = vw.y2.step(oscMax, filter2);
      const y6 = vw.y6.step(oscMins, filter);
      const longTermBullFilt = vw.bull.step(priceMins, s.lowestLow.step(b.low, divLookbackPeriod) ?? NaN);
      const longTermBearFilt = vw.bear.step(priceMax, s.highestHigh.step(b.high, divLookbackPeriod) ?? NaN);
      const y3 = vw.y3.step(oscMax, ct5);
      const y4 = vw.y4.step(oscMax, ct5);
      const y7 = vw.y7.step(oscMins, ct4);
      const y8 = vw.y8.step(oscMins, ct4);
      const y9 = vw.y9.step(oscMins, ct6);
      const y10 = vw.y10.step(oscMax, ct7);
      const highestD = s.highestD.step(d, divLookbackPeriod) ?? NaN;
      const lowestD = s.lowestD.step(d, divLookbackPeriod) ?? NaN;
      const iBear = lt(ct5, highestD);
      const i2 = gt(y10, longTermBearFilt);
      const i3 = gt(delayedhigh, longTermBearFilt);
      const i4 = gt(ct4, lowestD);
      const i5 = lt(y9, longTermBullFilt);
      const i6 = lt(delayedlow, longTermBullFilt);
      const cond = [
        gt(y10, y2) && oscMax && lt(y3, y4),
        lt(y9, y6) && oscMins && gt(y7, y8),
        lt(delayedlow, y6) && gt(y7, y8),
        gt(delayedhigh, y2) && lt(y3, y4),
        longTermDiv && oscMax && iBear && i2,
        longTermDiv && oscMins && i4 && i5,
        longTermDiv && iBear && i3,
        longTermDiv && i4 && i6
      ];
      const time = b.time;
      s.plot0[i] = { time, value: d };
      s.plot1[i] = { time, value: NaN };
      s.plot2[i] = { time, value: NaN };
      if (i > 0) {
        const t1 = bars[i - 1].time;
        s.plot1[i - 1] = { time: t1, value: oscMins ? d1 : NaN };
        s.plot2[i - 1] = { time: t1, value: oscMax ? d1 : NaN };
      }
      for (let k = 0; k < 8; k++)
        s.divPlots[k][i] = { time, value: cond[k] ? d : NaN };
    },
    result(s) {
      const dp = s.divPlots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.plot0.slice(),
          "plot1": s.plot1.slice(),
          "plot2": s.plot2.slice(),
          "plot3": dp[0].slice(),
          "plot4": dp[1].slice(),
          "plot5": dp[2].slice(),
          "plot6": dp[3].slice(),
          "plot7": dp[4].slice(),
          "plot8": dp[5].slice(),
          "plot9": dp[6].slice(),
          "plot10": dp[7].slice()
        }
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
var PPODivergence = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  PPODivergence,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

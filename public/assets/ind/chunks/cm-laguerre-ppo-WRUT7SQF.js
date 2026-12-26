import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-laguerre-ppo.ts
var defaultInputs = {
  gamma: 0.7,
  pctLen: 50,
  pctile: 90,
  wrnPctile: 70
};
var inputConfig = [
  { id: "gamma", type: "float", title: "Gamma", defval: 0.7, min: 0.01, max: 0.99, step: 0.01 },
  { id: "pctLen", type: "int", title: "Percentile Length", defval: 50, min: 1 },
  { id: "pctile", type: "int", title: "Extreme Threshold", defval: 90, min: 1, max: 100 },
  { id: "wrnPctile", type: "int", title: "Warning Threshold", defval: 70, min: 1, max: 100 }
];
var plotConfig = [
  { id: "plot0", title: "Laguerre PPO", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "Percentile Rank Top", color: "#787B86", lineWidth: 2, style: "columns" },
  { id: "plot2", title: "Percentile Rank Bottom", color: "#C0C0C0", lineWidth: 2, style: "columns" },
  { id: "zeroLine", title: "0 Line", color: "#C0C0C0", lineWidth: 4, style: "circles" }
];
var metadata = {
  title: "CM Laguerre PPO PercentileRank",
  shortTitle: "LagPPO",
  overlay: false
};
function study(inputs) {
  const { gamma, pctLen, pctile, wrnPctile } = { ...defaultInputs, ...inputs };
  const warmup = pctLen;
  return {
    init() {
      const s = {
        ppo: [],
        plot0: [],
        plot1: [],
        plot2: [],
        zeroLine: [],
        steps: [],
        vars: { L0: 0, L1: 0, L2: 0, L3: 0 },
        lists: [],
        series: []
      };
      s.series = [s.ppo, s.plot0, s.plot1, s.plot2, s.zeroLine];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const v = s.vars;
      const src = b.close;
      const prevL0 = v.L0, prevL1 = v.L1, prevL2 = v.L2;
      const L0 = (1 - gamma) * src + gamma * prevL0;
      const L1 = -gamma * L0 + prevL0 + gamma * prevL1;
      const L2 = -gamma * L1 + prevL1 + gamma * prevL2;
      const L3 = -gamma * L2 + prevL2 + gamma * v.L3;
      v.L0 = L0;
      v.L1 = L1;
      v.L2 = L2;
      v.L3 = L3;
      let CU = 0, CD = 0;
      if (L0 >= L1)
        CU += L0 - L1;
      else
        CD += L1 - L0;
      if (L1 >= L2)
        CU += L1 - L2;
      else
        CD += L2 - L1;
      if (L2 >= L3)
        CU += L2 - L3;
      else
        CD += L3 - L2;
      const lagRsi = CU + CD === 0 ? 0 : CU / (CU + CD) * 100;
      const ppo = lagRsi - 50;
      const ppoArr = s.ppo;
      ppoArr[i] = ppo;
      let pctRank;
      if (i < pctLen - 1) {
        pctRank = NaN;
      } else {
        let count = 0;
        for (let j = i - pctLen + 1; j <= i; j++) {
          if (ppoArr[j] <= ppoArr[i])
            count++;
        }
        pctRank = count / pctLen * 100;
      }
      s.plot0[i] = { time, value: i < 4 ? NaN : ppo };
      if (i < warmup || isNaN(pctRank)) {
        s.plot1[i] = { time, value: NaN };
        s.plot2[i] = { time, value: NaN };
      } else {
        const color = pctRank >= pctile ? "#EF5350" : pctRank >= wrnPctile ? "#FF9800" : "#787B86";
        s.plot1[i] = { time, value: pctRank, color };
        const bVal = -(100 - pctRank);
        const absBVal = Math.abs(bVal);
        const colorB = absBVal >= pctile ? "#00E676" : absBVal >= wrnPctile ? "#4CAF50" : "#C0C0C0";
        s.plot2[i] = { time, value: bVal, color: colorB };
      }
      s.zeroLine[i] = { time, value: 0 };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice(), "zeroLine": s.zeroLine.slice() },
        hlines: [
          { value: pctile, options: { color: "#EF5350", linestyle: "solid", title: "Extreme Top" } },
          { value: wrnPctile, options: { color: "#FF9800", linestyle: "solid", title: "Warning Top" } },
          { value: 0, options: { color: "#787B86", linestyle: "solid", title: "Zero" } },
          { value: -wrnPctile, options: { color: "#4CAF50", linestyle: "solid", title: "Warning Bottom" } },
          { value: -pctile, options: { color: "#00E676", linestyle: "solid", title: "Extreme Bottom" } }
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
var CMLaguerrePPO = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMLaguerrePPO,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/rsi-cyclic-smoothed-v2.ts
import { taStep, compare } from "oakscriptjs";
var defaultInputs = {
  domcycle: 20
};
var inputConfig = [
  { id: "domcycle", type: "int", title: "Dominant Cycle Length", defval: 20, min: 10 }
];
var AQUA = "#00BCD4";
var FUCHSIA = "#E040FB";
var SILVER = "#B2B5BE";
var SILVER_FILL = "rgba(178, 181, 190, 0.1)";
var GRAY_FILL = "rgba(120, 123, 134, 0.1)";
var plotConfig = [
  { id: "plot0", title: "LowBand", color: AQUA, lineWidth: 1 },
  { id: "plot1", title: "HighBand", color: AQUA, lineWidth: 1 },
  { id: "plot2", title: "CRSI", color: FUCHSIA, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_0", price: 30, title: "Level", color: SILVER, linestyle: "dashed" },
  { id: "hline_1", price: 70, title: "Level", color: SILVER, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_0", plot1: "hline_0", plot2: "hline_1", color: SILVER_FILL, title: "Hlines Background" },
  { id: "fill_1", plot1: "plot0", plot2: "plot1", color: GRAY_FILL, title: "Plots Background" }
];
var metadata = {
  title: "RSI cyclic smoothed",
  shortTitle: "cRSI",
  overlay: false
};
function study(inputs) {
  const { domcycle } = { ...defaultInputs, ...inputs };
  const cyclelen = domcycle / 2;
  const vibration = 10;
  const leveling = 10;
  const cyclicmemory = domcycle * 2;
  const torque = 2 / (vibration + 1);
  const phasingLag = Math.trunc((vibration - 1) / 2);
  const aperc = leveling / 100;
  return {
    init() {
      const chg = taStep.change();
      const up = taStep.rma(cyclelen);
      const down = taStep.rma(cyclelen);
      const s = {
        chg,
        up,
        down,
        rsi: [],
        crsi: [],
        dbData: [],
        ubData: [],
        crsiData: [],
        steps: [chg, up, down],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.rsi, s.crsi, s.dbData, s.ubData, s.crsiData];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const { rsi, crsi } = s;
      const c = s.chg.step(b.close);
      const up = s.up.step(isNaN(c) ? NaN : Math.max(c, 0));
      const down = s.down.step(isNaN(c) ? NaN : -Math.min(c, 0));
      rsi[i] = compare.eq(down, 0) ? 100 : compare.eq(up, 0) ? 0 : 100 - 100 / (1 + up / down);
      const lagged = i - phasingLag >= 0 ? rsi[i - phasingLag] : NaN;
      const prev = i > 0 && !isNaN(crsi[i - 1]) ? crsi[i - 1] : 0;
      crsi[i] = torque * (2 * rsi[i] - lagged) + (1 - torque) * prev;
      const hist = (m) => i - m >= 0 ? crsi[i - m] : NaN;
      let lmax = -999999;
      let lmin = 999999;
      for (let m = 0; m <= cyclicmemory - 1; m++) {
        const v = hist(m);
        if (compare.gt(isNaN(v) ? -999999 : v, lmax))
          lmax = isNaN(v) ? 0 : v;
        else if (compare.lt(isNaN(v) ? 999999 : v, lmin))
          lmin = isNaN(v) ? 0 : v;
      }
      const mstep = (lmax - lmin) / 100;
      let low = 0;
      for (let steps = 0; steps <= 100; steps++) {
        const testvalue = lmin + mstep * steps;
        let below = 0;
        for (let m = 0; m <= cyclicmemory - 1; m++)
          if (compare.lt(hist(m), testvalue))
            below++;
        if (compare.ge(below / cyclicmemory, aperc)) {
          low = testvalue;
          break;
        }
      }
      let high = 0;
      for (let steps = 0; steps <= 100; steps++) {
        const testvalue = lmax - mstep * steps;
        let above = 0;
        for (let m = 0; m <= cyclicmemory - 1; m++)
          if (compare.ge(hist(m), testvalue))
            above++;
        if (compare.ge(above / cyclicmemory, aperc)) {
          high = testvalue;
          break;
        }
      }
      s.dbData[i] = { time: b.time, value: low };
      s.ubData[i] = { time: b.time, value: high };
      s.crsiData[i] = { time: b.time, value: crsi[i] };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.dbData.slice(),
          plot1: s.ubData.slice(),
          plot2: s.crsiData.slice()
        },
        hlines: [
          { value: 30, options: { color: SILVER, linestyle: "dashed" } },
          { value: 70, options: { color: SILVER, linestyle: "dashed" } }
        ],
        fills: [
          // fill(h1, h2, color = color.silver, transp = 90)
          { plot1: "hline_0", plot2: "hline_1", options: { color: SILVER_FILL } },
          // fill(lowband, highband, color = color.gray, transp = 90)
          { plot1: "plot0", plot2: "plot1", options: { color: GRAY_FILL } }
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
var RsiCyclicSmoothedV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  RsiCyclicSmoothedV2,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

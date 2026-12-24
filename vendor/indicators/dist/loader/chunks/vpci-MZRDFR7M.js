import {
  WindowSma,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vpci.ts
var defaultInputs = {
  longLength: 20,
  shortLength: 5,
  signalLength: 8,
  bbLength: 20,
  bbMult: 2.5
};
var inputConfig = [
  { id: "longLength", type: "int", title: "Long Length", defval: 20, min: 1 },
  { id: "shortLength", type: "int", title: "Short Length", defval: 5, min: 1 },
  { id: "signalLength", type: "int", title: "Signal MA Length", defval: 8, min: 1 },
  { id: "bbLength", type: "int", title: "BB Length", defval: 20, min: 1 },
  { id: "bbMult", type: "float", title: "BB Mult", defval: 2.5, min: 0.1, step: 0.1 }
];
var plotConfig = [
  { id: "plot0", title: "VPCI", color: "#FF9800", lineWidth: 2 },
  { id: "plot1", title: "Signal", color: "#008080", lineWidth: 1 },
  { id: "plot2", title: "BB Upper", color: "#787B86", lineWidth: 1 },
  { id: "plot3", title: "BB Lower", color: "#787B86", lineWidth: 1 },
  { id: "plot4", title: "BB Basis", color: "#787B86", lineWidth: 1 },
  { id: "plot5", title: "Breach", color: "#EF5350", lineWidth: 3, style: "cross" }
];
var metadata = {
  title: "Volume Price Confirmation Indicator",
  shortTitle: "VPCI",
  overlay: false
};
function study(inputs) {
  const { longLength, shortLength, signalLength, bbLength, bbMult } = { ...defaultInputs, ...inputs };
  const warmup = longLength;
  const offs_v = 0.3;
  const longLen = Math.floor(longLength);
  const shortLen = Math.floor(shortLength);
  const bbLen = Math.floor(bbLength);
  return {
    init() {
      const s = {
        cvLong: new WindowSum(longLength),
        cLong: new WindowSum(longLength),
        cvShort: new WindowSum(shortLength),
        cShort: new WindowSum(shortLength),
        volShort: new WindowSum(shortLength),
        volLong: new WindowSum(longLength),
        signal: new WindowSma(signalLength),
        basis: new WindowSum(bbLength),
        squares: new WindowSum(bbLength),
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        plot4: [],
        plot5: [],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.cvLong, s.cLong, s.cvShort, s.cShort, s.volShort, s.volLong, s.signal, s.basis, s.squares];
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.plot4, s.plot5];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      const vol = b.volume ?? 0;
      const volS = s.volShort.step(vol) / shortLen;
      const volL = s.volLong.step(vol) / longLen;
      const cv = c * vol;
      const cvL = s.cvLong.step(cv) / longLen;
      const cvS = s.cvShort.step(cv) / shortLen;
      const vwmaL = volL === 0 || isNaN(volL) ? NaN : cvL / volL;
      const smaL = s.cLong.step(c) / longLen;
      const vwmaS = volS === 0 || isNaN(volS) ? NaN : cvS / volS;
      const smaS = s.cShort.step(c) / shortLen;
      let v;
      if (isNaN(vwmaL) || isNaN(smaL) || isNaN(vwmaS) || isNaN(smaS) || isNaN(volS) || isNaN(volL) || smaS === 0 || volL === 0) {
        v = NaN;
      } else {
        const vpc = vwmaL - smaL;
        const vpr = vwmaS / smaS;
        const vm = volS / volL;
        v = vpc * vpr * vm;
      }
      const sig = s.signal.step(v);
      const sum = s.basis.step(v);
      const sq = s.squares.step(isNaN(v) ? NaN : v * v);
      const basis = sum / bbLen;
      const variance = sq / bbLen - basis * basis;
      const dev = isNaN(variance) ? NaN : variance > 0 ? Math.sqrt(variance) : 0;
      const warm = i < warmup;
      s.plot0[i] = { time, value: warm ? NaN : v };
      s.plot1[i] = { time, value: warm || isNaN(sig) ? NaN : sig };
      const upper = warm || isNaN(basis) || isNaN(dev) ? NaN : basis + bbMult * dev;
      const lower = warm || isNaN(basis) || isNaN(dev) ? NaN : basis - bbMult * dev;
      s.plot2[i] = { time, value: upper };
      s.plot3[i] = { time, value: lower };
      s.plot4[i] = { time, value: warm || isNaN(basis) ? NaN : basis };
      if (warm || isNaN(upper) || isNaN(lower)) {
        s.plot5[i] = { time, value: NaN };
      } else {
        const breachedUp = v >= upper;
        const breachedDn = v <= lower;
        if (!breachedUp && !breachedDn)
          s.plot5[i] = { time, value: NaN };
        else
          s.plot5[i] = { time, value: breachedUp ? v + offs_v : v - offs_v, color: breachedUp ? "#EF5350" : "#26A69A" };
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.plot0.slice(),
          "plot1": s.plot1.slice(),
          "plot2": s.plot2.slice(),
          "plot3": s.plot3.slice(),
          "plot4": s.plot4.slice(),
          "plot5": s.plot5.slice()
        },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
        ],
        fills: [
          { plot1: "plot2", plot2: "plot3", options: { color: "rgba(33, 150, 243, 0.15)" } }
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
var VPCI = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  VPCI,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

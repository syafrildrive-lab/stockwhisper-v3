import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/mavilimw.ts
import { taStep } from "oakscriptjs";
var alertConditions = [
  { id: "alert0", title: "MAVW BUY", message: "MAVW BUY!" },
  { id: "alert1", title: "MAVW SELL", message: "MAVW SELL!" },
  { id: "alert2", title: "Color ALARM", message: "MavilimW has changed color!" }
];
var defaultInputs = {
  firstMALength: 3,
  secondMALength: 5
};
var inputConfig = [
  { id: "firstMALength", type: "int", title: "First MA Length", defval: 3, min: 1 },
  { id: "secondMALength", type: "int", title: "Second MA Length", defval: 5, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "MavilimW", color: "#2962FF", lineWidth: 2 },
  { id: "plot1", title: "MavWOld", color: "#2962FF", lineWidth: 2 }
];
var metadata = {
  title: "MavilimW",
  shortTitle: "MAVW",
  overlay: true
};
function study(inputs) {
  const { firstMALength, secondMALength } = { ...defaultInputs, ...inputs };
  const fmal = firstMALength;
  const smal = secondMALength;
  const tmal = fmal + smal;
  const Fmal = smal + tmal;
  const Ftmal = tmal + Fmal;
  const Smal = Fmal + Ftmal;
  const chainLengths = [fmal, smal, tmal, Fmal, Ftmal, Smal];
  const oldLengths = [3, 5, 8, 13, 21, 34];
  const warmup = Smal;
  const warmupOld = 34;
  const cascade = (steps, lens, x) => {
    let v = x;
    for (let k = 0; k < steps.length; k++)
      v = steps[k].step(v, lens[k]);
    return v;
  };
  return {
    init() {
      const chain = chainLengths.map(() => taStep.wma());
      const chainOld = oldLengths.map(() => taStep.wma());
      const s = {
        chain,
        chainOld,
        mavw: [],
        plot0: [],
        plot1: [],
        flags: [[], [], []],
        times: [[], [], []],
        steps: [...chain, ...chainOld],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = s.times;
      s.series = [s.mavw, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const close = b.close;
      const mv = cascade(s.chain, chainLengths, close);
      const mavwV = mv ?? NaN;
      s.mavw[i] = mavwV;
      const val = i < warmup ? NaN : mavwV;
      if (isNaN(val))
        s.plot0[i] = { time, value: NaN };
      else {
        const prev = i > 0 ? s.mavw[i - 1] : NaN;
        const color = val > prev ? "#2962FF" : val < prev ? "#EF5350" : "#FFEB3B";
        s.plot0[i] = { time, value: val, color };
      }
      const vo = cascade(s.chainOld, oldLengths, close);
      s.plot1[i] = { time, value: i < warmupOld || vo == null || isNaN(vo) ? NaN : vo };
      const w = i > 0 ? s.mavw[i - 1] : NaN;
      const pv = i > 0 ? s.mavw[i - 1] : NaN;
      const pw = i > 1 ? s.mavw[i - 2] : NaN;
      const buy = mavwV > w && pv <= pw;
      const sell = mavwV < w && pv >= pw;
      [buy, sell, buy || sell].forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      });
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice() },
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var MavilimW = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MavilimW,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

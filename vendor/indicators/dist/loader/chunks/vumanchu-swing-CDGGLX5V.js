import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/vumanchu-swing.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  swingPeriod: 20,
  swingMultiplier: 3.5,
  useBarColor: false
};
var inputConfig = [
  { id: "swingPeriod", type: "int", title: "Swing Period", defval: 20, min: 1 },
  { id: "swingMultiplier", type: "float", title: "Swing Multiplier", defval: 3.5, min: 1e-7, step: 0.5 },
  { id: "useBarColor", type: "bool", title: "Bar Colors On/Off", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Filter", color: "#2962FF", lineWidth: 3 },
  { id: "plot1", title: "High Band", color: "transparent", lineWidth: 1 },
  { id: "plot2", title: "Low Band", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "VuManChu Swing Free",
  shortTitle: "VMC Swing",
  overlay: true
};
function study(inputs) {
  const { swingPeriod, swingMultiplier, useBarColor } = { ...defaultInputs, ...inputs };
  const wper = swingPeriod * 2 - 1;
  return {
    init() {
      const ema1 = taStep.ema(swingPeriod);
      const ema2 = taStep.ema(wper);
      const s = {
        ema1,
        ema2,
        plot0: [],
        plot1: [],
        plot2: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        barColors: [],
        steps: [ema1, ema2],
        vars: { rf: NaN, fdir: 0, condIni: 0 },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers, s.barColors];
      s.series = [s.plot0, s.plot1, s.plot2, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      const src = bars[i].close ?? NaN;
      const src1 = i > 0 ? bars[i - 1].close ?? NaN : NaN;
      const absChange = i === 0 ? NaN : Math.abs(src - src1);
      const avrng = s.ema1.step(absChange);
      const ac = s.ema2.step(avrng);
      const r = ac == null ? NaN : ac * swingMultiplier;
      if (i === 0)
        v.rf = src;
      const prevFilt = v.rf;
      if (src - r > prevFilt)
        v.rf = src - r;
      if (src + r < prevFilt)
        v.rf = src + r;
      const filt = v.rf;
      const f1 = i > 0 ? prevFilt : NaN;
      v.fdir = filt > f1 ? 1 : filt < f1 ? -1 : v.fdir;
      const fdir = v.fdir;
      const upward = fdir === 1;
      const downward = fdir === -1;
      const longCond = src > filt && src > src1 && upward || src > filt && src < src1 && upward;
      const shortCond = src < filt && src < src1 && downward || src < filt && src > src1 && downward;
      const prev = v.condIni;
      v.condIni = longCond ? 1 : shortCond ? -1 : v.condIni;
      const longCondition = longCond && prev === -1;
      const shortCondition = shortCond && prev === 1;
      s.flags[0][i] = longCondition;
      s.flags[1][i] = shortCondition;
      if (longCondition)
        s.times[0].push(time);
      if (shortCondition)
        s.times[1].push(time);
      if (longCondition) {
        s.markers.push({ id: "shape0", time, position: "belowBar", shape: "labelUp", color: "#4CAF50", text: "BUY", textColor: "#FFFFFF", size: "normal" });
      }
      if (shortCondition) {
        s.markers.push({ id: "shape1", time, position: "aboveBar", shape: "labelDown", color: "#FF5252", text: "SELL", textColor: "#FFFFFF", size: "normal" });
      }
      if (useBarColor) {
        let color2;
        if (upward && src > filt) {
          color2 = src > src1 ? "#05ff9b" : "#00b36b";
        } else if (downward && src < filt) {
          color2 = src < src1 ? "#ff0583" : "#b8005d";
        } else {
          color2 = "#cccccc";
        }
        s.barColors.push({ id: "barcolor0", time, color: color2 });
      }
      const color = fdir === 1 ? "rgba(5,255,155,0.33)" : fdir === -1 ? "rgba(255,5,131,0.33)" : "rgba(204,204,204,0.33)";
      s.plot0[i] = { time, value: filt, color };
      s.plot1[i] = { time, value: filt + r };
      s.plot2[i] = { time, value: filt - r };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        fills: [
          { plot1: "plot1", plot2: "plot0", options: { color: "rgba(0,179,107,0.08)" } },
          { plot1: "plot2", plot2: "plot0", options: { color: "rgba(184,0,93,0.08)" } }
        ],
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        // alertcondition(longCondition, "Buy Alert") / alertcondition(shortCondition, "Sell Alert")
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
var alertConditions = [
  { id: "alert0", title: "Buy Alert", message: "BUY" },
  { id: "alert1", title: "Sell Alert", message: "SELL" }
];
var VuManChuSwing = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  VuManChuSwing,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

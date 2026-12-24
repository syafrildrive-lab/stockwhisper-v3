import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/philakone-ema-swing.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  exponential: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close" },
  { id: "exponential", type: "bool", title: "Exponential MA", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "8", color: "#FF5252", lineWidth: 1 },
  { id: "plot1", title: "13", color: "#FF9800", lineWidth: 2 },
  { id: "plot2", title: "21", color: "#FFEB3B", lineWidth: 3 },
  { id: "plot3", title: "55", color: "#00E676", lineWidth: 4 }
];
var metadata = {
  title: "Philakone 55 EMA Swing Trading",
  shortTitle: "P55EMA",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.src);
  const ma = (len) => cfg.exponential ? taStep.ema(len) : new WindowSma(len);
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const mas = [ma(8), ma(13), ma(21), ma(55)];
      const s = {
        mas,
        lines: [[], [], [], []],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: mas,
        vars: { pm21: NaN, pm55: NaN },
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [...s.lines, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const x = value(b);
      const m8 = s.mas[0].step(x), m13 = s.mas[1].step(x), m21 = s.mas[2].step(x), m55 = s.mas[3].step(x);
      s.lines[0][i] = { time: b.time, value: m8 };
      s.lines[1][i] = { time: b.time, value: m13 };
      s.lines[2][i] = { time: b.time, value: m21 };
      s.lines[3][i] = { time: b.time, value: m55 };
      const pm21 = s.vars.pm21, pm55 = s.vars.pm55;
      s.vars.pm21 = m21;
      s.vars.pm55 = m55;
      const cross = m21 > m55 && pm21 <= pm55 || m21 < m55 && pm21 >= pm55;
      const buy = cross && m8 > m13 && m21 > m55;
      const sell = cross && m8 < m13 && m21 < m55;
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(b.time);
      if (sell)
        s.times[1].push(b.time);
      if (buy) {
        s.markers.push({ id: "shape0", time: b.time, position: "belowBar", shape: "triangleUp", color: "rgba(0,230,118,0.65)", text: "Buy", textColor: "rgba(0,230,118,0.65)", size: "normal" });
      }
      if (sell) {
        s.markers.push({ id: "shape1", time: b.time, position: "aboveBar", shape: "triangleDown", color: "rgba(255,82,82,0.65)", text: "Sell", textColor: "rgba(255,82,82,0.65)", size: "normal" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.lines[0].slice(), "plot1": s.lines[1].slice(), "plot2": s.lines[2].slice(), "plot3": s.lines[3].slice() },
        markers: s.markers.slice(),
        // alertcondition(buy_cond, 'Buy Condition') / alertcondition(sell_cond, 'Sell Condition')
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
  { id: "alert0", title: "Buy Condition", message: "Buy Condition Alert" },
  { id: "alert1", title: "Sell Condition", message: "Sell Condition Alert" }
];
var PhilakoneEMASwing = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  PhilakoneEMASwing,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSma,
  WindowVwma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fibonacci-moving-averages.ts
import { taStep, color } from "oakscriptjs";
var hasAlertFunction = true;
var LENGTHS = [5, 8, 13, 21, 34, 55, 89];
var ALERT_LENGTHS = [21, 34, 55, 89];
var COLORS = {
  5: color.orange,
  8: color.blue,
  13: color.green,
  21: "rgb(255, 0, 255)",
  34: color.purple,
  55: color.red,
  89: color.yellow
};
var defaultInputs = {
  maSource: "close",
  maType: "EMA",
  enable5: true,
  color5: COLORS[5],
  lineWidth5: 1,
  enable8: true,
  color8: COLORS[8],
  lineWidth8: 1,
  enable13: true,
  color13: COLORS[13],
  lineWidth13: 1,
  enable21: true,
  color21: COLORS[21],
  lineWidth21: 1,
  enable34: true,
  color34: COLORS[34],
  lineWidth34: 1,
  enable55: true,
  color55: COLORS[55],
  lineWidth55: 1,
  enable89: true,
  color89: COLORS[89],
  lineWidth89: 1,
  alert21: false,
  alert34: false,
  alert55: false,
  alert89: false
};
var inputConfig = [
  { id: "maSource", type: "source", title: "MA Source", defval: "close" },
  { id: "maType", type: "string", title: "MA Type", defval: "EMA", options: ["SMA", "EMA", "VWMA", "WMA", "HMA", "RMA"] },
  ...LENGTHS.flatMap((len) => [
    { id: `enable${len}`, type: "bool", title: `Show ${len} Period MA`, defval: true },
    { id: `color${len}`, type: "color", title: `${len} Period MA Color`, defval: COLORS[len] },
    { id: `lineWidth${len}`, type: "int", title: "Line Width", defval: 1 }
  ]),
  ...ALERT_LENGTHS.map((len) => ({ id: `alert${len}`, type: "bool", title: `Price Crossed MA ${len}`, defval: false, group: "Alerts Configuration" }))
];
var plotConfig = LENGTHS.map((len, k) => ({
  id: `plot${k}`,
  title: `${len} Period MA`,
  color: COLORS[len],
  lineWidth: 1
}));
var metadata = {
  title: "Fibonacci Moving Averages [UkutaLabs]",
  shortTitle: "Fibonacci Moving Averages [UkutaLabs]",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.maSource);
  const ma = (len) => {
    switch (cfg.maType) {
      case "EMA": {
        const m = taStep.ema(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "SMA": {
        const m = new WindowSma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      case "VWMA":
        return new WindowVwma(len);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "HMA": {
        const m = taStep.hma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
      default: {
        const m = taStep.rma(len);
        return { step: (v) => m.step(v), commit: () => m.commit() };
      }
    }
  };
  const hidden = String(color.new("#ffffff", 100));
  const colors = LENGTHS.map((len) => cfg[`enable${len}`] ? cfg[`color${len}`] : hidden);
  const alertOn = ALERT_LENGTHS.map((len) => cfg[`alert${len}`]);
  const alertIndex = ALERT_LENGTHS.map((len) => LENGTHS.indexOf(len));
  return {
    fullRunReason: () => isBarSource(cfg.maSource) ? null : "source of another study",
    init() {
      const mas = LENGTHS.map((len) => ma(len));
      const s = {
        mas,
        plots: LENGTHS.map(() => []),
        maOf: ALERT_LENGTHS.map(() => []),
        close: [],
        alertCalls: [],
        steps: mas,
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.alertCalls];
      s.series = [...s.plots, ...s.maOf, s.close];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = value(b);
      const vol = b.volume ?? NaN;
      for (let k = 0; k < LENGTHS.length; k++) {
        const m = s.mas[k].step(v, vol);
        s.plots[k][i] = { time: b.time, value: m, color: colors[k] };
      }
      const c = b.close;
      s.close[i] = c;
      const pc = i > 0 ? s.close[i - 1] : NaN;
      for (let k = 0; k < ALERT_LENGTHS.length; k++) {
        const m = s.plots[alertIndex[k]][i].value;
        s.maOf[k][i] = m;
        const pm = i > 0 ? s.maOf[k][i - 1] : NaN;
        const cross = c > m && pc <= pm || c < m && pc >= pm;
        if (alertOn[k] && cross) {
          s.alertCalls.push({ time: b.time, message: `Price has crossed ${ALERT_LENGTHS[k]} Period MA`, freq: "once_per_bar_close" });
        }
      }
    },
    result(s) {
      const plots = {};
      LENGTHS.forEach((_len, k) => {
        plots[`plot${k}`] = s.plots[k].slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        alertCalls: s.alertCalls.slice()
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
var FibonacciMovingAverages = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  FibonacciMovingAverages,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

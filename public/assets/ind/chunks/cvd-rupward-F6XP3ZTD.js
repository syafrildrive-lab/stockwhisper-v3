import {
  WindowSma,
  WindowVwma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cvd-rupward.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  showMovingAvg: true,
  maLengthA: 34,
  maTypeA: "HMA",
  maLengthB: 89,
  maTypeB: "WMA",
  maLengthC: 816,
  maTypeC: "SMA",
  colorPositive: color.green,
  colorNegative: color.red,
  colorA: "#09c1ff",
  colorB: color.yellow,
  colorC: "#b667ff",
  alertThreshold: 1e5
};
var MA_TYPES = ["SMA", "EMA", "WMA", "VWMA", "HMA"];
var inputConfig = [
  { id: "showMovingAvg", type: "bool", title: "Show Moving Average", defval: true },
  { id: "maLengthA", type: "int", title: "Moving Average Length_A", defval: 34, min: 1 },
  { id: "maTypeA", type: "string", title: "Moving Average Type A", defval: "HMA", options: MA_TYPES },
  { id: "maLengthB", type: "int", title: "Moving Average Length_B", defval: 89, min: 1 },
  { id: "maTypeB", type: "string", title: "Moving Average Type B", defval: "WMA", options: MA_TYPES },
  { id: "maLengthC", type: "int", title: "Moving Average Length_C", defval: 816, min: 1 },
  { id: "maTypeC", type: "string", title: "Moving Average Type C", defval: "SMA", options: MA_TYPES },
  { id: "colorPositive", type: "color", title: "Positive CVD Color", defval: color.green },
  { id: "colorNegative", type: "color", title: "Negative CVD Color", defval: color.red },
  { id: "colorA", type: "color", title: "Line A Col", defval: "#09c1ff" },
  { id: "colorB", type: "color", title: "Line B Col", defval: color.yellow },
  { id: "colorC", type: "color", title: "Line C Col", defval: "#b667ff" },
  { id: "alertThreshold", type: "int", title: "Alert Threshold", defval: 1e5 }
];
var plotConfig = [
  { id: "plot0", title: "CVD", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "MA A", color: "#09c1ff", lineWidth: 2 },
  { id: "plot2", title: "MA B", color: color.yellow, lineWidth: 1 },
  { id: "plot3", title: "MA C", color: "#b667ff", lineWidth: 2 }
];
var metadata = {
  title: "CVD (Cumulative Volume Delta)",
  shortTitle: "CVD",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const getMa = (type, len) => {
    switch (type) {
      case "SMA":
        return new WindowSma(len);
      case "EMA":
        return taStep.ema(len);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case "VWMA":
        return new WindowVwma(len);
      case "HMA":
        if (Math.floor(len / 2) < 1)
          throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
        return taStep.hma(len);
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  const bgPositive = String(color.new(cfg.colorPositive, 90));
  const bgNegative = String(color.new(cfg.colorNegative, 90));
  const colors = [cfg.colorA, cfg.colorB, cfg.colorC];
  return {
    init() {
      const mas = [getMa(cfg.maTypeA, cfg.maLengthA), getMa(cfg.maTypeB, cfg.maLengthB), getMa(cfg.maTypeC, cfg.maLengthC)];
      const s = {
        cum: taStep.cum(),
        mas,
        cvd: [],
        ma: [[], [], []],
        plots: [[], [], [], []],
        bgColors: [],
        flags: [[], [], [], [], []],
        times: [[], [], [], [], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.cum, ...mas];
      s.lists = s.times;
      s.series = [s.cvd, ...s.ma, ...s.plots, s.bgColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const volume = b.volume ?? NaN;
      const volumeDelta = volume * (gt(b.close, b.open) ? 1 : 0) - volume * (gt(b.open, b.close) ? 1 : 0);
      const cvd = s.cum.step(volumeDelta);
      s.cvd[i] = cvd;
      s.plots[0][i] = { time, value: cvd, color: ge(cvd, 0) ? cfg.colorPositive : cfg.colorNegative };
      for (let k = 0; k < 3; k++) {
        const m = s.mas[k].step(cvd, volume);
        s.ma[k][i] = m;
        s.plots[k + 1][i] = { time, value: cfg.showMovingAvg ? m : NaN, color: colors[k] };
      }
      s.bgColors[i] = { time, color: gt(cvd, 0) ? bgPositive : bgNegative };
      const pc = i > 0 ? s.cvd[i - 1] : NaN;
      const a = s.ma[0][i];
      const pa = i > 0 ? s.ma[0][i - 1] : NaN;
      const m2 = s.ma[1][i];
      const pb = i > 0 ? s.ma[1][i - 1] : NaN;
      const f = s.flags;
      f[0][i] = cvd > a && pc <= pa;
      f[1][i] = cvd < a && pc >= pa;
      f[2][i] = cvd > m2 && pc <= pb;
      f[3][i] = cvd < m2 && pc >= pb;
      f[4][i] = ge(Math.abs(volumeDelta), cfg.alertThreshold);
      for (let k = 0; k < 5; k++)
        if (f[k][i])
          s.times[k].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "CVD Long Signal Alert", message: "CVD Long Signal" },
  { id: "alert1", title: "CVD Short Signal Alert", message: "CVD Short Signal" },
  { id: "alert2", title: "CVD Cross Up MA B Alert", message: "MA Cross Up MA" },
  { id: "alert3", title: "CVD Cross Down MA B Alert", message: "CVD Cross Down MA" },
  { id: "alert4", title: "Volume Delta Alert", message: "Volume Delta exceeds threshold!" }
];
var CvdRupward = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  CvdRupward,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/time-based-alerts-for-trading-windows.ts
import { time, color } from "oakscriptjs";
var defaultInputs = {
  enableAlert1: true,
  enableAlert2: true,
  enableAlert3: true,
  enableAlert4: true,
  enableAlert5: true,
  enableAlert6: true,
  enableAlert7: true,
  enableAlert8: true,
  enableAlert9: true,
  enableAlert10: true,
  enableAlert11: true,
  enableAlert12: true,
  hour1: 15,
  minute1: 30,
  hour2: 16,
  minute2: 0,
  hour3: 17,
  minute3: 30,
  hour4: 18,
  minute4: 0,
  hour5: 19,
  minute5: 30,
  hour6: 20,
  minute6: 0,
  hour7: 21,
  minute7: 30,
  hour8: 22,
  minute8: 0,
  hour9: 23,
  minute9: 30,
  hour10: 0,
  minute10: 0,
  hour11: 1,
  minute11: 30,
  hour12: 2,
  minute12: 0,
  useCentralTime: false
};
var ALERTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
var inputConfig = [
  ...ALERTS.map((k) => ({ id: `enableAlert${k}`, type: "bool", title: `Enable Alert ${k}`, defval: true })),
  ...ALERTS.flatMap((k) => [
    {
      id: `hour${k}`,
      type: "int",
      title: `Alert Hour ${k} (Eastern Time)`,
      defval: defaultInputs[`hour${k}`],
      min: 0,
      max: 23
    },
    {
      id: `minute${k}`,
      type: "int",
      title: `Alert Minute ${k}`,
      defval: defaultInputs[`minute${k}`],
      min: 0,
      max: 59
    }
  ]),
  { id: "useCentralTime", type: "bool", title: "Use Central Time (Exchange)", defval: false }
];
var plotConfig = [];
var metadata = {
  title: "Time-based Alerts for Trading Windows",
  shortTitle: "Time-based Alerts for Trading Windows",
  overlay: true
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const timezone = cfg.useCentralTime ? "America/Chicago" : "America/New_York";
  const green = String(color.green);
  const red = String(color.red);
  const at = (k, h, m) => cfg[`enableAlert${k}`] && h === cfg[`hour${k}`] && m === cfg[`minute${k}`];
  return {
    init() {
      const s = {
        markers: [],
        flags: Array.from({ length: 14 }, () => []),
        times: Array.from({ length: 14 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = s.flags;
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ms = b.time * 1e3;
      const h = time.hour(ms, timezone);
      const m = time.minute(ms, timezone);
      const isAlertOdd = at(1, h, m) || at(3, h, m) || at(5, h, m) || at(7, h, m) || at(9, h, m) || at(11, h, m);
      const isAlertEven = at(2, h, m) || at(4, h, m) || at(6, h, m) || at(8, h, m) || at(10, h, m) || at(12, h, m);
      const flag = (k, f) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      };
      flag(0, isAlertOdd);
      flag(1, isAlertEven);
      for (const k of ALERTS)
        flag(k + 1, at(k, h, m));
      if (isAlertOdd) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: green, size: "small" });
      }
      if (isAlertEven) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: red, size: "small" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Odd Time-based Alert (Green)", message: "Odd time-based alert triggered! (Green)" },
  { id: "alert1", title: "Even Time-based Alert (Red)", message: "Even time-based alert triggered! (Red)" },
  ...ALERTS.map((k) => ({ id: `alert${k + 1}`, title: `Alert ${k}`, message: `Alert ${k} triggered!` }))
];
var TimeBasedAlertsForTradingWindows = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  TimeBasedAlertsForTradingWindows,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

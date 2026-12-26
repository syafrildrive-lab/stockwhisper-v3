import {
  WindowExtreme,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/kijun-sen-with-buy-sell-labels-alerts-ichimoku-simplified.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  basePeriods: 26
};
var inputConfig = [
  { id: "basePeriods", type: "int", title: "Base Periods", defval: 26 }
];
var plotConfig = [
  { id: "plot0", title: "Kijun-Sen", color: color.gray, lineWidth: 2 }
];
var metadata = {
  title: "Kijun-Sen with Alerts",
  shortTitle: "Kijun-Sen with Alerts",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const hh = new WindowExtreme(false, cfg.basePeriods);
      const ll = new WindowExtreme(true, cfg.basePeriods);
      const over = taStep.crossover();
      const under = taStep.crossunder();
      const s = {
        hh,
        ll,
        over,
        under,
        uptrend: [],
        downtrend: [],
        plot0: [],
        flags: [[], [], []],
        times: [[], [], []],
        markers: [],
        steps: [hh, ll, over, under],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [s.uptrend, s.downtrend, s.plot0, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const kijun = (s.hh.step(b.high) + s.ll.step(b.low)) / 2;
      const uptrend = gt(b.close, kijun);
      const downtrend = lt(b.close, kijun);
      s.uptrend[i] = uptrend;
      s.downtrend[i] = downtrend;
      const crossUp = s.over.step(b.close, kijun);
      const crossDown = s.under.step(b.close, kijun);
      const prevUp = i > 0 && s.uptrend[i - 1];
      const prevDown = i > 0 && s.downtrend[i - 1];
      const trendChange = uptrend && !prevUp || downtrend && !prevDown;
      if (crossUp || uptrend && !prevUp) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "labelUp",
          color: color.green,
          text: "B",
          textColor: color.white,
          size: "small"
        });
      }
      if (crossDown || downtrend && !prevDown) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "labelDown",
          color: color.red,
          text: "S",
          textColor: color.white,
          size: "small"
        });
      }
      s.plot0[i] = { time: t, value: kijun, color: uptrend ? color.green : downtrend ? color.red : color.gray };
      const flags = [trendChange, crossUp, crossDown];
      for (let k = 0; k < 3; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(t);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() },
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
  { id: "alert0", title: "Color Change Alert", message: "Kijun-Sen Color Change: Trend Changed!" },
  { id: "alert1", title: "Price Crosses Kijun Up", message: "Price crossed Kijun-Sen upwards!" },
  { id: "alert2", title: "Price Crosses Kijun Down", message: "Price crossed Kijun-Sen downwards!" }
];
var KijunSenWithAlerts = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  KijunSenWithAlerts,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

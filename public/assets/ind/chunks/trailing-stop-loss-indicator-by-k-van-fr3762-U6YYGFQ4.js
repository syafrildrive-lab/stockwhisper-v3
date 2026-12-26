import {
  chartTimeframe,
  higherTimeframeBars
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/trailing-stop-loss-indicator-by-k-van-fr3762.ts
import { timeframe, mapToChart } from "oakscriptjs";
var defaultInputs = {
  res: "D"
};
var inputConfig = [
  { id: "res", type: "timeframe", title: "Time Frame", defval: "D" }
];
var plotConfig = [
  { id: "plot0", title: "TSL", color: "#9C27B0", lineWidth: 2 }
];
var metadata = {
  title: "Trailing Stop Loss",
  shortTitle: "TSL",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function k1Of(bars) {
  const out = new Array(bars.length);
  let last = NaN;
  let beforeLast = NaN;
  for (let i = 0; i < bars.length; i++) {
    if (i > 0 && gt(bars[i].low, bars[i - 1].low)) {
      beforeLast = last;
      last = bars[i - 1].low;
    }
    out[i] = beforeLast;
  }
  return out;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  let other = false;
  return {
    key(bars, chart) {
      const chartTf = chartTimeframe(bars, chart);
      other = !(cfg.res.trim() === "" || chartTf === "" || timeframe.in_seconds(cfg.res) === timeframe.in_seconds(chartTf));
      return chartTf;
    },
    fullRunReason: () => other ? "another timeframe, calculated on the whole bar set" : null,
    init(bars, chart) {
      let pre = null;
      if (other) {
        const chartTf = chartTimeframe(bars, chart);
        if (timeframe.in_seconds(cfg.res) < timeframe.in_seconds(chartTf)) {
          throw new Error(`Trailing Stop Loss: the timeframe "${cfg.res}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
        }
        const { htf, group, latest } = higherTimeframeBars(bars, cfg.res, chart);
        pre = mapToChart(k1Of(htf), group, latest, false, false);
      }
      const s = { pre, plot0: [], steps: [], vars: { last: NaN, beforeLast: NaN }, lists: [], series: [] };
      s.series = [s.plot0];
      return s;
    },
    bar(s, i, bars) {
      let tsl;
      if (s.pre) {
        tsl = s.pre[i];
      } else {
        const v = s.vars;
        if (i > 0 && gt(bars[i].low, bars[i - 1].low)) {
          v.beforeLast = v.last;
          v.last = bars[i - 1].low;
        }
        tsl = v.beforeLast;
      }
      s.plot0[i] = { time: bars[i].time, value: tsl };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice() }
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var TrailingStopLossIndicatorByKVanFr3762 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TrailingStopLossIndicatorByKVanFr3762,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/intraday-vs-overnight-change-tracker.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  plotChoice: "Both Intraday and Overnight"
};
var inputConfig = [
  {
    id: "plotChoice",
    type: "string",
    title: "Synthetic Price Type",
    defval: "Both Intraday and Overnight",
    options: ["Both Intraday and Overnight", "Intraday", "Overnight"]
  }
];
var plotConfig = [
  { id: "plot0", title: "Intraday", color: color.orange, lineWidth: 2 },
  { id: "plot1", title: "Overnight", color: color.fuchsia, lineWidth: 2 }
];
var metadata = {
  title: "Intraday vs Overnight Change Tracker",
  shortTitle: "Intraday vs Overnight Change Tracker",
  overlay: false
};
function study(inputs) {
  const { plotChoice } = { ...defaultInputs, ...inputs };
  const showIntra = plotChoice === "Intraday" || plotChoice === "Both Intraday and Overnight";
  const showOver = plotChoice === "Overnight" || plotChoice === "Both Intraday and Overnight";
  return {
    init() {
      const s = {
        plot0: [],
        plot1: [],
        steps: [],
        vars: { intradayPrice: NaN, overnightPrice: NaN },
        lists: [],
        series: []
      };
      s.series = [s.plot0, s.plot1];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const intradayChange = b.close / b.open;
      const overnightChange = i > 0 ? b.open / bars[i - 1].close : NaN;
      if (i === 1) {
        v.intradayPrice = b.close;
        v.overnightPrice = b.close;
      } else {
        v.intradayPrice = v.intradayPrice * intradayChange;
        v.overnightPrice = v.overnightPrice * overnightChange;
      }
      const intra = showIntra ? v.intradayPrice : NaN;
      const over = showOver ? v.overnightPrice : NaN;
      s.plot0[i] = { time: b.time, value: Number.isFinite(intra) ? intra : NaN, color: color.orange };
      s.plot1[i] = { time: b.time, value: Number.isFinite(over) ? over : NaN, color: color.fuchsia };
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() }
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
var IntradayVsOvernightChangeTracker = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  IntradayVsOvernightChangeTracker,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

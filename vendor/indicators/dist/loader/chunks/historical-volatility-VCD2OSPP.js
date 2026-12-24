// src/standard/historical-volatility.ts
import { Series, ta, barInterval } from "oakscriptjs";
var defaultInputs = {
  length: 10
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "HV", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Historical Volatility",
  shortTitle: "HV",
  overlay: false
};
function calculate(bars, inputs = {}) {
  const { length } = { ...defaultInputs, ...inputs };
  const annual = 365;
  const per = barInterval(bars) <= 86400 ? 1 : 7;
  const logReturns = [NaN];
  for (let i = 1; i < bars.length; i++) {
    logReturns.push(Math.log(bars[i].close / bars[i - 1].close));
  }
  const logReturnsSeries = new Series(bars, (_, i) => logReturns[i]);
  const stdevValues = ta.stdev(logReturnsSeries, length);
  const stdevArr = stdevValues.toArray();
  const multiplier = 100 * Math.sqrt(annual / per);
  const hvData = stdevArr.map((value, i) => ({
    time: bars[i].time,
    value: value != null ? value * multiplier : NaN
  }));
  return {
    metadata: {
      title: metadata.title,
      shorttitle: metadata.shortTitle,
      overlay: metadata.overlay
    },
    plots: {
      "plot0": hvData
    }
  };
}
var HistoricalVolatility = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HistoricalVolatility,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

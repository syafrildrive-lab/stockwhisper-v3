// src/community/ladder-stdev.ts
import { taCore, callsite, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  stdevMode: "PRICE",
  stdevPriceSrc: "close",
  stdevLength: 20
};
var inputConfig = [
  {
    id: "stdevMode",
    type: "string",
    title: "StDev Mode",
    defval: "PRICE",
    options: ["PRICE", "RETURN"],
    tooltip: 'Use the "PRICE" as source for the standard deviation calculations. Or use "RETURN" to use the log returns of the price as source for the standard deviation.'
  },
  {
    id: "stdevPriceSrc",
    type: "source",
    title: "\u2003\u2003Price Src",
    defval: "close",
    tooltip: "The source to be used for the standard deviation calculation when PRICE mode is selected or for the log returns when RETURN mode is selected."
  },
  {
    id: "stdevLength",
    type: "int",
    title: "StDev Len",
    defval: 20,
    min: 1,
    tooltip: "The length to be used for the standard deviation calculation."
  }
];
var plotConfig = [
  { id: "plot0", title: "Positive StDev", color: color.teal, lineWidth: 1, style: "line" },
  { id: "plot1", title: "Negative StDev", color: color.red, lineWidth: 1, style: "line" }
];
var metadata = {
  title: "Ladder StDev",
  shortTitle: "LStDev",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const price = getSourceSeries(bars, cfg.stdevPriceSrc).toArray().map((v) => v ?? NaN);
  const isPrice = cfg.stdevMode === "PRICE";
  const stdevSrc = isPrice ? price : price.map((p, i) => i > 0 ? Math.log(p / price[i - 1]) : NaN);
  const up = bars.map((b) => gt(b.close, b.open));
  const down = up.map((u) => !u);
  const sd = (x) => taCore.stdev(x, cfg.stdevLength, false);
  const posSd = callsite.whenCalled(up, sd, stdevSrc);
  const negSd = callsite.whenCalled(down, sd, stdevSrc);
  const ladder = (called, s) => {
    const out = new Array(n);
    let v = NaN;
    for (let i = 0; i < n; i++) {
      if (called[i])
        v = isPrice ? s[i] : price[i] * (Math.exp(s[i]) - 1);
      out[i] = v;
    }
    return out;
  };
  const pos = ladder(up, posSd);
  const neg = ladder(down, negSd);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: fin(pos[i]) })),
      plot1: bars.map((b, i) => ({ time: b.time, value: fin(neg[i]) }))
    }
  };
}
var LadderStDev = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LadderStDev,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

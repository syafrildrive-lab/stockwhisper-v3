import {
  lowerTimeframe
} from "./chunk-A7RLO2VJ.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/up-down-volume.ts
var defaultInputs = {
  useCustomTimeframe: false,
  lowerTimeframe: "1"
};
var LOWER_TF_TOOLTIP = "The indicator scans lower timeframe data to approximate Up/Down volume.  By default, the timeframe is chosen automatically. These inputs override this with a custom timeframe. \n\nHigher timeframes provide more historical data, but the data will be less precise.";
var inputConfig = [
  { id: "useCustomTimeframe", type: "bool", title: "Use custom timeframe", defval: false, tooltip: LOWER_TF_TOOLTIP, display: "none" },
  { id: "lowerTimeframe", type: "timeframe", title: "Timeframe", defval: "1", active: "useCustomTimeframe" }
];
var plotConfig = [
  { id: "plot0", title: "Up Volume", color: "#4CAF5066", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Down Volume", color: "#F2364566", lineWidth: 1, style: "columns" }
];
var metadata = {
  title: "Up/Down Volume",
  shortTitle: "Up/Dn Vol",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
function study(inputs) {
  const { useCustomTimeframe, lowerTimeframe: customTimeframe } = { ...defaultInputs, ...inputs };
  return {
    // the chart timeframe is read from the bar spacing when the chart context has none
    key: (bars, chart) => chartTimeframe(bars, chart),
    init(bars, chart) {
      const { exact } = lowerTimeframe(bars, useCustomTimeframe, customTimeframe, chart);
      const s = {
        exact,
        up: [],
        down: [],
        markers: [],
        deltaValues: [],
        steps: [],
        vars: { isBuyVolume: true },
        lists: [],
        series: []
      };
      s.series = [s.up, s.down, s.markers, s.deltaValues];
      return s;
    },
    bar(s, i, bars) {
      let upVol;
      let downVol;
      if (s.exact) {
        const { open, close } = bars[i];
        const prevClose = i > 0 ? bars[i - 1].close : NaN;
        const v = s.vars;
        if (gt(close, open))
          v.isBuyVolume = true;
        else if (gt(open, close))
          v.isBuyVolume = false;
        else if (gt(close, prevClose))
          v.isBuyVolume = true;
        else if (gt(prevClose, close))
          v.isBuyVolume = false;
        const volume = bars[i].volume ?? 0;
        const pos = v.isBuyVolume ? volume : 0;
        const neg = v.isBuyVolume ? 0 : -volume;
        upVol = pos;
        downVol = -neg;
      } else {
        const vol = bars[i].volume ?? 0;
        const ref = i > 0 ? bars[i - 1].close : bars[i].open;
        const isUp = bars[i].close >= ref;
        upVol = isUp ? vol : 0;
        downVol = isUp ? 0 : vol;
      }
      const delta = upVol - downVol;
      s.up[i] = { time: bars[i].time, value: upVol };
      s.down[i] = { time: bars[i].time, value: -downVol };
      s.deltaValues[i] = { time: bars[i].time, value: delta };
      s.markers[i] = {
        time: bars[i].time,
        position: "atPriceMiddle",
        price: delta,
        shape: "circle",
        char: "\u2014",
        color: gt(delta, 0) ? "#4CAF50" : "#F23645",
        size: "tiny",
        id: "delta"
      };
    },
    result(s) {
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": s.up.slice(),
          "plot1": s.down.slice()
        },
        markers: s.markers.slice(),
        outputValues: { delta: s.deltaValues.slice() }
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
var outputs = [
  { kind: "plot", id: "plot0" },
  { kind: "plot", id: "plot1" },
  { kind: "char", id: "delta", title: "delta" }
];
var UpDownVolume = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  outputs
};
export {
  UpDownVolume,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  outputs,
  plotConfig
};

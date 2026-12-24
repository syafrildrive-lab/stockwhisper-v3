import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/standard/donchian.ts
var defaultInputs = {
  length: 20,
  offset: 0
};
var inputConfig = [
  { id: "length", type: "int", title: "length", defval: 20, min: 1 },
  { id: "offset", type: "int", title: "Offset", defval: 0 }
];
var plotConfig = [
  { id: "plot0", title: "Basis", color: "#FF6D00", lineWidth: 1 },
  { id: "plot1", title: "Upper", color: "#2962FF", lineWidth: 1 },
  { id: "plot2", title: "Lower", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Donchian Channels",
  shortTitle: "DC",
  overlay: true
};
function study(inputs) {
  const { length, offset } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const upper = new WindowExtreme(false, length);
      const lower = new WindowExtreme(true, length);
      const s = { upper, lower, basisData: [], upperData: [], lowerData: [], steps: [upper, lower], vars: {}, lists: [], series: [] };
      s.series = [s.basisData, s.upperData, s.lowerData];
      return s;
    },
    bar(s, i, bars) {
      const time = bars[i].time;
      const u = s.upper.step(bars[i].high);
      const l = s.lower.step(bars[i].low);
      const basis = (u + l) / 2;
      const shown = i + offset >= 0;
      s.basisData[i] = { time, value: shown ? basis ?? NaN : NaN };
      s.upperData[i] = { time, value: shown ? u ?? NaN : NaN };
      s.lowerData[i] = { time, value: shown ? l ?? NaN : NaN };
    },
    result(s, bars) {
      const n = bars.length;
      const plot = (data) => {
        const out = data.slice();
        for (let j = n - 1; j >= 0 && !(j + offset < n); j--)
          out[j] = { time: bars[j].time, value: NaN };
        return out;
      };
      const fills = [
        { plot1: "plot1", plot2: "plot2", options: { color: "#2196F3", transp: 95, title: "Background" } }
      ];
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay
        },
        plots: {
          "plot0": plot(s.basisData),
          "plot1": plot(s.upperData),
          "plot2": plot(s.lowerData)
        },
        fills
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
var DonchianChannels = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  DonchianChannels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

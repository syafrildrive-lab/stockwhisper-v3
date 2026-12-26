import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/transient-zones.ts
var defaultInputs = {
  hLeft: 10,
  hRight: 10,
  samplePeriod: 5e3,
  showPtz: true,
  showChannel: true
};
var inputConfig = [
  { id: "hLeft", type: "int", title: "H left", defval: 10, min: 1 },
  { id: "hRight", type: "int", title: "H right", defval: 10, min: 1 },
  { id: "samplePeriod", type: "int", title: "Sample bars for % TZ", defval: 5e3, min: 1 },
  { id: "showPtz", type: "bool", title: "Show PTZ", defval: true },
  { id: "showChannel", type: "bool", title: "Show channel", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Channel High", color: "#C0C0C0", lineWidth: 1 },
  { id: "plot1", title: "Channel Low", color: "#C0C0C0", lineWidth: 1 },
  { id: "plot2", title: "% Total TZ", color: "#000000", lineWidth: 1 },
  { id: "plot3", title: "% Total PTZ", color: "#000080", lineWidth: 1 },
  { id: "plot4", title: "% PTZ Resolved", color: "#808080", lineWidth: 1 }
];
var metadata = {
  title: "Transient Zones v1.1",
  shortTitle: "TZ",
  overlay: true
};
function study(inputs) {
  const { hLeft, hRight, samplePeriod, showPtz, showChannel } = { ...defaultInputs, ...inputs };
  const fullWindow = hLeft + hRight + 1;
  const pctTotalTz = (highTzCount, lowTzCount) => {
    const pctTzHigh = highTzCount / samplePeriod * 100;
    const pctTzLow = lowTzCount / samplePeriod * 100;
    return pctTzHigh + pctTzLow;
  };
  const pctResolved = (totalTz, totalPtz) => totalPtz > 0 ? (1 - totalTz / totalPtz) * 100 : NaN;
  return {
    init() {
      const s = {
        highPtzCum: [],
        lowPtzCum: [],
        channelHighPlot: [],
        channelLowPlot: [],
        pctTotalTzPlot: [],
        pctTotalPtzPlot: [],
        pctPtzResolvedPlot: [],
        markers: [],
        arrows: [],
        steps: [],
        vars: { highTzCount: 0, lowTzCount: 0, highPtzCount: 0, lowPtzCount: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.arrows];
      s.series = [
        s.highPtzCum,
        s.lowPtzCum,
        s.channelHighPlot,
        s.channelLowPlot,
        s.pctTotalTzPlot,
        s.pctTotalPtzPlot,
        s.pctPtzResolvedPlot
      ];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const time = bars[i].time;
      let hLeftLow = NaN;
      let hLeftHigh = NaN;
      let newLow = false;
      let newHigh = false;
      if (i >= hLeft) {
        let lo = Infinity;
        let hi = -Infinity;
        for (let j = 1; j <= hLeft; j++) {
          if (bars[i - j].low < lo)
            lo = bars[i - j].low;
          if (bars[i - j].high > hi)
            hi = bars[i - j].high;
        }
        hLeftLow = lo;
        hLeftHigh = hi;
        newLow = bars[i].low <= hLeftLow;
        newHigh = bars[i].high >= hLeftHigh;
      }
      s.channelHighPlot[i] = { time, value: showChannel && i >= hLeft ? hLeftLow : NaN };
      s.channelLowPlot[i] = { time, value: showChannel && i >= hLeft ? hLeftHigh : NaN };
      let centralIsHighest = false;
      let centralIsLowest = false;
      if (i >= fullWindow - 1) {
        let fullLow = Infinity;
        let fullHigh = -Infinity;
        for (let j = i - fullWindow + 1; j <= i; j++) {
          if (bars[j].low < fullLow)
            fullLow = bars[j].low;
          if (bars[j].high > fullHigh)
            fullHigh = bars[j].high;
        }
        const centralIdx = i - hRight;
        centralIsHighest = bars[centralIdx].high >= fullHigh;
        centralIsLowest = bars[centralIdx].low <= fullLow;
        const c = i - hRight - 1;
        if (c >= 0) {
          if (bars[c].high >= fullHigh)
            s.arrows.push({ time: bars[c].time, id: "arrow0", value: -1, color: "#EF5350" });
          if (bars[c].low <= fullLow)
            s.arrows.push({ time: bars[c].time, id: "arrow1", value: 1, color: "#4CAF50" });
        }
      }
      if (newHigh)
        v.highPtzCount++;
      if (newLow)
        v.lowPtzCount++;
      s.highPtzCum[i] = v.highPtzCount;
      s.lowPtzCum[i] = v.lowPtzCount;
      const pctPtzHigh = v.highPtzCount / samplePeriod * 100;
      const pctPtzLow = v.lowPtzCount / samplePeriod * 100;
      s.pctTotalPtzPlot[i] = { time, value: pctPtzHigh + pctPtzLow };
      const c0 = i - hRight;
      if (c0 >= 0) {
        if (centralIsHighest)
          v.highTzCount++;
        if (centralIsLowest)
          v.lowTzCount++;
        const ct = bars[c0].time;
        s.pctTotalTzPlot[c0] = { time: ct, value: pctTotalTz(v.highTzCount, v.lowTzCount) };
        s.pctPtzResolvedPlot[c0] = {
          time: ct,
          value: pctResolved(v.highTzCount + v.lowTzCount, s.highPtzCum[c0] + s.lowPtzCum[c0])
        };
      }
      if (showPtz && i >= hLeft) {
        if (newHigh)
          s.markers.push({ time, position: "aboveBar", shape: "triangleUp", color: "#4CAF50" });
        if (newLow)
          s.markers.push({ time, position: "belowBar", shape: "triangleDown", color: "#EF5350" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      const v = s.vars;
      const pctTotalTzPlot = s.pctTotalTzPlot.slice();
      const pctPtzResolvedPlot = s.pctPtzResolvedPlot.slice();
      for (let j = Math.max(0, n - hRight); j < n; j++) {
        const time = bars[j].time;
        pctTotalTzPlot[j] = { time, value: pctTotalTz(v.highTzCount, v.lowTzCount) };
        pctPtzResolvedPlot[j] = { time, value: pctResolved(v.highTzCount + v.lowTzCount, s.highPtzCum[j] + s.lowPtzCum[j]) };
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.channelHighPlot.slice(),
          "plot1": s.channelLowPlot.slice(),
          "plot2": pctTotalTzPlot,
          "plot3": s.pctTotalPtzPlot.slice(),
          "plot4": pctPtzResolvedPlot
        },
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: "rgba(192,192,192,0.08)" } }],
        markers: s.markers.slice(),
        arrows: s.arrows.slice()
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
var TransientZones = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TransientZones,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

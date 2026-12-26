import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/turtle-trade-channels.ts
var defaultInputs = {
  entryLength: 20,
  exitLength: 10
};
var inputConfig = [
  { id: "entryLength", type: "int", title: "Entry Length", defval: 20, min: 1 },
  { id: "exitLength", type: "int", title: "Exit Length", defval: 10, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "Entry High", color: "#0094FF", lineWidth: 1 },
  { id: "plot1", title: "Entry Low", color: "#0094FF", lineWidth: 1 },
  { id: "plot2", title: "Exit High", color: "#2962FF", lineWidth: 1 },
  { id: "plot3", title: "Exit Low", color: "#FF6D00", lineWidth: 1 },
  { id: "trendLine", title: "Trend Line", color: "#FF0000", lineWidth: 2 },
  { id: "exitLine", title: "Exit Line", color: "#2962FF", lineWidth: 1 }
];
var metadata = {
  title: "Turtle Trade Channels",
  shortTitle: "TTC",
  overlay: true
};
function study(inputs) {
  const { entryLength, exitLength } = { ...defaultInputs, ...inputs };
  const warmup = entryLength;
  return {
    init() {
      const s = {
        entryHigh: new WindowExtreme(false, entryLength),
        entryLow: new WindowExtreme(true, entryLength),
        exitHigh: new WindowExtreme(false, exitLength),
        exitLow: new WindowExtreme(true, exitLength),
        entryHighArr: [],
        entryLowArr: [],
        exitHighArr: [],
        exitLowArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        trendLine: [],
        exitLine: [],
        fillColors: [],
        markers: [],
        steps: [],
        vars: {
          lastHighBreak: -Infinity,
          lastLowBreak: -Infinity,
          lastBuyEntry: -Infinity,
          lastSellEntry: -Infinity,
          lastBuyExit: -Infinity,
          lastSellExit: -Infinity
        },
        lists: [],
        series: []
      };
      s.steps = [s.entryHigh, s.entryLow, s.exitHigh, s.exitLow];
      s.lists = [s.markers];
      s.series = [
        s.entryHighArr,
        s.entryLowArr,
        s.exitHighArr,
        s.exitLowArr,
        s.plot0,
        s.plot1,
        s.plot2,
        s.plot3,
        s.trendLine,
        s.exitLine,
        s.fillColors
      ];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const time = b.time;
      const entryHigh = s.entryHigh.step(b.high);
      const entryLow = s.entryLow.step(b.low);
      const exitHigh = s.exitHigh.step(b.high);
      const exitLow = s.exitLow.step(b.low);
      s.entryHighArr[i] = entryHigh;
      s.entryLowArr[i] = entryLow;
      s.exitHighArr[i] = exitHigh;
      s.exitLowArr[i] = exitLow;
      let k1 = NaN;
      let k2 = NaN;
      if (i >= warmup + 1) {
        const up1 = s.entryHighArr[i - 1];
        const down1 = s.entryLowArr[i - 1];
        if (b.high >= up1)
          v.lastHighBreak = i;
        if (b.low <= down1)
          v.lastLowBreak = i;
        const bsHigh = v.lastHighBreak >= 0 ? i - v.lastHighBreak : Infinity;
        const bsLow = v.lastLowBreak >= 0 ? i - v.lastLowBreak : Infinity;
        if (bsHigh <= bsLow) {
          k1 = entryLow;
          k2 = exitLow;
        } else {
          k1 = entryHigh;
          k2 = exitHigh;
        }
        const buySignal = b.high >= up1;
        const sellSignal = b.low <= down1;
        const buyExit = b.low <= s.exitLowArr[i - 1];
        const sellExit = b.high >= s.exitHighArr[i - 1];
        if (buySignal && v.lastBuyExit > v.lastBuyEntry) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#26A69A", text: "Long" });
          v.lastBuyEntry = i;
        }
        if (sellSignal && v.lastSellExit > v.lastSellEntry) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#EF5350", text: "Short" });
          v.lastSellEntry = i;
        }
        if (buyExit && v.lastBuyEntry > v.lastBuyExit) {
          s.markers.push({ time, position: "aboveBar", shape: "labelDown", color: "#2196F3", text: "Exit L" });
          v.lastBuyExit = i;
        }
        if (sellExit && v.lastSellEntry > v.lastSellExit) {
          s.markers.push({ time, position: "belowBar", shape: "labelUp", color: "#2196F3", text: "Exit S" });
          v.lastSellExit = i;
        }
      }
      if (i < warmup) {
        s.fillColors[i] = "rgba(0,0,0,0)";
      } else if (v.lastBuyEntry > v.lastSellEntry && v.lastBuyEntry > v.lastBuyExit) {
        s.fillColors[i] = "rgba(38,166,154,0.12)";
      } else if (v.lastSellEntry > v.lastBuyEntry && v.lastSellEntry > v.lastSellExit) {
        s.fillColors[i] = "rgba(239,83,80,0.12)";
      } else {
        s.fillColors[i] = "rgba(0,0,0,0)";
      }
      s.plot0[i] = { time, value: i < warmup || isNaN(entryHigh) ? NaN : entryHigh };
      s.plot1[i] = { time, value: i < warmup || isNaN(entryLow) ? NaN : entryLow };
      s.plot2[i] = { time, value: i < warmup || isNaN(exitHigh) ? NaN : exitHigh };
      s.plot3[i] = { time, value: i < warmup || isNaN(exitLow) ? NaN : exitLow };
      s.trendLine[i] = { time, value: isNaN(k1) ? NaN : k1 };
      s.exitLine[i] = { time, value: isNaN(k2) ? NaN : k2 };
    },
    result(s) {
      const fillColors = s.fillColors.slice();
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.plot0.slice(),
          "plot1": s.plot1.slice(),
          "plot2": s.plot2.slice(),
          "plot3": s.plot3.slice(),
          "trendLine": s.trendLine.slice(),
          "exitLine": s.exitLine.slice()
        },
        fills: [
          { plot1: "plot0", plot2: "plot2", options: { color: "rgba(38,166,154,0.12)" }, colors: fillColors },
          { plot1: "plot1", plot2: "plot3", options: { color: "rgba(239,83,80,0.12)" }, colors: fillColors }
        ],
        markers: s.markers.slice()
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
var TurtleTradeChannels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TurtleTradeChannels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

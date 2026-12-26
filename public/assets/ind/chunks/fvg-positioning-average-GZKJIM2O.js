import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/fvg-positioning-average.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lookback: 30,
  lookbackType: "Bar Count",
  atrMultiplier: 0.25
};
var inputConfig = [
  { id: "lookback", type: "int", title: "FVG Lookback", defval: 30, min: 1 },
  { id: "lookbackType", type: "string", title: "Lookback Type", defval: "Bar Count", options: ["Bar Count", "FVG Count"] },
  { id: "atrMultiplier", type: "float", title: "ATR Multiplier", defval: 0.25, min: 0, step: 0.25 }
];
var plotConfig = [
  { id: "plot0", title: "Bull Average", color: "#089981", lineWidth: 2 },
  { id: "plot1", title: "Bear Average", color: "#f23645", lineWidth: 2 },
  { id: "ul", title: "Plot", color: "transparent", lineWidth: 0, display: "none" },
  { id: "dl", title: "Plot", color: "transparent", lineWidth: 0, display: "none" }
];
var metadata = {
  title: "FVG Positioning Average",
  shortTitle: "FVG Pos Avg",
  overlay: true
};
function study(inputs) {
  const { lookback, lookbackType, atrMultiplier } = { ...defaultInputs, ...inputs };
  const invis = "#00000000";
  const greenFill = color.new_color("#089981", 50);
  const redFill = color.new_color("#f23645", 50);
  const gradient = () => ({ topValue: [], bottomValue: [], topColor: [], bottomColor: [] });
  return {
    init() {
      const s = {
        // ATR(200); Highest(5) and Lowest(5) for display visibility
        atr: taStep.atr(200),
        hst: new WindowExtreme(false, 5),
        lst: new WindowExtreme(true, 5),
        upSma: new WindowSma(10),
        downSma: new WindowSma(10),
        plot0: [],
        plot1: [],
        ul: [],
        dl: [],
        up: gradient(),
        down: gradient(),
        boxes: [],
        steps: [],
        vars: { cumSum: 0, upFvgs: [], downFvgs: [] },
        lists: [],
        series: []
      };
      s.steps = [s.atr, s.hst, s.lst, s.upSma, s.downSma];
      s.lists = [s.boxes];
      s.series = [s.plot0, s.plot1, s.ul, s.dl, ...Object.values(s.up), ...Object.values(s.down)];
      return s;
    },
    copyVars: (v) => ({ cumSum: v.cumSum, upFvgs: v.upFvgs.slice(), downFvgs: v.downFvgs.slice() }),
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const { upFvgs, downFvgs } = v;
      const atrV = s.atr.step(b.high, b.low, b.close);
      v.cumSum += b.high - b.low;
      const cumHl = v.cumSum / (i + 1);
      const atr = !isNaN(atrV) && atrV !== 0 ? atrV * atrMultiplier : cumHl * atrMultiplier;
      if (i >= 2) {
        const low0 = b.low;
        const high2 = bars[i - 2].high;
        const close1 = bars[i - 1].close;
        const high0 = b.high;
        const low2 = bars[i - 2].low;
        if (low0 > high2 && close1 > high2 && low0 - high2 > atr) {
          upFvgs.push({ barIdx: i, value: high2 });
          s.boxes.push({
            time1: bars[i - 2].time,
            price1: low0,
            time2: b.time,
            price2: high2,
            bgColor: "rgba(8,153,129,0.50)",
            borderColor: "rgba(8,153,129,0.50)"
          });
        }
        if (high0 < low2 && close1 < low2 && low2 - high0 > atr) {
          downFvgs.push({ barIdx: i, value: high0 });
          s.boxes.push({
            time1: bars[i - 2].time,
            price1: low2,
            time2: b.time,
            price2: high0,
            bgColor: "rgba(242,54,69,0.50)",
            borderColor: "rgba(242,54,69,0.50)"
          });
        }
      }
      if (lookbackType === "FVG Count") {
        while (upFvgs.length > lookback)
          upFvgs.shift();
        while (downFvgs.length > lookback)
          downFvgs.shift();
      } else {
        while (upFvgs.length > 0 && upFvgs[0].barIdx < i - lookback)
          upFvgs.shift();
        while (downFvgs.length > 0 && downFvgs[0].barIdx < i - lookback)
          downFvgs.shift();
      }
      let upAvg = NaN;
      if (upFvgs.length > 0) {
        let sum = 0;
        for (let j = 0; j < upFvgs.length; j++)
          sum += upFvgs[j].value;
        upAvg = sum / upFvgs.length;
      }
      let downAvg = NaN;
      if (downFvgs.length > 0) {
        let sum = 0;
        for (let j = 0; j < downFvgs.length; j++)
          sum += downFvgs[j].value;
        downAvg = sum / downFvgs.length;
      }
      const hst = s.hst.step(b.high);
      const lst = s.lst.step(b.low);
      const upVisible = !isNaN(upAvg) && hst >= upAvg;
      const downVisible = !isNaN(downAvg) && lst <= downAvg;
      s.plot0[i] = { time: b.time, value: upAvg, color: upVisible ? "#089981" : "transparent" };
      s.plot1[i] = { time: b.time, value: downAvg, color: downVisible ? "#f23645" : "transparent" };
      const cMidH = Math.max((b.open + b.close) / 2, upAvg);
      const cMidL = Math.min((b.open + b.close) / 2, downAvg);
      const upSma = s.upSma.step(upAvg);
      const downSma = s.downSma.step(downAvg);
      s.ul[i] = { time: b.time, value: cMidH };
      s.dl[i] = { time: b.time, value: cMidL };
      s.up.topValue[i] = cMidH;
      s.up.bottomValue[i] = Math.min(upSma, upAvg);
      s.up.topColor[i] = invis;
      s.up.bottomColor[i] = cMidH <= upAvg ? invis : greenFill;
      s.down.topValue[i] = Math.max(downSma, downAvg);
      s.down.bottomValue[i] = cMidL;
      s.down.topColor[i] = cMidL >= downAvg ? invis : redFill;
      s.down.bottomColor[i] = invis;
    },
    result(s) {
      const g = (x) => ({
        topValue: x.topValue.slice(),
        bottomValue: x.bottomValue.slice(),
        topColor: x.topColor.slice(),
        bottomColor: x.bottomColor.slice()
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          "plot0": s.plot0.slice(),
          "plot1": s.plot1.slice(),
          "ul": s.ul.slice(),
          "dl": s.dl.slice()
        },
        fills: [
          { plot1: "plot0", plot2: "ul", gradient: g(s.up) },
          { plot1: "plot1", plot2: "dl", gradient: g(s.down) }
        ],
        boxes: s.boxes.slice()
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
var FvgPositioningAverage = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  FvgPositioningAverage,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

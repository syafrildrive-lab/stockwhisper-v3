import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/market-shift-levels.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  length: 55,
  labelData: "Volume"
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 55, min: 1 },
  { id: "labelData", type: "string", title: "Label Data", defval: "Volume", options: ["Volume", "Price"] }
];
var plotConfig = [
  { id: "plot0", title: "Market Shift Level", color: "#787B86", lineWidth: 2 }
];
var metadata = {
  title: "Market Shift Levels",
  shortTitle: "MSL",
  overlay: true
};
function study(inputs) {
  const { length, labelData } = { ...defaultInputs, ...inputs };
  const useLblVol = labelData === "Volume";
  const warmup = length + 5;
  return {
    init(_bars, chart) {
      const hma = taStep.hma(length);
      const fgColor = chart?.foregroundColor !== void 0 ? foregroundColorOf(chart) : void 0;
      const s = {
        hma,
        fgColor,
        hmaArr: [],
        levelArr: [],
        shiftPlot: [],
        barColors: [],
        candles: [],
        labels: [],
        steps: [hma],
        vars: { level: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.candles, s.labels];
      s.series = [s.hmaArr, s.levelArr, s.shiftPlot];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const hmaArr = s.hmaArr;
      hmaArr[i] = s.hma.step(bars[i].close);
      if (i < warmup || hmaArr[i] == null) {
        s.levelArr[i] = NaN;
      } else {
        const hma1 = hmaArr[i];
        const hma2 = i >= 5 ? hmaArr[i - 5] ?? NaN : NaN;
        if (!isNaN(hma2)) {
          const prevHma1 = hmaArr[i - 1] ?? NaN;
          const prevHma2 = i >= 6 ? hmaArr[i - 6] ?? NaN : NaN;
          if (!isNaN(prevHma1) && !isNaN(prevHma2)) {
            if (prevHma1 <= prevHma2 && hma1 > hma2) {
              v.level = bars[i].low;
            }
            if (prevHma1 >= prevHma2 && hma1 < hma2) {
              v.level = bars[i].high;
            }
          }
        }
        s.levelArr[i] = v.level;
      }
      const lvl = s.levelArr[i];
      const prevLvl = i > 0 ? s.levelArr[i - 1] : NaN;
      const pointColor = s.fgColor !== void 0 ? { color: i % 2 === 0 ? "transparent" : s.fgColor } : {};
      if (isNaN(lvl) || lvl !== prevLvl) {
        s.shiftPlot[i] = { time: bars[i].time, value: NaN, ...pointColor };
      } else {
        s.shiftPlot[i] = { time: bars[i].time, value: lvl, ...pointColor };
      }
      if (isNaN(lvl))
        return;
      if (i >= warmup) {
        const color = bars[i].close < lvl ? "#E12B2B" : "#24D580";
        s.barColors.push({ time: bars[i].time, color });
        s.candles.push({
          time: bars[i].time,
          open: bars[i].open,
          high: bars[i].high,
          low: bars[i].low,
          close: bars[i].close,
          color,
          borderColor: color,
          wickColor: color
        });
      }
      if (i < 2)
        return;
      const volSum = (bars[i].volume ?? 0) + (i >= 1 ? bars[i - 1].volume ?? 0 : 0) + (i >= 2 ? bars[i - 2].volume ?? 0 : 0);
      if (bars[i - 2].high < lvl && bars[i].high < lvl && bars[i - 1].high > lvl) {
        const labelText = useLblVol ? formatVolume(volSum) + "\n\u2B19" : bars[i - 1].high.toFixed(2) + "\n\u2B19";
        s.labels.push({
          time: bars[i - 1].time,
          price: bars[i - 1].high,
          text: labelText,
          textColor: "#FF0000",
          color: "transparent",
          style: "label_down"
        });
      }
      if (bars[i - 2].low > lvl && bars[i - 1].low < lvl && bars[i].low > lvl) {
        const labelText = "\u2B18\n" + (useLblVol ? formatVolume(volSum) : bars[i - 1].high.toFixed(2));
        s.labels.push({
          time: bars[i - 1].time,
          price: bars[i - 1].low,
          text: labelText,
          textColor: "#00FF00",
          color: "transparent",
          style: "label_up"
        });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.shiftPlot.slice() },
        barColors: s.barColors.slice(),
        plotCandles: { candle0: s.candles.slice() },
        labels: s.labels.slice()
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
function formatVolume(v) {
  if (v >= 1e6)
    return (v / 1e6).toFixed(2) + "M";
  if (v >= 1e3)
    return (v / 1e3).toFixed(1) + "K";
  return v.toFixed(0);
}
var MarketShiftLevels = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MarketShiftLevels,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

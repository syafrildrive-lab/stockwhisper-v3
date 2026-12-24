import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/cm-sling-shot.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  emaFast: 38,
  emaSlow: 62,
  showLetters: false
};
var inputConfig = [
  { id: "emaFast", type: "int", title: "Fast EMA Length", defval: 38, min: 1 },
  { id: "emaSlow", type: "int", title: "Slow EMA Length", defval: 62, min: 1 },
  { id: "showLetters", type: "bool", title: "Show Letters", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "EMA Fast", color: "#00FF00", lineWidth: 2 },
  { id: "plot1", title: "EMA Slow", color: "#00FF00", lineWidth: 4 }
];
var metadata = {
  title: "CM Sling Shot System",
  shortTitle: "CMSlShot",
  overlay: true
};
var getColor = (fast, slow) => fast > slow ? "#00FF00" : fast < slow ? "#FF0000" : "#FFFF00";
function study(inputs) {
  const { emaFast, emaSlow, showLetters } = { ...defaultInputs, ...inputs };
  const warmup = emaSlow;
  return {
    init() {
      const fastEma = taStep.ema(emaFast);
      const slowEma = taStep.ema(emaSlow);
      const s = {
        fastEma,
        slowEma,
        fastPlot: [],
        slowPlot: [],
        fillColors: [],
        barColors: [],
        markers: [],
        arrows: [],
        steps: [fastEma, slowEma],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.barColors, s.markers, s.arrows];
      s.series = [s.fastPlot, s.slowPlot, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const { barColors, markers, arrows } = s;
      const b = bars[i];
      const time = b.time;
      const fv = s.fastEma.step(b.close);
      const sv = s.slowEma.step(b.close);
      if (i < warmup || fv == null)
        s.fastPlot[i] = { time: b.time, value: NaN };
      else
        s.fastPlot[i] = { time: b.time, value: fv, color: getColor(fv, sv ?? 0) };
      if (i < warmup || sv == null)
        s.slowPlot[i] = { time: b.time, value: NaN };
      else
        s.slowPlot[i] = { time: b.time, value: sv, color: getColor(fv ?? 0, sv) };
      s.fillColors[i] = i < warmup ? "transparent" : "#C0C0C080";
      const close = b.close;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const fast = fv ?? NaN;
      const slow = sv ?? NaN;
      const pullbackUp = fast > slow && close < fast;
      const pullbackDn = fast < slow && close > fast;
      const entryUp = fast > slow && prevClose < fast && close > fast;
      const entryDn = fast < slow && prevClose > fast && close < fast;
      if (entryUp || entryDn) {
        barColors.push({ time, color: "#00FFFF", id: "barcolor1" });
      } else if (pullbackUp || pullbackDn) {
        barColors.push({ time, color: "#FFFF00", id: "barcolor0" });
      }
      if (fast >= slow) {
        markers.push({ time, position: "belowBar", shape: "triangleUp", color: "#00FF00", text: "", id: "shape0" });
      }
      if (fast < slow) {
        markers.push({ time, position: "aboveBar", shape: "triangleDown", color: "#FF0000", text: "", id: "shape1" });
      }
      const tr = i > 0 ? Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close), Math.abs(b.low - bars[i - 1].close)) : NaN;
      if (entryUp) {
        arrows.push({ time, id: "arrow0", value: 1, color: "#00FF00" });
        if (showLetters && !isNaN(tr)) {
          markers.push({
            time,
            position: "atPriceMiddle",
            price: b.low - tr,
            shape: "circle",
            color: "transparent",
            text: "B",
            textColor: "#00FF00",
            id: "char2"
          });
        }
      }
      if (entryDn) {
        arrows.push({ time, id: "arrow1", value: -1, color: "#FF0000" });
        if (showLetters && !isNaN(tr)) {
          markers.push({
            time,
            position: "atPriceMiddle",
            price: b.high + tr,
            shape: "circle",
            color: "transparent",
            text: "S",
            textColor: "#FF0000",
            id: "char3"
          });
        }
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.fastPlot.slice(), "plot1": s.slowPlot.slice() },
        fills: [{ plot1: "plot0", plot2: "plot1", colors: s.fillColors.slice() }],
        barColors: s.barColors.slice(),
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
var CMSlingShot = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  CMSlingShot,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

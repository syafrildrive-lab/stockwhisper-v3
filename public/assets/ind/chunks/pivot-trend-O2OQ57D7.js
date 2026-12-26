import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pivot-trend.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  leftBars: 10,
  rightBars: 10,
  offset: 2
};
var inputConfig = [
  { id: "leftBars", type: "int", title: "Left Bars", defval: 10 },
  { id: "rightBars", type: "int", title: "Right Bars", defval: 10 },
  { id: "offset", type: "float", title: "Offset", defval: 2, step: 0.01 }
];
var plotConfig = [
  { id: "plot0", title: "Up Trend", color: color.red, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Down Trend", color: color.blue, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Trend", color: "transparent", lineWidth: 1 },
  { id: "plot3", title: "hl2", color: "transparent", lineWidth: 1 }
];
var metadata = {
  title: "Pivot Trend [ChartPrime]",
  shortTitle: "Pivot Trend",
  overlay: true
};
function study(inputs) {
  const { leftBars, rightBars, offset } = { ...defaultInputs, ...inputs };
  return {
    init() {
      const atr = taStep.atr(200);
      const ph = new PivotStep(leftBars, rightBars, true);
      const pl = new PivotStep(leftBars, rightBars, false);
      const s = {
        atr,
        ph,
        pl,
        trend: [],
        trendLine: [],
        hl2: [],
        up: [],
        down: [],
        plot2: [],
        plot3: [],
        topColor: [],
        bottomColor: [],
        markers: [],
        // var float phy: last pivot high (upperBand); var float ply: last pivot low (lowerBand)
        steps: [atr, ph, pl],
        vars: { phy: NaN, ply: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.trend, s.trendLine, s.hl2, s.up, s.down, s.plot2, s.plot3, s.topColor, s.bottomColor];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const atr = s.atr.step(b.high, b.low, b.close);
      const ph = s.ph.step(i, b.high + atr * offset);
      const pl = s.pl.step(i, b.low - atr * offset);
      const prevUpper = isNaN(v.phy) ? 0 : v.phy;
      if (!isNaN(ph) && ph !== 0)
        v.phy = ph;
      if (!isNaN(pl) && pl !== 0)
        v.ply = pl;
      const prevTrend = i > 0 ? s.trendLine[i - 1] : NaN;
      const close = b.close;
      const tr = !isNaN(prevTrend) && prevTrend === prevUpper ? close > v.phy ? 1 : -1 : close < v.ply ? -1 : 1;
      s.trend[i] = tr;
      const trendLine = tr === 1 ? v.ply : v.phy;
      s.trendLine[i] = trendLine;
      const col = tr === 1 ? color.blue : color.red;
      const hl2 = (b.high + b.low) / 2;
      s.hl2[i] = hl2;
      const t = b.time;
      s.up[i] = { time: t, value: tr < 0 ? trendLine : NaN, color: col };
      s.down[i] = { time: t, value: tr < 0 ? NaN : trendLine, color: col };
      if (i > 0 && !isNaN(trendLine)) {
        const prev = s.trend[i - 1];
        if (tr > 0 && prev <= 0) {
          s.markers.push({
            time: t,
            position: "atPriceMiddle",
            price: trendLine,
            shape: "circle",
            color: "transparent",
            text: "\u{1F151}",
            textColor: color.blue,
            size: "small"
          });
        } else if (tr < 0 && prev >= 0) {
          s.markers.push({
            time: t,
            position: "atPriceMiddle",
            price: trendLine,
            shape: "circle",
            color: "transparent",
            text: "\u{1F162}",
            textColor: color.red,
            size: "small"
          });
        }
      }
      s.plot2[i] = { time: t, value: trendLine };
      s.plot3[i] = { time: t, value: hl2 };
      s.topColor[i] = String(color.new(col, 85));
      s.bottomColor[i] = String(color.new(col, 99));
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.up.slice(), plot1: s.down.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        fills: [{
          plot1: "plot2",
          plot2: "plot3",
          gradient: { topValue: s.trendLine.slice(), bottomValue: s.hl2.slice(), topColor: s.topColor.slice(), bottomColor: s.bottomColor.slice() }
        }],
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
var PivotTrend = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PivotTrend,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

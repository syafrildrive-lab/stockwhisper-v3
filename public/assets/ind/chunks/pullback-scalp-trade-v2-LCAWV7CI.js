import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pullback-scalp-trade-v2.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  atrPeriod: 10,
  factor: 1
};
var inputConfig = [
  { id: "atrPeriod", type: "int", title: "ATR Length", defval: 10, min: 1 },
  { id: "factor", type: "float", title: "Factor", defval: 1, min: 0.1, step: 0.1 }
];
var MA50_COLOR = String(color.new(color.red, 50));
var MA200_COLOR = String(color.new(color.green, 50));
var UP_COLOR = String(color.new(color.lime, 70));
var DOWN_COLOR = String(color.new(color.orange, 70));
var plotConfig = [
  { id: "plot0", title: "Medium Trend MA", color: MA50_COLOR, lineWidth: 1 },
  { id: "plot1", title: "Long Trend MA", color: MA200_COLOR, lineWidth: 1 },
  { id: "plot2", title: "upTrend2", color: UP_COLOR, lineWidth: 1, style: "linebr" },
  { id: "plot3", title: "downTrend2", color: DOWN_COLOR, lineWidth: 1, style: "linebr" }
];
var metadata = {
  title: "Pullback Scalp Trade V2",
  shortTitle: "Pullback Scalp Trade V2",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const { atrPeriod, factor } = { ...defaultInputs, ...inputs };
  const trendUp = String(color.new(color.green, 90));
  const trendDown = String(color.new(color.red, 90));
  return {
    init() {
      const ma50 = new WindowSma(50);
      const ma200 = new WindowSma(200);
      const st = taStep.supertrend(factor, atrPeriod);
      const s = {
        ma50,
        ma200,
        st,
        dir: [],
        plots: [[], [], [], []],
        fillColors: [],
        markers: [],
        steps: [ma50, ma200, st],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.dir, ...s.plots, s.fillColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const ma50 = s.ma50.step(b.close);
      const ma200 = s.ma200.step(b.close);
      const [st, dir] = s.st.step(b.high, b.low, b.close);
      s.dir[i] = dir;
      s.fillColors[i] = gt(b.close, ma200) ? trendUp : trendDown;
      s.plots[0][i] = { time: b.time, value: ma50, color: MA50_COLOR };
      s.plots[1][i] = { time: b.time, value: ma200, color: MA200_COLOR };
      const st2 = i === 0 ? NaN : st;
      s.plots[2][i] = { time: b.time, value: lt(dir, 0) ? st2 : NaN, color: UP_COLOR };
      s.plots[3][i] = { time: b.time, value: lt(dir, 0) ? NaN : st2, color: DOWN_COLOR };
      const prevDir = i > 0 ? s.dir[i - 1] : NaN;
      const buySignal = lt(dir, 0) && gt(prevDir, 0) && gt(b.close, ma200);
      const sellSignal = gt(dir, 0) && lt(prevDir, 0) && lt(b.close, ma200);
      if (buySignal) {
        s.markers.push({
          time: b.time,
          position: "belowBar",
          shape: "triangleUp",
          color: color.lime,
          size: "tiny",
          text: "Buy",
          textColor: color.lime
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: b.time,
          position: "aboveBar",
          shape: "triangleDown",
          color: color.orange,
          size: "tiny",
          text: "Sell",
          textColor: color.orange
        });
      }
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        // fill(ma50Plot, ma200Plot, color = color.new(trendColor, 90), title = "Trend Zone")
        fills: [{ plot1: "plot0", plot2: "plot1", options: { title: "Trend Zone" }, colors: s.fillColors.slice() }],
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
var PullbackScalpTradeV2 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  PullbackScalpTradeV2,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

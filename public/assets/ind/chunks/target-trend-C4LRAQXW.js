import {
  backgroundColorOf,
  foregroundColorOf,
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/target-trend.ts
import { ta, str, math, color, Series } from "oakscriptjs";
var defaultInputs = {
  length: 10,
  target: 0
};
var inputConfig = [
  { id: "length", type: "int", title: "Trend Length", defval: 10 },
  { id: "target", type: "int", title: "Set Targets", defval: 0 }
];
var UP_COLOR = "#06B690";
var DN_COLOR = String(color.rgb(182, 112, 6));
var PLOT_COLOR_DEFAULT = String(color.new(foregroundColorOf(), 80));
var plotConfig = [
  { id: "plot0", title: "Trailing Stop Up", color: PLOT_COLOR_DEFAULT, lineWidth: 1, style: "linebr" },
  { id: "plot1", title: "Trailing Stop Down", color: PLOT_COLOR_DEFAULT, lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "HL2", color: "#2962FF", lineWidth: 1, display: "none" }
];
var metadata = {
  title: "Target Trend [BigBeluga]",
  shortTitle: "Target Trend [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const CHART_FG = foregroundColorOf(chart);
  const CHART_BG = backgroundColorOf(chart);
  const PLOT_COLOR = String(color.new(CHART_FG, 80));
  const FILL_COLOR = String(color.new(CHART_FG, 90));
  const lastConfirmed = lastBarConfirmedOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const closeSeries = new Series(bars, (b) => b.close);
  const atrSeries = ta.sma(ta.atr(bars, 200), 200);
  const atrValue = A(atrSeries).map((v) => v * 0.8);
  const smaHighArr = A(ta.sma(new Series(bars, (b) => b.high), cfg.length)).map((v, i) => v + atrValue[i]);
  const smaLowArr = A(ta.sma(new Series(bars, (b) => b.low), cfg.length)).map((v, i) => v - atrValue[i]);
  const crossUp = ta.crossover(closeSeries, Series.fromArray(bars, smaHighArr)).toArray();
  const crossDown = ta.crossunder(closeSeries, Series.fromArray(bars, smaLowArr)).toArray();
  const up20 = String(color.new(UP_COLOR, 80));
  const dn20 = String(color.new(DN_COLOR, 80));
  const price = (v) => str.tostring(math.round(v, 2));
  let trend = null;
  let countUp = 0;
  let countDown = 0;
  const targetsUp = { lines: [], labels: [] };
  const targetsDown = { lines: [], labels: [] };
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const trendValue = new Array(n);
  const hl2Arr = new Array(n);
  const candles = [];
  const markers = [];
  const drawTargets = (i, targets, signal1, signal2, direction) => {
    const { high, low, close } = bars[i];
    const base = direction ? smaLowArr[i] : smaHighArr[i];
    const atrMultiplier = atrValue[i] * (direction ? 1 : -1);
    const count = direction ? countUp : countDown;
    if (signal1) {
      const len1 = atrMultiplier * (5 + cfg.target);
      const len2 = atrMultiplier * (10 + cfg.target * 2);
      const len3 = atrMultiplier * (15 + cfg.target * 3);
      const ys = [base, close, close + len1, close + len2, close + len3];
      targets.lines = ys.map((y) => ({ x1: i, x2: i + 20, y, color: CHART_FG, dashed: false }));
      const texts = [price(base), price(close), "\uFF11 - " + price(ys[2]), "\uFF12 - " + price(ys[3]), "\uFF13 - " + price(ys[4])];
      targets.labels = ys.map((y, k) => ({ x: i + 20, y, text: texts[k], textColor: CHART_BG }));
    }
    if (signal2) {
      targets.lines = [];
      targets.labels = [];
    }
    for (let k = 0; k < targets.lines.length; k++) {
      const ln = targets.lines[k];
      const first = targets.lines[0];
      const firstLabel = targets.labels[0];
      const entryLine = targets.lines[1];
      const entryLabel = targets.labels[1];
      if (ge(high, ln.y) && le(low, ln.y) && count > 1) {
        targets.labels[k].text = "   \u2714   ";
        targets.labels[k].textColor = "#16AC09";
        ln.dashed = true;
        ln.color = PLOT_COLOR;
      }
      if (ge(high, first.y) && le(low, first.y) && count > 1)
        firstLabel.text = "  \u2716  ";
      if (direction ? trend : !trend) {
        firstLabel.textColor = "#DB1E1E";
        ln.x2 = i + 20;
        first.color = "#DB1E1E";
        targets.labels[k].x = i + 20;
        entryLine.dashed = false;
        entryLine.color = UP_COLOR;
        entryLabel.text = "\u25C9 " + price(entryLine.y);
        entryLabel.textColor = "#1D80DD";
      }
    }
  };
  for (let i = 0; i < n; i++) {
    const { open, high, low, close, time } = bars[i];
    const trendPrev = trend;
    const confirmed = i < n - 1 || lastConfirmed;
    if (crossUp[i] && confirmed)
      trend = true;
    if (crossDown[i] && confirmed)
      trend = false;
    const value = trend ? smaLowArr[i] : smaHighArr[i];
    trendValue[i] = value;
    hl2Arr[i] = (high + low) / 2;
    const trendColor = trend ? UP_COLOR : DN_COLOR;
    const changed = trendPrev !== null && trend !== trendPrev;
    const signalUp = changed && !trendPrev;
    const signalDown = changed && trendPrev === true;
    if (trend) {
      countDown = 0;
      countUp += 1;
    } else {
      countDown += 1;
      countUp = 0;
    }
    drawTargets(i, targetsDown, signalDown, signalUp, false);
    drawTargets(i, targetsUp, signalUp, signalDown, true);
    candles.push({ time, open, high, low, close, color: trendColor, wickColor: trendColor, borderColor: trendColor });
    plot0.push({ time, value: trend ? value : NaN, color: PLOT_COLOR });
    plot1.push({ time, value: !trend ? value : NaN, color: PLOT_COLOR });
    plot2.push({ time, value: hl2Arr[i] });
    const sigUp = signalUp ? low - atrValue[i] * 2 : NaN;
    const sigDn = signalDown ? high + atrValue[i] * 2 : NaN;
    if (!Number.isNaN(sigUp)) {
      markers.push({ time, position: "atPriceMiddle", price: sigUp, shape: "triangleUp", color: UP_COLOR, size: "tiny", id: "shape0" });
      markers.push({ time, position: "atPriceMiddle", price: sigUp, shape: "triangleUp", color: up20, size: "small", id: "shape1" });
    }
    if (!Number.isNaN(sigDn)) {
      markers.push({ time, position: "atPriceMiddle", price: sigDn, shape: "triangleDown", color: DN_COLOR, size: "tiny", id: "shape2" });
      markers.push({ time, position: "atPriceMiddle", price: sigDn, shape: "triangleDown", color: dn20, size: "small", id: "shape3" });
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lines = [];
  const labels = [];
  const linefills = [];
  for (const targets of [targetsDown, targetsUp]) {
    const out = targets.lines.map((l) => ({
      time1: T(l.x1),
      price1: l.y,
      time2: T(l.x2),
      price2: l.y,
      color: l.color,
      ...l.dashed ? { style: "dashed" } : {}
    }));
    lines.push(...out);
    for (const l of targets.labels) {
      labels.push({ time: T(l.x), price: l.y, text: l.text, style: "label_left", color: CHART_FG, textColor: l.textColor });
    }
    if (out.length) {
      linefills.push({ line1: out[0], line2: out[1], color: String(color.new(DN_COLOR, 95)) });
      linefills.push({ line1: out[1], line2: out[4], color: String(color.new(UP_COLOR, 95)) });
    }
  }
  const gradient = () => ({
    topValue: trendValue,
    bottomValue: hl2Arr,
    topColor: new Array(n).fill(FILL_COLOR),
    bottomColor: new Array(n).fill(null)
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills: [
      { plot1: "plot0", plot2: "plot2", gradient: gradient() },
      { plot1: "plot1", plot2: "plot2", gradient: gradient() }
    ],
    markers,
    plotCandles: { candles },
    lines,
    labels,
    linefills
  };
}
var TargetTrend = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TargetTrend,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

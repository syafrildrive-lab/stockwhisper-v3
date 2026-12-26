import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  WindowStdev,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidation-reversal-signals.ts
import { taStep, color, math, timeframe } from "oakscriptjs";
var defaultInputs = {
  lowerTF: "15",
  length: 200,
  zThresh: 3,
  timeoutBars: 50,
  green: "#00ffbb",
  red: "#ff1100"
};
var inputConfig = [
  {
    id: "lowerTF",
    type: "timeframe",
    title: "Lower Timeframe",
    defval: "15",
    group: "Data",
    tooltip: "Lower timeframe used by the up/down volume request."
  },
  {
    id: "length",
    type: "int",
    title: "Z Score Length",
    defval: 200,
    min: 1,
    group: "Z-Score",
    tooltip: "Lookback length for mean and standard deviation when computing z-scores of up/down volume."
  },
  {
    id: "zThresh",
    type: "float",
    title: "Z-Score Threshold",
    defval: 3,
    min: 0,
    step: 0.1,
    group: "Z-Score",
    tooltip: "Minimum z-score required to register a liquidation spike."
  },
  {
    id: "timeoutBars",
    type: "int",
    title: "Liquidation Timeout Bars (0 = none)",
    defval: 50,
    min: 0,
    group: "Detection",
    tooltip: "Maximum bars between a qualifying liquidation and the Supertrend flip. Set 0 to disable the timeout."
  },
  {
    id: "green",
    type: "color",
    title: "Bullish Colour",
    defval: "#00ffbb",
    group: "Appearance",
    tooltip: "Color used for bullish visuals and positive sentiment texts."
  },
  {
    id: "red",
    type: "color",
    title: "Bearish Colour",
    defval: "#ff1100",
    group: "Appearance",
    tooltip: "Color used for bearish visuals and negative sentiment texts."
  }
];
var plotConfig = [
  { id: "plot0", title: "Mid Body", color: "#2962FF", display: "none" },
  { id: "plot1", title: "Bullish Trend", color: "#ff1100", style: "linebr" },
  { id: "plot2", title: "Bearish Trend", color: "#00ffbb", style: "linebr" }
];
var fillConfig = [
  { id: "fill_bull", plot1: "plot0", plot2: "plot1", color: String(color.new("#ff1100", 90)), title: "Bullish Fill" },
  { id: "fill_bear", plot1: "plot0", plot2: "plot2", color: String(color.new("#00ffbb", 90)), title: "Bearish Fill" }
];
var metadata = {
  title: "Liquidation Reversal Signals [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Liquidation Reversal",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, zThresh, timeoutBars, green, red } = cfg;
  const transpMax = 70;
  const transpMin = 30;
  const noCandle = String(color.new(green, 100));
  const bullLabel = String(color.new(red, 30));
  const bearLabel = String(color.new(green, 30));
  let chartFg = "";
  let chartBg = "";
  let bullCandle = "";
  let bearCandle = "";
  return {
    // the chart timeframe (the lower timeframe check) comes from the bar gaps without the context
    key: (bars, chart) => chartTimeframe(bars, chart),
    init(bars, chart) {
      chartFg = foregroundColorOf(chart);
      chartBg = backgroundColorOf(chart);
      bullCandle = String(color.from_gradient(50, 0, 100, red, chartBg));
      bearCandle = String(color.from_gradient(50, 0, 100, green, chartBg));
      const chartTf = chartTimeframe(bars, chart);
      if (chartTf !== "" && cfg.lowerTF.trim() !== "" && timeframe.in_seconds(cfg.lowerTF) > timeframe.in_seconds(chartTf)) {
        throw new Error(`Invalid lower timeframe: '${cfg.lowerTF}'. The timeframe must be lower than or equal to '${chartTf}'`);
      }
      const meanU = new WindowSma(length);
      const stdevU = new WindowStdev(length);
      const meanD = new WindowSma(length);
      const stdevD = new WindowStdev(length);
      const st = taStep.supertrend(2, 10);
      const cross = taStep.cross();
      const under = taStep.crossunder();
      const over = taStep.crossover();
      const atr = taStep.atr(14);
      const s = {
        meanU,
        stdevU,
        meanD,
        stdevD,
        st,
        cross,
        under,
        over,
        atr,
        u: [],
        d: [],
        midPlot: [],
        bullPlot: [],
        bearPlot: [],
        markers: [],
        candles: [],
        flags: [[], [], [], []],
        times: [[], [], [], []],
        steps: [meanU, stdevU, meanD, stdevD, st, cross, under, over, atr],
        vars: { isBuyVolume: true, lastliqdir: 0, lastliqindex: 0, valid: 0, plottrnd: 0, prevPlottrnd: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers, ...s.times];
      s.series = [s.u, s.d, s.midPlot, s.bullPlot, s.bearPlot, s.candles, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const v = s.vars;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      if (gt(bar.close, bar.open))
        v.isBuyVolume = true;
      else if (gt(bar.open, bar.close))
        v.isBuyVolume = false;
      else if (gt(bar.close, prevClose))
        v.isBuyVolume = true;
      else if (gt(prevClose, bar.close))
        v.isBuyVolume = false;
      const volume = bar.volume ?? 0;
      const u = v.isBuyVolume ? volume : 0;
      const d = -(v.isBuyVolume ? 0 : -volume);
      s.u[i] = u;
      s.d[i] = d;
      const meanU = s.meanU.step(u);
      const stdevU = s.stdevU.step(u);
      const meanD = s.meanD.step(d);
      const stdevD = s.stdevD.step(d);
      const [supertrend, direction] = s.st.step(bar.high, bar.low, bar.close);
      const dirCross = s.cross.step(direction, 0);
      const dirUnder = s.under.step(direction, 0);
      const dirOver = s.over.step(direction, 0);
      const vola = s.atr.step(bar.high, bar.low, bar.close);
      const zU = ne(stdevU, 0) ? (u - meanU) / stdevU : NaN;
      const zD = ne(stdevD, 0) ? (d - meanD) / stdevD : NaN;
      const shortLiq = gt(0, direction) && gt(zU, zThresh);
      const longLiq = gt(direction, 0) && gt(zD, zThresh);
      if (dirCross)
        v.plottrnd = 0;
      if (dirUnder && v.lastliqdir === 1 && v.valid === 1) {
        if (i - v.lastliqindex < timeoutBars)
          v.plottrnd = 1;
        v.valid = 0;
      }
      if (dirOver && v.lastliqdir === -1 && v.valid === 1) {
        if (i - v.lastliqindex < timeoutBars)
          v.plottrnd = -1;
        v.valid = 0;
      }
      if (shortLiq) {
        v.lastliqdir = -1;
        v.lastliqindex = i;
        v.valid = 1;
      }
      if (longLiq) {
        v.lastliqdir = 1;
        v.lastliqindex = i;
        v.valid = 1;
      }
      const plottrnd = v.plottrnd;
      const prevPlottrnd = v.prevPlottrnd;
      const newBullSt = plottrnd === -1 && !Number.isNaN(prevPlottrnd) && prevPlottrnd !== -1;
      const newBearSt = plottrnd === 1 && !Number.isNaN(prevPlottrnd) && prevPlottrnd !== 1;
      v.prevPlottrnd = plottrnd;
      s.flags[0][i] = newBullSt;
      s.flags[1][i] = newBearSt;
      s.flags[2][i] = shortLiq;
      s.flags[3][i] = longLiq;
      if (newBullSt)
        s.times[0].push(bar.time);
      if (newBearSt)
        s.times[1].push(bar.time);
      if (shortLiq)
        s.times[2].push(bar.time);
      if (longLiq)
        s.times[3].push(bar.time);
      s.midPlot[i] = { time: bar.time, value: (bar.open + bar.close) / 2 };
      s.bullPlot[i] = { time: bar.time, value: plottrnd === -1 ? supertrend : NaN, color: red };
      s.bearPlot[i] = { time: bar.time, value: plottrnd === 1 ? supertrend : NaN, color: green };
      const markers = s.markers;
      if (newBullSt) {
        markers.push({ id: "shape0", time: bar.time, position: "aboveBar", shape: "labelDown", color: bullLabel, text: "\u25BC", textColor: chartFg, size: "tiny" });
      }
      if (newBearSt) {
        markers.push({ id: "shape1", time: bar.time, position: "belowBar", shape: "labelUp", color: bearLabel, text: "\u25B2", textColor: chartFg, size: "tiny" });
      }
      if (shortLiq && Number.isFinite(bar.high + vola)) {
        const norm = math.min(math.max((Math.abs(zU) - zThresh) / 5, 0), 1);
        const transp = math.round(transpMax - norm * (transpMax - transpMin));
        markers.push({
          id: "char2",
          time: bar.time,
          position: "atPriceMiddle",
          price: bar.high + vola,
          shape: "circle",
          color: "transparent",
          text: "\u25CF",
          textColor: String(color.new(green, transp)),
          size: "tiny"
        });
      }
      if (longLiq && Number.isFinite(bar.low - vola)) {
        const norm = math.min(math.max((Math.abs(zD) - zThresh) / 5, 0), 1);
        const transp = math.round(transpMax - norm * (transpMax - transpMin));
        markers.push({
          id: "char3",
          time: bar.time,
          position: "atPriceMiddle",
          price: bar.low - vola,
          shape: "circle",
          color: "transparent",
          text: "\u25CF",
          textColor: String(color.new(red, transp)),
          size: "tiny"
        });
      }
      const candleCol = plottrnd === -1 ? bullCandle : plottrnd === 1 ? bearCandle : noCandle;
      s.candles[i] = {
        time: bar.time,
        open: bar.open,
        high: bar.high,
        low: bar.low,
        close: bar.close,
        color: candleCol,
        wickColor: candleCol,
        borderColor: candleCol
      };
    },
    result(s, bars) {
      const n = bars.length;
      const tables = [{ position: "middle_right", columns: 1, rows: 1, cells: [] }];
      if (n > 0) {
        const volume = bars[n - 1].volume ?? NaN;
        const noVol = Number.isNaN(volume) || Math.abs(volume) <= EPS || Number.isNaN(s.u[n - 1]) && Number.isNaN(s.d[n - 1]);
        tables[0].cells.push({
          column: 0,
          row: 0,
          text: noVol ? "No Volume" : "",
          textColor: noVol ? String(color.white) : String(color.new(chartFg, 100)),
          bgColor: noVol ? String(color.new(red, 0)) : String(color.new(chartBg, 100))
        });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.midPlot.slice(), plot1: s.bullPlot.slice(), plot2: s.bearPlot.slice() },
        fills: [
          { plot1: "plot0", plot2: "plot1", options: { title: "Bullish Fill" }, colors: new Array(n).fill(String(color.new(red, 90))) },
          { plot1: "plot0", plot2: "plot2", options: { title: "Bearish Fill" }, colors: new Array(n).fill(String(color.new(green, 90))) }
        ],
        markers: s.markers.slice(),
        plotCandles: { candles: s.candles.slice() },
        tables,
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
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
var alertConditions = [
  { id: "alert0", title: "Bullish ST Start", message: "Bullish supertrend became visible after qualifying liquidation and confirmation." },
  { id: "alert1", title: "Bearish ST Start", message: "Bearish supertrend became visible after qualifying liquidation and confirmation." },
  { id: "alert2", title: "Short Liquidation Spike", message: "Short-side liquidation detected (zU > threshold)." },
  { id: "alert3", title: "Long Liquidation Spike", message: "Long-side liquidation detected (zD > threshold)." }
];
var LiquidationReversalSignals = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, fillConfig, alertConditions };
export {
  LiquidationReversalSignals,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  inputConfig,
  metadata,
  plotConfig
};

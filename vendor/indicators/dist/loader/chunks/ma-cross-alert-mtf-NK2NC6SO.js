import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/ma-cross-alert-mtf.ts
import {
  taStep,
  color,
  timeframe,
  getSourceSeries,
  resample,
  mapToChart
} from "oakscriptjs";
var defaultInputs = {
  pricetype: "close",
  useCurrentRes: true,
  resCustom: "W",
  shortperiod: 50,
  longperiod: 100,
  smoothinput: 2
};
var inputConfig = [
  { id: "pricetype", type: "source", title: "Price Source For The Moving Averages", defval: "close" },
  { id: "useCurrentRes", type: "bool", title: "Use Current Timeframe As Resolution?", defval: true },
  { id: "resCustom", type: "timeframe", title: "Use Different Timeframe? Then Uncheck The Box Above", defval: "W" },
  { id: "shortperiod", type: "int", title: "Short Period Moving Average", defval: 50 },
  { id: "longperiod", type: "int", title: "Long Period Moving Average", defval: 100 },
  { id: "smoothinput", type: "int", title: "Moving Average Calculation: (1 = SMA), (2 = EMA), (3 = WMA), (4 = Linear)", defval: 2, min: 1, max: 4 }
];
var LIME_HEX = "#00FF00";
var RED_HEX = "#FF0000";
var BLUE_HEX = "#0000FF";
var GREEN_HEX = "#008000";
var BLACK_HEX = "#000000";
var V1 = (hex) => String(color.new(hex, 35));
var LIME = V1(LIME_HEX);
var RED = V1(RED_HEX);
var BLUE = V1(BLUE_HEX);
var BLACK = V1(BLACK_HEX);
var plotConfig = [
  { id: "plot0", title: "Short Period Moving Average", color: LIME, lineWidth: 2, style: "linebr" },
  { id: "plot1", title: "Long Period Moving Average", color: LIME, lineWidth: 4, style: "linebr" },
  { id: "plot2", title: "MA Cross", color: BLACK, lineWidth: 4, style: "cross" }
];
var metadata = {
  title: "Moving Average Cross Alert, Multi-Timeframe Option (MTF) (by ChartArt)",
  shortTitle: "CA_-_MA_cross",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function timeframeBars(bars, tf, context) {
  const chart = chartTimeframe(bars, context);
  if (tf.trim() === "" || chart === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chart)) {
    return { htf: bars, toChart: (values) => values };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chart)) {
    throw new Error(`The timeframe "${tf}" is lower than the chart timeframe "${chart}": the bars do not carry that data.`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, toChart: (values) => mapToChart(values, exchange.group, exchange.latest, true, false) };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf));
  return { htf, toChart: (values) => mapToChart(values, group, group, true, false) };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const value = barSource(cfg.pricetype);
  const green50 = String(color.new(GREEN_HEX, 50));
  const red50 = String(color.new(RED_HEX, 50));
  const average = (len) => {
    switch (cfg.smoothinput) {
      case 1:
        return new WindowSma(len);
      case 2:
        return taStep.ema(len);
      case 3: {
        const m = taStep.wma();
        return { step: (v) => m.step(v, len), commit: () => m.commit() };
      }
      case 4:
        return taStep.linreg(len, 0);
      default:
        return null;
    }
  };
  const direction = (a, i) => {
    const prev = i > 0 ? a[i - 1] : NaN;
    return gt(a[i], prev) ? LIME : lt(a[i], prev) ? RED : BLUE;
  };
  return {
    fullRunReason: () => !cfg.useCurrentRes ? "price of another timeframe (each bar of a period shows its last price)" : isBarSource(cfg.pricetype) ? null : "source of another study",
    init(bars, chart) {
      let price = null;
      if (!cfg.useCurrentRes) {
        const A = (s2) => s2.toArray().map((v) => v ?? NaN);
        const { htf, toChart } = timeframeBars(bars, cfg.resCustom, chart);
        const source = cfg.pricetype === "volume" ? htf.map((b) => b.volume ?? NaN) : A(getSourceSeries(htf, cfg.pricetype));
        price = toChart(source);
      }
      const short = average(cfg.shortperiod);
      const long = average(cfg.longperiod);
      const cross = taStep.cross();
      const s = {
        price,
        short,
        long,
        cross,
        shortArr: [],
        longArr: [],
        plot0: [],
        plot1: [],
        plot2: [],
        barColors: [],
        bgColors: [],
        markers: [],
        steps: [...short ? [short] : [], ...long ? [long] : [], cross],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, s.markers];
      s.series = [s.shortArr, s.longArr, s.plot0, s.plot1, s.plot2, s.barColors];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const p = s.price ? s.price[i] : value(b);
      const short = s.short ? s.short.step(p) ?? NaN : NaN;
      const long = s.long ? s.long.step(p) ?? NaN : NaN;
      s.shortArr[i] = short;
      s.longArr[i] = long;
      const crossed = s.cross.step(short, long);
      s.plot0[i] = { time, value: short, color: direction(s.shortArr, i) };
      s.plot1[i] = { time, value: long, color: direction(s.longArr, i) };
      s.plot2[i] = { time, value: crossed ? short : NaN };
      const trendingUp = gt(short, long);
      const trendingDown = lt(short, long);
      s.barColors[i] = { time, color: trendingUp ? GREEN_HEX : trendingDown ? RED_HEX : BLUE_HEX };
      const uptrend = trendingUp && i > 0 && lt(s.shortArr[i - 1], s.longArr[i - 1]);
      const downtrend = trendingDown && i > 0 && gt(s.shortArr[i - 1], s.longArr[i - 1]);
      if (uptrend)
        s.bgColors.push({ time, color: green50 });
      else if (downtrend)
        s.bgColors.push({ time, color: red50 });
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      if (uptrend && gt(b.close, prevClose)) {
        s.markers.push({ time, position: "bottom", shape: "arrowUp", color: BLACK, text: "Buy" });
      }
      if (downtrend && lt(b.close, prevClose)) {
        s.markers.push({ time, position: "top", shape: "arrowDown", color: BLACK, text: "Sell" });
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice() },
        // fill(MA1, MA2, color = silver, transp = 50)
        fills: [{ plot1: "plot0", plot2: "plot1", options: { color: String(color.new("#C0C0C0", 50)) } }],
        barColors: s.barColors.slice(),
        bgColors: s.bgColors.slice(),
        markers: s.markers.slice()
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
var MaCrossAlertMtf = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  MaCrossAlertMtf,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

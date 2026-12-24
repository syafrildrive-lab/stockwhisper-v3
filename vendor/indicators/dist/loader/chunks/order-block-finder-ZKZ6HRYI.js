import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/order-block-finder.ts
import { str } from "oakscriptjs";
var defaultInputs = {
  colors: "DARK",
  periods: 5,
  threshold: 0,
  usewicks: false,
  showbull: true,
  showbear: true,
  showdocu: false,
  infoPan: false
};
var inputConfig = [
  { id: "colors", type: "string", title: "Color Scheme", defval: "DARK", options: ["DARK", "BRIGHT"] },
  { id: "periods", type: "int", title: "Relevant Periods to identify OB", defval: 5 },
  { id: "threshold", type: "float", title: "Min. Percent move to identify OB", defval: 0, step: 0.1 },
  { id: "usewicks", type: "bool", title: "Use whole range [High/Low] for OB marking?", defval: false },
  { id: "showbull", type: "bool", title: "Show latest Bullish Channel?", defval: true },
  { id: "showbear", type: "bool", title: "Show latest Bearish Channel?", defval: true },
  { id: "showdocu", type: "bool", title: "Show Label for documentation tooltip?", defval: false },
  { id: "infoPan", type: "bool", title: "Show Latest OB Panel?", defval: false }
];
var WHITE = "#FFFFFF";
var GREEN = "#4CAF50";
var BLUE = "#2196F3";
var RED = "#FF5252";
var GRAY = "#787B86";
var HIDDEN = "#77777700";
var plotConfig = [
  { id: "plot0", title: "Bullish OB High", color: WHITE, lineWidth: 3, style: "linebr" },
  { id: "plot1", title: "Bullish OB Low", color: WHITE, lineWidth: 3, style: "linebr" },
  { id: "plot2", title: "Bearish OB Low", color: BLUE, lineWidth: 3, style: "linebr" },
  { id: "plot3", title: "Bearish OB High", color: BLUE, lineWidth: 3, style: "linebr" },
  { id: "plot4", title: "Latest Bull High", color: HIDDEN, lineWidth: 1, display: "data_window" },
  { id: "plot5", title: "Latest Bull Avg", color: HIDDEN, lineWidth: 1, display: "data_window" },
  { id: "plot6", title: "Latest Bull Low", color: HIDDEN, lineWidth: 1, display: "data_window" },
  { id: "plot7", title: "Latest Bear High", color: HIDDEN, lineWidth: 1, display: "data_window" },
  { id: "plot8", title: "Latest Bear Avg", color: HIDDEN, lineWidth: 1, display: "data_window" },
  { id: "plot9", title: "Latest Bear Low", color: HIDDEN, lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "Order Block Finder",
  shortTitle: "Order Block Finder",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var TOOLTIP = "Indicator to help identifying instituational Order Blocks. Often these blocks signal the beginning of a strong move, but there is a high probability, that these prices will be revisited at a later point in time again and therefore are interesting levels to place limit orders. \nBullish Order block is the last down candle before a sequence of up candles. \nBearish Order Block is the last up candle before a sequence of down candles. \nIn the settings the number of required sequential candles can be adjusted. \nFurthermore a %-threshold can be entered which the sequential move needs to achieve in order to validate a relevant Order Block. \nChannels for the last Bullish/Bearish Block can be shown/hidden.";
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const periods = Math.trunc(cfg.periods);
  const obPeriod = periods + 1;
  if (obPeriod < 0 || periods < 0) {
    throw new Error('Order Block Finder: "Relevant Periods to identify OB" must be 0 or more (negative history index).');
  }
  const bullcolor = cfg.colors === "DARK" ? WHITE : GREEN;
  const bearcolor = cfg.colors === "DARK" ? BLUE : RED;
  const interval = barInterval(bars);
  const at = (i, k) => i - k >= 0 ? bars[i - k] : void 0;
  const plots = {
    plot0: [],
    plot1: [],
    plot2: [],
    plot3: [],
    plot4: [],
    plot5: [],
    plot6: [],
    plot7: [],
    plot8: [],
    plot9: []
  };
  const markers = [];
  const bullFill = new Array(n).fill("transparent");
  const bearFill = new Array(n).fill("transparent");
  let bullLines = [];
  let bearLines = [];
  const channel = (i, y, col, style) => i < 1 || isNaN(y) ? null : { time1: bars[i].time, price1: y, time2: bars[i - 1].time, price2: y, color: col, width: 1, style, extend: "left" };
  const keep = (l) => l.filter((x) => x !== null);
  let latestBullHigh = 0, latestBullAvg = 0, latestBullLow = 0;
  let latestBearHigh = 0, latestBearAvg = 0, latestBearLow = 0;
  let chper = NaN;
  const bullFlags = [], bearFlags = [];
  for (let i = 0; i < n; i++) {
    const ob = at(i, obPeriod);
    const prev = at(i, 1);
    const absmove = ob && prev ? Math.abs(ob.close - prev.close) / ob.close * 100 : NaN;
    const relmove = ge(absmove, cfg.threshold);
    let upcandles = 0;
    let downcandles = 0;
    const step = periods >= 1 ? 1 : -1;
    for (let k = 1; step > 0 ? k <= periods : k >= periods; k += step) {
      const b = at(i, k);
      if (b && gt(b.close, b.open))
        upcandles++;
      if (b && lt(b.close, b.open))
        downcandles++;
    }
    const bullishOB = !!ob && lt(ob.close, ob.open);
    const obBull = bullishOB && upcandles === periods && relmove;
    const obBullHigh = obBull && ob ? cfg.usewicks ? ob.high : ob.open : NaN;
    const obBullLow = obBull && ob ? ob.low : NaN;
    const obBullAvg = (obBullHigh + obBullLow) / 2;
    const bearishOB = !!ob && gt(ob.close, ob.open);
    const obBear = bearishOB && downcandles === periods && relmove;
    const obBearHigh = obBear && ob ? ob.high : NaN;
    const obBearLow = obBear && ob ? cfg.usewicks ? ob.low : ob.open : NaN;
    const obBearAvg = (obBearLow + obBearHigh) / 2;
    bullFlags.push(obBull);
    bearFlags.push(obBear);
    const j = i - obPeriod;
    if (j >= 0) {
      const tj = barTime(bars, j, interval);
      plots.plot0.push({ time: tj, value: obBullHigh, color: bullcolor });
      plots.plot1.push({ time: tj, value: obBullLow, color: bullcolor });
      plots.plot2.push({ time: tj, value: obBearLow, color: bearcolor });
      plots.plot3.push({ time: tj, value: obBearHigh, color: bearcolor });
      if (j < n) {
        bullFill[j] = bullcolor;
        bearFill[j] = bearcolor;
      }
      if (obBull) {
        markers.push({
          id: "shape0",
          time: tj,
          position: "belowBar",
          shape: "triangleUp",
          color: bullcolor,
          text: "Bullish OB",
          textColor: bullcolor,
          size: "tiny"
        });
      }
      if (!isNaN(obBullAvg)) {
        markers.push({
          id: "shape1",
          time: tj,
          position: "atPriceMiddle",
          price: obBullAvg,
          shape: "cross",
          color: bullcolor,
          size: "normal"
        });
      }
      if (obBear) {
        markers.push({
          id: "shape2",
          time: tj,
          position: "aboveBar",
          shape: "triangleDown",
          color: bearcolor,
          text: "Bearish OB",
          textColor: bearcolor,
          size: "tiny"
        });
      }
      if (!isNaN(obBearAvg)) {
        markers.push({
          id: "shape3",
          time: tj,
          position: "atPriceMiddle",
          price: obBearAvg,
          shape: "cross",
          color: bearcolor,
          size: "normal"
        });
      }
    }
    if (obBull && cfg.showbull) {
      bullLines = keep([
        channel(i, obBullAvg, bullcolor, "solid"),
        channel(i, obBullHigh, bullcolor, "dashed"),
        channel(i, obBullLow, bullcolor, "dashed")
      ]);
    }
    if (obBear && cfg.showbear) {
      bearLines = keep([
        channel(i, obBearAvg, bearcolor, "solid"),
        channel(i, obBearHigh, bearcolor, "dashed"),
        channel(i, obBearLow, bearcolor, "dashed")
      ]);
    }
    if (gt(obBullHigh, 0))
      latestBullHigh = obBullHigh;
    if (gt(obBullAvg, 0))
      latestBullAvg = obBullAvg;
    if (gt(obBullLow, 0))
      latestBullLow = obBullLow;
    if (gt(obBearHigh, 0))
      latestBearHigh = obBearHigh;
    if (gt(obBearAvg, 0))
      latestBearAvg = obBearAvg;
    if (gt(obBearLow, 0))
      latestBearLow = obBearLow;
    const t = bars[i].time;
    plots.plot4.push({ time: t, value: latestBullHigh });
    plots.plot5.push({ time: t, value: latestBullAvg });
    plots.plot6.push({ time: t, value: latestBullLow });
    plots.plot7.push({ time: t, value: latestBearHigh });
    plots.plot8.push({ time: t, value: latestBearAvg });
    plots.plot9.push({ time: t, value: latestBearLow });
    const prevChper = chper;
    chper = i > 0 ? t - bars[i - 1].time : NaN;
    if (gt(chper - prevChper, 0))
      chper = prevChper;
  }
  const labels = [];
  if (n > 0) {
    const last = bars[n - 1];
    if (cfg.infoPan && n > 1) {
      const fmt = (v) => str.tostring(v, "#.##");
      const row = "-----------------------------------------------------";
      const text = "\nLATEST ORDER BLOCKS\n" + row + "\n Bullish - High: " + fmt(latestBullHigh) + "\n Bullish - Avg: " + fmt(latestBullAvg) + "\n Bullish - Low: " + fmt(latestBullLow) + "\n" + row + "\n\n Bearish - High: " + fmt(latestBearHigh) + "\n Bearish - Avg: " + fmt(latestBearAvg) + "\n Bearish - Low: " + fmt(latestBearLow) + "\n";
      labels.push({
        time: last.time + interval + (last.time - bars[n - 2].time) * 100,
        price: last.close,
        text,
        // color.new(#383838, 5)
        color: "rgba(56, 56, 56, 0.95)",
        style: "label_left",
        textColor: WHITE,
        size: "normal"
      });
    }
    if (cfg.showdocu && !isNaN(chper)) {
      labels.push({
        time: last.time + chper * 35,
        price: last.close,
        text: "DOCU OB",
        color: GRAY,
        textColor: WHITE,
        style: "label_center",
        size: "tiny",
        textAlign: "left",
        tooltip: TOOLTIP
      });
    }
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots,
    markers,
    fills: [
      { plot1: "plot0", plot2: "plot1", options: { title: "Bullish OB fill", color: bullcolor }, colors: bullFill },
      { plot1: "plot2", plot2: "plot3", options: { title: "Bearish OB fill", color: bearcolor }, colors: bearFill }
    ],
    lines: [...bullLines, ...bearLines],
    labels,
    alerts: alertStates(alertConditions, bars, [bullFlags, bearFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "New Bullish OB detected", message: "New Bullish OB detected - This is NOT a BUY signal!" },
  { id: "alert1", title: "New Bearish OB detected", message: "New Bearish OB detected - This is NOT a SELL signal!" }
];
var OrderBlockFinder = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  OrderBlockFinder,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

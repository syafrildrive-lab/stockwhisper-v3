import {
  otherSymbolChart,
  securityLowerTf
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf,
  tickeridOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/fair-value-gaps-by-dgt.ts
import {
  ta,
  str,
  color,
  timeframe,
  line,
  label,
  box,
  linefill,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  fvgSH1: true,
  fvgTF1: "Chart",
  fvgFill1: "Wick Sweep",
  fvgCb1: "#00B8D9",
  fvgCs1: "#FF8B00",
  fvgLB1: "Show",
  maxBars: 360,
  fvgSH2: false,
  fvgTF2: "1 Hour",
  fvgFill2: "Wick Sweep",
  fvgCb2: "#6EE7B7",
  fvgCs2: "#FF6B6B",
  fvgLB2: "Hide",
  maxBars2: 360,
  fvgSH3: false,
  fvgTF3: "Auto",
  fvgTH3: 0.7,
  fvgCb3: "#8BC34A",
  fvgCs3: "#E91E63",
  fvgLB3: "Hide"
};
var HTF_OPTIONS = ["Chart", "5 Minutes", "15 Minutes", "1 Hour", "4 Hours", "1 Day", "1 Week", "1 Month"];
var FILL_OPTIONS = ["Any Touch", "Midpoint Reached", "Wick Sweep", "Body Beyond"];
var LTF_OPTIONS = ["Auto", "1S", "5S", "10S", "15S", "30S", "1m", "3m", "5m", "15m", "30m", "45m", "1H", "2H", "3H", "4H", "D"];
var G1 = "Fair Value Gaps #1, Chart/HTF";
var G2 = "Fair Value Gaps #, Chart/HTF";
var G3 = "Fair Value Gaps #3, LTF";
var SP = "\u2003\u2003";
var TF_TIP = "Select the timeframe from which Fair Value Gaps (FVGs) will be detected.\n\u2022 Chart \u2014 uses the current chart timeframe.\n\u2022 Higher timeframes \u2014 plots FVGs derived from the selected timeframe above the chart.\n\nIf a lower timeframe than the chart is selected, the script automatically defaults to the chart timeframe.";
var FILL_TIP = "Defines how a Fair Value Gap (FVG) is considered filled:\n\u2022 Any Touch \u2014 when price (wick or body) touches any part of the imbalance zone.\n\u2022 Midpoint Reached \u2014 when price trades to at least the midpoint (50%) of the zone.\n\u2022 Wick Sweep \u2014 when a wick fully passes through the entire FVG and returns inside the zone.\n\u2022 Body Beyond \u2014 when the candle body closes beyond the opposite edge of the FVG, confirming full repair.";
var LB_TIP = "Controls the visibility of Fair Value Gap (FVG) labels.\n\n\u2022 **Show** \u2014 displays labels directly on the chart. Each label indicates the timeframe and fill progress of the zone.\n\u2022 **Hide** \u2014 hides on-chart labels, but tooltips remain accessible by hovering over the midpoint of each FVG zone.";
var MAX_TIP = "This determines how far back the script will analyze for Fair Value Gaps.";
var LTF_TIP = 'Intrabar timeframe (lower timeframe, LTF) setting option. When set to "Auto", the lower timeframe is determined by the following algorithm:\n  Chart Timeframe \u2192 Lower Timeframe\n		<= 3 min		\u2192 15 sec\n		<= 30 min		\u2192 1 min\n		<= 2 hour		\u2192 5 min\n		<= 4 hour		\u2192 15 min\n		<= 1 day		\u2192 1 hour\n		<= 1 week		\u2192 4 hour\n		<= 1 month	\u2192 1 day\n		>  1 month	\u2192 1 week';
var TH_TIP = "Checks the significance of the detected fair value gap compared to a fixed-length average true range. Setting the value to 0 means that no filtering will be applied, whereas values greater than zero determine the filtering threshold value";
var LB3_TIP = "Controls the visibility of lower-timeframe Fair Value Gap (FVG) labels.\n\n\u2022 **Show** \u2014 displays labels for each detected LTF FVG, indicating the source lower timeframe of the zone.\n\u2022 **Hide** \u2014 hides the on-chart labels, while tooltips remain available when hovering over the midpoint of each LTF FVG zone.";
var inputConfig = [
  { id: "fvgSH1", type: "bool", title: "Fair Value Gaps #1, Chart/HTF", defval: true, inline: "fvg1", group: G1 },
  { id: "fvgTF1", type: "string", title: "", defval: "Chart", options: HTF_OPTIONS, inline: "fvg1", group: G1, tooltip: TF_TIP, display: "none" },
  { id: "fvgFill1", type: "string", title: `${SP}FVG #1 Fill Method`, defval: "Wick Sweep", options: FILL_OPTIONS, display: "none", tooltip: FILL_TIP, group: G1 },
  { id: "fvgCb1", type: "color", title: `${SP}FVG #1 Zones${SP}${SP}`, defval: "#00B8D9", inline: "fvg", group: G1 },
  { id: "fvgCs1", type: "color", title: "", defval: "#FF8B00", inline: "fvg", group: G1 },
  { id: "fvgLB1", type: "string", title: `${SP}FVG #1 Labels`, defval: "Show", options: ["Show", "Hide"], tooltip: LB_TIP, display: "none", group: G1 },
  { id: "maxBars", type: "int", title: `${SP}Max Bars Back`, defval: 360, min: 1, step: 20, group: G1, display: "none", tooltip: MAX_TIP },
  { id: "fvgSH2", type: "bool", title: "Fair Value Gaps #2, Chart/HTF", defval: false, inline: "fvg2", group: G2 },
  { id: "fvgTF2", type: "string", title: "", defval: "1 Hour", options: HTF_OPTIONS, inline: "fvg2", group: G2, tooltip: TF_TIP, display: "none" },
  { id: "fvgFill2", type: "string", title: `${SP}FVG #2 Fill Method`, defval: "Wick Sweep", options: FILL_OPTIONS, display: "none", tooltip: FILL_TIP, group: G2 },
  { id: "fvgCb2", type: "color", title: `${SP}FVG #2 Zones${SP}${SP}`, defval: "#6EE7B7", inline: "fvg", group: G2 },
  { id: "fvgCs2", type: "color", title: "", defval: "#FF6B6B", inline: "fvg", group: G2 },
  { id: "fvgLB2", type: "string", title: `${SP}FVG #2 Labels`, defval: "Hide", options: ["Show", "Hide"], tooltip: LB_TIP, display: "none", group: G2 },
  { id: "maxBars2", type: "int", title: `${SP}Max Bars Back`, defval: 360, min: 1, step: 20, group: G2, display: "none", tooltip: MAX_TIP },
  { id: "fvgSH3", type: "bool", title: "Fair Value Gaps #3, LTF", defval: false, inline: "fvg3", group: G3 },
  { id: "fvgTF3", type: "string", title: "", defval: "Auto", options: LTF_OPTIONS, inline: "fvg3", display: "none", group: G3, tooltip: LTF_TIP },
  { id: "fvgTH3", type: "float", title: `${SP}FVG Filter Threshold`, defval: 0.7, min: 0, step: 0.1, group: G3, tooltip: TH_TIP, display: "none" },
  { id: "fvgCb3", type: "color", title: `${SP}FVG #3 Zones${SP}${SP}`, defval: "#8BC34A", inline: "VD", group: G3 },
  { id: "fvgCs3", type: "color", title: "", defval: "#E91E63", inline: "VD", group: G3 },
  { id: "fvgLB3", type: "string", title: `${SP}FVG #3 Labels`, defval: "Hide", options: ["Show", "Hide"], tooltip: LB3_TIP, display: "none", group: G3 }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "box", "linefill", "table"];
var metadata = {
  title: "Fair Value Gaps by DGT",
  shortTitle: "FVGs \u263C\u263E",
  overlay: true
};
var MAX_OBJECTS = 500;
var NO_COLOR = "#00000000";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var avg = (a, b) => (a + b) / 2;
function ltfOf(option, chartSeconds) {
  if (option === "Auto") {
    const m = 60;
    if (chartSeconds <= 1 * m)
      return "5S";
    if (chartSeconds <= 3 * m)
      return "15S";
    if (chartSeconds <= 30 * m)
      return "1";
    if (chartSeconds <= 120 * m)
      return "5";
    if (chartSeconds <= 240 * m)
      return "15";
    if (chartSeconds <= 1440 * m)
      return "60";
    if (chartSeconds <= 7 * 1440 * m)
      return "240";
    if (chartSeconds <= 31 * 1440 * m)
      return "D";
    return "W";
  }
  if (/[SDWM]/.test(option))
    return option;
  if (option.includes("m"))
    return option.replace("m", "");
  if (option.includes("H"))
    return str.tostring(Number(option.replace("H", "")) * 60);
  return "12M";
}
function htfOf(option, chartTf) {
  const seconds = timeframe.in_seconds(chartTf);
  const minutes = seconds / 60;
  const intraday = seconds < 86400;
  const daily = !intraday && seconds < 7 * 86400;
  const weekly = !intraday && !daily && seconds < 28 * 86400;
  if (option === "5 Minutes" && minutes <= 5)
    return "5";
  if (option === "15 Minutes" && minutes <= 15)
    return "15";
  if (option === "1 Hour" && minutes <= 60)
    return "60";
  if (option === "4 Hours" && minutes <= 240)
    return "240";
  if (option === "1 Day" && intraday)
    return "D";
  if (option === "1 Week" && (daily || intraday))
    return "W";
  if (option === "1 Month" && (weekly || daily || intraday))
    return "M";
  return chartTf;
}
function requiredSymbols(inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const chartTf = chartTimeframe([], chart);
  if (!cfg.fvgSH3 || chartTf === "")
    return [];
  const ltf = ltfOf(cfg.fvgTF3, timeframe.in_seconds(chartTf));
  if (timeframe.in_seconds(ltf) >= timeframe.in_seconds(chartTf))
    return [];
  return [{ symbol: tickeridOf(chart), timeframe: ltf }];
}
function fvgSet(bars, tf, changes, fvgTf, fill, cBull, cBear, fvgLb) {
  const bullFvgArray = [];
  const bearFvgArray = [];
  const barArray = [];
  let started = false;
  let barOpen;
  let barHigh;
  let barLow;
  let barClose;
  let barHist;
  let bullProcess = false;
  let bullCondition = false;
  let bearProcess = false;
  let bearCondition = false;
  const txt = fvgTf ? `Chart(${tf}) FVG` : `HTF(${tf}) FVG`;
  const lbText = fvgLb === "Show" ? txt : "";
  const fmt = (v) => str.format("{0, number, #,###.##}", v);
  const update = (arr, side, i) => {
    const b = bars[i];
    for (let k = arr.length - 1; k >= 0; k--) {
      const t = arr[k];
      const filled = side === "bull" ? le(fill === "Body Beyond" ? b.close : b.low, t.mitPrice) : gt(fill === "Body Beyond" ? b.close : b.high, t.mitPrice);
      if (filled) {
        arr.splice(k, 1);
        label.delete(t.lbTxt);
        line.delete(t.lnTop);
        line.delete(t.lnAvg);
        line.delete(t.lnBtm);
      } else {
        label.set_x(t.lbTxt, i + 1);
        line.set_x2(t.lnTop, i + 1);
        line.set_x2(t.lnAvg, i + 1);
        line.set_x2(t.lnBtm, i + 1);
        const top = line.get_y1(t.lnTop);
        const btm = line.get_y1(t.lnBtm);
        const fillRatio = side === "bull" ? (top - b.low) / (top - btm) : (b.high - btm) / (top - btm);
        if (gt(fillRatio, t.mit)) {
          t.mit = fillRatio;
          label.set_text(t.lbTxt, fvgLb === "Show" ? t.txt + str.format("{0,number,(#.#%)}", fillRatio) : "");
        }
      }
    }
  };
  return (i) => {
    const b = bars[i];
    const newBar = (price) => ({ price, index: i });
    if (!started) {
      started = true;
      barOpen = newBar(b.open);
      barHigh = newBar(b.high);
      barLow = newBar(b.low);
      barClose = newBar(b.close);
      barHist = { open: barOpen, high: barHigh, low: barLow, close: barClose };
    }
    if (changes[i]) {
      bullProcess = false;
      bearProcess = false;
      if (barArray.length > 2)
        barArray.pop();
      barArray.unshift(barHist);
      barOpen = newBar(b.open);
      barHigh = newBar(b.high);
      barLow = newBar(b.low);
      barClose = newBar(b.close);
      barHist = { open: barOpen, high: barHigh, low: barLow, close: barClose };
    } else {
      if (gt(b.high, barHigh.price)) {
        barHigh.price = b.high;
        barHigh.index = i;
      }
      if (lt(b.low, barLow.price)) {
        barLow.price = b.low;
        barLow.index = i;
      }
      barClose.price = b.close;
      barClose.index = i;
    }
    if (barArray.length > 2) {
      const [b0, b1, b2] = barArray;
      const bullG = gt(b0.low.price, b1.high.price) || gt(b1.low.price, b2.high.price);
      bullCondition = gt(b0.low.price, b2.high.price) && gt(b1.close.price, b2.high.price) && !bullG;
      const bearG = lt(b0.high.price, b1.low.price) || lt(b1.high.price, b2.low.price);
      bearCondition = lt(b0.high.price, b2.low.price) && lt(b1.close.price, b2.low.price) && !bearG;
    }
    if (bullCondition && !bullProcess) {
      bullProcess = true;
      const [b0, , b2] = barArray;
      const mid = avg(b0.low.price, b2.high.price);
      const lb = label.new(
        i + 1,
        mid,
        lbText,
        "bar_index",
        "price",
        NO_COLOR,
        "label_left",
        cBull,
        "small",
        "center",
        `${fvgTf ? `Chart(${tf}) Bullish FVG` : `HTF(${tf}) Bullish FVG`}

Zone Top \xB7 ${fmt(b0.low.price)}
Zone Mid \xB7 ${fmt(mid)}
Zone Btm \xB7 ${fmt(b2.high.price)}`
      );
      const lnTop = line.new(b0.low.index, b0.low.price, i + 1, b0.low.price, "bar_index", "none", String(color.new(cBull, 65)));
      const lnAvg = line.new(Math.ceil(avg(b0.low.index, b2.high.index)), mid, i + 1, mid, "bar_index", "none", String(color.new(cBull, 25)), "dotted");
      const lnBtm = line.new(b2.high.index, b2.high.price, i + 1, b2.high.price, "bar_index", "none", String(color.new(cBull, 50)), "solid", 2);
      const mitPrice = fill === "Midpoint Reached" ? avg(b2.low.price, b0.high.price) : fill === "Any Touch" ? b0.low.price : b2.high.price;
      bullFvgArray.unshift({ lbTxt: lb, lnTop, lnAvg, lnBtm, mitPrice, mit: 0, txt });
      linefill.new(lnTop, lnBtm, String(color.new(cBull, 89)));
    }
    if (bearCondition && !bearProcess) {
      bearProcess = true;
      const [b0, , b2] = barArray;
      const mid = avg(b2.low.price, b0.high.price);
      const lb = label.new(
        i + 1,
        mid,
        lbText,
        "bar_index",
        "price",
        NO_COLOR,
        "label_left",
        cBear,
        "small",
        "center",
        `${fvgTf ? `Chart(${tf}) Bearish FVG` : `HTF(${tf}) Bearish FVG`}

Zone Top \xB7 ${fmt(b2.low.price)}
Zone Mid \xB7 ${fmt(mid)}
Zone Btm \xB7 ${fmt(b0.high.price)}`
      );
      const lnTop = line.new(b2.low.index, b2.low.price, i + 1, b2.low.price, "bar_index", "none", String(color.new(cBear, 50)), "solid", 2);
      const lnAvg = line.new(Math.ceil(avg(b2.low.index, b0.high.index)), mid, i + 1, mid, "bar_index", "none", String(color.new(cBear, 25)), "dotted");
      const lnBtm = line.new(b0.high.index, b0.high.price, i + 1, b0.high.price, "bar_index", "none", String(color.new(cBear, 65)));
      const mitPrice = fill === "Midpoint Reached" ? avg(b2.low.price, b0.high.price) : fill === "Any Touch" ? b0.high.price : b2.low.price;
      bearFvgArray.unshift({ lbTxt: lb, lnTop, lnAvg, lnBtm, mitPrice, mit: 0, txt });
      linefill.new(lnTop, lnBtm, String(color.new(cBear, 89)));
    }
    update(bullFvgArray, "bull", i);
    update(bearFvgArray, "bear", i);
  };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  if (n === 0)
    return base;
  const chartTf = chartTimeframe(bars, chart) || "1D";
  const chartSeconds = timeframe.in_seconds(chartTf);
  const ltf = ltfOf(cfg.fvgTF3, chartSeconds);
  let intrabars = () => ({ bars: [], atr: [] });
  if (cfg.fvgSH3) {
    if (timeframe.in_seconds(ltf) > chartSeconds) {
      throw new Error(`Fair Value Gaps by DGT: the lower timeframe "${ltf}" is above the chart timeframe "${chartTf}"`);
    }
    let ltfBars;
    let ranges;
    if (timeframe.in_seconds(ltf) === chartSeconds) {
      ltfBars = bars;
      ranges = bars.map((_b, i) => [i, i + 1]);
    } else {
      [ltfBars] = symbolBarsOf([{ symbol: tickeridOf(chart), timeframe: ltf }], chart);
      ranges = securityLowerTf(bars, ltfBars, ltf, otherSymbolChart(bars, chart), { other: { timezone: chart?.timezone, session: chart?.session } });
    }
    const atr = ta.atr(ltfBars, 13).toArray().map((v) => v ?? NaN);
    intrabars = (i) => ({ bars: ltfBars.slice(ranges[i][0], ranges[i][1]), atr: atr.slice(ranges[i][0], ranges[i][1]) });
  }
  const changesOf = (tf) => tf === chartTf ? periodChanges(bars, "", chart) : periodChanges(bars, tf, chart);
  const sets = [
    { show: cfg.fvgSH1, maxBars: cfg.maxBars, option: cfg.fvgTF1, fill: cfg.fvgFill1, cBull: cfg.fvgCb1, cBear: cfg.fvgCs1, lb: cfg.fvgLB1 },
    { show: cfg.fvgSH2, maxBars: cfg.maxBars2, option: cfg.fvgTF2, fill: cfg.fvgFill2, cBull: cfg.fvgCb2, cBear: cfg.fvgCs2, lb: cfg.fvgLB2 }
  ].map((s) => {
    if (!s.show)
      return null;
    const tf = htfOf(s.option, chartTf);
    return { maxBars: s.maxBars, run: fvgSet(bars, tf, changesOf(tf), tf === chartTf, s.fill, s.cBull, s.cBear, s.lb) };
  });
  const fvgLTFbx = [];
  const fvgLTFlb = [];
  const bull3Border = String(color.new(cfg.fvgCb3, 73));
  const bear3Border = String(color.new(cfg.fvgCs3, 73));
  const lb3Text = cfg.fvgLB3 === "Show" ? `LTF(${ltf}) FVG` : "";
  const ltfChanges = periodChanges(bars, "", chart);
  const logo = table.new("bottom_right", 1, 1);
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1, n - 1);
    const b = bars[i];
    const intra = cfg.fvgSH3 && ltfChanges[i] ? intrabars(i) : null;
    if (intra && intra.bars.length > 0) {
      let ltfHigh = NaN, ltfHigh1 = NaN, ltfHigh2 = NaN, ltfLow = NaN, ltfLow1 = NaN, ltfLow2 = NaN, ltfClose = NaN, ltfClose1 = NaN;
      for (let k = 0; k < intra.bars.length; k++) {
        const lb = intra.bars[k];
        ltfClose1 = ltfClose;
        ltfClose = lb.close;
        ltfHigh2 = ltfHigh1;
        ltfHigh1 = ltfHigh;
        ltfHigh = lb.high;
        ltfLow2 = ltfLow1;
        ltfLow1 = ltfLow;
        ltfLow = lb.low;
        const atr = intra.atr[k];
        const bull = gt(ltfLow - ltfHigh2, atr * cfg.fvgTH3) && gt(ltfLow, ltfHigh2) && gt(ltfClose1, ltfHigh2);
        if (bull) {
          fvgLTFbx.push(box.new(i, ltfLow, i + 1, ltfHigh2, bull3Border, 1, "solid", "none", "bar_index", bull3Border));
          fvgLTFlb.push(label.new(i + 1, avg(ltfLow, ltfHigh2), lb3Text, "bar_index", "price", NO_COLOR, "label_left", cfg.fvgCb3, "small", "center", `LTF(${ltf}) Bullish FVG`));
        }
        const bear = gt(ltfLow2 - ltfHigh, atr * cfg.fvgTH3) && lt(ltfHigh, ltfLow2) && lt(ltfClose1, ltfLow2);
        if (bear) {
          fvgLTFbx.push(box.new(i, ltfLow2, i + 1, ltfHigh, bear3Border, 1, "solid", "none", "bar_index", bear3Border));
          fvgLTFlb.push(label.new(i + 1, avg(ltfLow2, ltfHigh), lb3Text, "bar_index", "price", NO_COLOR, "label_left", cfg.fvgCs3, "small", "center", `LTF(${ltf}) Bearish FVG`));
        }
        for (let bn = fvgLTFbx.length - 1; bn >= 0; bn--) {
          if (bn >= fvgLTFbx.length)
            continue;
          const cBX = fvgLTFbx[bn];
          const cLB = fvgLTFlb[bn];
          const tBX = box.get_top(cBX);
          const bBX = box.get_bottom(cBX);
          if (ge(ltfHigh, tBX) && le(ltfLow, bBX)) {
            box.delete(cBX);
            fvgLTFbx.splice(bn, 1);
            fvgLTFlb.splice(bn, 1);
            label.delete(cLB);
          } else {
            if (gt(ltfHigh, bBX) && lt(ltfHigh, tBX)) {
              box.set_bottom(cBX, ltfHigh);
              label.set_y(cLB, avg(box.get_top(cBX), ltfHigh));
            }
            if (lt(ltfLow, tBX) && gt(ltfLow, bBX)) {
              box.set_top(cBX, ltfLow);
              label.set_y(cLB, avg(box.get_bottom(cBX), ltfLow));
            }
          }
        }
        if (fvgLTFbx.length > 250) {
          box.delete(fvgLTFbx.shift());
          label.delete(fvgLTFlb.shift());
        }
      }
    }
    for (let bn = fvgLTFbx.length - 1; bn >= 0; bn--) {
      if (bn >= fvgLTFbx.length)
        continue;
      const cBX = fvgLTFbx[bn];
      const cLB = fvgLTFlb[bn];
      const tBX = box.get_top(cBX);
      const bBX = box.get_bottom(cBX);
      if (gt(b.high, tBX) && lt(b.low, bBX) && i > box.get_left(cBX)) {
        fvgLTFbx.splice(bn, 1);
        box.delete(cBX);
        fvgLTFlb.splice(bn, 1);
        label.delete(cLB);
      } else {
        box.set_right(cBX, i + 1);
        box.set_border_color(cBX, "transparent");
        label.set_x(cLB, i + 1);
      }
    }
    for (const s of sets) {
      if (s && n - 1 - i <= s.maxBars)
        s.run(i);
    }
    if (i === n - 1) {
      table.cell(logo, 0, 0, "\u263C\u263E  ", void 0, void 0, color.teal, void 0, void 0, "normal", void 0, "SoleMare Analytics");
    }
  }
  setDrawingBar(null);
  const ms = bars[0].time >= 1e12;
  return { ...base, ...drawingOutputs(bars, ms ? "ms" : "s") };
}
var FairValueGapsByDgt = { calculate, metadata, defaultInputs, inputConfig, plotConfig, drawingKinds, requiredSymbols };
export {
  FairValueGapsByDgt,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig,
  requiredSymbols
};

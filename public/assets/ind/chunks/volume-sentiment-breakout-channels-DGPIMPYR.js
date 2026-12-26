import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  foregroundColorOf
} from "./chunk-H55OUSQC.js";

// src/community/volume-sentiment-breakout-channels.ts
import { ta, taCore, Series, color, str, array, callsite, barTime, barInterval } from "oakscriptjs";
var defaultInputs = {
  normLength: 100,
  length: 14,
  strong: true,
  green: "#00ffbb",
  red: "#ff1100"
};
var inputConfig = [
  {
    id: "normLength",
    type: "int",
    title: "Normalization Length",
    defval: 100,
    min: 1,
    group: "Main Settings",
    tooltip: "The number of bars used to calculate the highest high and lowest low for price normalization. Higher values create more stable normalization but may be less responsive to recent price changes."
  },
  {
    id: "length",
    type: "int",
    title: "Box Detection Length",
    defval: 14,
    min: 1,
    group: "Main Settings",
    tooltip: "The number of bars used to detect channel formation patterns. Lower values create more frequent channels but may be more sensitive to noise. Higher values create fewer but potentially more significant channels."
  },
  {
    id: "strong",
    type: "bool",
    title: "Strong Closes Only",
    defval: true,
    group: "Main Settings",
    tooltip: "When enabled, breakouts only trigger when more than 50% of the candle body is outside the channel. This reduces false signals from wicks. When disabled, any price movement outside the channel triggers a breakout."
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
  { id: "plot0", title: "Plot", color: "#2962FF", display: "none" },
  { id: "plot1", title: "Bullish Trend", color: "#00ffbb", style: "linebr" },
  { id: "plot2", title: "Bearish Trend", color: "#ff1100", style: "linebr" }
];
var metadata = {
  title: "Volume Sentiment Breakout Channels [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Sentiment Breakout",
  overlay: true
};
var MAX_BOXES = 500;
var MAX_LINES = 50;
var RES = 20;
var SCALE = 30;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { length, strong, green, red } = cfg;
  const chartFg = foregroundColorOf(chart);
  const chartBg = backgroundColorOf(chart);
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const volume = bars.map((b) => b.volume ?? NaN);
  const lowestLow = A(ta.lowest(S(low), cfg.normLength));
  const highestHigh = A(ta.highest(S(high), cfg.normLength));
  const normalizedPrice = bars.map((b, i) => (b.close - lowestLow[i]) / (highestHigh[i] - lowestLow[i]));
  const vol = ta.stdev(S(normalizedPrice), 14);
  const upper = vol;
  const lower = ta.wma(vol, length);
  const lowerOverUpper = A(ta.crossover(lower, upper)).map((v) => Boolean(v));
  const upperOverLower = A(ta.crossover(upper, lower)).map((v) => Boolean(v));
  const since = A(ta.barssince(S(lowerOverUpper.map((x) => x ? 1 : 0))));
  const duration = since.map((v) => Math.max(Number.isFinite(v) ? v : 0, 1));
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  const atr = A(ta.atr(bars, length));
  const C = (c, transp) => String(color.new(c, transp));
  const green90 = C(green, 90);
  const red90 = C(red, 90);
  const allBoxes = [];
  const allLines = [];
  const boxes = [];
  const boxesU = [];
  const boxesL = [];
  const centerLines = [];
  const upperTopLines = [];
  const upperBottomLines = [];
  const lowerTopLines = [];
  const lowerBottomLines = [];
  const lineArrays = [centerLines, upperTopLines, upperBottomLines, lowerTopLines, lowerBottomLines];
  let sentiments = [];
  let profileBoxes = [];
  const leftOf = (b) => b.dead ? NaN : b.left;
  const rightOf = (b) => b.dead ? NaN : b.right;
  const topOf = (b) => b.dead ? NaN : b.top;
  const bottomOf = (b) => b.dead ? NaN : b.bottom;
  const newBox = (left, top, right, bottom, bg, border) => {
    const obj = { dead: false, left, top, right, bottom, bg, border, text: "", textColor: "#FFFFFF" };
    allBoxes.push(obj);
    if (allBoxes.length > MAX_BOXES + 5) {
      for (const old of allBoxes.splice(0, allBoxes.length - MAX_BOXES))
        old.dead = true;
    }
    return obj;
  };
  const newLine = (x1, y, x2, col, width, style) => {
    const obj = { dead: false, x1, y, x2, color: col, width, style };
    allLines.push(obj);
    if (allLines.length > MAX_LINES + 5) {
      for (const old of allLines.splice(0, allLines.length - MAX_LINES))
        old.dead = true;
    }
    return obj;
  };
  const deleteBox = (b) => {
    if (b.dead)
      return;
    b.dead = true;
    allBoxes.splice(allBoxes.indexOf(b), 1);
  };
  const profile = (i, startIndex, topTruncation, bottomTruncation) => {
    const out = {
      top: new Array(RES).fill(NaN),
      bottom: new Array(RES).fill(NaN),
      binlen: new Array(RES).fill(NaN),
      bintype: new Array(RES).fill(NaN)
    };
    const highs = [];
    const lows = [];
    const volumes = [];
    const dirs = [];
    if (!Number.isNaN(startIndex)) {
      for (let k = startIndex; k <= i; k++) {
        highs.push(high[k]);
        lows.push(low[k]);
        volumes.push(volume[k]);
        dirs.push(gt(bars[k].close, bars[k].open) ? 1 : -1);
      }
    }
    let maxx = array.max(highs);
    let minn = array.min(lows);
    if (!Number.isNaN(topTruncation))
      maxx = Math.min(maxx, topTruncation);
    if (!Number.isNaN(bottomTruncation))
      minn = Math.max(minn, bottomTruncation);
    if (highs.length > 0 && gt(maxx, minn)) {
      const step = (maxx - minn) / RES;
      for (let r = 0; r <= RES - 1; r++) {
        let binSize = 0;
        let binSigned = 0;
        const bottom = minn + r * step;
        const top = minn + (r + 1) * step;
        out.bottom.splice(r, 0, bottom);
        out.top.splice(r, 0, top);
        for (let j = 0; j <= highs.length - 1; j++) {
          const above = gt(lows[j], top);
          const below = gt(bottom, highs[j]);
          if (!(above || below)) {
            binSize += volumes[j];
            binSigned += volumes[j] * dirs[j];
          }
        }
        out.binlen.splice(r, 0, binSize);
        out.bintype.splice(r, 0, binSigned);
      }
    }
    return out;
  };
  const gradientOf = (p, r, binMax) => {
    const c = gt(p.bintype[r], 0) ? color.from_gradient(p.binlen[r], 0, binMax, green90, green) : color.from_gradient(p.binlen[r], 0, binMax, red90, red);
    return c == null ? "transparent" : String(c);
  };
  const sentimentTexts = (p, close, centerY, upperBox, lowerBox, percentFormat) => {
    let curIdx = NaN;
    for (let r = 0; r <= RES - 1; r++) {
      if (ge(close, p.bottom[r]) && ge(p.top[r], close)) {
        curIdx = r;
        break;
      }
    }
    if (Number.isNaN(curIdx))
      return;
    const maxAbsBt = Math.max(Math.abs(array.max(p.bintype)), Math.abs(array.min(p.bintype)));
    const curBt = p.bintype[curIdx];
    const value = curBt / maxAbsBt * 100;
    const sentimentText = `Current Sentiment: ${percentFormat ? str.tostring(value, "percent") : str.tostring(value)}%`;
    let channelSum = 0;
    for (let r = 0; r <= RES - 1; r++)
      channelSum += p.bintype[r];
    const channelText = `Overall Sentiment: ${gt(channelSum, 0) ? "Bullish" : "Bearish"}`;
    const [withSentiment, withChannel] = gt(close, centerY) ? [lowerBox, upperBox] : [upperBox, lowerBox];
    if (!withSentiment.dead) {
      withSentiment.text = sentimentText;
      withSentiment.textColor = ge(curBt, 0) ? green : red;
    }
    if (!withChannel.dead) {
      withChannel.text = channelText;
      withChannel.textColor = chartFg;
    }
  };
  const channelBreak = [];
  const channelBreakDown = [];
  const newChannel = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    const h = highestSite(bar.high, duration[i]);
    const l = lowestSite(bar.low, duration[i]);
    const vola = atr[i] / 2;
    if (upperOverLower[i] && duration[i] > 10) {
      if (!boxes.some((b) => gt(h, bottomOf(b)) && gt(topOf(b), l))) {
        const left = i - duration[i];
        boxes.unshift(newBox(left, h, i, l, C(chartFg, 90), "transparent"));
        boxesU.unshift(newBox(left, h, i, h - vola, C(red, 70), "transparent"));
        boxesL.unshift(newBox(left, l + vola, i, l, C(green, 70), "transparent"));
        const p = profile(i, leftOf(boxes[0]), topOf(boxes[0]), bottomOf(boxes[0]));
        const binMax = array.max(p.binlen);
        for (let r = 0; r <= RES - 1; r++) {
          const boxRight = leftOf(boxes[0]);
          const boxLeft = Math.trunc(boxRight - (rightOf(boxes[0]) - boxRight) * 0.15);
          const gradient = gradientOf(p, r, binMax);
          sentiments.push(newBox(boxLeft, p.top[r], boxRight, p.bottom[r], gradient, gradient));
        }
        const centerY = (h + l) / 2;
        centerLines.unshift(newLine(left, centerY, i, C(chartFg, 50), 1, "dashed"));
        upperTopLines.unshift(newLine(left, h, i, C(red, 0), 2, "solid"));
        upperBottomLines.unshift(newLine(left, h - vola, i, C(red, 20), 1, "dotted"));
        lowerTopLines.unshift(newLine(left, l + vola, i, C(green, 20), 1, "dotted"));
        lowerBottomLines.unshift(newLine(left, l, i, C(green, 0), 2, "solid"));
        sentimentTexts(p, bar.close, centerY, boxesU[0], boxesL[0], false);
        newChannel[i] = true;
      }
    }
    for (const b of profileBoxes)
      deleteBox(b);
    profileBoxes = [];
    let broke = false;
    let brokeDown = false;
    const price = strong ? (bar.close + bar.open) / 2 : bar.close;
    for (let k = 0; k <= boxes.length - 1; k++) {
      const top = topOf(boxes[k]);
      const bottom = bottomOf(boxes[k]);
      const up = gt(price, top);
      if (up || gt(bottom, price)) {
        boxes.splice(k, 1);
        boxesU.splice(k, 1);
        boxesL.splice(k, 1);
        for (const list of lineArrays)
          list.splice(k, 1);
        sentiments = [];
        if (up)
          broke = true;
        else
          brokeDown = true;
        continue;
      }
      for (const b of [boxes[k], boxesU[k], boxesL[k]])
        if (!b.dead)
          b.right = i;
      for (const list of lineArrays)
        if (!list[k].dead)
          list[k].x2 = i;
      const p = profile(i, leftOf(boxes[k]), top, bottom);
      const binMax = array.max(p.binlen);
      const btMax = array.max(p.bintype);
      const maxAbsBt = Math.max(Math.abs(btMax), Math.abs(array.min(p.bintype)));
      for (let r = 0; r <= RES - 1; r++) {
        const boxRight = i + 7 + SCALE;
        const boxLeft = boxRight - Math.round(p.binlen[r]) / Math.round(binMax) * SCALE;
        const gradient = gradientOf(p, r, binMax);
        profileBoxes.push(newBox(Math.trunc(boxLeft), p.top[r], boxRight, p.bottom[r], gradient, gradient));
        const cLeft = leftOf(boxes[k]);
        const cRight = rightOf(boxes[k]);
        const shifted = Math.trunc(cLeft - (cRight - cLeft) * 0.15);
        if (r >= sentiments.length)
          throw new Error(`Index ${r} is out of bounds, array size is ${sentiments.length}`);
        const box = sentiments[r];
        const signed = p.bintype[r];
        const mag = Math.abs(signed);
        const ratio = gt(maxAbsBt, 0) ? mag / maxAbsBt : 0;
        const tr = Math.trunc(100 - Math.round(ratio * 100));
        const base = gt(signed, 0) ? green : red;
        const col = Number.isNaN(tr) ? null : color.from_gradient(tr, 0, 100, base, chartBg);
        if (!box.dead) {
          box.left = shifted;
          box.bg = col == null ? "transparent" : String(col);
          box.border = box.bg;
          box.text = str.tostring(100 * Math.abs(signed) / Math.abs(btMax), "percent");
        }
        if (r === RES - 1) {
          for (const list of lineArrays)
            if (!list[k].dead)
              list[k].x1 = shifted;
        }
      }
      sentimentTexts(p, bar.close, (top + bottom) / 2, boxesU[k], boxesL[k], true);
    }
    channelBreak.push(broke);
    channelBreakDown.push(brokeDown);
  }
  const sinceOf = (flags) => A(ta.barssince(S(flags.map((x) => x ? 1 : 0)))).map((v) => Math.max(Number.isFinite(v) ? v : 0, 1));
  const trndUp = taCore.sma(low, sinceOf(channelBreak));
  const trndDn = taCore.sma(high, sinceOf(channelBreakDown));
  const crossUnder = callsite.crossunder();
  const crossOver = callsite.crossover();
  let activeUp = false;
  let activeDn = false;
  const midp = bars.map((b) => (b.close + b.open) / 2);
  const plot0 = [];
  const plot1 = [];
  const plot2 = [];
  const markers = [];
  for (let i = 0; i < n; i++) {
    const bar = bars[i];
    if (channelBreak[i])
      activeUp = true;
    if (activeUp && crossUnder(bar.close, trndUp[i]))
      activeUp = false;
    if (channelBreakDown[i])
      activeDn = true;
    if (activeDn && crossOver(bar.close, trndDn[i]))
      activeDn = false;
    plot0.push({ time: bar.time, value: midp[i] });
    plot1.push({ time: bar.time, value: activeUp ? trndUp[i] : NaN, color: green });
    plot2.push({ time: bar.time, value: activeDn ? trndDn[i] : NaN, color: red });
    if (channelBreak[i] && i >= 2) {
      markers.push({
        time: bar.time,
        position: "atPriceMiddle",
        price: Math.min(low[i], low[i - 1], low[i - 2]),
        shape: "circle",
        color: "transparent",
        text: "\u25B2",
        textColor: green,
        size: "tiny"
      });
    }
    if (channelBreakDown[i] && i >= 2) {
      markers.push({
        time: bar.time,
        position: "atPriceMiddle",
        price: Math.max(high[i], high[i - 1], high[i - 2]),
        shape: "circle",
        color: "transparent",
        text: "\u25BC",
        textColor: red,
        size: "tiny"
      });
    }
  }
  const fills = [
    // fill(mid, b1, midp, trnd_up, color.new(chart.bg_color, 70), color.new(green, 70), "Bullish Fill")
    {
      plot1: "plot0",
      plot2: "plot1",
      options: { title: "Bullish Fill" },
      gradient: {
        topValue: midp,
        bottomValue: trndUp,
        topColor: new Array(n).fill(C(chartBg, 70)),
        bottomColor: new Array(n).fill(C(green, 70))
      }
    },
    // fill(mid, b2, trnd_dn, midp, color.new(red, 70), color.new(chart.bg_color, 70), "Bearish Fill")
    {
      plot1: "plot0",
      plot2: "plot2",
      options: { title: "Bearish Fill" },
      gradient: {
        topValue: trndDn,
        bottomValue: midp,
        topColor: new Array(n).fill(C(red, 70)),
        bottomColor: new Array(n).fill(C(chartBg, 70))
      }
    }
  ];
  const interval = barInterval(bars);
  const time = (index) => index >= 0 ? barTime(bars, index, interval) : bars[0].time + index * interval;
  const drawn = (...values) => values.every((v) => Number.isFinite(v));
  const boxOut = allBoxes.filter((b) => drawn(b.left, b.right, b.top, b.bottom)).map((b) => ({
    time1: time(b.left),
    price1: b.top,
    time2: time(b.right),
    price2: b.bottom,
    bgColor: b.bg,
    borderColor: b.border,
    borderWidth: 1,
    borderStyle: "solid",
    text: b.text,
    textColor: b.textColor,
    textSize: "auto"
  }));
  const lineOut = allLines.filter((ln) => drawn(ln.x1, ln.x2, ln.y)).map((ln) => ({
    time1: time(ln.x1),
    price1: ln.y,
    time2: time(ln.x2),
    price2: ln.y,
    color: ln.color,
    width: ln.width,
    style: ln.style
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1, plot2 },
    fills,
    markers,
    lines: lineOut,
    boxes: boxOut,
    // alertcondition(newChannel, ...) / alertcondition(channelBreak, ...) / alertcondition(channelBreak_, ...)
    alerts: alertStates(alertConditions, bars, [newChannel, channelBreak, channelBreakDown])
  };
}
var alertConditions = [
  { id: "alert0", title: "Channel Formed", message: "A new channel has formed." },
  { id: "alert1", title: "Bullish Channel Break", message: "Price broke above the channel." },
  { id: "alert2", title: "Bearish Channel Break", message: "Price broke below the channel." }
];
var VolumeSentimentBreakoutChannels = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeSentimentBreakoutChannels,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

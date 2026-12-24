import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  upDownVolumeOfChartBars
} from "./chunk-A7RLO2VJ.js";
import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/smart-money-breakout-channels.ts
import {
  ta,
  Series,
  color,
  math,
  str,
  timeframe,
  callsite,
  barTime,
  box,
  line,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  overlap: false,
  strong: true,
  normLength: 100,
  length: 14,
  showVolume: true,
  volMode: "Comparison",
  tf: "1",
  volScale: 0.5,
  textSize: "Tiny",
  green: "#00ffbb",
  red: "#ff1100"
};
var inputConfig = [
  {
    id: "overlap",
    type: "bool",
    title: "Nested Channels",
    defval: false,
    group: "Main Settings",
    tooltip: "When enabled, allows multiple channels to overlap. When disabled, only one channel can exist at a time. Overlapping channels can show multiple breakout levels simultaneously."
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
    id: "showVolume",
    type: "bool",
    title: "Show Volume Analysis",
    defval: true,
    group: "Volume Analysis",
    tooltip: "When enabled, displays volume analysis as candle-like bars within the channel. This helps identify volume patterns that may precede breakouts."
  },
  {
    id: "volMode",
    type: "string",
    title: "Volume Display Mode",
    defval: "Comparison",
    options: ["Volume", "Comparison", "Delta"],
    group: "Volume Analysis",
    tooltip: "Volume: Shows total volume as symmetrical bars. Comparison: Shows up volume above midline, down volume below. Delta: Shows net volume delta (positive above, negative below midline)."
  },
  {
    id: "tf",
    type: "timeframe",
    title: "Volume Delta Timeframe Source",
    defval: "1",
    group: "Volume Analysis",
    tooltip: "The timeframe used to calculate volume delta data. Lower timeframes provide more granular volume analysis but may be noisier."
  },
  {
    id: "volScale",
    type: "float",
    title: "Volume Scale",
    defval: 0.5,
    min: 0.1,
    max: 2,
    step: 0.1,
    group: "Volume Analysis",
    tooltip: "Adjusts the height of volume bars relative to channel size. Higher values make volume bars more prominent, lower values make them more subtle."
  },
  {
    id: "textSize",
    type: "string",
    title: "Volume Text Size",
    defval: "Tiny",
    options: ["Tiny", "Small", "Medium", "Large"],
    group: "Appearance",
    tooltip: "Size of the volume text at the corner of the channels."
  },
  {
    id: "green",
    type: "color",
    title: "Bullish Colour",
    defval: "#00ffbb",
    group: "Appearance",
    tooltip: "Primary colour for bullish visual elements. Adjust for preferred palette \u2013 affects bars, fills, and labels when momentum is positive."
  },
  {
    id: "red",
    type: "color",
    title: "Bearish Colour",
    defval: "#ff1100",
    group: "Appearance",
    tooltip: "Primary colour for bearish visual elements. Adjust for preferred palette \u2013 affects bars, fills, and labels when momentum is negative."
  }
];
var plotConfig = [];
var metadata = {
  title: "Smart Money Breakout Channels [AlgoAlpha]",
  shortTitle: "AlgoAlpha - Breakout Channels",
  overlay: true
};
var MAX_BOXES = 500;
var MAX_LINES = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => a - b >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { overlap, strong, length, volMode } = cfg;
  const chartFg = foregroundColorOf(chart);
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  const chartTf = chartTimeframe(bars, chart);
  if (chartTf !== "" && timeframe.in_seconds(cfg.tf) > timeframe.in_seconds(chartTf)) {
    throw new Error(`Invalid lower timeframe: '${cfg.tf}'. The timeframe must be lower than or equal to '${chartTf}'`);
  }
  const { up: uv, down: dv, delta: vold } = upDownVolumeOfChartBars(bars);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const volume = bars.map((b) => b.volume ?? NaN);
  const lowestLow = A(ta.lowest(S(low), cfg.normLength));
  const highestHigh = A(ta.highest(S(high), cfg.normLength));
  const normalizedPrice = bars.map((b, i) => (b.close - lowestLow[i]) / (highestHigh[i] - lowestLow[i]));
  const vol = ta.stdev(S(normalizedPrice), 14);
  const upper = A(ta.highestbars(vol, length + 1)).map((v) => (v + length) / length);
  const lower = A(ta.lowestbars(vol, length + 1)).map((v) => (v + length) / length);
  const lowerOverUpper = A(ta.crossover(S(lower), S(upper))).map((v) => Boolean(v));
  const upperOverLower = A(ta.crossover(S(upper), S(lower))).map((v) => Boolean(v));
  const since = A(ta.barssince(S(lowerOverUpper.map((x) => x ? 1 : 0))));
  const duration = since.map((v) => Math.max(Number.isFinite(v) ? v : 0, 1));
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  const smoothedVol = A(ta.sma(S(volume), 20));
  const atr = A(ta.atr(bars, length));
  const fg90 = String(color.new(chartFg, 90));
  const fg50 = String(color.new(chartFg, 50));
  const fg30 = String(color.new(chartFg, 30));
  const red70 = String(color.new(cfg.red, 70));
  const green70 = String(color.new(cfg.green, 70));
  const textSize = { Tiny: "tiny", Small: "small", Medium: "normal", Large: "large" }[cfg.textSize];
  const kText = (v) => `${str.tostring(math.round(v / 1e3, 1))}K`;
  resetDrawings({ box: MAX_BOXES, line: MAX_LINES });
  const boxes = [];
  const boxesU = [];
  const boxesL = [];
  const centerLines = [];
  const bandBoxes = /* @__PURE__ */ new Set();
  const newBox = (left, top, right, bottom, bg) => box.new(left, top, right, bottom, "transparent", void 0, void 0, void 0, void 0, bg);
  const markers = [];
  const upCandles = [];
  const downCandles = [];
  const labels = [];
  const tables = [];
  let hvold = NaN;
  let lvold = NaN;
  const flags = [new Array(n).fill(false), new Array(n).fill(false), new Array(n).fill(false)];
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const bar = bars[i];
      const h = highestSite(bar.high, duration[i]);
      const l = lowestSite(bar.low, duration[i]);
      let upbreak = 0;
      let downbreak = 0;
      if (i === 0) {
        hvold = vold[i];
        lvold = vold[i];
      }
      if (lowerOverUpper[i]) {
        hvold = vold[i];
        lvold = vold[i];
      }
      if (gt(vold[i], hvold))
        hvold = vold[i];
      if (gt(lvold, vold[i]))
        lvold = vold[i];
      const vola = atr[i] / 2;
      if (upperOverLower[i] && duration[i] > 10) {
        const canCreate = overlap || !boxes.some((b) => gt(h, box.get_bottom(b)) && gt(box.get_top(b), l));
        if (canCreate) {
          const left = i - duration[i];
          boxes.unshift(newBox(left, h, i, l, fg90));
          boxesU.unshift(newBox(left, h, i, h - vola, red70));
          boxesL.unshift(newBox(left, l + vola, i, l, green70));
          bandBoxes.add(boxesU[0]).add(boxesL[0]);
          const centerY = (h + l) / 2;
          centerLines.unshift(line.new(left, centerY, i, centerY, "bar_index", "none", fg50, "dashed", 1));
          flags[0][i] = true;
        }
      }
      const price = strong ? (bar.close + bar.open) / 2 : bar.close;
      for (let k = 0; k <= boxes.length - 1; k++) {
        const top = box.get_top(boxes[k]);
        const bottom = box.get_bottom(boxes[k]);
        const isUp = gt(price, top);
        if (isUp || gt(bottom, price)) {
          if (isUp)
            upbreak = bottom;
          else
            downbreak = top;
          flags[isUp ? 1 : 2][i] = true;
          boxes.splice(k, 1);
          boxesU.splice(k, 1);
          boxesL.splice(k, 1);
          centerLines.splice(k, 1);
        } else {
          for (const b of [boxes[k], boxesU[k], boxesL[k]])
            box.set_right(b, i);
          line.set_x2(centerLines[k], i);
          const volText = volMode === "Volume" ? kText(volume[i]) : volMode === "Comparison" ? `${kText(uv[i])}/${kText(dv[i])}` : kText(vold[i]);
          const above = gt(price, (top + bottom) / 2);
          const withText = above ? boxesL[k] : boxesU[k];
          const without = above ? boxesU[k] : boxesL[k];
          box.set_text(withText, volText);
          box.set_text_halign(withText, "right");
          box.set_text_color(withText, fg30);
          box.set_text_size(withText, textSize);
          box.set_text(without, "");
        }
      }
      if (boxes.length > 0 && cfg.showVolume) {
        const topBound = box.get_top(boxes[0]);
        const bottomBound = box.get_bottom(boxes[0]);
        const mid = (topBound + bottomBound) / 2;
        const quarter = (topBound - bottomBound) * cfg.volScale / 4;
        let upHeight;
        let downHeight;
        let upColor = cfg.green;
        let downColor = cfg.red;
        if (volMode === "Volume") {
          const ratio = volume[i] / smoothedVol[i];
          upHeight = ratio * quarter;
          downHeight = -upHeight;
          const transparency = math.max(20, math.min(80, 80 - (ratio - 0.5) * 40));
          upColor = String(color.new(chartFg, transparency));
          downColor = upColor;
        } else if (volMode === "Comparison") {
          upHeight = Number.isNaN(uv[i]) ? 0 : uv[i] / smoothedVol[i] * quarter;
          downHeight = Number.isNaN(dv[i]) ? 0 : dv[i] / smoothedVol[i] * quarter;
        } else {
          const deltaHeight = Number.isNaN(vold[i]) ? 0 : Math.abs(vold[i] / smoothedVol[i]) * quarter;
          const positive = ge(vold[i], 0);
          upHeight = positive ? deltaHeight : 0;
          downHeight = positive ? 0 : -deltaHeight;
        }
        if (Number.isFinite(mid) && Number.isFinite(upHeight)) {
          upCandles.push({
            time: bar.time,
            open: mid,
            high: mid + upHeight,
            low: mid,
            close: mid + upHeight,
            color: upColor,
            wickColor: upColor,
            borderColor: upColor
          });
        }
        if (Number.isFinite(mid) && Number.isFinite(downHeight)) {
          downCandles.push({
            time: bar.time,
            open: mid,
            high: mid,
            low: mid + downHeight,
            close: mid + downHeight,
            color: downColor,
            wickColor: downColor,
            borderColor: downColor
          });
        }
      }
      if (!Number.isNaN(upbreak) && !eq(upbreak, 0)) {
        markers.push({
          time: bar.time,
          position: "atPriceBottom",
          price: upbreak,
          shape: "labelUp",
          color: cfg.green,
          text: "\u25B2",
          textColor: chartFg
        });
      }
      if (!Number.isNaN(downbreak) && !eq(downbreak, 0)) {
        markers.push({
          time: bar.time,
          position: "atPriceTop",
          price: downbreak,
          shape: "labelDown",
          color: cfg.red,
          text: "\u25BC",
          textColor: chartFg
        });
      }
      if (i === n - 1 && boxes.length > 0 && eq(upbreak, 0) && eq(downbreak, 0)) {
        const topBound = box.get_top(boxes[0]);
        const bottomBound = box.get_bottom(boxes[0]);
        if (!Number.isNaN(topBound) && !Number.isNaN(bottomBound) && !eq(topBound, bottomBound)) {
          const segments = 21;
          const segLen = (topBound - bottomBound) / segments;
          for (let k = 0; k <= segments - 1; k++) {
            const y1 = topBound - k * segLen;
            const y2 = topBound - (k + 1) * segLen;
            const segCol = String(color.from_gradient(y1, bottomBound, topBound, cfg.red, cfg.green));
            line.new(i + 2, y1, i + 2, y2, "bar_index", "none", segCol, "solid", 4);
          }
          let delvol = -100 * 2 * ((vold[i] - lvold) / (hvold - lvold) - 0.5);
          delvol = math.max(math.min(delvol, 100), -100);
          const pointerPos = topBound - (delvol + 100) / 200 * (topBound - bottomBound);
          if (Number.isFinite(pointerPos)) {
            labels.push({
              time: barTime(bars, i + 3),
              price: pointerPos,
              text: "\u25C0",
              color: "transparent",
              textColor: chartFg,
              size: "small",
              style: "label_left"
            });
          }
        }
      }
      if (Number.isNaN(volume[i]) && tables.length === 0) {
        tables.push({
          position: "top_right",
          columns: 1,
          rows: 1,
          bgColor: cfg.red,
          borderWidth: 1,
          borderColor: chartFg,
          frameColor: chartFg,
          frameWidth: 1,
          cells: [{
            column: 0,
            row: 0,
            text: "Volume not available\nGauge may not work as expected",
            textColor: chartFg,
            textHAlign: "center",
            textSize: "small"
          }]
        });
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const time = (index) => barTime(bars, index);
  const boxOut = box.all().map((b) => ({
    time1: time(b.left),
    price1: b.top,
    time2: time(b.right),
    price2: b.bottom,
    bgColor: String(b.bgcolor),
    borderColor: "transparent",
    ...bandBoxes.has(b) ? { text: b.text ?? "" } : {},
    // the text design is set together with a text that is not empty
    ...b.text_halign === "right" ? { textHAlign: "right", textColor: String(b.text_color), textSize: b.text_size } : {}
  }));
  const lineOut = line.all().map((ln) => ({
    time1: time(ln.x1),
    price1: ln.y1,
    time2: time(ln.x2),
    price2: ln.y2,
    color: String(ln.color),
    width: ln.width,
    style: ln.style
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    plotCandles: { volumeUp: upCandles, volumeDown: downCandles },
    lines: lineOut,
    boxes: boxOut,
    labels,
    tables,
    alerts: alertStates(alertConditions, bars, flags)
  };
}
var alertConditions = [
  { id: "alert0", title: "New Channel Formation", message: "A new breakout channel has been formed" },
  { id: "alert1", title: "Bullish Breakout", message: "Price has broken out above the channel (bullish signal)" },
  { id: "alert2", title: "Bearish Breakout", message: "Price has broken out below the channel (bearish signal)" }
];
var SmartMoneyBreakoutChannels = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  SmartMoneyBreakoutChannels,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

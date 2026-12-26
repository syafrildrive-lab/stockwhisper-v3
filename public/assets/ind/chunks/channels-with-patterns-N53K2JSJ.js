import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/channels-with-patterns.ts
import {
  ta,
  Series,
  callsite,
  color,
  line,
  linefill,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  preset: "User",
  style: "Wick",
  breakStyle: "High/Low",
  instant: true,
  atrLength: 10,
  offset: 5,
  atrMultiplier: 4,
  padding: 50,
  pivotLength: 10,
  lookForward: 15,
  avgLength: 18,
  enableHammer: true,
  enableIhammer: true,
  enableBullishEngulfing: true,
  enableBearishEngulfing: true,
  extend: true,
  showBreakLabel: true,
  historyLength: 5,
  topColor: "#337C4F",
  bottomColor: "#A52D2D",
  lineOpacity: 100,
  centerColor: "#787B86",
  centerOpacity: 100,
  fillOpacity: 30,
  breakUpColor: "#337C4F87",
  breakDownColor: "#A52D2D87",
  textColor: "#EAEAEA",
  hColor: "#337C4F87",
  ihColor: "#2D3FA587",
  bullishEngulfingColor: "#337C4F87",
  bearishEngulfingColor: "#A53B2D87",
  candleTextColor: "#EAEAEA",
  newChannelAlert: true,
  breakAlert: true,
  hammerAlert: true,
  ihammerAlert: true,
  bullishEngulfingAlert: true,
  bearishEngulfingAlert: true
};
var G_SET = "Settings";
var G_ATR = "ATR";
var G_PIVOT = "Pivot";
var G_SMOOTH = "Smoothing";
var G_PAT = "Candle Patterns";
var G_VIEW = "View";
var G_COL = "Channel Collor";
var G_PATCOL = "Candle Pattern Color";
var G_ALERTS = "Alerts";
var ZONE_TT = " They will only appear inside of a reversal zone.";
var inputConfig = [
  {
    id: "preset",
    type: "string",
    title: "Presets",
    defval: "User",
    options: ["User", "Stocks", "Forex", "Crypto"],
    group: G_SET,
    tooltip: "Choose a preset configuration. 'User' allows custom settings, while others are tailored for specific markets."
  },
  {
    id: "style",
    type: "string",
    title: "Style",
    defval: "Wick",
    options: ["Wick", "Body"],
    group: G_SET,
    tooltip: "Select 'Wick' or 'Body' to define pivot points based on candlestick wicks or bodies."
  },
  {
    id: "breakStyle",
    type: "string",
    title: "Break Style",
    defval: "High/Low",
    options: ["Close", "High/Low"],
    group: G_SET,
    tooltip: "Choose 'Close' to use closing price or 'High/Low' for high/low price to identify channel breaks."
  },
  {
    id: "instant",
    type: "bool",
    title: "Instant Mode",
    defval: true,
    group: G_SET,
    tooltip: "Enable to initiate channels immediately upon potential formation, providing faster channel updates."
  },
  {
    id: "atrLength",
    type: "int",
    title: "ATR Length",
    defval: 10,
    min: 1,
    group: G_ATR,
    tooltip: "Set the lookback period for Average True Range (ATR), influencing channel offset and size."
  },
  {
    id: "offset",
    type: "float",
    title: "Offset Center",
    defval: 5,
    group: G_ATR,
    tooltip: "Adjust the channel's vertical offset to optimize channel formation."
  },
  {
    id: "atrMultiplier",
    type: "float",
    title: "Size",
    defval: 4,
    min: 0.25,
    step: 0.25,
    group: G_ATR,
    tooltip: "Modify the overall size of the channel relative to ATR."
  },
  {
    id: "padding",
    type: "float",
    title: "Padding %",
    defval: 50,
    min: 0,
    max: 100,
    group: G_ATR,
    tooltip: "Adjust the channel's top and bottom quarter. 50% is perfectly in between the top and center, 100% is up to the center, and 0% is at the maximum."
  },
  {
    id: "pivotLength",
    type: "int",
    title: "Pivot Length",
    defval: 10,
    min: 1,
    group: G_PIVOT,
    tooltip: "Determine the lookback length for pivot points, affecting channel formation."
  },
  {
    id: "lookForward",
    type: "int",
    title: "Pivot Look Forward",
    defval: 15,
    min: 1,
    group: G_PIVOT,
    tooltip: "Set the lookforward length for pivots, impacting channel initiation delay."
  },
  {
    id: "avgLength",
    type: "int",
    title: "Average H/L Length",
    defval: 18,
    min: 1,
    group: G_SMOOTH,
    tooltip: "Control smoothing level for high/low prices, influencing channel slope. Higher values lead to smoother, less reactive channels."
  },
  {
    id: "enableHammer",
    type: "bool",
    title: "Enable Hammer",
    defval: true,
    group: G_PAT,
    tooltip: "Enable this to see high probability Hammer patterns." + ZONE_TT
  },
  {
    id: "enableIhammer",
    type: "bool",
    title: "Enable Inverted Hammer",
    defval: true,
    group: G_PAT,
    tooltip: "Enable this to see high probability Inverted Hammer patterns." + ZONE_TT
  },
  {
    id: "enableBullishEngulfing",
    type: "bool",
    title: "Enable Bullish Englufing",
    defval: true,
    group: G_PAT,
    tooltip: "Enable this to see high probability Bullish Englufing patterns." + ZONE_TT
  },
  {
    id: "enableBearishEngulfing",
    type: "bool",
    title: "Enable Bearish Engulfing",
    defval: true,
    group: G_PAT,
    tooltip: "Enable this to see high probability Bearish Engulfing." + ZONE_TT
  },
  {
    id: "extend",
    type: "bool",
    title: "Extend Channel",
    defval: true,
    group: G_VIEW,
    tooltip: "Enable to extend channel while it is active."
  },
  {
    id: "showBreakLabel",
    type: "bool",
    title: "Show Break Label",
    defval: true,
    group: G_VIEW,
    tooltip: "Enable to show channel break label."
  },
  {
    id: "historyLength",
    type: "int",
    title: "Channel History Length",
    defval: 5,
    min: 1,
    max: 100,
    group: G_VIEW,
    tooltip: "Specify the number of historical channels to display on the chart."
  },
  { id: "topColor", type: "color", title: "Channel Colors", defval: "#337C4F", inline: "Color", group: G_COL },
  { id: "bottomColor", type: "color", title: "", defval: "#A52D2D", inline: "Color", group: G_COL },
  {
    id: "lineOpacity",
    type: "int",
    title: "",
    defval: 100,
    min: 0,
    max: 100,
    inline: "Color",
    group: G_COL,
    tooltip: "Adjust the transparency of channel lines."
  },
  { id: "centerColor", type: "color", title: "Center Color", defval: "#787B86", inline: "Center Color", group: G_COL },
  {
    id: "centerOpacity",
    type: "int",
    title: "",
    defval: 100,
    min: 0,
    max: 100,
    inline: "Center Color",
    group: G_COL,
    tooltip: "Set the transparency of the center channel line."
  },
  {
    id: "fillOpacity",
    type: "int",
    title: "Channel Fill Transparency",
    defval: 30,
    min: 0,
    max: 100,
    group: G_COL,
    tooltip: "Modify the transparency of the area between channel lines for better visual clarity."
  },
  { id: "breakUpColor", type: "color", title: "Break Colors", defval: "#337C4F87", inline: "Break", group: G_COL },
  { id: "breakDownColor", type: "color", title: "", defval: "#A52D2D87", inline: "Break", group: G_COL },
  { id: "textColor", type: "color", title: "Break Lable Text Color", defval: "#EAEAEA", group: G_COL },
  { id: "hColor", type: "color", title: "Bullish Hammer Color", defval: "#337C4F87", group: G_PATCOL },
  { id: "ihColor", type: "color", title: "Bearish Inverted Hammer Color", defval: "#2D3FA587", group: G_PATCOL },
  { id: "bullishEngulfingColor", type: "color", title: "Bullish Englufing Color", defval: "#337C4F87", group: G_PATCOL },
  { id: "bearishEngulfingColor", type: "color", title: "Bearish Engulfing Color", defval: "#A53B2D87", group: G_PATCOL },
  { id: "candleTextColor", type: "color", title: "Candle Pattern Text Color", defval: "#EAEAEA", group: G_PATCOL },
  { id: "newChannelAlert", type: "bool", title: "New Channel Alert", defval: true, group: G_ALERTS },
  { id: "breakAlert", type: "bool", title: "Channel Break Alert", defval: true, group: G_ALERTS },
  { id: "hammerAlert", type: "bool", title: "Hammer Alert", defval: true, group: G_ALERTS },
  { id: "ihammerAlert", type: "bool", title: "Inverted Hammer Alert", defval: true, group: G_ALERTS },
  { id: "bullishEngulfingAlert", type: "bool", title: "Bullish Engulfing Alert", defval: true, group: G_ALERTS },
  { id: "bearishEngulfingAlert", type: "bool", title: "Bearish Engulfing Alert", defval: true, group: G_ALERTS }
];
var plotConfig = [];
var metadata = {
  title: "Channels With Patterns [ChartPrime]",
  shortTitle: "Channels With Patterns [ChartPrime]",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var ne0 = (x) => !isNaN(x) && Math.abs(x) > EPS;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const confirmed = (i) => i < n - 1 || lastConfirmed;
  const user = {
    style: cfg.style,
    breakStyle: cfg.breakStyle === "Close",
    instant: cfg.instant,
    offset: cfg.offset * 0.125,
    atrLength: cfg.atrLength,
    atrMultiplier: cfg.atrMultiplier,
    length: cfg.pivotLength,
    lookForward: cfg.lookForward,
    avgLength: cfg.avgLength
  };
  const preset = (offset, atrLength, atrMultiplier) => ({
    style: "Wick",
    breakStyle: false,
    instant: true,
    offset,
    atrLength,
    atrMultiplier,
    length: 10,
    lookForward: 15,
    avgLength: 18
  });
  const s = cfg.preset === "Stocks" ? preset(10 * 0.125, 10, 4) : cfg.preset === "Forex" ? preset(14 * 0.125, 100, 5) : cfg.preset === "Crypto" ? preset(8 * 0.125, 10, 4) : user;
  const lineTrans = 100 - cfg.lineOpacity;
  const centerTrans = 100 - cfg.centerOpacity;
  const fillTrans = 100 - cfg.fillOpacity;
  const padding = cfg.padding / 100 * 4;
  const wick = s.style === "Wick";
  const topLevel = bars.map((b) => wick ? b.high : Math.max(b.open, b.close));
  const bottomLevel = bars.map((b) => wick ? b.low : Math.min(b.open, b.close));
  const atr = [];
  const catr = [];
  {
    const alpha = 1 / (s.atrLength + 1);
    let smoothed = NaN;
    let ema = NaN;
    for (let i = 0; i < n; i++) {
      const b = bars[i];
      const tr = i === 0 ? b.high - b.low : Math.max(Math.max(b.high - b.low, Math.abs(b.high - bars[i - 1].close)), Math.abs(b.low - bars[i - 1].close));
      smoothed = alpha * tr + (1 - alpha) * (isNaN(smoothed) ? 0 : smoothed);
      atr.push(smoothed);
      const taTr = i === 0 ? NaN : tr;
      const count = i + 1;
      ema = (1 - 2 / (count + 1)) * (isNaN(ema) ? 0 : ema) + 2 / (count + 1) * taTr;
      catr.push(ema / 8.71875);
    }
  }
  const avgH = ta.sma(Series.fromArray(bars, topLevel), s.avgLength).toArray();
  const avgL = ta.sma(Series.fromArray(bars, bottomLevel), s.avgLength).toArray();
  const ph = ta.pivothigh(Series.fromArray(bars, topLevel), s.length, s.lookForward).toArray();
  const pl = ta.pivotlow(Series.fromArray(bars, bottomLevel), s.length, s.lookForward).toArray();
  const sinceHigh = callsite.barssince();
  const sinceLow = callsite.barssince();
  const bodyTop = bars.map((b) => Math.max(b.open, b.close));
  const bodyBottom = bars.map((b) => Math.min(b.open, b.close));
  const bodyRange = bodyTop.map((t, i) => t - bodyBottom[i]);
  const topWick = bars.map((b, i) => b.high - bodyTop[i]);
  const bottomWick = bars.map((b, i) => bodyBottom[i] - b.low);
  const avgBody = ta.ema(Series.fromArray(bars, bodyRange), 14).toArray();
  const avgTopWick = ta.ema(Series.fromArray(bars, topWick), 14).toArray();
  const avgBottomWick = ta.ema(Series.fromArray(bars, bottomWick), 14).toArray();
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const topCol = String(color.new(cfg.topColor, lineTrans));
  const bottomCol = String(color.new(cfg.bottomColor, lineTrans));
  const centerCol = String(color.new(cfg.centerColor, centerTrans));
  const topFillCol = String(color.new(cfg.topColor, fillTrans));
  const bottomFillCol = String(color.new(cfg.bottomColor, fillTrans));
  const constructor = () => {
    const top = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, topCol);
    const midTop = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, topCol);
    const center = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, centerCol, "dashed");
    const midBottom = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, bottomCol);
    const bottom = line.new(NaN, NaN, NaN, NaN, "bar_index", void 0, bottomCol);
    const topFill = linefill.new(top, midTop, topFillCol);
    const bottomFill = linefill.new(bottom, midBottom, bottomFillCol);
    return { top, midTop, center, midBottom, bottom, topFill, bottomFill, labels: [], delta: 0 };
  };
  const linesOf = (ch) => [ch.top, ch.midTop, ch.center, ch.midBottom, ch.bottom];
  const destructor = (ch) => {
    for (let k = ch.labels.length - 1; k >= 0; k--) {
      label.delete(ch.labels[k]);
      ch.labels.splice(k, 1);
    }
    linefill.delete(ch.topFill);
    linefill.delete(ch.bottomFill);
    for (const l of linesOf(ch))
      line.delete(l);
  };
  const setExtend = (ch, condition) => {
    for (const l of linesOf(ch))
      line.set_extend(l, condition ? "right" : "none");
  };
  const alertCalls = [];
  const history = [];
  let active = false;
  let last = null;
  let highPrice = NaN;
  let highIndex = NaN;
  let lowPrice = NaN;
  let lowIndex = NaN;
  let prevCall = null;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const alert = (message) => alertCalls.push({ time: b.time, message, freq: "once_per_bar" });
    const isConfirmed = confirmed(i);
    const highFlag = !isNaN(ph[i] ?? NaN);
    const sinceHighFlag = sinceHigh(highFlag);
    if (highFlag) {
      highPrice = topLevel[i - s.lookForward];
      highIndex = i - s.lookForward;
    }
    const lowFlag = !isNaN(pl[i] ?? NaN);
    const sinceLowFlag = sinceLow(lowFlag);
    if (lowFlag) {
      lowPrice = bottomLevel[i - s.lookForward];
      lowIndex = i - s.lookForward;
    }
    const upDelta = (avgL[i] - catr[i] - lowPrice) / (s.lookForward + sinceLowFlag);
    const downDelta = (avgH[i] + catr[i] - highPrice) / (s.lookForward + sinceHighFlag);
    const breakUp = s.breakStyle ? b.close : b.low;
    const breakDown = s.breakStyle ? b.close : b.high;
    const initChannel = (polarity) => {
      const a = atr[i] * s.atrMultiplier;
      const buffer = a / 7;
      const offset = atr[i] * 4 / 7 * s.offset;
      let topY1;
      let topY2;
      let bottomY1;
      let bottomY2;
      let start;
      if (polarity) {
        topY1 = lowPrice + a + buffer - offset;
        topY2 = avgL[i] - catr[i] + a + buffer - offset;
        bottomY1 = lowPrice - buffer - offset;
        bottomY2 = avgL[i] - catr[i] - buffer - offset;
        start = i - s.lookForward - sinceLowFlag;
      } else {
        topY1 = highPrice + buffer + offset;
        topY2 = avgH[i] + catr[i] + buffer + offset;
        bottomY1 = highPrice - a - buffer + offset;
        bottomY2 = avgH[i] + catr[i] - a - buffer + offset;
        start = i - s.lookForward - sinceHighFlag;
      }
      const midTopY1 = topY1 - buffer * padding;
      const midTopY2 = topY2 - buffer * padding;
      const centerY1 = (topY1 + bottomY1) / 2;
      const centerY2 = (topY2 + bottomY2) / 2;
      const midBottomY1 = bottomY1 + buffer * padding;
      const midBottomY2 = bottomY2 + buffer * padding;
      const ch = constructor();
      ch.delta = polarity ? upDelta : downDelta;
      const set = (l, y1, y2) => {
        line.set_xy1(l, start, y1);
        line.set_xy2(l, i, y2);
      };
      set(ch.top, topY1, topY2);
      set(ch.midTop, midTopY1, midTopY2);
      set(ch.center, centerY1, centerY2);
      set(ch.midBottom, midBottomY1, midBottomY2);
      set(ch.bottom, bottomY1, bottomY2);
      setExtend(ch, cfg.extend);
      return ch;
    };
    const breakCondition = (ch, top, bottom, del) => {
      const up = gt(top, line.get_y2(ch.top));
      const down = lt(bottom, line.get_y2(ch.bottom));
      const condition = up || down;
      if (del) {
        if (condition)
          destructor(ch);
        return condition;
      }
      if (up) {
        if (cfg.showBreakLabel) {
          ch.labels.push(label.new(i, b.low, "Break Up", "bar_index", "belowbar", cfg.breakUpColor, "label_up", cfg.textColor));
        }
        if (cfg.breakAlert)
          alert("Channel Break Up");
      }
      if (down) {
        if (cfg.showBreakLabel) {
          ch.labels.push(label.new(i, b.high, "Break Down", "bar_index", "abovebar", cfg.breakDownColor, "label_down", cfg.textColor));
        }
        if (cfg.breakAlert)
          alert("Channel Break Down");
      }
      return condition;
    };
    const extendHistory = () => {
      if (history.length > 0)
        setExtend(history[history.length - 1], false);
    };
    const notActive = !active && isConfirmed;
    const goingUp = lt(lowPrice, b.low);
    const goingDown = gt(highPrice, b.high);
    const instantUp = lowIndex > highIndex && last !== true && s.instant;
    const instantDown = lowIndex < highIndex && last === true && s.instant;
    if ((lowFlag || instantUp) && notActive && goingUp) {
      active = true;
      const ch = initChannel(true);
      if (breakCondition(ch, b.high, b.low, true)) {
        active = false;
      } else {
        alert("New Bullish Channel");
        last = true;
        extendHistory();
        history.push(ch);
      }
    }
    if ((highFlag || instantDown) && notActive && goingDown) {
      active = true;
      const ch = initChannel(false);
      if (breakCondition(ch, b.high, b.low, true)) {
        destructor(ch);
        active = false;
      } else {
        alert("New Bearish Channel");
        last = false;
        extendHistory();
        history.push(ch);
      }
    }
    if (active) {
      const ch = history[history.length - 1];
      for (const l of linesOf(ch))
        line.set_xy2(l, i, line.get_y2(l) + ch.delta);
      const hl2 = (b.high + b.low) / 2;
      const polarity = lt(b.open, b.close);
      const aboveAvgBody = gt(bodyRange[i], avgBody[i]);
      const aboveAvgTopWick = gt(topWick[i], avgTopWick[i]);
      const aboveAvgBottomWick = gt(bottomWick[i], avgBottomWick[i]);
      const hammer = ge(bodyTop[i], hl2) && !ne0(topWick[i]) && ge(bottomWick[i] / bodyRange[i], 2) && !aboveAvgBody && aboveAvgBottomWick && cfg.enableHammer && isConfirmed;
      const ihammer = le(bodyTop[i], hl2) && !ne0(bottomWick[i]) && ge(topWick[i] / bodyRange[i], 2) && !aboveAvgBody && aboveAvgTopWick && cfg.enableIhammer && isConfirmed;
      const p = prevCall;
      const bullishEngulfing = polarity && p !== null && !p.polarity && gt(bodyTop[i], p.bodyTop) && le(bodyBottom[i], p.bodyBottom) && aboveAvgBody && !p.aboveAverageBody && !aboveAvgBottomWick && cfg.enableBullishEngulfing;
      const bearishEngulfing = !polarity && p !== null && p.polarity && ge(bodyTop[i], p.bodyTop) && lt(bodyBottom[i], p.bodyBottom) && aboveAvgBody && !p.aboveAverageBody && !aboveAvgTopWick && cfg.enableBearishEngulfing;
      prevCall = { polarity, bodyTop: bodyTop[i], bodyBottom: bodyBottom[i], aboveAverageBody: aboveAvgBody };
      const top = line.get_y2(ch.top);
      const midTop = line.get_y2(ch.midTop);
      const center = line.get_y2(ch.center);
      const midBottom = line.get_y2(ch.midBottom);
      const bottom = line.get_y2(ch.bottom);
      const highCondition = ge(b.high, midTop) && ge(b.low, center) && le(hl2, top);
      const lowCondition = le(b.low, midBottom) && le(b.high, center) && ge(hl2, bottom);
      if (highCondition) {
        if (ihammer) {
          ch.labels.push(label.new(
            i,
            b.high,
            "iH",
            "bar_index",
            "abovebar",
            cfg.ihColor,
            "label_down",
            cfg.candleTextColor,
            void 0,
            void 0,
            "Inverted Hammer"
          ));
          if (cfg.ihammerAlert)
            alert("Inverted Hammer");
        }
        if (bearishEngulfing) {
          ch.labels.push(label.new(
            i,
            b.high,
            "EG",
            "bar_index",
            "abovebar",
            cfg.bearishEngulfingColor,
            "label_down",
            cfg.candleTextColor,
            void 0,
            void 0,
            "Bearish Engulfing"
          ));
          if (cfg.bearishEngulfingAlert)
            alert("Bearish Engulfing");
        }
      }
      if (lowCondition) {
        if (hammer) {
          ch.labels.push(label.new(
            i,
            b.low,
            "H",
            "bar_index",
            "belowbar",
            cfg.hColor,
            "label_up",
            cfg.candleTextColor,
            void 0,
            void 0,
            "Hammer"
          ));
          if (cfg.hammerAlert)
            alert("Hammer");
        }
        if (bullishEngulfing) {
          ch.labels.push(label.new(
            i,
            b.high,
            "EG",
            "bar_index",
            "belowbar",
            cfg.bullishEngulfingColor,
            "label_up",
            cfg.candleTextColor,
            void 0,
            void 0,
            "Bullish Engulfing"
          ));
          if (cfg.bullishEngulfingAlert)
            alert("Bullish Engulfing");
        }
      }
      if (breakCondition(ch, breakUp, breakDown, false) && isConfirmed)
        active = false;
    }
    if (history.length > cfg.historyLength) {
      destructor(history[0]);
      history.shift();
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars),
    alertCalls
  };
}
var ChannelsWithPatterns = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  ChannelsWithPatterns,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

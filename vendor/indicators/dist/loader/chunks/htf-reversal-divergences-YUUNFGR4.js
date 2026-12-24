import {
  foregroundColorOf,
  mintickOf,
  tickerOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  higherTimeframeBars,
  periodChanges
} from "./chunk-CWB3MYXU.js";

// src/community/htf-reversal-divergences.ts
import {
  ta,
  str,
  timeframe,
  color,
  Series,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  periodClose
} from "oakscriptjs";
var hasAlertFunction = true;
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#F23645";
var NEUTRAL_COLOR = "#787B86";
var defaultInputs = {
  htfInput: "15",
  showEngulfingInput: true,
  showPinBarsInput: true,
  bullPatternColInput: BULL_COLOR,
  bearPatternColInput: BEAR_COLOR,
  showDivInput: true,
  rsiLenInput: 14,
  lbRInput: 5,
  lbLInput: 5,
  bullDivColInput: BULL_COLOR,
  bearDivColInput: BEAR_COLOR,
  showPo3Input: false,
  candleCountInput: 1,
  po3OffsetInput: 15,
  showPo3LabelsInput: true,
  showPo3DeltaInput: true,
  alertBullDivInput: true,
  alertBearDivInput: true,
  alertBullEngInput: true,
  alertBearEngInput: true,
  alertHammerInput: true,
  alertStarInput: true
};
var G_HTF = "HTF Reversal Patterns";
var G_DIV = "RSI Divergence";
var G_PO3 = "Advanced: HTF PO3";
var G_ALERTS = "Alerts";
var inputConfig = [
  {
    id: "htfInput",
    type: "timeframe",
    title: "High Timeframe",
    defval: "15",
    group: G_HTF,
    tooltip: "The timeframe to check for reversal patterns."
  },
  { id: "showEngulfingInput", type: "bool", title: "Show Engulfing Patterns", defval: true, group: G_HTF },
  {
    id: "showPinBarsInput",
    type: "bool",
    title: "Show Pin Bars",
    defval: true,
    group: G_HTF,
    tooltip: "Includes Hammer and Shooting Star patterns."
  },
  { id: "bullPatternColInput", type: "color", title: "Bullish Pattern Color", defval: BULL_COLOR, group: G_HTF, inline: "Colors" },
  { id: "bearPatternColInput", type: "color", title: "Bearish Pattern Color", defval: BEAR_COLOR, group: G_HTF, inline: "Colors" },
  { id: "showDivInput", type: "bool", title: "Show RSI Divergences", defval: true, group: G_DIV },
  { id: "rsiLenInput", type: "int", title: "RSI Length", defval: 14, min: 1, group: G_DIV },
  { id: "lbRInput", type: "int", title: "Pivot Right Lookback", defval: 5, group: G_DIV },
  { id: "lbLInput", type: "int", title: "Pivot Left Lookback", defval: 5, group: G_DIV },
  { id: "bullDivColInput", type: "color", title: "Bullish Div Color", defval: BULL_COLOR, group: G_DIV, inline: "Div Colors" },
  { id: "bearDivColInput", type: "color", title: "Bearish Div Color", defval: BEAR_COLOR, group: G_DIV, inline: "Div Colors" },
  {
    id: "showPo3Input",
    type: "bool",
    title: "Show HTF PO3",
    defval: false,
    group: G_PO3,
    tooltip: "Displays projected HTF candles to the right of price on the main chart."
  },
  { id: "candleCountInput", type: "int", title: "Candles to Show", defval: 1, min: 1, max: 10, group: G_PO3 },
  { id: "po3OffsetInput", type: "int", title: "Right Offset (Bars)", defval: 15, min: 5, group: G_PO3 },
  { id: "showPo3LabelsInput", type: "bool", title: "Show PO3 Price Labels", defval: true, group: G_PO3 },
  { id: "showPo3DeltaInput", type: "bool", title: "Show PO3 Running Delta", defval: true, group: G_PO3 },
  { id: "alertBullDivInput", type: "bool", title: "Bullish Divergence", defval: true, group: G_ALERTS },
  { id: "alertBearDivInput", type: "bool", title: "Bearish Divergence", defval: true, group: G_ALERTS },
  { id: "alertBullEngInput", type: "bool", title: "Bullish Engulfing", defval: true, group: G_ALERTS },
  { id: "alertBearEngInput", type: "bool", title: "Bearish Engulfing", defval: true, group: G_ALERTS },
  { id: "alertHammerInput", type: "bool", title: "Hammer", defval: true, group: G_ALERTS },
  { id: "alertStarInput", type: "bool", title: "Shooting Star", defval: true, group: G_ALERTS }
];
var plotConfig = [
  { id: "plot0", title: "RSI", color: BULL_COLOR, lineWidth: 2 },
  { id: "plot1", title: "Mid Line", color: String(color.new("#DBDBDB", 80)), lineWidth: 1, style: "linebr" }
];
var hlineConfig = [
  { id: "hline_ob", price: 70, title: "OB", color: String(color.new(BEAR_COLOR, 50)), linestyle: "dashed" },
  { id: "hline_os", price: 30, title: "OS", color: String(color.new(BULL_COLOR, 50)), linestyle: "dashed" }
];
var metadata = {
  title: "HTF Reversal Divergences [LuxAlgo]",
  shortTitle: "LuxAlgo - HTF Reversal Divergences",
  overlay: false
};
var MAX_OBJECTS = 500;
var BOX_TEXT = "#FFFFFF";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function periodEnd(start, tf) {
  const info = timeframe.info(tf);
  if (info.ismonthly) {
    const d = new Date(start);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + info.multiplier, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes());
  }
  return start + timeframe.in_seconds(tf) * 1e3;
}
function formatDelta(val) {
  const sign = gt(val, 0) ? "+" : "";
  const absVal = Math.abs(val);
  if (ge(absVal, 1e6))
    return sign + str.format("{0,number,#.#}M", val / 1e6);
  if (ge(absVal, 1e3))
    return sign + str.format("{0,number,#.#}K", val / 1e3);
  return sign + str.tostring(val);
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const tz = timezoneOf(chart);
  const tick = mintickOf(chart);
  const fg = foregroundColorOf(chart);
  const ms = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const bullP = cfg.bullPatternColInput;
  const bearP = cfg.bearPatternColInput;
  const bullD = cfg.bullDivColInput;
  const bearD = cfg.bearDivColInput;
  const lbR = cfg.lbRInput;
  const htf = cfg.htfInput.trim() === "" ? chartTimeframe(bars, chart) : cfg.htfInput;
  const chartTf = chartTimeframe(bars, chart);
  const patternsOn = cfg.showEngulfingInput || cfg.showPinBarsInput;
  const ticker = tickerOf(chart);
  const alertCalls = [];
  const htfNewBar = n > 0 ? periodChanges(bars, htf, chart) : [];
  let H = [];
  let latest = [];
  if (n > 0 && patternsOn) {
    const sameTf = chartTf === "" || timeframe.in_seconds(htf) === timeframe.in_seconds(chartTf);
    if (!sameTf && timeframe.in_seconds(htf) < timeframe.in_seconds(chartTf)) {
      throw new Error(`HTF Reversal Divergences: the timeframe "${htf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data (choose a timeframe equal to or above the chart timeframe, or switch off the engulfing and pin bar patterns)`);
    }
    if (sameTf) {
      H = bars;
      latest = bars.map((_b, i) => i);
    } else {
      const sec = higherTimeframeBars(bars, htf, chart);
      H = sec.htf;
      latest = sec.latest;
    }
  }
  const htfCalendar = chart && hasCalendar(chart) ? { timeframe: htf, timezone: chart.timezone, session: chart.session, regularSession: chart.regularSession, timeUnit: "ms" } : null;
  const closes = /* @__PURE__ */ new Map();
  const htfClose = (k) => {
    let c = closes.get(k);
    if (c !== void 0)
      return c;
    const start = H[k].time * ms;
    c = NaN;
    try {
      if (htfCalendar !== null)
        c = periodClose(start, htf, htfCalendar);
    } catch {
    }
    if (Number.isNaN(c))
      c = periodEnd(start, htf);
    closes.set(k, c);
    return c;
  };
  const close = new Series(bars, (b) => b.close);
  const rsi = ta.rsi(close, cfg.rsiLenInput).toArray();
  const rsiS = Series.fromArray(bars, rsi);
  const phRsi = ta.pivothigh(rsiS, cfg.lbLInput, lbR).toArray();
  const plRsi = ta.pivotlow(rsiS, cfg.lbLInput, lbR).toArray();
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS, label: MAX_OBJECTS });
  const htfHistory = [];
  let curO = NaN;
  let curH = NaN;
  let curL = NaN;
  let curOIdx = NaN;
  let curHIdx = NaN;
  let curLIdx = NaN;
  let curDelta = 0;
  let curStartTime = NaN;
  let plPriceMem = NaN;
  let plRsiMem = NaN;
  let plIndexMem = NaN;
  let phPriceMem = NaN;
  let phRsiMem = NaN;
  let phIndexMem = NaN;
  const barDelta = (b) => gt(b.close, b.open) ? b.volume ?? NaN : lt(b.close, b.open) ? -(b.volume ?? NaN) : 0;
  const drawHtfPattern = (name, h, l, o, c, tStart, tEnd, col, isBullish) => {
    const labelTxt = name + "\n" + str.format_time(tStart, "HH:mm", tz);
    const midTime = Math.round((tStart + tEnd) / 2);
    const timeInset = Math.round((tEnd - tStart) * 0.1);
    box.new(
      tStart,
      h,
      tEnd,
      l,
      String(color.new(col, 50)),
      1,
      void 0,
      void 0,
      "bar_time",
      String(color.new(col, 90)),
      void 0,
      void 0,
      BOX_TEXT,
      void 0,
      void 0,
      void 0,
      void 0,
      true
    );
    box.new(
      tStart + timeInset,
      Math.max(o, c),
      tEnd - timeInset,
      Math.min(o, c),
      String(color.new(col, 20)),
      1,
      void 0,
      void 0,
      "bar_time",
      String(color.new(col, 60)),
      void 0,
      void 0,
      BOX_TEXT,
      void 0,
      void 0,
      void 0,
      void 0,
      true
    );
    line.new(midTime, h, midTime, l, "bar_time", void 0, String(color.new(col, 20)), void 0, 1, true);
    label.new(
      midTime,
      isBullish ? l : h,
      labelTxt,
      "bar_time",
      "price",
      "#00000000",
      isBullish ? "label_up" : "label_down",
      col,
      "small",
      void 0,
      void 0,
      void 0,
      true
    );
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    if (cfg.showPo3Input) {
      if (htfNewBar[i]) {
        if (!isNaN(curO)) {
          htfHistory.unshift({
            o: curO,
            h: curH,
            l: curL,
            c: bars[i - 1].close,
            oIdx: curOIdx,
            hIdx: curHIdx,
            lIdx: curLIdx,
            delta: curDelta,
            startTime: curStartTime
          });
          if (htfHistory.length > 10)
            htfHistory.pop();
        }
        curO = b.open;
        curH = b.high;
        curL = b.low;
        curOIdx = i;
        curHIdx = i;
        curLIdx = i;
        curDelta = barDelta(b);
        curStartTime = b.time * ms;
      } else {
        if (gt(b.high, curH) || isNaN(curH)) {
          curH = b.high;
          curHIdx = i;
        }
        if (lt(b.low, curL) || isNaN(curL)) {
          curL = b.low;
          curLIdx = i;
        }
        curDelta += barDelta(b);
      }
    }
    const k = latest[i] ?? -1;
    const p1 = k >= 1 ? H[k - 1] : null;
    const p2 = k >= 2 ? H[k - 2] : null;
    const hOpen = p1 ? p1.open : NaN;
    const hHigh = p1 ? p1.high : NaN;
    const hLow = p1 ? p1.low : NaN;
    const hClose = p1 ? p1.close : NaN;
    const hPrevOpen = p2 ? p2.open : NaN;
    const hPrevClose = p2 ? p2.close : NaN;
    const hTimeStart = p1 ? p1.time * ms : NaN;
    const isBullEngulfing = cfg.showEngulfingInput && gt(hClose, hOpen) && lt(hPrevClose, hPrevOpen) && ge(hClose, hPrevOpen) && le(hOpen, hPrevClose);
    const isBearEngulfing = cfg.showEngulfingInput && lt(hClose, hOpen) && gt(hPrevClose, hPrevOpen) && le(hClose, hPrevOpen) && ge(hOpen, hPrevClose);
    const range = hHigh - hLow;
    const isHammer = cfg.showPinBarsInput && gt(Math.min(hOpen, hClose) - hLow, range * 0.6) && lt(Math.abs(hClose - hOpen), range * 0.3);
    const isShootingStar = cfg.showPinBarsInput && gt(hHigh - Math.max(hOpen, hClose), range * 0.6) && lt(Math.abs(hClose - hOpen), range * 0.3);
    const isBullPattern = isBullEngulfing || isHammer;
    const isBearPattern = isBearEngulfing || isShootingStar;
    let bullDivConfirmed = false;
    let bearDivConfirmed = false;
    const rsiBack = i >= lbR ? rsi[i - lbR] : NaN;
    const back = i >= lbR ? bars[i - lbR] : null;
    if (!isNaN(plRsi[i] ?? NaN)) {
      const lowBack = back ? back.low : NaN;
      if (!isNaN(plPriceMem) && gt(rsiBack, plRsiMem) && lt(lowBack, plPriceMem)) {
        bullDivConfirmed = true;
        if (cfg.showDivInput) {
          line.new(plIndexMem, plPriceMem, i - lbR, lowBack, "bar_index", void 0, bullD, void 0, 2, true);
          label.new(
            i - lbR,
            lowBack,
            "Bull Div",
            "bar_index",
            "belowbar",
            "#00000000",
            "label_up",
            bullD,
            "small",
            void 0,
            void 0,
            void 0,
            true
          );
          line.new(plIndexMem, plRsiMem, i - lbR, rsiBack, "bar_index", void 0, bullD, void 0, 2);
        }
      }
      plPriceMem = lowBack;
      plRsiMem = rsiBack;
      plIndexMem = i - lbR;
    }
    if (!isNaN(phRsi[i] ?? NaN)) {
      const highBack = back ? back.high : NaN;
      if (!isNaN(phPriceMem) && lt(rsiBack, phRsiMem) && gt(highBack, phPriceMem)) {
        bearDivConfirmed = true;
        if (cfg.showDivInput) {
          line.new(phIndexMem, phPriceMem, i - lbR, highBack, "bar_index", void 0, bearD, void 0, 2, true);
          label.new(
            i - lbR,
            highBack,
            "Bear Div",
            "bar_index",
            "abovebar",
            "#00000000",
            "label_down",
            bearD,
            "small",
            void 0,
            void 0,
            void 0,
            true
          );
          line.new(phIndexMem, phRsiMem, i - lbR, rsiBack, "bar_index", void 0, bearD, void 0, 2);
        }
      }
      phPriceMem = highBack;
      phRsiMem = rsiBack;
      phIndexMem = i - lbR;
    }
    if (htfNewBar[i] && !isNaN(hTimeStart)) {
      const hTimeEnd = htfClose(k - 1);
      if (isBullPattern) {
        drawHtfPattern(isBullEngulfing ? "Bull Engulfing" : "Hammer", hHigh, hLow, hOpen, hClose, hTimeStart, hTimeEnd, bullP, true);
      }
      if (isBearPattern) {
        drawHtfPattern(isBearEngulfing ? "Bear Engulfing" : "Shooting Star", hHigh, hLow, hOpen, hClose, hTimeStart, hTimeEnd, bearP, false);
      }
    }
    const call = (message) => alertCalls.push({ time: b.time, message: message + " on " + ticker, freq: "once_per_bar_close" });
    if (cfg.alertBullDivInput && bullDivConfirmed)
      call("Bullish RSI Divergence");
    if (cfg.alertBearDivInput && bearDivConfirmed)
      call("Bearish RSI Divergence");
    if (cfg.alertBullEngInput && htfNewBar[i] && isBullEngulfing)
      call("HTF Bullish Engulfing");
    if (cfg.alertBearEngInput && htfNewBar[i] && isBearEngulfing)
      call("HTF Bearish Engulfing");
    if (cfg.alertHammerInput && htfNewBar[i] && isHammer)
      call("HTF Hammer");
    if (cfg.alertStarInput && htfNewBar[i] && isShootingStar)
      call("HTF Shooting Star");
    if (i === n - 1 && cfg.showPo3Input) {
      const count = cfg.candleCountInput;
      const candleWidth = 6;
      const candleGap = 10;
      for (let p = 0; p <= count - 1; p++) {
        const isLive = p === count - 1;
        const data = isLive ? { o: curO, h: curH, l: curL, c: b.close, oIdx: curOIdx, hIdx: curHIdx, lIdx: curLIdx, delta: curDelta, startTime: curStartTime } : htfHistory.length > count - 2 - p ? htfHistory[count - 2 - p] : null;
        if (data === null)
          continue;
        const startIdx = i + cfg.po3OffsetInput + p * (candleWidth + candleGap);
        const endIdx = startIdx + candleWidth;
        const midIdx = (startIdx + endIdx) / 2;
        const baseColor = ge(data.c, data.o) ? bullP : bearP;
        const wickColor = isLive ? baseColor : String(color.new(baseColor, 70));
        line.new(midIdx, data.h, midIdx, data.l, "bar_index", void 0, wickColor, void 0, 2, true);
        box.new(
          startIdx,
          Math.max(data.o, data.c),
          endIdx,
          Math.min(data.o, data.c),
          wickColor,
          void 0,
          void 0,
          void 0,
          void 0,
          String(color.new(baseColor, isLive ? 20 : 85)),
          void 0,
          void 0,
          BOX_TEXT,
          void 0,
          void 0,
          void 0,
          void 0,
          true
        );
        if (isLive) {
          line.new(data.oIdx, data.o, startIdx, data.o, "bar_index", void 0, NEUTRAL_COLOR, "dashed", void 0, true);
          line.new(data.hIdx, data.h, midIdx, data.h, "bar_index", void 0, bullP, "dashed", void 0, true);
          line.new(data.lIdx, data.l, midIdx, data.l, "bar_index", void 0, bearP, "dashed", void 0, true);
          line.new(i, data.c, endIdx, data.c, "bar_index", void 0, baseColor, "dashed", void 0, true);
          if (cfg.showPo3LabelsInput) {
            const priceLabel = (y, text, textColor) => label.new(
              endIdx + 1,
              y,
              text + str.tostring(y, "mintick", tick),
              "bar_index",
              "price",
              "#00000000",
              "label_left",
              textColor,
              "small",
              void 0,
              void 0,
              void 0,
              true
            );
            priceLabel(data.o, "Open: ", NEUTRAL_COLOR);
            priceLabel(data.h, "High: ", bullP);
            priceLabel(data.l, "Low: ", bearP);
            priceLabel(data.c, "Close: ", baseColor);
          }
        }
        const totalMins = timeframe.in_seconds(htf) / 60;
        const tfStr = ge(totalMins, 1440) ? str.tostring(totalMins / 1440) + "D" : ge(totalMins, 60) ? str.tostring(totalMins / 60) + "H" : str.tostring(totalMins) + "m";
        label.new(
          midIdx,
          data.h,
          tfStr + (!isLive ? "\n" + str.format_time(data.startTime, "HH:mm", tz) : ""),
          "bar_index",
          "price",
          "#00000000",
          "label_down",
          isLive ? NEUTRAL_COLOR : String(color.new(NEUTRAL_COLOR, 60)),
          "normal",
          void 0,
          void 0,
          void 0,
          true
        );
        if (cfg.showPo3DeltaInput) {
          label.new(
            midIdx,
            data.l,
            "Delta: " + formatDelta(data.delta),
            "bar_index",
            "price",
            "#00000000",
            "label_up",
            isLive ? ge(data.delta, 0) ? bullP : bearP : String(color.new(NEUTRAL_COLOR, 60)),
            "normal",
            void 0,
            void 0,
            void 0,
            true
          );
        }
      }
    }
  }
  setDrawingBar(null);
  const midColor = String(color.new(fg, 80));
  const bullTop = String(color.new(bullD, 100));
  const bullBottom = String(color.new(bullD, 50));
  const bearTop = String(color.new(bearD, 50));
  const bearBottom = String(color.new(bearD, 100));
  const above = rsi.map((v) => gt(v, 50));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      plot0: bars.map((b, i) => ({ time: b.time, value: rsi[i], color: above[i] ? bullD : bearD })),
      plot1: bars.map((b) => ({ time: b.time, value: 50, color: midColor }))
    },
    hlines: [
      { value: 70, options: { title: "OB", color: String(color.new(bearD, 50)), linestyle: "dashed" } },
      { value: 30, options: { title: "OS", color: String(color.new(bullD, 50)), linestyle: "dashed" } }
    ],
    fills: [
      // fill(midPlot, rsiPlot, 50, rsiValue, top_color, bottom_color)
      {
        plot1: "plot1",
        plot2: "plot0",
        options: { title: "Plots Background" },
        gradient: {
          topValue: new Array(n).fill(50),
          bottomValue: rsi,
          topColor: above.map((a) => a ? bullTop : bearTop),
          bottomColor: above.map((a) => a ? bullBottom : bearBottom)
        }
      }
    ],
    ...drawingOutputs(bars),
    alertCalls
  };
}
var HtfReversalDivergences = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  hasAlertFunction
};
export {
  HtfReversalDivergences,
  calculate,
  defaultInputs,
  hasAlertFunction,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

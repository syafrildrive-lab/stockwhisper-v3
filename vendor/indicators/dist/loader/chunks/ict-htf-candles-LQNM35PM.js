import {
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  tradingDays
} from "./chunk-CWB3MYXU.js";

// src/community/ict-htf-candles.ts
import {
  str,
  time as ptime,
  timeframe,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  drawingOutputs,
  periodClose,
  chartSessions
} from "oakscriptjs";
var BLACK90 = "rgba(54, 58, 69, 0.9)";
var GRAY50 = "rgba(120, 123, 134, 0.5)";
var DOTS = "\xB7\xB7\xB7\xB7";
var defaultInputs = {
  htf1Show: true,
  htf1: "5",
  htf1Max: 10,
  htf2Show: true,
  htf2: "15",
  htf2Max: 10,
  htf3Show: true,
  htf3: "60",
  htf3Max: 10,
  htf4Show: true,
  htf4: "240",
  htf4Max: 10,
  htf5Show: true,
  htf5: "1D",
  htf5Max: 10,
  htf6Show: true,
  htf6: "1W",
  htf6Max: 10,
  maxSets: 6,
  useCustomDaily: false,
  customDaily: "Midnight",
  bullBody: "rgba(76, 175, 80, 0.9)",
  bearBody: "rgba(242, 54, 69, 0.9)",
  bullBorder: BLACK90,
  bearBorder: BLACK90,
  bullWick: BLACK90,
  bearWick: BLACK90,
  offset: 10,
  buffer: 1,
  htfBuffer: 10,
  width: 1,
  htfLabelShow: true,
  htfLabelColor: BLACK90,
  htfLabelSize: "large",
  labelPosition: "Both",
  labelAlignment: "Align",
  htfTimerShow: true,
  htfTimerColor: BLACK90,
  htfTimerSize: "normal",
  dailyName: false,
  dowColor: "#363A45",
  dowSize: "small",
  fvgShow: true,
  fvgColor: "rgba(120, 123, 134, 0.2)",
  viShow: true,
  viColor: "rgba(242, 54, 69, 0.5)",
  traceShow: false,
  traceOColor: GRAY50,
  traceOStyle: DOTS,
  traceOSize: 1,
  traceCColor: GRAY50,
  traceCStyle: DOTS,
  traceCSize: 1,
  traceHColor: GRAY50,
  traceHStyle: DOTS,
  traceHSize: 1,
  traceLColor: GRAY50,
  traceLStyle: DOTS,
  traceLSize: 1,
  traceAnchor: "First Timeframe",
  labelShow: false,
  labelColor: BLACK90,
  labelSize: "small"
};
var SIZES = ["tiny", "small", "normal", "large", "huge"];
var STYLES = ["\u23AF\u23AF\u23AF", "----", DOTS];
var gStyle = "Styling  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var gLabel = "Label Settings  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var gImb = "Imbalance  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var gTrace = "Trace  \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var sp = (k) => "\u2007".repeat(k);
var htfInputs = (k, tf) => [
  { id: `htf${k}Show`, type: "bool", title: `HTF ${k}${sp(6)}`, defval: true, inline: `htf${k}` },
  { id: `htf${k}`, type: "timeframe", title: "", defval: tf, inline: `htf${k}` },
  { id: `htf${k}Max`, type: "int", title: "", defval: 10, inline: `htf${k}` }
];
var traceInputs = (key, title, inline) => [
  { id: `trace${key}Color`, type: "color", title, defval: GRAY50, inline, group: gTrace },
  { id: `trace${key}Style`, type: "string", title: "", defval: DOTS, options: STYLES, inline, group: gTrace },
  { id: `trace${key}Size`, type: "int", title: "", defval: 1, min: 1, max: 4, inline, group: gTrace }
  // Pine options = [1, 2, 3, 4]
];
var inputConfig = [
  ...htfInputs(1, "5"),
  ...htfInputs(2, "15"),
  ...htfInputs(3, "60"),
  ...htfInputs(4, "240"),
  ...htfInputs(5, "1D"),
  ...htfInputs(6, "1W"),
  { id: "maxSets", type: "int", title: "Limit to next HTFs only", defval: 6, min: 1, max: 6 },
  { id: "useCustomDaily", type: "bool", title: `Custom daily candle open${sp(5)}`, defval: false, inline: "customdaily" },
  { id: "customDaily", type: "string", title: "", defval: "Midnight", options: ["Midnight", "8:30", "9:30"], inline: "customdaily" },
  { id: "bullBody", type: "color", title: `Body${sp(2)}`, defval: defaultInputs.bullBody, inline: "body", group: gStyle },
  { id: "bearBody", type: "color", title: "", defval: defaultInputs.bearBody, inline: "body", group: gStyle },
  { id: "bullBorder", type: "color", title: "Borders", defval: BLACK90, inline: "borders", group: gStyle },
  { id: "bearBorder", type: "color", title: "", defval: BLACK90, inline: "borders", group: gStyle },
  { id: "bullWick", type: "color", title: `Wick${sp(2)}`, defval: BLACK90, inline: "wick", group: gStyle },
  { id: "bearWick", type: "color", title: "", defval: BLACK90, inline: "wick", group: gStyle },
  { id: "offset", type: "int", title: "padding from current candles", defval: 10, min: 1, group: gStyle },
  { id: "buffer", type: "int", title: "space between candles", defval: 1, min: 1, max: 4, group: gStyle },
  { id: "htfBuffer", type: "int", title: "space between Higher Timeframes", defval: 10, min: 1, max: 10, group: gStyle },
  { id: "width", type: "int", title: "Candle Width", defval: 1, min: 1, max: 4, group: gStyle },
  { id: "htfLabelShow", type: "bool", title: `HTF Label${sp(11)}`, defval: true, group: gLabel, inline: "HTFlabel" },
  { id: "htfLabelColor", type: "color", title: "", defval: BLACK90, group: gLabel, inline: "HTFlabel" },
  { id: "htfLabelSize", type: "string", title: "", defval: "large", options: SIZES, group: gLabel, inline: "HTFlabel" },
  { id: "labelPosition", type: "string", title: "Label Positions", defval: "Both", options: ["Both", "Top", "Bottom"], group: gLabel },
  { id: "labelAlignment", type: "string", title: "Label Alignment", defval: "Align", options: ["Align", "Follow Candles"], group: gLabel },
  { id: "htfTimerShow", type: "bool", title: `Remaining time${sp(6)}`, defval: true, inline: "timer", group: gLabel },
  { id: "htfTimerColor", type: "color", title: "", defval: BLACK90, inline: "timer", group: gLabel },
  { id: "htfTimerSize", type: "string", title: "", defval: "normal", options: SIZES, group: gLabel, inline: "timer" },
  { id: "dailyName", type: "bool", title: `Interval Value${sp(8)}`, defval: false, group: gLabel, inline: "dow" },
  { id: "dowColor", type: "color", title: "", defval: "#363A45", group: gLabel, inline: "dow" },
  { id: "dowSize", type: "string", title: "", defval: "small", options: SIZES, group: gLabel, inline: "dow" },
  { id: "fvgShow", type: "bool", title: `Fair Value Gap${sp(3)}`, defval: true, group: gImb, inline: "fvg" },
  { id: "fvgColor", type: "color", title: "", defval: defaultInputs.fvgColor, inline: "fvg", group: gImb },
  { id: "viShow", type: "bool", title: "Volume Imbalance", defval: true, group: gImb, inline: "vi" },
  { id: "viColor", type: "color", title: "", defval: defaultInputs.viColor, inline: "vi", group: gImb },
  { id: "traceShow", type: "bool", title: "Trace lines", defval: false, group: gTrace },
  ...traceInputs("O", `Open${sp(4)}`, "1"),
  ...traceInputs("C", `Close${sp(4)}`, "2"),
  ...traceInputs("H", `High${sp(5)}`, "3"),
  ...traceInputs("L", `Low${sp(5)}`, "4"),
  { id: "traceAnchor", type: "string", title: "Anchor to", defval: "First Timeframe", options: ["First Timeframe", "Last Timeframe"], group: gTrace },
  { id: "labelShow", type: "bool", title: `Price Label${sp(11)}`, defval: false, inline: "label" },
  { id: "labelColor", type: "color", title: "", defval: BLACK90, inline: "label" },
  { id: "labelSize", type: "string", title: "", defval: "small", options: SIZES, inline: "label" }
];
var plotConfig = [];
var drawingKinds = ["line", "label", "box"];
var metadata = {
  title: "ICT HTF Candles (fadi)",
  shortTitle: "ICT HTF Candles (fadi)",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var NY = "America/New_York";
var TRANSPARENT = "#ffffff00";
var BOX_TEXT = "#ffffff";
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const base = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {}
  };
  resetDrawings({ line: 500, box: 500, label: 500 });
  if (n === 0)
    return base;
  const msUnit = bars[0].time >= 1e12 ? 1 : 1e3;
  const tMs = (i) => bars[i].time * msUnit;
  const width = Math.trunc(cfg.width) * 2;
  const buffer = Math.trunc(cfg.buffer);
  const htfBuffer = Math.trunc(cfg.htfBuffer);
  const maxSets = Math.trunc(cfg.maxSets);
  const chartTf = chartTimeframe(bars, chart);
  const chartSec = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  const realtime = chart?.realtime === true;
  const validTimeframe = (htf) => {
    const n2 = timeframe.in_seconds(htf);
    if (n2 >= timeframe.in_seconds("D") && n2 > chartSec)
      return true;
    const n1 = chartSec;
    return n1 < n2 && Math.round(n2 / n1) === n2 / n1;
  };
  const raw = [
    [cfg.htf1Show, cfg.htf1, cfg.htf1Max],
    [cfg.htf2Show, cfg.htf2, cfg.htf2Max],
    [cfg.htf3Show, cfg.htf3, cfg.htf3Max],
    [cfg.htf4Show, cfg.htf4, cfg.htf4Max],
    [cfg.htf5Show, cfg.htf5, cfg.htf5Max],
    [cfg.htf6Show, cfg.htf6, cfg.htf6Max]
  ];
  const valid = raw.map(([show, htf]) => show && validTimeframe(htf));
  const sets = raw.map(([show, htf, max], k) => ({
    show,
    htf,
    maxDisplay: Math.trunc(max),
    candles: [],
    imbalances: [],
    tfNameTop: null,
    tfNameBottom: null,
    tfTimerTop: null,
    tfTimerBottom: null,
    // time(htf, 'america/New_York'): the second argument is a session string; the periods are those of the symbol
    starts: valid[k] ? periodStarts(bars, htf, chart) : []
  }));
  const enabled = raw.filter(([show]) => show).length;
  const lastSet = Math.min(enabled, maxSets);
  const used = [];
  {
    let cnt = 0;
    for (let k = 0; k < 6; k++) {
      used.push(valid[k] && (k === 0 || cnt < lastSet));
      if (used[k])
        cnt += 1;
    }
  }
  const tradingDay = (() => {
    const days = tradingDays(bars, chart);
    return (i) => days ? days[i] * msUnit : Math.floor(tMs(i) / 864e5) * 864e5;
  })();
  let calendar = null;
  if (hasCalendar(chart) && chartTf !== "") {
    calendar = {
      timeframe: chartTf,
      timezone: chart.timezone,
      session: chart.session,
      regularSession: chart.regularSession,
      timeUnit: msUnit === 1 ? "ms" : "s"
    };
    try {
      chartSessions(calendar);
    } catch {
      calendar = null;
    }
  }
  const remainingTime = (set, i) => {
    if (!(realtime && i === n - 1))
      return "n/a";
    let close = calendar ? periodClose(bars[i].time, set.htf, calendar) : NaN;
    if (Number.isNaN(close))
      close = nextPeriodStart(set.starts[i] * msUnit, set.htf);
    const timeRemaining = (close - nowOf(chart)) / 1e3;
    const days = Math.floor(timeRemaining / 86400);
    const hours = Math.floor((timeRemaining - days * 86400) / 3600);
    const minutes = Math.floor((timeRemaining - days * 86400 - hours * 3600) / 60);
    const seconds = Math.floor(timeRemaining - days * 86400 - hours * 3600 - minutes * 60);
    let r = str.tostring(seconds, "00");
    if (minutes > 0 || hours > 0 || days > 0)
      r = `${str.tostring(minutes, "00")}:${r}`;
    if (hours > 0 || days > 0)
      r = `${str.tostring(hours, "00")}:${r}`;
    if (days > 0)
      r = `${str.tostring(days)}D ${r}`;
    return r;
  };
  const htfName = (htf) => {
    const seconds = timeframe.in_seconds(htf);
    if (seconds < 60)
      return `${str.tostring(seconds)}s`;
    if (seconds / 60 < 60)
      return `${str.tostring(seconds / 60)}m`;
    if (seconds / 60 / 60 < 24)
      return `${str.tostring(seconds / 60 / 60)}H`;
    return htf;
  };
  const dayLetter = (index) => ["", "M", "T", "W", "T", "F", "S", "S"][index] ?? "";
  const candleSetHigh = (candles, h) => {
    let out = h;
    for (const c of candles)
      if (gt(c.h, out))
        out = c.h;
    return out;
  };
  const candleSetLow = (candles, l) => {
    let out = l;
    for (const c of candles)
      if (lt(c.l, out))
        out = c.l;
    return out;
  };
  const candlesHigh = (candles) => {
    let h = 0;
    for (let k = 0; k < 6; k++)
      if (used[k])
        h = candleSetHigh(sets[k].candles, h);
    return candleSetHigh(candles, h);
  };
  const candlesLow = (candles, h) => {
    let l = h;
    for (let k = 0; k < 6; k++)
      if (used[k])
        l = candleSetLow(sets[k].candles, l);
    return candleSetLow(candles, l);
  };
  const lineStyle = (style) => style === "----" ? "dashed" : style === DOTS ? "dotted" : "solid";
  const trace = {
    o: null,
    c: null,
    h: null,
    l: null,
    oL: null,
    cL: null,
    hL: null,
    lL: null
  };
  const barMs = n > 1 ? tMs(n - 1) - tMs(n - 2) : 6e4;
  const inSession = (i, session) => ptime.inSession(tMs(i), session, NY, barMs);
  const monitor = (set, i) => {
    const st = set.starts;
    let isNew = i > 0 && st[i] - st[i - 1] > 0;
    if (cfg.useCustomDaily && set.htf === "1D") {
      if (cfg.customDaily === "Midnight") {
        isNew = i > 0 && ptime.dayofweek(tMs(i), NY) !== ptime.dayofweek(tMs(i - 1), NY);
      } else {
        const session = cfg.customDaily === "8:30" ? "0830-0831:123456" : "0930-0931:123456";
        isNew = inSession(i, session) && (i === 0 || !inSession(i - 1, session));
      }
    }
    if (!isNew)
      return;
    const b = bars[i];
    const oTime = tMs(i);
    const num = str.tonumber(set.htf);
    const numOk = num !== null && !Number.isNaN(num);
    const dow = set.htf === "1D" ? dayLetter(ptime.dayofweek(tradingDay(i), NY)) : numOk && num < 60 ? str.format_time(oTime, "m", NY) : numOk && num >= 60 ? str.format_time(oTime, "H", NY) : set.htf === "1M" ? str.format_time(oTime, "M", NY) : "";
    const bull = gt(b.close, b.open);
    const top = Math.max(b.open, b.close);
    const bottom = Math.min(b.open, b.close);
    const candle = {
      o: b.open,
      c: b.close,
      h: b.high,
      l: b.low,
      oTime,
      oIdx: i,
      cIdx: i,
      hIdx: i,
      lIdx: i,
      dow,
      body: box.new(
        i,
        top,
        i + 2,
        bottom,
        bull ? cfg.bullBorder : cfg.bearBorder,
        1,
        void 0,
        void 0,
        void 0,
        bull ? cfg.bullBody : cfg.bearBody,
        void 0,
        void 0,
        BOX_TEXT
      ),
      wickUp: line.new(i + 1, b.high, i, top, "bar_index", void 0, bull ? cfg.bullWick : cfg.bearWick),
      wickDown: line.new(i + 1, bottom, i, b.low, "bar_index", void 0, bull ? cfg.bullWick : cfg.bearWick),
      dowLabel: null
    };
    set.candles.unshift(candle);
    if (set.candles.length > set.maxDisplay) {
      const del = set.candles.pop();
      box.delete(del.body);
      line.delete(del.wickUp);
      line.delete(del.wickDown);
      if (del.dowLabel)
        label.delete(del.dowLabel);
    }
  };
  const reorder = (set, i, offset) => {
    const size = set.candles.length;
    for (let k = size - 1; k >= 0; k--) {
      const candle = set.candles[k];
      const tBuffer = offset + (width + buffer) * (size - k - 1);
      box.set_left(candle.body, i + tBuffer);
      box.set_right(candle.body, i + width + tBuffer);
      const x = i + width / 2 + tBuffer;
      line.set_x1(candle.wickUp, x);
      line.set_x2(candle.wickUp, x);
      line.set_x1(candle.wickDown, x);
      line.set_x2(candle.wickDown, x);
      if (cfg.dailyName) {
        if (candle.dowLabel) {
          label.set_y(candle.dowLabel, candle.h);
          label.set_x(candle.dowLabel, x);
          label.set_text(candle.dowLabel, candle.dow);
        } else {
          candle.dowLabel = label.new(
            x,
            candle.h,
            candle.dow,
            "bar_index",
            "price",
            TRANSPARENT,
            "label_down",
            cfg.dowColor,
            cfg.dowSize
          );
        }
      }
    }
    let top = 0;
    let bottom = 0;
    if (cfg.labelAlignment === "Align") {
      top = candlesHigh(set.candles);
      bottom = candlesLow(set.candles, top);
    }
    if (cfg.labelAlignment === "Follow Candles") {
      top = candleSetHigh(set.candles, 0);
      bottom = candleSetLow(set.candles, top);
    }
    const left = Math.trunc(i + offset + (width + buffer) * (size - 1) / 2);
    if (!cfg.htfLabelShow)
      return;
    let lblt = htfName(set.htf);
    let lbll = lblt;
    if (cfg.htfTimerShow) {
      lblt += "\n";
      lbll = `
${lbll}`;
    }
    if (cfg.dailyName)
      lblt += "\n";
    const tmr = `(${remainingTime(set, i)})${cfg.dailyName ? "\n" : ""}`;
    if (cfg.labelPosition === "Both" || cfg.labelPosition === "Top") {
      if (set.tfNameTop)
        label.set_xy(set.tfNameTop, left, top);
      else
        set.tfNameTop = label.new(left, top, lblt, "bar_index", "price", TRANSPARENT, "label_down", cfg.htfLabelColor, cfg.htfLabelSize);
      if (cfg.htfTimerShow) {
        if (set.tfTimerTop)
          label.set_xy(set.tfTimerTop, left, top);
        else
          set.tfTimerTop = label.new(left, top, tmr, "bar_index", "price", TRANSPARENT, "label_down", cfg.htfTimerColor, cfg.htfTimerSize);
      }
    }
    if (cfg.labelPosition === "Both" || cfg.labelPosition === "Bottom") {
      if (set.tfNameBottom)
        label.set_xy(set.tfNameBottom, left, bottom);
      else
        set.tfNameBottom = label.new(left, bottom, lbll, "bar_index", "price", TRANSPARENT, "label_up", cfg.htfLabelColor, cfg.htfLabelSize);
      if (cfg.htfTimerShow) {
        if (set.tfTimerBottom)
          label.set_xy(set.tfTimerBottom, left, bottom);
        else
          set.tfTimerBottom = label.new(left, bottom, tmr, "bar_index", "price", TRANSPARENT, "label_up", cfg.htfTimerColor, cfg.htfTimerSize);
      }
    }
  };
  const traceLine = (key, idx, price, x2, xLabel, col, style, size, i) => {
    if (!(i - idx < 5e3))
      return;
    const ln = trace[key];
    if (!ln)
      trace[key] = line.new(idx, price, x2, price, "bar_index", void 0, col, lineStyle(style), size);
    else {
      line.set_xy1(ln, idx, price);
      line.set_xy2(ln, x2, price);
    }
    if (!cfg.labelShow)
      return;
    const lk = `${key}L`;
    const lb = trace[lk];
    if (!lb) {
      trace[lk] = label.new(
        xLabel,
        price,
        str.tostring(price),
        "bar_index",
        "price",
        TRANSPARENT,
        "label_left",
        cfg.labelColor,
        cfg.labelSize,
        "center"
      );
    } else {
      label.set_xy(lb, xLabel, price);
      label.set_text(lb, str.tostring(price));
    }
  };
  const update = (set, i, offset, showTrace) => {
    if (set.candles.length === 0)
      return;
    const b = bars[i];
    const candle = set.candles[0];
    candle.hIdx = gt(b.high, candle.h) ? i : candle.hIdx;
    candle.h = gt(b.high, candle.h) ? b.high : candle.h;
    candle.lIdx = lt(b.low, candle.l) ? i : candle.lIdx;
    candle.l = lt(b.low, candle.l) ? b.low : candle.l;
    candle.c = b.close;
    candle.cIdx = i;
    const bull = gt(candle.c, candle.o);
    box.set_top(candle.body, candle.o);
    box.set_bottom(candle.body, candle.c);
    box.set_bgcolor(candle.body, bull ? cfg.bullBody : cfg.bearBody);
    box.set_border_color(candle.body, bull ? cfg.bullBorder : cfg.bearBorder);
    line.set_color(candle.wickUp, bull ? cfg.bullWick : cfg.bearWick);
    line.set_color(candle.wickDown, bull ? cfg.bullWick : cfg.bearWick);
    line.set_y1(candle.wickUp, candle.h);
    line.set_y2(candle.wickUp, Math.max(candle.o, candle.c));
    line.set_y1(candle.wickDown, candle.l);
    line.set_y2(candle.wickDown, Math.min(candle.o, candle.c));
    if (i !== n - 1)
      return;
    reorder(set, i, offset);
    if (!(cfg.traceShow && showTrace))
      return;
    const right = box.get_right(candle.body);
    traceLine("o", candle.oIdx, candle.o, box.get_left(candle.body), right, cfg.traceOColor, cfg.traceOStyle, cfg.traceOSize, i);
    traceLine("c", candle.cIdx, candle.c, box.get_left(candle.body), right, cfg.traceCColor, cfg.traceCStyle, cfg.traceCSize, i);
    traceLine("h", candle.hIdx, candle.h, line.get_x1(candle.wickUp), right, cfg.traceHColor, cfg.traceHStyle, cfg.traceHSize, i);
    traceLine("l", candle.lIdx, candle.l, line.get_x1(candle.wickDown), right, cfg.traceLColor, cfg.traceLStyle, cfg.traceLSize, i);
  };
  const findImbalance = (set, i) => {
    if (i !== n - 1)
      return;
    for (let k = set.imbalances.length - 1; k >= 0; k--) {
      box.delete(set.imbalances[k]);
      set.imbalances.pop();
    }
    const cs = set.candles;
    const imb = (left, top, right, bottom, col) => {
      set.imbalances.push(box.new(
        left,
        top,
        right,
        bottom,
        TRANSPARENT,
        void 0,
        void 0,
        void 0,
        void 0,
        col,
        void 0,
        void 0,
        BOX_TEXT
      ));
    };
    if (cs.length > 3 && cfg.fvgShow) {
      for (let k = 0; k <= cs.length - 3; k++) {
        const c1 = cs[k];
        const c2 = cs[k + 2];
        const c3 = cs[k + 1];
        if (gt(c1.l, c2.h) && gt(Math.min(c1.o, c1.c), Math.max(c2.o, c2.c))) {
          imb(box.get_left(c2.body), c2.h, box.get_right(c1.body), c1.l, cfg.fvgColor);
        }
        if (lt(c1.h, c2.l) && lt(Math.max(c1.o, c1.c), Math.min(c2.o, c2.c))) {
          imb(box.get_right(c1.body), c1.h, box.get_left(c2.body), c2.l, cfg.fvgColor);
        }
        const temp = box.copy(c3.body);
        box.delete(c3.body);
        c3.body = temp;
      }
    }
    if (cs.length > 2 && cfg.viShow) {
      for (let k = 0; k <= cs.length - 2; k++) {
        const c1 = cs[k];
        const c2 = cs[k + 1];
        if (lt(c1.l, c2.h) && gt(Math.min(c1.o, c1.c), Math.max(c2.o, c2.c))) {
          imb(box.get_left(c2.body), Math.min(c1.o, c1.c), box.get_right(c1.body), Math.max(c2.o, c2.c), cfg.viColor);
        }
        if (gt(c1.h, c2.l) && lt(Math.max(c1.o, c1.c), Math.min(c2.o, c2.c))) {
          imb(box.get_right(c1.body), Math.min(c2.o, c2.c), box.get_left(c2.body), Math.max(c1.o, c1.c), cfg.viColor);
        }
      }
    }
  };
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    let cnt = 0;
    let offset = Math.trunc(cfg.offset);
    for (let k = 0; k < 6; k++) {
      if (!used[k])
        continue;
      const set = sets[k];
      let showTrace = false;
      if (k === 0) {
        showTrace = cfg.traceAnchor === "First Timeframe" || cfg.traceAnchor === "Last Timeframe" && maxSets === 1;
      } else if (k < 5) {
        showTrace = cfg.traceAnchor === "First Timeframe" && cnt === 0 || cfg.traceAnchor === "Last Timeframe" && cnt === lastSet - 1;
      } else {
        showTrace = cfg.traceAnchor === "First Timeframe" && cnt === 0 || cfg.traceAnchor === "Last Timeframe";
      }
      monitor(set, i);
      update(set, i, offset, showTrace);
      findImbalance(set, i);
      cnt += 1;
      const size = set.candles.length;
      offset += size * width + (size > 0 ? (size - 1) * buffer : 0) + htfBuffer;
    }
  }
  setDrawingBar(null);
  return { ...base, ...drawingOutputs(bars, msUnit === 1 ? "ms" : "s") };
}
function nextPeriodStart(start, htf) {
  const info = timeframe.info(htf);
  if (info.ismonthly) {
    const d = new Date(start);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + info.multiplier, 1);
  }
  return start + timeframe.in_seconds(htf) * 1e3;
}
var IctHtfCandles = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  IctHtfCandles,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};

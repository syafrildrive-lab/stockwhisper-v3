import {
  chartTimeframe,
  hasCalendar
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/trendline-breakouts-with-targets.ts
import {
  ta,
  Series,
  color,
  compare,
  math,
  line,
  linefill,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  barsUntil,
  chartSessions
} from "oakscriptjs";
var defaultInputs = {
  period: 10,
  trendType: "Wicks",
  extensions: "  25",
  lineCol1: "rgba(109,111,111,0.81)",
  showTargets: true
};
var CORE = "\u279E Core Settings \u{1F538}";
var inputConfig = [
  { id: "period", type: "int", title: "     Period     \u279E", defval: 10, group: CORE, inline: "001" },
  { id: "trendType", type: "string", title: "     Type        \u279E", defval: "Wicks", options: ["Wicks", "Body"], group: CORE, inline: "001" },
  { id: "extensions", type: "string", title: "     Extend    \u279E", defval: "  25", options: ["  25", "  50", "  75"], group: CORE, inline: "001" },
  { id: "lineCol1", type: "color", title: "", defval: "rgba(109,111,111,0.81)", group: CORE, inline: "001" },
  { id: "showTargets", type: "bool", title: "Show Targets", defval: true, group: CORE, inline: "002" }
];
var plotConfig = [];
var metadata = {
  title: "Trendline Breakouts With Targets [ Chartprime ]",
  shortTitle: "TBT [ Chartprime ]",
  overlay: true
};
var MAX_LINES = 500;
var MAX_LABELS = 50;
var WHITE = "#FFFFFF";
var BLACK = "#363A45";
var TARGET = String(color.rgb(154, 103, 20));
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const period = cfg.period;
  const n = bars.length;
  const { gt, lt, ge, le, ne } = compare;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const ms = (i) => i >= 0 ? bars[i].time * 1e3 : NaN;
  const ext = cfg.extensions === "  25" ? 1 : cfg.extensions === "  50" ? 2 : 3;
  const half = Math.trunc(period / 2);
  const atr = A(ta.atr(bars, 30));
  const zRaw = bars.map((b, i) => math.min(atr[i] * 0.3, b.close * (0.3 / 100)));
  const zband = bars.map((_, i) => i >= 20 ? zRaw[i - 20] / 2 : NaN);
  const wicks = cfg.trendType === "Wicks";
  const srcHigh = new Series(bars, (b) => wicks ? b.high : gt(b.close, b.open) ? b.close : b.open);
  const srcLow = new Series(bars, (b) => wicks ? b.low : gt(b.close, b.open) ? b.open : b.close);
  const PH = A(ta.pivothigh(srcHigh, period, half));
  const PL = A(ta.pivotlow(srcLow, period, half));
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS });
  const newLine = (x1, y1, x2, y2, byTime, col, width = 1, style = "solid") => line.new(x1, y1, x2, y2, byTime ? "bar_time" : "bar_index", "none", col, style, width);
  const invisibleWhite = String(color.new_color(WHITE, 100));
  const invisibleBlack = String(color.new_color(BLACK, 100));
  const upFill = String(color.rgb(11, 139, 7, 53));
  const downFill = String(color.rgb(212, 46, 0, 54));
  const trendState = () => ({
    Start: 1,
    End: 0,
    TIME: 1,
    YEnd: 0,
    YStart: 0,
    Slope: 0,
    scr: NaN,
    lines: [varDrawing(), varDrawing(), varDrawing()]
  });
  const stH = trendState();
  const stL = trendState();
  const trendlines = (st, src, i, dir, tradeOnPrev) => {
    if (i === 0) {
      for (const v of st.lines)
        v.value = newLine(NaN, NaN, NaN, NaN, false, "#2962FF");
    }
    const time = ms(i);
    const barTIME = time - ms(i - 1);
    const prevScr = st.scr;
    const scr = Number.isNaN(src) ? prevScr : src;
    st.scr = scr;
    const changed = ne(scr - prevScr, 0);
    if (changed) {
      const prevTIME = st.TIME;
      st.TIME = ms(i - half);
      st.YStart = prevScr;
      st.Start = prevTIME;
      st.Slope = (scr - st.YStart) / (st.TIME - st.Start);
    }
    const exTime = ext * barTIME * 25;
    st.End = st.TIME + exTime;
    st.YEnd = scr + exTime * st.Slope;
    if (changed && !tradeOnPrev) {
      const falling = lt(st.Slope * time, 0);
      const lineCond = falling ? dir ? null : upFill : dir ? downFill : null;
      if (lineCond !== null) {
        const z = zband[i];
        const [line1, line2, line3] = st.lines;
        line1.value = newLine(st.Start, st.YStart, st.End, st.YEnd, true, invisibleWhite);
        line2.value = newLine(st.Start, st.YStart - z * 2, st.End, st.YEnd - z * 2, true, invisibleBlack);
        line3.value = newLine(st.Start, st.YStart - z * 1, st.End, st.YEnd - z * 1, true, invisibleBlack);
        linefill.new(line3.value, line2.value, cfg.lineCol1);
        linefill.new(line3.value, line1.value, lineCond);
      }
    }
    return changed;
  };
  let tradeIsOn = false;
  let tradeOn2 = false;
  let longTrade = false;
  let shortTrade = false;
  let TP = 0;
  let SL = 0;
  const tpLine = varDrawing();
  const LAB = varDrawing();
  let updatedX = 0;
  let updatedY = 0;
  let updatedSLP = 0;
  let updatedXLow = 0;
  let updatedYLow = 0;
  let updatedSLPLow = 0;
  const updatedYHist = new Array(n).fill(NaN);
  const updatedYLowHist = new Array(n).fill(NaN);
  const markers = [];
  const hitColor = String(color.rgb(6, 128, 10, 37));
  const stopColor = String(color.new_color(color.rgb(246, 7, 7), 70));
  const longMarker = String(color.rgb(46, 192, 6, 11));
  const shortMarker = String(color.rgb(241, 2, 2, 11));
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const bar = bars[i];
    const time = ms(i);
    const barTIME = time - ms(i - 1);
    const z = zband[i];
    const tradeOnPrev = tradeIsOn;
    const changedH = trendlines(stH, PH[i], i, false, tradeOn2);
    const changedL = trendlines(stL, PL[i], i, true, tradeOn2);
    tradeOn2 = tradeOnPrev;
    if (changedH) {
      updatedX = stH.Start;
      updatedY = stH.YStart;
      updatedSLP = stH.Slope;
    }
    if (changedL) {
      updatedXLow = stL.Start;
      updatedYLow = stL.YStart;
      updatedSLPLow = stL.Slope;
    }
    updatedYHist[i] = updatedY;
    updatedYLowHist[i] = updatedYLow;
    const checkCross = (startTime, startPrice, hist, slp) => {
      const old = i >= period ? hist[i - period] : NaN;
      if (!ne(old, startPrice))
        return NaN;
      const esTime = time - startTime;
      const current = startPrice + (esTime - 0 * barTIME) * slp;
      const previous = startPrice + (esTime - 1 * barTIME) * slp;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      return lt(prevClose, previous) && gt(bar.close, current) ? 1 : gt(prevClose, previous - z * 0.1) && lt(bar.close, current - z * 0.1) ? -1 : 0;
    };
    const crossHigh = checkCross(updatedX, updatedY, updatedYHist, updatedSLP);
    const crossLow = checkCross(updatedXLow, updatedYLow, updatedYLowHist, updatedSLPLow);
    const long = !gt(updatedSLP * time, 0) && crossHigh === 1 && !tradeIsOn;
    const short = !lt(updatedSLPLow * time, 0) && crossLow === -1 && !tradeIsOn;
    const tradeFire = long || short;
    if (long && !tradeIsOn) {
      longTrade = true;
      shortTrade = false;
    }
    if (short && !tradeIsOn) {
      longTrade = false;
      shortTrade = true;
    }
    if (tradeFire && !tradeIsOn) {
      TP = long ? bar.high + z * 20 : bar.low - z * 20;
      SL = long ? bar.low - z * 20 : bar.high + z * 20;
      tradeIsOn = true;
      if (cfg.showTargets) {
        newLine(i, long ? bar.high : bar.low, i, TP, false, TARGET, 2, "dashed");
        tpLine.value = newLine(i, TP, i + 2, TP, false, TARGET, 1, "dashed");
        LAB.value = label.new(i, TP, "Target", "bar_index", "price", TARGET, "label_left", WHITE, "small");
      }
    }
    if (tradeIsOn) {
      if (tpLine.value)
        line.set_x2(tpLine.value, i);
      if (LAB.value)
        label.set_x(LAB.value, i + 1);
    }
    const setLabel = (c) => {
      if (LAB.value)
        label.set_color(LAB.value, c);
    };
    if (longTrade && tradeIsOn) {
      if (ge(bar.high, TP)) {
        setLabel(hitColor);
        tradeIsOn = false;
      }
      if (le(bar.close, SL)) {
        setLabel(stopColor);
        tradeIsOn = false;
      }
    } else if (shortTrade && tradeIsOn) {
      if (le(bar.low, TP)) {
        setLabel(hitColor);
        tradeIsOn = false;
      }
      if (ge(bar.close, SL)) {
        setLabel(stopColor);
        tradeIsOn = false;
      }
    }
    if (long && !tradeOnPrev) {
      markers.push({ time: bar.time, position: "belowBar", shape: "labelUp", color: longMarker, text: "", textColor: WHITE, size: "small" });
    }
    if (short && !tradeOnPrev) {
      markers.push({ time: bar.time, position: "aboveBar", shape: "labelDown", color: shortMarker, text: "", textColor: WHITE, size: "small" });
    }
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const chartTf = n > 0 ? chartTimeframe(bars, chart) : "";
  let calendar = null;
  if (hasCalendar(chart) && chartTf !== "") {
    calendar = { timeframe: chartTf, timezone: chart.timezone, session: chart.session, regularSession: chart.regularSession };
    try {
      chartSessions(calendar);
    } catch {
      calendar = null;
    }
  }
  const lastTime = n > 0 ? bars[n - 1].time : NaN;
  const timeOf = (msTime) => {
    const t = msTime / 1e3;
    if (!calendar || !(t > lastTime))
      return t;
    const slots = barsUntil(lastTime, t, calendar);
    return Number.isNaN(slots) ? t : lastTime + slots * interval;
  };
  const alive = new Set(line.all());
  const drawn = (l) => alive.has(l) && ![l.x1, l.y1, l.x2, l.y2].some((v) => Number.isNaN(v));
  const toLine = (l) => ({
    time1: l.xloc === "bar_time" ? timeOf(l.x1) : barTime(bars, l.x1, interval),
    price1: l.y1,
    time2: l.xloc === "bar_time" ? timeOf(l.x2) : barTime(bars, l.x2, interval),
    price2: l.y2,
    color: String(l.color),
    width: l.width ?? 1,
    style: l.style === "dashed" ? "dashed" : "solid"
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    lines: line.all().filter(drawn).map(toLine),
    linefills: linefill.all().filter((f) => drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: toLine(f.line1), line2: toLine(f.line2), color: String(f.color) })),
    labels: label.all().filter((l) => !Number.isNaN(l.y)).map((l) => ({
      time: barTime(bars, l.x, interval),
      price: l.y,
      text: "Target",
      color: String(l.color),
      style: "label_left",
      size: "small",
      textColor: WHITE
    }))
  };
}
var TrendlineBreakoutsWithTargets = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  TrendlineBreakoutsWithTargets,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

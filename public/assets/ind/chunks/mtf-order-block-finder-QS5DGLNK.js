import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  chartTimeframe,
  hasCalendar,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";

// src/community/mtf-order-block-finder.ts
import {
  color,
  math,
  timeframe,
  barTime,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  resample,
  periodsOf,
  periodClose
} from "oakscriptjs";
var defaultInputs = {
  doc: true,
  resolution: "",
  obPeriod: 5,
  threshold: 0.3,
  bullChannels: 4,
  bearChannels: 4,
  doji: 0.05,
  fuzzy: 0.01,
  nearPrice: 0,
  style: "BOX",
  bullColor: "rgba(76, 175, 80, 0.35)",
  bearColor: "rgba(255, 82, 82, 0.35)",
  linewidthHl: 1,
  linewidthAvg: 1,
  obShift: 1,
  obSelector: "OHLC",
  obSearch: 2,
  version: "1.504"
};
var GROUP_BASIC = "Basic Configuration";
var GROUP_ADVANCED = "Advanced Configuration";
var GROUP_STYLE = "Style and Colors";
var GROUP_EXPERIMENTAL = "Experimental Settings";
var TIP_ZONES = 'Number of Zones to draw on chart. Higher numbers can lead to messy charts, especially if "Order Block Draw Distance %" is not configured!';
var TIP_WIDTH = "Line width when using the LINE drawing style";
var inputConfig = [
  {
    id: "doc",
    type: "bool",
    title: "Hover over ( ! ) for Intro",
    defval: true,
    group: "Introduction",
    tooltip: "Instituational Order Blocks (OB) often signal the beginning of a strong move. There is a high probability that OB price levels will be revisited in the future. Bullish Order Block pattern is the last down candle before a sequence of up candles. Bearish Order Block pattern is the last up candle before a sequence of down candles.Order Block sources are indicated by an upper, lower, and average line that preceeds the colored zone.\n\nConfused by a setting?\nHover over the ( i ) icon for a description."
  },
  {
    id: "resolution",
    type: "timeframe",
    title: "Order Block Timeframe",
    defval: "",
    group: GROUP_BASIC,
    tooltip: "Find Order Blocks from higher timeframes. Timeframes lower than the chart are ignored."
  },
  {
    id: "obPeriod",
    type: "int",
    title: "Order Block Required Length",
    defval: 5,
    min: 1,
    max: 20,
    group: GROUP_BASIC,
    tooltip: "Required number of subsequent candles in the same direction to identify Order Block"
  },
  {
    id: "threshold",
    type: "float",
    title: "Order Block Required Move %",
    defval: 0.3,
    min: 0,
    step: 0.05,
    group: GROUP_BASIC,
    tooltip: "Reject Order Block patterns with a total % move less than this value. Measured from Close of the 1st candle to Close of the last candle in sequence. 0.30 = 0.30%"
  },
  { id: "bullChannels", type: "int", title: "Bullish Zones to Show", defval: 4, min: 0, group: GROUP_BASIC, tooltip: TIP_ZONES },
  { id: "bearChannels", type: "int", title: "Bearish Zones to Show", defval: 4, min: 0, group: GROUP_BASIC, tooltip: TIP_ZONES },
  {
    id: "doji",
    type: "float",
    title: "1st Candle Filter",
    defval: 0.05,
    min: 0,
    step: 5e-3,
    group: GROUP_ADVANCED,
    tooltip: 'Reject Order Block patterns that start with a "Doji" which has a % move less than this value. Setting to zero requires the candle has moved at least one tick.\n0.05 = 0.05%'
  },
  {
    id: "fuzzy",
    type: "float",
    title: "2nd+ Candle Filter",
    defval: 0.01,
    min: 0,
    step: 5e-3,
    group: GROUP_ADVANCED,
    tooltip: 'Accept Order Blocks with an imperfect sequence. Any candle (after the first) with a % move less than this value will be accepted, regardless of its direction. Useful for accepting "Doji" candles that appear in the middle of a sequence. Setting to zero requires the candle has moved at least one tick.\n0.01 = 0.01%'
  },
  {
    id: "nearPrice",
    type: "float",
    title: "Order Block Draw Distance %",
    defval: 0,
    min: 0,
    step: 0.5,
    group: GROUP_ADVANCED,
    tooltip: "Reject Order blocks that are too far from current Open price. A value of 0 will disable this feature.\n2.5 = 2.5%"
  },
  {
    id: "style",
    type: "string",
    title: "Zone Drawing Style",
    defval: "BOX",
    options: ["BOTH", "BOX", "LINE"],
    group: GROUP_STYLE,
    tooltip: "BOX = a solid, borderless rectangle colored to match the direction of the OB\n\nLINE = 3 lines representing the High, Low, and Average price of the OB source\n\nBOTH = draw both previous styles"
  },
  { id: "bullColor", type: "color", title: "Bullish Zone Color", defval: "rgba(76, 175, 80, 0.35)", group: GROUP_STYLE },
  { id: "bearColor", type: "color", title: "Bearish Zone Color", defval: "rgba(255, 82, 82, 0.35)", group: GROUP_STYLE },
  { id: "linewidthHl", type: "int", title: "Line Width for Zone's High/Low", defval: 1, min: 0, group: GROUP_STYLE, tooltip: TIP_WIDTH },
  { id: "linewidthAvg", type: "int", title: "Line Width for Zone's Avg", defval: 1, min: 0, group: GROUP_STYLE, tooltip: TIP_WIDTH },
  {
    id: "obShift",
    type: "int",
    title: "Order Block Candle Shift",
    defval: 1,
    min: 0,
    group: GROUP_EXPERIMENTAL,
    tooltip: 'Shift the source candle that is used for drawing Zones. Example: For a Bullish OB, a shift of zero selects the first candle of the pattern - the Bearish candle before a sequence of Bulls. Values higher than "Order Block Required Length" are ignored.\nDefault = 1 (selects 2nd candle)'
  },
  {
    id: "obSelector",
    type: "string",
    title: "Order Block Source Selector",
    defval: "OHLC",
    options: ["High/Low", "OHLC", "Context"],
    group: GROUP_EXPERIMENTAL,
    tooltip: 'Choose the price values to extract from the Order Block candle. These prices are used to set the top and bottom of the Zone.\n\n"High/Low" = High and Low of OB Candle.\n\n"OHLC" = From the High/Low of the OB Candle to the Open/Close, whichever is in the direction of the OB.\n\n"Context" = Context sensitive algorithm. Picks the largest wick near the OB candle with a given search length'
  },
  {
    id: "obSearch",
    type: "int",
    title: "Order Block Context Search Length",
    defval: 2,
    min: 0,
    max: 20,
    group: GROUP_EXPERIMENTAL,
    tooltip: 'When using "Context" for Order Block Source Selector, you can adjust the search length. Example: A search length of 2 will start with the 1st candle in the pattern and then check the following 2 candles. Values higher than "Order Block Required Length" are ignored.'
  },
  { id: "version", type: "string", title: '"MTF Order Block Finder" Version #', defval: "1.504", options: ["1.504"], group: "About" }
];
var plotConfig = [];
var metadata = {
  title: "MTF Order Block Finder",
  shortTitle: "MTF Order Block Finder",
  overlay: true
};
var MAX_LINES = 500;
var MAX_LABELS = 500;
var MAX_BOXES = 50;
var BOX_BORDER = "#2196F3";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function resolutionToSec(res) {
  const minutes = {
    1: 1,
    3: 3,
    5: 5,
    10: 10,
    15: 15,
    30: 30,
    45: 45,
    60: 60,
    120: 120,
    180: 180,
    240: 240,
    "1D": 1440,
    "1W": 10080,
    "1M": 43200
  };
  return (minutes[res] ?? 0) * 60;
}
function timeframeToSec(chartTf) {
  const info = timeframe.info(chartTf);
  let mins = 0;
  if (info.isdwm)
    mins = info.isdaily ? 1440 : info.isweekly ? 10080 : info.ismonthly ? 43200 : mins;
  if (info.isintraday)
    mins = info.isminutes ? 1 : info.isseconds ? 1 / 60 : mins;
  return math.round(mins * 60 * info.multiplier);
}
function periodEnd(start, tf) {
  const info = timeframe.info(tf);
  if (info.ismonthly) {
    const d = new Date(start);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + info.multiplier, 1) + (start - Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  }
  return start + timeframe.in_seconds(tf) * 1e3;
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { threshold, doji, fuzzy, style } = cfg;
  const n = bars.length;
  const bullFlags = new Array(n).fill(false);
  const bearFlags = new Array(n).fill(false);
  const result = (lines, boxes, labels) => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    boxes,
    labels,
    // alertcondition(OB_bull or OB_bear) / alertcondition(OB_bull) / alertcondition(OB_bear)
    alerts: alertStates(alertConditions, bars, [bullFlags.map((v, i) => v || bearFlags[i]), bullFlags, bearFlags])
  });
  const chartTf = chartTimeframe(bars, chart);
  if (n === 0 || chartTf === "")
    return result([], [], []);
  const obSearch = cfg.obSearch >= cfg.obPeriod ? cfg.obPeriod : cfg.obSearch;
  const obShift = cfg.obShift >= cfg.obPeriod ? cfg.obPeriod : cfg.obShift;
  const obPeriod = cfg.obPeriod + 1;
  const isMs = bars[0].time >= 1e12;
  const tMs = (i) => isMs ? bars[i].time : bars[i].time * 1e3;
  const chartSec = timeframeToSec(chartTf);
  const res = chartSec > resolutionToSec(cfg.resolution) ? "" : cfg.resolution;
  const resSec = resolutionToSec(res);
  const warmup = obPeriod;
  const mtfWarmup = res === "" ? warmup : warmup * resSec / chartSec;
  let candles = bars;
  let candleMs = bars.map((_, i) => tMs(i));
  let latest = bars.map((_, i) => i);
  if (res !== "") {
    const sb = securityBars(bars, res, chart);
    if (sb) {
      candles = sb.htf;
      latest = sb.latest;
      candleMs = sb.htf.map((b) => isMs ? b.time : b.time * 1e3);
    } else {
      const starts = periodStarts(bars, res, chart);
      candles = resample(bars, starts).bars;
      const lastReaches = tMs(n - 1) + timeframe.in_seconds(chartTf) * 1e3 >= periodEnd(isMs ? starts[n - 1] : starts[n - 1] * 1e3, res);
      latest = periodsOf(starts, starts, bars.map((_, i) => i < n - 1 || lastReaches)).latest;
      candleMs = candles.map((b) => isMs ? b.time : b.time * 1e3);
    }
  }
  const countsFromFirstBar = res === "" || timeframe.info(chartTf).isdwm;
  const closings = [];
  for (let i = 0; i < n; i++) {
    if (latest[i] >= 0 && (i === 0 || latest[i] !== latest[i - 1]))
      closings.push({ bar: i, candle: latest[i] });
  }
  let closeMs = [];
  if (chart && hasCalendar(chart)) {
    try {
      const context = {
        timeframe: chartTf,
        timezone: chart.timezone,
        session: chart.session,
        regularSession: chart.regularSession,
        timeUnit: isMs ? "ms" : "s"
      };
      closeMs = bars.map((b) => periodClose(b.time, res === "" ? chartTf : res, context));
    } catch {
      closeMs = [];
    }
  }
  if (closeMs.length !== n) {
    if (res === "") {
      closeMs = bars.map((_, i) => tMs(i) + timeframe.in_seconds(chartTf) * 1e3);
    } else {
      const starts = periodStarts(bars, res, chart);
      closeMs = starts.map((s) => periodEnd(isMs ? s : s * 1e3, res));
    }
  }
  const bull = cfg.bullColor;
  const bear = cfg.bearColor;
  resetDrawings({ line: MAX_LINES, label: MAX_LABELS, box: MAX_BOXES });
  const zoneLines = { bull: [], bear: [] };
  const zoneBoxes = { bull: [], bear: [] };
  let selectorShift = obShift;
  const syncMult = Math.trunc(resSec / chartSec);
  const withLines = style === "LINE" || style === "BOTH";
  const withBoxes = style === "BOX" || style === "BOTH";
  let pointer = -1;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    while (pointer + 1 < closings.length && closings[pointer + 1].bar <= i)
      pointer++;
    if (cfg.nearPrice > 0 && i === n - 1) {
      const source = bars[i].open;
      const limit = source * cfg.nearPrice / 100;
      const far = (top, bottom) => gt(Math.abs(top - source), limit) && gt(Math.abs(bottom - source), limit);
      for (const side of ["bull", "bear"]) {
        if (withLines) {
          const list = zoneLines[side];
          for (let k = list.length - 1; k >= 0; k--) {
            const [, h, l] = list[k];
            if (far(line.get_y1(h), line.get_y1(l))) {
              for (const ln of list[k])
                line.delete(ln);
              list.splice(k, 1);
            }
          }
        }
        if (withBoxes) {
          const list = zoneBoxes[side];
          for (let k = list.length - 1; k >= 0; k--) {
            if (far(box.get_top(list[k]), box.get_bottom(list[k]))) {
              box.delete(list[k]);
              list.splice(k, 1);
            }
          }
        }
      }
    }
    if (latest[i] < 0 || countsFromFirstBar && latest[i] < mtfWarmup)
      continue;
    const window = [];
    for (let k = pointer; k >= 0 && window.length <= warmup && i - closings[k].bar <= mtfWarmup; k--)
      window.push(closings[k].candle);
    if (window.length <= warmup)
      continue;
    const nastate = pointer >= 0 && closings[pointer].bar === i;
    const c = (k) => candles[window[k]];
    const first = c(obPeriod);
    const relmove = gt(100 * (Math.abs(first.close - c(1).close) / first.close), threshold);
    const dojiCandle = gt(100 * Math.abs(first.close - first.open) / first.open, doji);
    const bullishOB = gt(first.open, first.close);
    const bearishOB = gt(first.close, first.open);
    let upcandles = 0;
    let downcandles = 0;
    for (let k = 1; k <= obPeriod - 1; k++) {
      const b = c(k);
      if (eq(b.open, b.close) && eq(b.open, b.high) && eq(b.open, b.low))
        continue;
      if (gt(fuzzy, Math.abs(100 * (b.close - b.open) / b.open))) {
        upcandles += 1;
        downcandles += 1;
        continue;
      }
      if (gt(b.close, b.open))
        upcandles += 1;
      else if (gt(b.open, b.close))
        downcandles += 1;
    }
    let obBull = false;
    let obBear = false;
    let bullHigh = NaN;
    let bullLow = NaN;
    let bearHigh = NaN;
    let bearLow = NaN;
    const wickSearch = (start, len, lowSide) => {
      let wickH = NaN;
      let wickL = NaN;
      let index = NaN;
      for (let k = 0; k <= len; k++) {
        const b = c(start - k);
        if (k > 0 && (lowSide ? gt(b.low, wickL) : gt(wickH, b.high)))
          continue;
        const up = Math.sign(b.close - b.open) === 1;
        if (lowSide) {
          wickH = up ? b.close : b.open;
          wickL = b.low;
        } else {
          wickL = up ? b.open : b.close;
          wickH = b.high;
        }
        index = k;
      }
      return [wickH, wickL, index];
    };
    if (dojiCandle && relmove && nastate) {
      obBull = bullishOB && upcandles === obPeriod - 1;
      obBear = bearishOB && downcandles === obPeriod - 1;
      bullFlags[i] = obBull;
      bearFlags[i] = obBear;
      for (const lowSide of [true, false]) {
        if (lowSide ? !obBull : !obBear)
          continue;
        let high = NaN;
        let low = NaN;
        if (cfg.obSelector === "Context") {
          [high, low, selectorShift] = wickSearch(obPeriod, obSearch, lowSide);
        } else if (cfg.obSelector === "High/Low") {
          high = c(obPeriod - selectorShift).high;
          low = c(obPeriod - selectorShift).low;
        } else if (cfg.obSelector === "OHLC") {
          [high, low] = wickSearch(obPeriod - selectorShift, 0, lowSide);
        }
        if (lowSide)
          [bullHigh, bullLow] = [high, low];
        else
          [bearHigh, bearLow] = [high, low];
      }
    }
    const bullAvg = (bullHigh + bullLow) / 2;
    const bearAvg = (bearLow + bearHigh) / 2;
    const sync = closeMs[i] - (res === "" ? chartSec * 1e3 : resSec * 1e3);
    const zones = [
      ["bull", obBull, bullAvg, bullHigh, bullLow, bull, cfg.bullChannels],
      ["bear", obBear, bearAvg, bearHigh, bearLow, bear, cfg.bearChannels]
    ];
    if (withLines) {
      for (const [side, found, avg, high, low, col, count] of zones) {
        if (!found || count <= 0)
          continue;
        const list = zoneLines[side];
        if (list.length === count)
          for (const ln of list.shift() ?? [])
            line.delete(ln);
        const zoneLine = (y, width, dashed) => line.new(sync, y, sync + 12, y, "bar_time", "right", width > 0 ? col : "transparent", dashed ? "dashed" : "solid", width);
        list.push([zoneLine(avg, cfg.linewidthAvg, true), zoneLine(high, cfg.linewidthHl, false), zoneLine(low, cfg.linewidthHl, false)]);
      }
    }
    if (withBoxes) {
      for (const [side, found, , high, low, col, count] of zones) {
        if (!found || count <= 0)
          continue;
        const list = zoneBoxes[side];
        if (list.length === count) {
          const old = list.shift();
          if (old)
            box.delete(old);
        }
        list.push(box.new(sync, high, sync + 12, low, BOX_BORDER, 0, void 0, "right", "bar_time", col));
      }
    }
    const startTime = Math.round(candleMs[window[obPeriod - selectorShift]]);
    const endTime = Math.round(candleMs[window[obPeriod - selectorShift - 1]]);
    const avgTime = Math.round((startTime + endTime) / 2);
    const os = -(obPeriod - selectorShift) * (res === "" ? 1 : syncMult);
    for (const [side, found, avg, high, low, col] of zones) {
      if (!found)
        continue;
      const solid = String(color.new(col, 0));
      const isBull = side === "bull";
      const text = isBull ? "Bull OB" : "Bear OB";
      if (res === "") {
        label.new(i + os, 0, text, "bar_index", isBull ? "belowbar" : "abovebar", solid, "none", solid, "small");
        for (const [y, width] of [[high, 2], [low, 2], [avg, 1]]) {
          line.new(i + os + 1, y, i + os - syncMult - 1, y, "bar_index", void 0, solid, void 0, width);
        }
      } else {
        label.new(avgTime, isBull ? low : high, text, "bar_time", "price", solid, "none", solid, "small");
        const marks = [[high, startTime - 1, 2], [low, startTime, 2], [avg, startTime, 1]];
        for (const [y, x1, width] of marks)
          line.new(x1, y, endTime, y, "bar_time", void 0, solid, void 0, width);
      }
    }
  }
  setDrawingBar(null);
  const timeOf = (x, xloc) => xloc === "bar_time" ? isMs ? x : x / 1e3 : barTime(bars, x);
  return result(
    line.all().map((ln) => ({
      time1: timeOf(ln.x1, ln.xloc),
      price1: ln.y1,
      time2: timeOf(ln.x2, ln.xloc),
      price2: ln.y2,
      color: String(ln.color),
      width: ln.width ?? 1,
      ...ln.style === "dashed" ? { style: "dashed" } : {},
      ...ln.extend === "right" ? { extend: "right" } : {}
    })),
    box.all().map((b) => ({
      time1: timeOf(b.left, "bar_time"),
      price1: b.top,
      time2: timeOf(b.right, "bar_time"),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: BOX_BORDER,
      borderWidth: 0,
      extend: "right"
    })),
    label.all().map((l) => ({
      time: timeOf(l.x, l.xloc),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: String(l.textcolor),
      style: "none",
      size: "small",
      ...l.yloc !== "price" ? { yloc: l.yloc } : {}
    }))
  );
}
var alertConditions = [
  { id: "alert0", title: "New Order Block", message: "Alert Fired!" },
  { id: "alert1", title: "New Bullish Order Block", message: "Alert Fired!" },
  { id: "alert2", title: "New Bearish Order Block", message: "Alert Fired!" }
];
var MtfOrderBlockFinder = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  MtfOrderBlockFinder,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

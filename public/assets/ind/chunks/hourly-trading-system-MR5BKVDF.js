import {
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  securityBars
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/hourly-trading-system.ts
import {
  ta,
  str,
  color,
  timeframe,
  Series,
  time as pineTime,
  resample,
  line,
  box,
  label,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var LIME = "#00E676";
var RED = "#FF5252";
var GREEN = "#4CAF50";
var BLUE = "#2962FF";
var MAROON = "#880E4F";
var WHITE = "#FFFFFF";
var MINT = "rgb(105, 255, 190)";
var defaultInputs = {
  hCol: MINT,
  hLineBox: "Zone",
  hStyle: "Solid",
  hWidth: 1,
  h4Col: MINT,
  h4Style: "Dashed",
  h4Width: 1,
  zoneDev: 1,
  hourTest: false,
  retests: 2,
  vol: false,
  volLen: 20,
  reUp: LIME,
  reDn: RED,
  average: true,
  hourlyHl: true,
  maUp: LIME,
  maDn: RED,
  candle: false,
  bar: false,
  cUp: LIME,
  cDn: RED,
  tf: "60",
  numb: 2,
  dnCol: "rgba(255, 82, 82, 0.9)",
  dnWick: RED,
  upCol: "rgba(0, 230, 118, 0.9)",
  upWick: LIME,
  loc: 2
};
var T1 = "Sets the color for the 1-Hour Open line. Changing the color helps distinguish it from other lines on the chart.  \n\nChoose between displaying the 1-Hour Open as a Line or a Zone. A zone shows an area around the open price, providing a visual representation of a price range. \n\nSets the line style for the 1-Hour Open (Solid, Dotted, Dashed). Different styles can help visually differentiate the lines on your chart.";
var T2 = "Sets the color for the 4-Hour Open line. Adjusting the color can help you easily identify this line on your chart. \n\nSets the line style for the 4-Hour Open (Solid, Dotted, Dashed). Different styles can help visually differentiate the lines on your chart.";
var T3 = "Specifies the width of the zone around the 1-Hour Open as a percentage. Increasing this value widens the zone, showing a larger range around the open price.";
var T4 = "Enables or disables the display of retest markers. When enabled, markers show where the price retested the 1-Hour Open line.";
var T5 = "Sets the number of retests to display. Increasing this value shows more retest markers on the chart.";
var T6 = "Enables or disables the volume filter for retests. When enabled, only retests with higher volume are displayed. \n\nSets the length of the volume filter. Increasing this value smooths the volume filter, potentially reducing the number of retest markers.";
var T7 = "Enables or disables the 1-hour average line. This line shows the average price over the past hour.";
var T8 = "Enables or disables the display of hourly high and low labels. These labels mark the highest and lowest prices within each hour.";
var T9 = "Enables or disables the display of candlesticks on the chart. Candlesticks provide a detailed view of price action. \n\nEnables or disables bar coloring based on price direction. Up bars are colored green and down bars are colored red.";
var T10 = "Sets the timeframe for higher timeframe candles. Changing this value adjusts the period over which higher timeframe candles are calculated.";
var T11 = "Sets the number of higher timeframe candles to display. Increasing this value shows more candles on the chart.";
var T12 = "Sets the location for higher timeframe candles. Adjusting this value moves the higher timeframe candles left or right on the chart.";
var STYLES = ["Solid", "Dotted", "Dashed"];
var inputConfig = [
  { id: "hCol", type: "color", title: "1-Hour Open", defval: MINT, group: "Levels", inline: "1" },
  { id: "hLineBox", type: "string", title: "", defval: "Zone", options: ["Line", "Zone"], group: "Levels", inline: "1" },
  { id: "hStyle", type: "string", title: "", defval: "Solid", options: STYLES, group: "Levels", inline: "1" },
  { id: "hWidth", type: "int", title: "", defval: 1, min: 1, max: 4, group: "Levels", inline: "1", tooltip: T1 },
  { id: "h4Col", type: "color", title: "4-Hour Open", defval: MINT, group: "Levels", inline: "4" },
  { id: "h4Style", type: "string", title: "", defval: "Dashed", options: STYLES, group: "Levels", inline: "4", tooltip: T2 },
  { id: "h4Width", type: "int", title: "", defval: 1, min: 1, max: 4, group: "Levels", inline: "4" },
  { id: "zoneDev", type: "float", title: "Zone width", defval: 1, min: 0, step: 0.1, group: "Levels", tooltip: T3 },
  { id: "hourTest", type: "bool", title: "Show Retests", defval: false, group: "Retest", tooltip: T4 },
  { id: "retests", type: "int", title: "Nbr of Retest", defval: 2, min: 1, max: 100, group: "Retest", tooltip: T5 },
  { id: "vol", type: "bool", title: "Volume Filter", defval: false, group: "Retest", inline: "Filter" },
  { id: "volLen", type: "int", title: " ", defval: 20, min: 1, group: "Retest", inline: "Filter", tooltip: T6 },
  { id: "reUp", type: "color", title: "", defval: LIME, group: "Retest", inline: "Retest" },
  { id: "reDn", type: "color", title: "", defval: RED, group: "Retest", inline: "Retest" },
  { id: "average", type: "bool", title: "1 hour average", defval: true, group: "Average", inline: "ma", tooltip: T7 },
  { id: "hourlyHl", type: "bool", title: "Hourly High & Low Labels", defval: true, group: "Average", tooltip: T8 },
  { id: "maUp", type: "color", title: "", defval: LIME, group: "Average", inline: "Average" },
  { id: "maDn", type: "color", title: "", defval: RED, group: "Average", inline: "Average" },
  { id: "candle", type: "bool", title: "Candlesticks", defval: false, group: "BarColor", inline: "bar" },
  { id: "bar", type: "bool", title: "BarColor", defval: false, group: "BarColor", inline: "bar", tooltip: T9 },
  { id: "cUp", type: "color", title: "", defval: LIME, group: "BarColor", inline: "barcolor" },
  { id: "cDn", type: "color", title: "", defval: RED, group: "BarColor", inline: "barcolor" },
  { id: "tf", type: "timeframe", title: "Timeframe", defval: "60", group: "Higher Timeframe Candles", tooltip: T10 },
  { id: "numb", type: "int", title: "Nbr of Candles", defval: 2, min: 0, max: 20, group: "Higher Timeframe Candles", tooltip: T11 },
  { id: "dnCol", type: "color", title: "Dn", defval: "rgba(255, 82, 82, 0.9)", group: "Higher Timeframe Candles", inline: "Candles" },
  { id: "dnWick", type: "color", title: "Wick", defval: RED, group: "Higher Timeframe Candles", inline: "Candles" },
  { id: "upCol", type: "color", title: "Up", defval: "rgba(0, 230, 118, 0.9)", group: "Higher Timeframe Candles", inline: "Candles" },
  { id: "upWick", type: "color", title: "Wick", defval: LIME, group: "Higher Timeframe Candles", inline: "Candles" },
  { id: "loc", type: "int", title: "Location", defval: 2, group: "Location Settings", tooltip: T12 }
];
var plotConfig = [
  { id: "plot0", title: "Hourly Average Price", color: BLUE, lineWidth: 1 }
];
var metadata = {
  title: "Hourly Trading System (Zeiierman)",
  shortTitle: "Hourly Trading System (Zeiierman)",
  overlay: true
};
var MAX_LINES = 100;
var MAX_LABELS = 100;
var MAX_BOXES = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ge = (a, b) => gt(a, b) || eq(a, b);
var le = (a, b) => lt(a, b) || eq(a, b);
var ne = (a, b) => gt(a, b) || lt(a, b);
var styleOf = (name) => name === "Dotted" ? "dotted" : name === "Dashed" ? "dashed" : "solid";
function timeframeBars(bars, tf, chartTf, context) {
  if (tf.trim() === "" || chartTf === "" || timeframe.in_seconds(tf) === timeframe.in_seconds(chartTf)) {
    return { htf: bars, group: bars.map((_b, i) => i) };
  }
  if (timeframe.in_seconds(tf) < timeframe.in_seconds(chartTf)) {
    throw new Error(`Hourly Trading System: the timeframe "${tf}" is lower than the chart timeframe "${chartTf}": the chart bars do not have that data`);
  }
  const exchange = securityBars(bars, tf, context);
  if (exchange)
    return { htf: exchange.htf, group: exchange.group };
  const { bars: htf, group } = resample(bars, periodStarts(bars, tf, context));
  return { htf, group };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const numb = Math.trunc(cfg.numb);
  const loc = Math.trunc(cfg.loc);
  const zoneDev = cfg.zoneDev / 1e4;
  const chartTf = chartTimeframe(bars, chart);
  const info = chartTf === "" ? null : timeframe.info(chartTf);
  const chartSeconds = chartTf === "" ? NaN : timeframe.in_seconds(chartTf);
  if (chartSeconds > 3600) {
    throw new Error(`Hourly Trading System: the chart timeframe "${chartTf}" is above 60 minutes: the 1-hour values need the bars of a lower timeframe, which the chart bars do not have`);
  }
  const isIntraday = info !== null && info.isintraday;
  const multiplier = info !== null ? info.multiplier : NaN;
  const ms = n > 0 && bars[0].time >= 1e12;
  const toMs = (t) => ms ? t : t * 1e3;
  const HOUR = ms ? 36e5 : 3600;
  const tz = timezoneOf(chart);
  const hours = bars.map((b) => pineTime.hour(toMs(b.time), tz));
  const minutes = bars.map((b) => pineTime.minute(toMs(b.time), tz));
  const h1 = timeframeBars(bars, "60", chartTf, chart);
  const h4 = timeframeBars(bars, "240", chartTf, chart);
  const day = timeframeBars(bars, "D", chartTf, chart);
  const candles = numb > 0 ? timeframeBars(bars, cfg.tf, chartTf, chart) : null;
  const prevClose = (src, i) => src.group[i] >= 1 ? src.htf[src.group[i] - 1].close : NaN;
  const volumeWma = cfg.vol ? ta.wma(new Series(bars, (b) => b.volume ?? NaN), cfg.volLen).toArray().map((v) => v ?? NaN) : [];
  resetDrawings({ line: MAX_LINES, box: MAX_BOXES, label: MAX_LABELS });
  const deletedLabel = (o) => Number.isNaN(label.get_x(o));
  const hStyle = styleOf(cfg.hStyle);
  const h4Style = styleOf(cfg.h4Style);
  const zoneBg = String(color.new(cfg.hCol, 75));
  const line2 = varDrawing();
  const line1 = varDrawing();
  const box2 = varDrawing();
  let count = 0;
  let end = NaN;
  let pos = false;
  let startPoint = NaN;
  let hourHigh = NaN;
  let hourLow = NaN;
  let hourHighTime = 0;
  let hourLowTime = 0;
  let prevHourHigh = NaN;
  let prevHourLow = NaN;
  const hourLabels = [];
  const highLabel = varDrawing();
  const lowLabel = varDrawing();
  let avgSum = NaN;
  let avgLen = 0;
  let hourlyChange = NaN;
  let fourHourChange = NaN;
  let dailyChange = NaN;
  let retestCount = 0;
  const candleBoxes = new Array(Math.max(numb, 0)).fill(null);
  const wickHigh = new Array(Math.max(numb, 0)).fill(null);
  const wickLow = new Array(Math.max(numb, 0)).fill(null);
  let prevO = NaN;
  const plot0 = [];
  const candlesticks = [];
  const barColors = [];
  const markers = [];
  try {
    for (let i = 0; i < n; i++) {
      setDrawingBar(i, i === n - 1);
      const b = bars[i];
      const t = b.time;
      if (i === 0) {
        startPoint = b.close;
        hourHigh = b.high;
        hourLow = b.low;
      }
      const newHour = i > 0 && hours[i] !== hours[i - 1];
      if (newHour) {
        startPoint = b.open;
        if (cfg.hLineBox === "Line") {
          line2.value = line.new(t, b.open, t + HOUR, b.open, "bar_time", "none", cfg.hCol, hStyle, cfg.hWidth);
        } else {
          box2.value = box.new(
            t,
            b.open * (1 + zoneDev),
            t + HOUR,
            b.open * (1 - zoneDev),
            cfg.hCol,
            cfg.hWidth,
            hStyle,
            "none",
            "bar_time",
            zoneBg
          );
        }
        count = 0;
        end = t + HOUR;
        pos = true;
        if (cfg.hourlyHl) {
          for (let k = 0; ; k++) {
            const low = hourLabels[hourLabels.length - 1 - 2 * k];
            const high = hourLabels[hourLabels.length - 2 - 2 * k];
            if (!low || deletedLabel(low) && deletedLabel(high))
              break;
            label.set_text(high, `H[${k + 2}]`);
            label.set_text(low, `L[${k + 2}]`);
          }
          hourLabels.push(label.new(hourHighTime, hourHigh, "H[1]", "bar_time", "price", GREEN, "label_down", WHITE));
          hourLabels.push(label.new(hourLowTime, hourLow, "L[1]", "bar_time", "price", RED, "label_up", WHITE));
          hourHigh = b.high;
          hourLow = b.low;
        }
      }
      if (cfg.hourlyHl) {
        hourHigh = Math.max(b.high, hourHigh);
        hourLow = Math.min(b.low, hourLow);
        if (ne(hourHigh, prevHourHigh)) {
          const before = highLabel.value;
          highLabel.value = label.new(t, hourHigh, "High", "bar_time", "price", GREEN, "label_down", WHITE);
          if (before)
            label.delete(before);
          hourHighTime = t;
        }
        if (ne(hourLow, prevHourLow)) {
          const before = lowLabel.value;
          lowLabel.value = label.new(t, hourLow, "Low", "bar_time", "price", RED, "label_up", WHITE);
          if (before)
            label.delete(before);
          hourLowTime = t;
        }
      }
      prevHourHigh = hourHigh;
      prevHourLow = hourLow;
      if (isIntraday && minutes[i] === 0 && hours[i] % 4 === 0) {
        line1.value = line.new(t, b.open, t + 4 * HOUR, b.open, "bar_time", "none", cfg.h4Col, h4Style, cfg.h4Width);
        count = 0;
        end = t + 4 * HOUR;
        pos = true;
      }
      let maHour = NaN;
      if (cfg.average) {
        if (newHour) {
          avgSum = b.close;
          avgLen = 1;
        } else {
          avgSum = (isNaN(avgSum) ? 0 : avgSum) + b.close;
          avgLen += 1;
        }
        maHour = avgSum / avgLen;
      }
      const up = ge(b.close, startPoint);
      const col = up ? cfg.cUp : cfg.cDn;
      plot0.push({ time: t, value: maHour, color: i >= 2 && hours[i] === hours[i - 2] ? up ? cfg.maUp : cfg.maDn : "transparent" });
      if (cfg.candle)
        candlesticks.push({ time: t, open: b.open, high: b.high, low: b.low, close: b.close, color: col, borderColor: col, wickColor: col });
      if (cfg.bar)
        barColors.push({ time: t, color: col });
      const change = (src, before) => {
        const prev = prevClose(src, i);
        return isNaN(prev) ? before : (b.close - prev) / prev * 100;
      };
      hourlyChange = change(h1, hourlyChange);
      fourHourChange = change(h4, fourHourChange);
      dailyChange = change(day, dailyChange);
      if (candles) {
        const bar = candles.htf[candles.group[i]];
        const o = bar.open, h = bar.high, l = bar.low, c = bar.close;
        const top = Math.max(o, c);
        const bottom = Math.min(o, c);
        const down = gt(o, c);
        if (i > 0 && ne(o, prevO)) {
          const oldBox = candleBoxes.shift();
          const oldHigh = wickHigh.shift();
          const oldLow = wickLow.shift();
          if (oldBox)
            box.delete(oldBox);
          if (oldHigh)
            line.delete(oldHigh);
          if (oldLow)
            line.delete(oldLow);
          const x = i + numb * 4 + loc;
          const body = down ? cfg.dnCol : cfg.upCol;
          candleBoxes.push(box.new(x, top, x + 2, bottom, void 0, 1, "solid", "none", "bar_index", body));
          wickHigh.push(line.new(x + 1, top, x + 1, h, "bar_index", "none", body, "solid", 1));
          wickLow.push(line.new(x + 1, bottom, x + 1, l, "bar_index", "none", body, "solid", 1));
        } else {
          let d = loc;
          for (let k = 0; k < candleBoxes.length; k++) {
            const bx = candleBoxes[k];
            const wh = wickHigh[k];
            const wl = wickLow[k];
            const x = i + d * 2;
            if (bx) {
              box.set_left(bx, x);
              box.set_right(bx, x + 2);
            }
            for (const w of [wh, wl]) {
              if (!w)
                continue;
              line.set_x1(w, x + 1);
              line.set_x2(w, x + 1);
            }
            if (k >= numb - 1) {
              const wick = down ? cfg.dnWick : cfg.upWick;
              if (bx) {
                box.set_top(bx, top);
                box.set_bottom(bx, bottom);
                box.set_bgcolor(bx, down ? cfg.dnCol : cfg.upCol);
              }
              if (wh) {
                line.set_y1(wh, top);
                line.set_y2(wh, h);
                line.set_color(wh, wick);
              }
              if (wl) {
                line.set_y1(wl, bottom);
                line.set_y2(wl, l);
                line.set_color(wl, wick);
              }
            }
            d += 2;
          }
        }
        prevO = o;
      }
      const zoneTop = box2.value ? box.get_top(box2.value) : NaN;
      const zoneBottom = box2.value ? box.get_bottom(box2.value) : NaN;
      const prevLow = i > 0 ? bars[i - 1].low : NaN;
      const prevHigh = i > 0 ? bars[i - 1].high : NaN;
      let positiveRetest = false;
      let negativeRetest = false;
      if (pos && count > 1 && t <= end && retestCount < cfg.retests && gt(prevLow, zoneTop) && le(b.low, zoneTop) && ge(b.close, zoneBottom)) {
        positiveRetest = true;
        pos = false;
        count = 0;
        retestCount += 1;
      }
      if (pos && count > 1 && t <= end && retestCount < cfg.retests && lt(prevHigh, zoneBottom) && ge(b.high, zoneBottom) && le(b.close, zoneTop)) {
        negativeRetest = true;
        pos = false;
        count = 0;
        retestCount += 1;
      }
      count += 1;
      if (count > 1)
        pos = true;
      if (newHour)
        retestCount = 0;
      const volumeOk = !cfg.vol || gt(b.volume ?? NaN, volumeWma[i]);
      if (cfg.hourTest && positiveRetest && volumeOk && b.low !== 0) {
        markers.push({ time: t, position: "belowBar", shape: "triangleUp", color: cfg.reUp, size: "tiny" });
      }
      if (cfg.hourTest && negativeRetest && volumeOk && b.high !== 0) {
        markers.push({ time: t, position: "aboveBar", shape: "triangleDown", color: cfg.reDn, size: "tiny" });
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const tables = [];
  if (n > 0) {
    const barsHour = isIntraday ? multiplier === 1 ? 60 : multiplier === 5 ? 12 : multiplier === 15 ? 4 : NaN : NaN;
    const barsLeft = isNaN(barsHour) ? 0 : barsHour - minutes[n - 1] / multiplier;
    const cells = [];
    const cell = (column, row, text, bgColor) => {
      cells.push({ column, row, text, textColor: WHITE, textSize: "auto", ...bgColor ? { bgColor } : {} });
    };
    const changeCell = (row, title, value) => {
      cell(0, row, title);
      cell(1, row, str.tostring(value, "percent"), gt(value, 0) ? LIME : RED);
    };
    cell(0, 0, "1 hour closes in:");
    cell(1, 0, `${str.tostring(Math.round(barsLeft))} bars`, BLUE);
    changeCell(1, "1H \u0394%:", hourlyChange);
    changeCell(2, "4H \u0394%:", fourHourChange);
    changeCell(3, "Daily \u0394%:", dailyChange);
    tables.push({ position: "top_right", columns: 2, rows: 4, borderColor: WHITE, frameColor: WHITE, bgColor: BLUE, borderWidth: 1, cells });
    if (chartSeconds >= 15 * 60) {
      tables.push({
        position: "top_center",
        columns: 1,
        rows: 1,
        borderWidth: 1,
        frameWidth: 1,
        frameColor: MAROON,
        borderColor: RED,
        cells: [{
          column: 0,
          row: 0,
          text: "Error: Timeframe is above 15 minutes. \n\n The system works in the 1 - 5 min Timeframe",
          textSize: "large",
          bgColor: RED,
          textColor: WHITE
        }]
      });
    }
  }
  const interval = barInterval(bars);
  const atIndex = (index) => barTime(bars, index, interval);
  const atTime = (time) => {
    if (n === 0 || time > bars[n - 1].time)
      return time;
    let lo = 0;
    let hi = n - 1;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (bars[mid].time >= time)
        hi = mid;
      else
        lo = mid + 1;
    }
    return bars[lo].time;
  };
  const X = (xloc, x) => xloc === "bar_time" ? atTime(x) : atIndex(x);
  const lines = line.all();
  const boxes = box.all();
  const labels = label.all();
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    plotCandles: { candlesticks },
    barColors,
    markers,
    lines: lines.map((l) => ({
      time1: X(l.xloc, l.x1),
      price1: l.y1,
      time2: X(l.xloc, l.x2),
      price2: l.y2,
      color: String(l.color),
      width: l.width,
      style: l.style
    })),
    boxes: boxes.map((b) => ({
      time1: X(b.xloc, b.left),
      price1: b.top,
      time2: X(b.xloc, b.right),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: b.border_color === void 0 ? "transparent" : String(b.border_color),
      borderWidth: b.border_width,
      borderStyle: b.border_style
    })),
    labels: labels.map((l) => ({
      time: atTime(l.x),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: WHITE,
      style: l.style
    })),
    tables
  };
}
var HourlyTradingSystem = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  HourlyTradingSystem,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

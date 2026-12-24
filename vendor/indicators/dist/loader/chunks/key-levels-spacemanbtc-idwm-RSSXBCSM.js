import {
  nowOf
} from "./chunk-H55OUSQC.js";
import {
  barsAfterLastBar,
  chartTimeframe,
  hasCalendar,
  securityStarts
} from "./chunk-CWB3MYXU.js";

// src/community/key-levels-spacemanbtc-idwm.ts
import {
  array,
  timeframe,
  time as pineTime,
  barInterval
} from "oakscriptjs";
var defaultInputs = {
  displayStyle: "Standard",
  mergeLevels: true,
  distanceRight: 30,
  anchorDistance: 250,
  labelSize: "Medium",
  lineSize: "Small",
  lineStyle: "Solid",
  globalTextShortHand: false,
  globalColoring: false,
  globalColor: "#FFFFFF",
  intraOpen: false,
  intraRange: false,
  intraMid: false,
  intraShortHand: false,
  dailyOpen: true,
  dailyRange: false,
  dailyMid: false,
  dailyShortHand: false,
  mondayRange: true,
  mondayMid: true,
  mondayShortHand: false,
  weeklyOpen: true,
  weeklyRange: true,
  weeklyMid: true,
  weeklyShortHand: false,
  monthlyOpen: true,
  monthlyRange: true,
  monthlyMid: true,
  monthlyShortHand: false,
  quarterlyOpen: true,
  quarterlyRange: false,
  quarterlyMid: true,
  quarterlyShortHand: false,
  yearlyOpen: true,
  yearlyRange: false,
  yearlyMid: true,
  yearlyShortHand: false,
  londonRange: false,
  newYorkRange: false,
  asiaRange: false,
  sessionShortHand: false,
  londonSession: "0800-1600",
  newYorkSession: "1400-2100",
  tokyoSession: "0000-0900",
  dailyColor: "#08bcd4",
  mondayColor: "#FFFFFF",
  weeklyColor: "#fffcbc",
  monthlyColor: "#08d48c",
  yearlyColor: "#FF5252",
  quarterlyColor: "#FF5252",
  intraColor: "#FF9800",
  londonColor: "#FFFFFF",
  newYorkColor: "#FFFFFF",
  asiaColor: "#FFFFFF"
};
var SIZES = ["Small", "Medium", "Large"];
var inputConfig = [
  { id: "displayStyle", type: "string", title: "Display Style", defval: "Standard", options: ["Standard", "Right Anchored"], inline: "Display" },
  { id: "mergeLevels", type: "bool", title: "Merge Levels?", defval: true, inline: "Display" },
  { id: "distanceRight", type: "int", title: "Distance", defval: 30, min: 5, max: 500, inline: "Dist" },
  { id: "anchorDistance", type: "int", title: "Anchor Distance", defval: 250, min: 5, max: 500, inline: "Dist" },
  { id: "labelSize", type: "string", title: "Text Size", defval: "Medium", options: SIZES },
  { id: "lineSize", type: "string", title: "Line Width", defval: "Small", options: SIZES, inline: "Line" },
  { id: "lineStyle", type: "string", title: "Line Style", defval: "Solid", options: ["Solid", "Dashed", "Dotted"], inline: "Line" },
  { id: "globalTextShortHand", type: "bool", title: "Global Text ShortHand", defval: false, tooltip: "Enable for shorthand text on all text" },
  { id: "globalColoring", type: "bool", title: "Global Coloring", defval: false, tooltip: "Enable for all color controls via one color", inline: "GC" },
  { id: "globalColor", type: "color", title: "", defval: "#FFFFFF", inline: "GC" },
  { id: "intraOpen", type: "bool", title: "Open", defval: false, group: "4H", inline: "4H" },
  { id: "intraRange", type: "bool", title: "Prev H/L", defval: false, group: "4H", inline: "4H" },
  { id: "intraMid", type: "bool", title: "Prev Mid", defval: false, group: "4H", inline: "4H" },
  { id: "intraShortHand", type: "bool", title: "ShortHand", defval: false, group: "4H", inline: "4Hsh" },
  { id: "dailyOpen", type: "bool", title: "Open", defval: true, group: "Daily", inline: "Daily" },
  { id: "dailyRange", type: "bool", title: "Prev H/L", defval: false, group: "Daily", inline: "Daily" },
  { id: "dailyMid", type: "bool", title: "Prev Mid", defval: false, group: "Daily", inline: "Daily" },
  { id: "dailyShortHand", type: "bool", title: "ShortHand", defval: false, group: "Daily", inline: "Dailysh" },
  { id: "mondayRange", type: "bool", title: "Range", defval: true, group: "Monday Range", inline: "Monday" },
  { id: "mondayMid", type: "bool", title: "Mid", defval: true, group: "Monday Range", inline: "Monday" },
  { id: "mondayShortHand", type: "bool", title: "ShortHand", defval: false, group: "Monday Range", inline: "Mondaysh" },
  { id: "weeklyOpen", type: "bool", title: "Open", defval: true, group: "Weekly", inline: "Weekly" },
  { id: "weeklyRange", type: "bool", title: "Prev H/L", defval: true, group: "Weekly", inline: "Weekly" },
  { id: "weeklyMid", type: "bool", title: "Prev Mid", defval: true, group: "Weekly", inline: "Weekly" },
  { id: "weeklyShortHand", type: "bool", title: "ShortHand", defval: false, group: "Weekly", inline: "Weeklysh" },
  { id: "monthlyOpen", type: "bool", title: "Open", defval: true, group: "Monthly", inline: "Monthly" },
  { id: "monthlyRange", type: "bool", title: "Prev H/L", defval: true, group: "Monthly", inline: "Monthly" },
  { id: "monthlyMid", type: "bool", title: "Prev Mid", defval: true, group: "Monthly", inline: "Monthly" },
  { id: "monthlyShortHand", type: "bool", title: "ShortHand", defval: false, group: "Monthly", inline: "Monthlysh" },
  { id: "quarterlyOpen", type: "bool", title: "Open", defval: true, group: "Quarterly", inline: "Quarterly" },
  { id: "quarterlyRange", type: "bool", title: "Prev H/L", defval: false, group: "Quarterly", inline: "Quarterly" },
  { id: "quarterlyMid", type: "bool", title: "Prev Mid", defval: true, group: "Quarterly", inline: "Quarterly" },
  { id: "quarterlyShortHand", type: "bool", title: "ShortHand", defval: false, group: "Quarterly", inline: "Quarterlysh" },
  { id: "yearlyOpen", type: "bool", title: "Open", defval: true, group: "Yearly", inline: "Yearly" },
  { id: "yearlyRange", type: "bool", title: "Current H/L", defval: false, group: "Yearly", inline: "Yearly" },
  { id: "yearlyMid", type: "bool", title: "Mid", defval: true, group: "Yearly", inline: "Yearly" },
  { id: "yearlyShortHand", type: "bool", title: "ShortHand", defval: false, group: "Yearly", inline: "Yearlysh" },
  { id: "londonRange", type: "bool", title: "London Range", defval: false, group: "FX Sessions", inline: "FX" },
  { id: "newYorkRange", type: "bool", title: "New York Range", defval: false, group: "FX Sessions", inline: "FX" },
  { id: "asiaRange", type: "bool", title: "Asia Range", defval: false, group: "FX Sessions", inline: "FX" },
  { id: "sessionShortHand", type: "bool", title: "ShortHand", defval: false, group: "FX Sessions", inline: "FXColor" },
  { id: "londonSession", type: "session", title: "London Session", defval: "0800-1600" },
  { id: "newYorkSession", type: "session", title: "New York Session", defval: "1400-2100" },
  { id: "tokyoSession", type: "session", title: "Tokyo Session", defval: "0000-0900" },
  { id: "dailyColor", type: "color", title: "", defval: "#08bcd4", group: "Daily", inline: "Dailysh" },
  { id: "mondayColor", type: "color", title: "", defval: "#FFFFFF", group: "Monday Range", inline: "Mondaysh" },
  { id: "weeklyColor", type: "color", title: "", defval: "#fffcbc", group: "Weekly", inline: "Weeklysh" },
  { id: "monthlyColor", type: "color", title: "", defval: "#08d48c", group: "Monthly", inline: "Monthlysh" },
  { id: "yearlyColor", type: "color", title: "", defval: "#FF5252", group: "Yearly", inline: "Yearlysh" },
  { id: "quarterlyColor", type: "color", title: "", defval: "#FF5252", group: "Quarterly", inline: "Quarterlysh" },
  { id: "intraColor", type: "color", title: "", defval: "#FF9800", group: "4H", inline: "4Hsh" },
  { id: "londonColor", type: "color", title: "", defval: "#FFFFFF", group: "FX Sessions", inline: "FXColor" },
  { id: "newYorkColor", type: "color", title: "", defval: "#FFFFFF", group: "FX Sessions", inline: "FXColor" },
  { id: "asiaColor", type: "color", title: "", defval: "#FFFFFF", group: "FX Sessions", inline: "FXColor" }
];
var plotConfig = [];
var metadata = {
  title: "Key Levels SpacemanBTC IDWM",
  shortTitle: "SpacemanBTC Key Level V13.1",
  overlay: true
};
function buildable(chart, tf) {
  const c = timeframe.info(chart);
  const t = timeframe.info(tf);
  const cs = timeframe.in_seconds(chart);
  const ts = timeframe.in_seconds(tf);
  if (cs === ts)
    return true;
  if (ts < cs)
    return false;
  if (c.isintraday)
    return (t.isintraday ? ts : 86400) % cs === 0;
  if (c.isdaily)
    return c.multiplier === 1;
  if (c.isweekly)
    return t.isweekly && t.multiplier % c.multiplier === 0;
  return t.ismonthly && t.multiplier % c.multiplier === 0;
}
function periodOf(bars, tf, chart, context) {
  if (chart !== "" && !buildable(chart, tf)) {
    throw new Error(`Key Levels: the chart bars ("${chart}") cannot build the timeframe "${tf}": the bars do not carry that data.`);
  }
  const starts = securityStarts(bars, tf, context);
  const n = bars.length;
  let a = n - 1;
  while (a > 0 && starts[a - 1] === starts[n - 1])
    a--;
  let high = NaN;
  let low = NaN;
  for (let i = a; i < n; i++) {
    high = i === a ? bars[i].high : Math.max(high, bars[i].high);
    low = i === a ? bars[i].low : Math.min(low, bars[i].low);
  }
  let prevTime = NaN;
  let prevHigh = NaN;
  let prevLow = NaN;
  if (a > 0) {
    prevTime = starts[a - 1];
    for (let i = a - 1; i >= 0 && starts[i] === prevTime; i--) {
      prevHigh = i === a - 1 ? bars[i].high : Math.max(prevHigh, bars[i].high);
      prevLow = i === a - 1 ? bars[i].low : Math.min(prevLow, bars[i].low);
    }
  }
  return { time: starts[n - 1], open: bars[a].open, high, low, prevTime, prevHigh, prevLow, starts };
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const lines = [];
  const labels = [];
  const result = () => ({
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    labels
  });
  const exchangeZone = chart?.timezone;
  if ((cfg.londonRange || cfg.newYorkRange || cfg.asiaRange) && exchangeZone === void 0) {
    throw new Error("Key Levels: the FX session ranges need the exchange time zone of the symbol (chart.timezone), which the bars do not carry.");
  }
  if (n === 0)
    return result();
  const chartTf = chartTimeframe(bars, chart);
  const barMs = chartTf !== "" && timeframe.info(chartTf).isintraday ? timeframe.in_seconds(chartTf) * 1e3 : void 0;
  const cache = /* @__PURE__ */ new Map();
  const period = (tf) => {
    let p = cache.get(tf);
    if (!p) {
      p = periodOf(bars, tf, chartTf, chart);
      cache.set(tf, p);
    }
    return p;
  };
  let mondayTime = bars[0].time;
  let mondayHigh = bars[0].high;
  let mondayLow = bars[0].low;
  if (cfg.mondayRange) {
    const weeks = period("W").starts;
    const days = period("D").starts;
    let j = n - 1;
    while (j > 0 && weeks[j] === weeks[j - 1])
      j--;
    mondayTime = days[j];
    mondayHigh = bars[j].high;
    mondayLow = bars[j].low;
    for (let i = j + 1; i < n && days[i] === days[j]; i++) {
      mondayHigh = Math.max(mondayHigh, bars[i].high);
      mondayLow = Math.min(mondayLow, bars[i].low);
    }
  }
  const colors = cfg.globalColoring ? {
    daily: cfg.globalColor,
    monday: cfg.globalColor,
    weekly: cfg.globalColor,
    monthly: cfg.globalColor,
    yearly: cfg.globalColor,
    quarterly: cfg.globalColor,
    intra: cfg.globalColor
  } : {
    daily: cfg.dailyColor,
    monday: cfg.mondayColor,
    weekly: cfg.weeklyColor,
    monthly: cfg.monthlyColor,
    yearly: cfg.yearlyColor,
    quarterly: cfg.quarterlyColor,
    intra: cfg.intraColor
  };
  const short = (own) => cfg.globalTextShortHand || own;
  const text = (own, shortText, longText) => short(own) ? shortText : longText;
  const width = cfg.lineSize === "Medium" ? 2 : cfg.lineSize === "Large" ? 3 : 1;
  const size = cfg.labelSize === "Medium" ? "normal" : cfg.labelSize === "Large" ? "large" : "small";
  const style = cfg.lineStyle === "Dashed" ? "dashed" : cfg.lineStyle === "Dotted" ? "dotted" : "solid";
  const rightAnchored = cfg.displayStyle === "Right Anchored";
  const ms = bars[0].time >= 1e12;
  const nowMs = nowOf(chart);
  const timenow = ms ? nowMs : Math.floor(nowMs / 1e3);
  const gap = n > 1 ? bars[n - 1].time - bars[n - 2].time : NaN;
  const calendar = hasCalendar(chart);
  const interval = barInterval(bars);
  const onFutureBar = (t) => {
    if (!calendar || !(t > bars[n - 1].time))
      return t;
    const k = barsAfterLastBar(bars, t, chart);
    return Number.isNaN(k) ? t : bars[n - 1].time + k * interval;
  };
  const limitRight = (count) => onFutureBar(timenow + gap * count);
  const right = limitRight(cfg.distanceRight);
  const anchor = limitRight(cfg.anchorDistance);
  const priceArray = array.new_float(0);
  const labelArray = [];
  const drawnLines = [];
  const drawnLabels = [];
  const mergeLevel = (price, lb, levelColor) => {
    if (array.includes(priceArray, price)) {
      const hold = labelArray[array.indexof(priceArray, price)];
      hold.text = `${lb.text} / ${hold.text}`;
      lb.text = "";
      hold.textColor = levelColor;
    } else {
      array.push(priceArray, price);
      labelArray.push(lb);
    }
  };
  const level = (start, price, levelText, levelColor) => {
    const x1 = rightAnchored ? anchor : start;
    const ln = { time1: x1, price1: price, time2: right, price2: price, color: levelColor, width, style };
    const lb = { time: right, price, text: levelText, style: "none", textColor: levelColor, size };
    drawnLines.push(ln);
    drawnLabels.push(lb);
    if (cfg.mergeLevels)
      mergeLevel(price, lb, levelColor);
  };
  const sessionLevels = (session, color, high, low, open) => {
    if (exchangeZone === void 0)
      return;
    let currentHigh = 0;
    let currentLow = bars[0].close;
    let start = bars[0].time;
    let finalHigh = 0;
    let finalLow = 0;
    let finalOpen = 0;
    let wasOut = false;
    for (const bar of bars) {
      if (pineTime.inSession(ms ? bar.time : bar.time * 1e3, session, exchangeZone, barMs)) {
        if (bar.high > currentHigh)
          currentHigh = bar.high;
        if (bar.low < currentLow)
          currentLow = bar.low;
        if (wasOut) {
          start = bar.time;
          finalOpen = bar.open;
        }
        finalHigh = currentHigh;
        finalLow = currentLow;
        wasOut = false;
      } else {
        if (!wasOut) {
          finalHigh = currentHigh;
          finalLow = currentLow;
        }
        wasOut = true;
        currentHigh = 0;
        currentLow = bar.close;
      }
    }
    const first = drawnLabels.length;
    const prices = [finalHigh, finalLow, finalOpen];
    [high, low, open].forEach((levelText, k) => {
      drawnLines.push({ time1: rightAnchored ? anchor : start, price1: prices[k], time2: right, price2: prices[k], color, width, style });
      drawnLabels.push({ time: right, price: prices[k], text: levelText, style: "none", textColor: color, size });
    });
    if (cfg.mergeLevels)
      prices.forEach((price, k) => mergeLevel(price, drawnLabels[first + k], color));
  };
  const sessionShort = short(cfg.sessionShortHand);
  if (cfg.londonRange) {
    sessionLevels(
      cfg.londonSession,
      cfg.londonColor,
      sessionShort ? "Lon-H" : "London High",
      sessionShort ? "Lon-L" : "London Low",
      sessionShort ? "Lon-O" : "London Open"
    );
  }
  if (cfg.newYorkRange) {
    sessionLevels(
      cfg.newYorkSession,
      cfg.newYorkColor,
      sessionShort ? "NY-H" : "New York High",
      sessionShort ? "NY-L" : "New York Low",
      sessionShort ? "NY-O" : "New York Open"
    );
  }
  if (cfg.asiaRange) {
    sessionLevels(
      cfg.tokyoSession,
      cfg.asiaColor,
      sessionShort ? "AS-H" : "Asia High",
      sessionShort ? "AS-L" : "Asia Low",
      sessionShort ? "AS-O" : "Asia Open"
    );
  }
  if (cfg.intraOpen) {
    const p = period("240");
    level(p.time, p.open, text(cfg.intraShortHand, "4H-O", "4H Open"), colors.intra);
  }
  if (cfg.intraRange) {
    const p = period("240");
    level(p.prevTime, p.prevHigh, text(cfg.intraShortHand, "P-4H-H", "Prev 4H High"), colors.intra);
    level(p.prevTime, p.prevLow, text(cfg.intraShortHand, "P-4H-L", "Prev 4H Low"), colors.intra);
  }
  if (cfg.intraMid) {
    const p = period("240");
    level(p.prevTime, (p.prevLow + p.prevHigh) / 2, text(cfg.intraShortHand, "P-4H-M", "Prev 4H Mid"), colors.intra);
  }
  if (cfg.mondayRange) {
    level(mondayTime, mondayHigh, text(cfg.mondayShortHand, "MDAY-H", "Monday High"), colors.monday);
    level(mondayTime, mondayLow, text(cfg.mondayShortHand, "MDAY-L", "Monday Low"), colors.monday);
  }
  if (cfg.mondayMid) {
    level(mondayTime, (mondayHigh + mondayLow) / 2, text(cfg.mondayShortHand, "MDAY-M", "Monday Mid"), colors.monday);
  }
  if (cfg.dailyOpen) {
    const p = period("D");
    level(p.time, p.open, text(cfg.dailyShortHand, "DO", "Daily Open"), colors.daily);
  }
  if (cfg.dailyRange) {
    const p = period("D");
    level(p.prevTime, p.prevHigh, text(cfg.dailyShortHand, "PDH", "Prev Day High"), colors.daily);
    level(p.prevTime, p.prevLow, text(cfg.dailyShortHand, "PDL", "Prev Day Low"), colors.daily);
  }
  if (cfg.dailyMid) {
    const p = period("D");
    level(p.prevTime, (p.prevLow + p.prevHigh) / 2, text(cfg.dailyShortHand, "PDM", "Prev Day Mid"), colors.daily);
  }
  if (cfg.weeklyOpen) {
    const p = period("W");
    level(p.time, p.open, text(cfg.weeklyShortHand, "WO", "Weekly Open"), colors.weekly);
  }
  if (cfg.weeklyRange) {
    const p = period("W");
    level(p.prevTime, p.prevHigh, text(cfg.weeklyShortHand, "PWH", "Prev Week High"), colors.weekly);
    level(p.prevTime, p.prevLow, text(cfg.weeklyShortHand, "PWL", "Prev Week Low"), colors.weekly);
  }
  if (cfg.weeklyMid) {
    const p = period("W");
    level(p.prevTime, (p.prevLow + p.prevHigh) / 2, text(cfg.weeklyShortHand, "PWM", "Prev Week Mid"), colors.weekly);
  }
  if (cfg.yearlyRange) {
    const p = period("12M");
    level(p.time, p.low, text(cfg.yearlyShortHand, "CYL", "Current Year Low"), colors.yearly);
    level(p.time, p.high, text(cfg.yearlyShortHand, "CYH", "Current Year High"), colors.yearly);
  }
  if (cfg.yearlyOpen) {
    const p = period("12M");
    level(p.time, p.open, text(cfg.yearlyShortHand, "YO", "Yearly Open"), colors.yearly);
  }
  if (cfg.yearlyMid) {
    const p = period("12M");
    level(p.time, (p.low + p.high) / 2, text(cfg.yearlyShortHand, "CYM", "Current Year Mid"), colors.yearly);
  }
  if (cfg.quarterlyOpen) {
    const p = period("3M");
    level(p.time, p.open, text(cfg.quarterlyShortHand, "QO", "Quarterly Open"), colors.quarterly);
  }
  if (cfg.quarterlyRange) {
    const p = period("3M");
    level(p.prevTime, p.prevHigh, text(cfg.quarterlyShortHand, "PQH", "Prev Quarter High"), colors.quarterly);
    level(p.prevTime, p.prevLow, text(cfg.quarterlyShortHand, "PQL", "Prev Quarter Low"), colors.quarterly);
  }
  if (cfg.quarterlyMid) {
    const p = period("3M");
    level(p.prevTime, (p.prevLow + p.prevHigh) / 2, text(cfg.quarterlyShortHand, "PQM", "Prev Quarter Mid"), colors.quarterly);
  }
  if (cfg.monthlyRange) {
    const p = period("M");
    level(p.prevTime, p.prevLow, text(cfg.monthlyShortHand, "PML", "Prev Month Low"), colors.monthly);
    level(p.prevTime, p.prevHigh, text(cfg.monthlyShortHand, "PMH", "Prev Month High"), colors.monthly);
  }
  if (cfg.monthlyMid) {
    const p = period("M");
    level(p.prevTime, (p.prevLow + p.prevHigh) / 2, text(cfg.monthlyShortHand, "PMM", "Prev Month Mid"), colors.monthly);
  }
  if (cfg.monthlyOpen) {
    const p = period("M");
    level(p.time, p.open, text(cfg.monthlyShortHand, "MO", "Monthly Open"), colors.monthly);
  }
  for (const ln of drawnLines) {
    if (Number.isFinite(ln.time1) && Number.isFinite(ln.time2) && Number.isFinite(ln.price1))
      lines.push(ln);
  }
  for (const lb of drawnLabels) {
    if (Number.isFinite(lb.time) && Number.isFinite(lb.price))
      labels.push(lb);
  }
  return result();
}
var KeyLevelsSpacemanbtcIdwm = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  KeyLevelsSpacemanbtcIdwm,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

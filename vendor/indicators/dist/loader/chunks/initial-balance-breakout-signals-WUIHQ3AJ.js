import {
  lastBarConfirmedOf,
  mintickOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe,
  periodStarts,
  sessionFlags
} from "./chunk-CWB3MYXU.js";

// src/community/initial-balance-breakout-signals.ts
import { str, math, color, timeframe, time as pineTime } from "oakscriptjs";
var GREEN = "#089981";
var RED = "#F23645";
var SILVER_50 = "rgba(178,181,190,0.5)";
var defaultInputs = {
  initialBalanceSize: 10,
  displayAll: true,
  initialBalance: "0830-0930",
  initialBalanceAuto: true,
  breakouts: true,
  breakoutsSession: "0930-0830",
  breakoutsAuto: true,
  topExtension: true,
  topMultiplier: 50,
  bottomExtension: true,
  bottomMultiplier: 50,
  fibonacci: true,
  fiboReverse: false,
  fiboLevel5Display: true,
  fiboLevel5: 0.786,
  fiboLevel5Color: SILVER_50,
  fiboLevel5Style: "Dashed",
  fiboLevel4Display: true,
  fiboLevel4: 0.618,
  fiboLevel4Color: SILVER_50,
  fiboLevel4Style: "Dashed",
  fiboLevel3Display: true,
  fiboLevel3: 0.5,
  fiboLevel3Color: SILVER_50,
  fiboLevel3Style: "Dashed",
  fiboLevel2Display: true,
  fiboLevel2: 0.382,
  fiboLevel2Color: SILVER_50,
  fiboLevel2Style: "Dashed",
  fiboLevel1Display: true,
  fiboLevel1: 0.236,
  fiboLevel1Color: SILVER_50,
  fiboLevel1Style: "Dashed",
  fibosLabels: false,
  fibosLabelSize: 10,
  forecast: true,
  forecastMode: "IB Against Previous Open",
  forecastLength: 10,
  forecastMultiplier: 1,
  forecastTopColor: GREEN,
  forecastBottomColor: RED,
  forecastStyle: "Dotted",
  ibTopColor: GREEN,
  ibBottomColor: RED,
  transparency: 80
};
var EXTENSION_GROUP = "EXTENSIONS";
var FIBONACCI_GROUP = "FIBONACCI LEVELS";
var FORECAST_GROUP = "FORECAST";
var STYLE_GROUP = "STYLE";
var EM_SPACE = "\u2003";
var EN_SPACE = "\u2002";
var FOUR_PER_EM_SPACE = "\u2005";
var SIX_PER_EM_SPACE = "\u2006";
var STYLES = ["Dotted", "Dashed", "Solid"];
var FORECAST1 = "IB Against Previous Open";
var FORECAST2 = "Filter By Current Day Of Week";
var TIP_METHOD = "Select the forecast method.\nIB Against Previous Open calculates the average difference between the IB high and low and the previous day's IB open price.\nFilter by Current Day of Week option calculates the average difference between the IB high and low and the IB open price for the same day of the week.";
var fiboInputs = (k) => [
  { id: `fiboLevel${k}Display`, type: "bool", title: "", defval: true, group: FIBONACCI_GROUP, inline: `fibo${k}` },
  { id: `fiboLevel${k}`, type: "float", title: "", defval: defaultInputs[`fiboLevel${k}`], group: FIBONACCI_GROUP, inline: `fibo${k}` },
  { id: `fiboLevel${k}Color`, type: "color", title: "", defval: SILVER_50, group: FIBONACCI_GROUP, inline: `fibo${k}` },
  { id: `fiboLevel${k}Style`, type: "string", title: "", defval: "Dashed", options: STYLES, group: FIBONACCI_GROUP, inline: `fibo${k}` }
];
var inputConfig = [
  { id: "initialBalanceSize", type: "int", title: "Display Last X IBs", defval: 10, min: 1, inline: "ibAll" },
  { id: "displayAll", type: "bool", title: "Display All", defval: true, inline: "ibAll" },
  { id: "initialBalance", type: "session", title: `Initial Balance${SIX_PER_EM_SPACE}${SIX_PER_EM_SPACE}`, defval: "0830-0930", inline: "ib0" },
  { id: "initialBalanceAuto", type: "bool", title: "Auto", defval: true, inline: "ib0" },
  { id: "breakouts", type: "bool", title: "Breakouts", defval: true, inline: "break0" },
  { id: "breakoutsSession", type: "session", title: "", defval: "0930-0830", inline: "break0" },
  { id: "breakoutsAuto", type: "bool", title: "Auto", defval: true, inline: "break0" },
  { id: "topExtension", type: "bool", title: `Top Extension %${EM_SPACE}${EN_SPACE}${SIX_PER_EM_SPACE}`, defval: true, group: EXTENSION_GROUP, inline: "top" },
  { id: "topMultiplier", type: "int", title: "", defval: 50, min: 1, step: 5, group: EXTENSION_GROUP, inline: "top" },
  { id: "bottomExtension", type: "bool", title: "Bottom Extension %", defval: true, group: EXTENSION_GROUP, inline: "bottom" },
  { id: "bottomMultiplier", type: "int", title: "", defval: 50, min: 1, step: 5, group: EXTENSION_GROUP, inline: "bottom" },
  { id: "fibonacci", type: "bool", title: "Display Fibonnaci", defval: true, group: FIBONACCI_GROUP },
  { id: "fiboReverse", type: "bool", title: "Reverse", defval: false, group: FIBONACCI_GROUP },
  ...fiboInputs(5),
  ...fiboInputs(4),
  ...fiboInputs(3),
  ...fiboInputs(2),
  ...fiboInputs(1),
  { id: "fibosLabels", type: "bool", title: `Display Labels${FOUR_PER_EM_SPACE}`, defval: false, group: FIBONACCI_GROUP, inline: "fiboLabels" },
  { id: "fibosLabelSize", type: "int", title: `|${FOUR_PER_EM_SPACE} Text Size${FOUR_PER_EM_SPACE}`, defval: 10, group: FIBONACCI_GROUP, inline: "fiboLabels" },
  { id: "forecast", type: "bool", title: `Display Forecast${EM_SPACE}${FOUR_PER_EM_SPACE}${FOUR_PER_EM_SPACE}`, defval: true, group: FORECAST_GROUP, inline: "forecast" },
  { id: "forecastMode", type: "string", title: "", defval: FORECAST1, options: [FORECAST1, FORECAST2], group: FORECAST_GROUP, inline: "forecast", tooltip: TIP_METHOD },
  { id: "forecastLength", type: "int", title: "Forecast Memory", defval: 10, min: 2, group: FORECAST_GROUP, tooltip: "The number of data points used to calculate the average." },
  {
    id: "forecastMultiplier",
    type: "float",
    title: "Forecast Multiplier",
    defval: 1,
    min: 0.1,
    step: 0.25,
    group: FORECAST_GROUP,
    tooltip: "This multiplier will be applied to the average. Bigger numbers will result in wider predicted ranges."
  },
  { id: "forecastTopColor", type: "color", title: "Forecast Top Color", defval: GREEN, group: FORECAST_GROUP },
  { id: "forecastBottomColor", type: "color", title: "Forecast Bottom Color", defval: RED, group: FORECAST_GROUP },
  { id: "forecastStyle", type: "string", title: "Forecast Style", defval: "Dotted", options: STYLES, group: FORECAST_GROUP },
  { id: "ibTopColor", type: "color", title: "IB Top Color", defval: GREEN, group: STYLE_GROUP },
  { id: "ibBottomColor", type: "color", title: "IB Bottom Color", defval: RED, group: STYLE_GROUP },
  { id: "transparency", type: "int", title: "Extension Transparency", defval: 80, min: 0, max: 100, group: STYLE_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Initial Balance Breakout Signals [LuxAlgo]",
  shortTitle: "LuxAlgo - Initial Balance Breakout Signals",
  overlay: true
};
var MAX_OBJECTS = 500;
var SILVER = "#B2B5BE";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function registry() {
  let alive = [];
  return {
    add(o) {
      alive.push(o);
      if (alive.length > MAX_OBJECTS + 5)
        alive = alive.slice(alive.length - MAX_OBJECTS);
      return o;
    },
    remove(o) {
      if (o !== null)
        alive = alive.filter((x) => x !== o);
    },
    all: () => alive
  };
}
var average = (values) => values.length === 0 ? NaN : values.reduce((a, b) => a + b, 0) / values.length;
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const last = n - 1;
  const mintick = mintickOf(chart);
  const tz = timezoneOf(chart);
  const unit = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const tMs = bars.map((b) => b.time * unit);
  const roundToTick = (v) => math.round_to_mintick(v, mintick);
  const topMultiplier = cfg.topMultiplier / 100;
  const bottomMultiplier = cfg.bottomMultiplier / 100;
  const forecastFilter = cfg.forecastMode === FORECAST2;
  const lineStyle = (s) => s === "Dotted" ? "dotted" : s === "Dashed" ? "dashed" : "solid";
  const exchangeFirst = sessionFlags(bars, chart)?.isfirstbar_regular ?? null;
  const dayStart = exchangeFirst === null ? periodStarts(bars, "D", chart) : [];
  const firstBarRegular = (i) => exchangeFirst !== null ? exchangeFirst[i] : i === 0 ? dayStart[0] === bars[0].time : dayStart[i] !== dayStart[i - 1];
  const chartTf = chartTimeframe(bars, chart);
  const barMs = chartTf === "" ? void 0 : timeframe.in_seconds(chartTf) * 1e3;
  const inSession = (i, session) => pineTime.inSession(tMs[i], session, tz, barMs);
  const lineRegistry = registry();
  const boxRegistry = registry();
  const labelRegistry = registry();
  const linefills = [];
  const balances = [];
  let forecastTop = NaN;
  let forecastBottom = NaN;
  const simpleForecast = { tops: [], bottoms: [] };
  const dayForecasts = Array.from({ length: 8 }, () => ({ tops: [], bottoms: [] }));
  const addForecastData = (top, bottom, openPrice, dayOfWeek) => {
    const target = dayOfWeek !== null ? dayForecasts[dayOfWeek] : simpleForecast;
    target.tops.push(top - openPrice);
    target.bottoms.push(bottom - openPrice);
    if (target.tops.length > cfg.forecastLength) {
      target.tops.shift();
      target.bottoms.shift();
    }
  };
  const newLine = (ib, y, css, style) => lineRegistry.add({ x1: ib.startTime, x2: ib.endOfSession, y, color: css, style });
  const fiboLevels = [1, 2, 3, 4, 5].map((k) => ({
    show: cfg[`fiboLevel${k}Display`],
    level: cfg[`fiboLevel${k}`],
    css: cfg[`fiboLevel${k}Color`],
    style: lineStyle(cfg[`fiboLevel${k}Style`])
  }));
  const drawLevel = (ib, level, extension, multiplier, css) => {
    ib.lines.push(newLine(ib, level, css, "solid"));
    if (extension) {
      ib.lines.push(newLine(ib, roundToTick(level + multiplier * (ib.top - ib.bottom)), css, "solid"));
      linefills.push({ a: ib.lines[ib.lines.length - 1], b: ib.lines[ib.lines.length - 2], color: String(color.new(css, cfg.transparency)) });
    }
  };
  const drawInitialBalance = (ib) => {
    if (cfg.forecast) {
      ib.forecast.forEach(lineRegistry.remove);
      ib.forecast.push(newLine(ib, ib.forecastTop, cfg.forecastTopColor, lineStyle(cfg.forecastStyle)));
      ib.forecast.push(newLine(ib, ib.forecastBottom, cfg.forecastBottomColor, lineStyle(cfg.forecastStyle)));
    }
    if (cfg.fibonacci) {
      ib.fibos.forEach(lineRegistry.remove);
      ib.labels.forEach(labelRegistry.remove);
      for (const { show, level, css, style } of fiboLevels) {
        if (!show)
          continue;
        const range = roundToTick(level * (ib.top - ib.bottom));
        const price = cfg.fiboReverse ? ib.bottom + range : ib.top - range;
        ib.fibos.push(newLine(ib, price, css, style));
        if (cfg.fibosLabels) {
          ib.labels.push(labelRegistry.add({ x: ib.endOfSession, y: price, text: str.format("{0} ({1})", level, price), textColor: css }));
        }
      }
    }
    ib.lines.forEach(lineRegistry.remove);
    drawLevel(ib, ib.top, cfg.topExtension, topMultiplier, cfg.ibTopColor);
    drawLevel(ib, ib.bottom, cfg.bottomExtension, -1 * bottomMultiplier, cfg.ibBottomColor);
    boxRegistry.remove(ib.background);
    ib.background = boxRegistry.add({ x1: ib.startTime, x2: ib.endTime, top: ib.top, bottom: ib.bottom });
  };
  const lastHistory = lastBarConfirmedOf(chart) ? last : last - 1;
  const markers = [];
  let autoStart = n > 0 ? tMs[0] : 0;
  let insideBefore = false;
  for (let i = 0; i < n; i++) {
    const b = bars[i];
    const t = tMs[i];
    if (firstBarRegular(i))
      autoStart = t;
    const autoEnd = autoStart + 36e5;
    const inside = cfg.initialBalanceAuto ? t >= autoStart && t < autoEnd : inSession(i, cfg.initialBalance);
    const start = inside && !insideBefore;
    insideBefore = inside;
    const insideBreakouts = cfg.breakoutsAuto ? t >= autoEnd : inSession(i, cfg.breakoutsSession);
    if (start) {
      const dayOfWeek = pineTime.dayofweek(t, tz);
      if (cfg.forecast) {
        if (balances.length >= 2) {
          const current2 = balances[balances.length - 1];
          if (forecastFilter)
            addForecastData(current2.top, current2.bottom, current2.openPrice, current2.dayOfWeek);
          else
            addForecastData(current2.top, current2.bottom, balances[balances.length - 2].openPrice, null);
        }
        if (balances.length > 0) {
          const source = forecastFilter ? dayForecasts[dayOfWeek] : simpleForecast;
          const openPrice = forecastFilter ? b.open : balances[balances.length - 1].openPrice;
          forecastTop = openPrice + cfg.forecastMultiplier * average(source.tops);
          forecastBottom = openPrice + cfg.forecastMultiplier * average(source.bottoms);
        }
      }
      balances.push({
        startTime: t,
        endTime: t,
        dayOfWeek,
        openPrice: b.open,
        top: b.high,
        bottom: b.low,
        endOfSession: t,
        lines: [],
        background: null,
        fibos: [],
        labels: [],
        forecast: [],
        forecastTop,
        forecastBottom
      });
    }
    const current = balances.length > 0 ? balances[balances.length - 1] : null;
    if (current !== null) {
      current.endOfSession = t;
      if (inside) {
        current.endTime = t;
        current.top = Math.max(current.top, b.high);
        current.bottom = Math.min(current.bottom, b.low);
      }
    }
    if (cfg.breakouts && current !== null && insideBreakouts && i > 0) {
      const before = bars[i - 1].close;
      if (lt(before, current.top) && gt(b.close, current.top)) {
        markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: cfg.ibTopColor, size: "tiny" });
      }
      if (gt(before, current.bottom) && lt(b.close, current.bottom)) {
        markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: cfg.ibBottomColor, size: "tiny" });
      }
    }
    if (i === lastHistory && balances.length > 0) {
      const startIndex = balances.length - (cfg.displayAll ? balances.length : cfg.initialBalanceSize);
      if (startIndex < 0) {
        throw new Error(`Error on bar ${i}: In 'array.slice()' function. Index ${startIndex} is out of bounds, array size is ${balances.length}.`);
      }
      balances.slice(startIndex).forEach(drawInitialBalance);
    }
    if (i === last) {
      if (current === null)
        throw new Error(`Error on bar ${i}: Cannot call \`last()\` if array is empty.`);
      drawInitialBalance(current);
    }
  }
  const boxColor = String(color.new(SILVER, 90));
  const time = (ms) => ms / unit;
  const toLine = (l) => ({
    time1: time(l.x1),
    price1: l.y,
    time2: time(l.x2),
    price2: l.y,
    color: l.color,
    width: 1,
    ...l.style === "solid" ? {} : { style: l.style }
  });
  const aliveLines = new Set(lineRegistry.all());
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    markers,
    // an object with an na coordinate is not drawn
    lines: lineRegistry.all().filter((l) => !isNaN(l.y)).map(toLine),
    boxes: boxRegistry.all().map((x) => ({
      time1: time(x.x1),
      price1: x.top,
      time2: time(x.x2),
      price2: x.bottom,
      borderColor: boxColor,
      bgColor: boxColor
    })),
    labels: labelRegistry.all().map((l) => ({
      time: time(l.x),
      price: l.y,
      text: l.text,
      color: "transparent",
      textColor: l.textColor,
      style: "label_left",
      size: cfg.fibosLabelSize
    })),
    // a fill whose line was deleted is not drawn
    linefills: linefills.filter((f) => aliveLines.has(f.a) && aliveLines.has(f.b)).map((f) => ({ line1: toLine(f.a), line2: toLine(f.b), color: f.color }))
  };
}
var InitialBalanceBreakoutSignals = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  InitialBalanceBreakoutSignals,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/pulse-range.ts
import { ta, Series, getSourceSeries, color } from "oakscriptjs";
var defaultInputs = {
  src: "close",
  rangeLength: 40,
  rangeScale: 3.4,
  confirmAtClose: true,
  displayBands: true,
  displayFill: true,
  repaintCandles: true,
  displaySignals: true,
  signalOffset: 0.85,
  alertsEnabled: true
};
var CALC = "Calculation";
var VISUAL = "Visuals";
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "close", group: CALC },
  { id: "rangeLength", type: "int", title: "Sampling Period", defval: 40, min: 1, group: CALC },
  { id: "rangeScale", type: "float", title: "Range Multiplier", defval: 3.4, min: 0.1, step: 0.1, group: CALC },
  {
    id: "confirmAtClose",
    type: "bool",
    title: "Confirm Signal On Bar Close",
    defval: true,
    group: CALC,
    tooltip: "\u0421\u0438\u0433\u043D\u0430\u043B \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0435\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u0437\u0430\u043A\u0440\u044B\u0442\u0438\u044F \u0441\u0432\u0435\u0447\u0438."
  },
  { id: "displayBands", type: "bool", title: "Show Range Bands", defval: true, group: VISUAL },
  { id: "displayFill", type: "bool", title: "Show Range Fill", defval: true, group: VISUAL },
  { id: "repaintCandles", type: "bool", title: "Color Candles", defval: true, group: VISUAL },
  { id: "displaySignals", type: "bool", title: "Show Signal Triangles", defval: true, group: VISUAL },
  {
    id: "signalOffset",
    type: "float",
    title: "Triangle Distance From Center",
    defval: 0.85,
    min: 0.05,
    step: 0.05,
    group: VISUAL,
    tooltip: "\u0420\u0430\u0441\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0442\u0440\u0435\u0443\u0433\u043E\u043B\u044C\u043D\u0438\u043A\u0430 \u043E\u0442 \u0446\u0435\u043D\u0442\u0440\u0430\u043B\u044C\u043D\u043E\u0439 \u043B\u0438\u043D\u0438\u0438."
  },
  { id: "alertsEnabled", type: "bool", title: "Enable Alert Conditions", defval: true, group: "Alerts" }
];
var RISING = String(color.rgb(0, 205, 115));
var FALLING = String(color.rgb(255, 65, 70));
var FLAT = String(color.rgb(120, 130, 145));
var plotConfig = [
  { id: "plot0", title: "Center Track", color: FLAT, lineWidth: 4 },
  { id: "plot1", title: "Upper Track", color: String(color.new(RISING, 65)), lineWidth: 1 },
  { id: "plot2", title: "Lower Track", color: String(color.new(FALLING, 65)), lineWidth: 1 }
];
var metadata = {
  title: "Pulse Range",
  shortTitle: "Pulse Range",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}, chart) {
  const lastBarOpen = !lastBarConfirmedOf(chart);
  const barIsConfirmed = (index) => !(lastBarOpen && index === bars.length - 1);
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const price = A(getSourceSeries(bars, cfg.src));
  const absChange = price.map((p, i) => i > 0 ? Math.abs(p - price[i - 1]) : NaN);
  const averageChange = ta.ema(Series.fromArray(bars, absChange), cfg.rangeLength);
  const filteredChange = A(ta.ema(averageChange, cfg.rangeLength * 2 - 1));
  const range = filteredChange.map((x) => x * cfg.rangeScale);
  const center = new Array(n);
  let cv = NaN;
  for (let i = 0; i < n; i++) {
    const prev = cv;
    const p = price[i];
    const r = range[i];
    if (isNaN(prev))
      cv = p;
    else if (gt(p, prev))
      cv = lt(p - r, prev) ? prev : p - r;
    else
      cv = gt(p + r, prev) ? prev : p + r;
    center[i] = cv;
  }
  const dir = new Array(n);
  let d = 0;
  for (let i = 0; i < n; i++) {
    const prevCenter = i > 0 ? center[i - 1] : NaN;
    if (gt(center[i], prevCenter))
      d = 1;
    else if (lt(center[i], prevCenter))
      d = -1;
    dir[i] = d;
  }
  const dirColor = (x) => x === 1 ? RISING : x === -1 ? FALLING : FLAT;
  const upperCol = String(color.new(RISING, 65));
  const lowerCol = String(color.new(FALLING, 65));
  const NA = "transparent";
  const upperFill = cfg.displayFill ? String(color.new(RISING, 90)) : NA;
  const lowerFill = cfg.displayFill ? String(color.new(FALLING, 90)) : NA;
  const markers = [];
  const barColors = [];
  const greenAlert = new Array(n);
  const redAlert = new Array(n);
  for (let i = 0; i < n; i++) {
    const time = bars[i].time;
    const prior = i > 0 ? dir[i - 1] : 0;
    const barConfirmed = !cfg.confirmAtClose || barIsConfirmed(i);
    const greenSignal = dir[i] === 1 && prior === -1 && barConfirmed;
    const redSignal = dir[i] === -1 && prior === 1 && barConfirmed;
    greenAlert[i] = cfg.alertsEnabled && greenSignal;
    redAlert[i] = cfg.alertsEnabled && redSignal;
    if (cfg.displaySignals && greenSignal) {
      const price0 = center[i] - range[i] * cfg.signalOffset;
      if (!isNaN(price0)) {
        markers.push({ time, position: "atPriceMiddle", price: price0, shape: "triangleUp", color: RISING, size: "small" });
      }
    }
    if (cfg.displaySignals && redSignal) {
      const price1 = center[i] + range[i] * cfg.signalOffset;
      if (!isNaN(price1)) {
        markers.push({ time, position: "atPriceMiddle", price: price1, shape: "triangleDown", color: FALLING, size: "small" });
      }
    }
    if (cfg.repaintCandles)
      barColors.push({ time, color: dirColor(dir[i]) });
  }
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {
      // plot(centerTrack, "Center Track", trackColor, linewidth = 4)
      plot0: bars.map((b, i) => ({ time: b.time, value: center[i], color: dirColor(dir[i]) })),
      // plot(displayBands ? upperTrack : na, "Upper Track", color.new(risingColor, 65))
      plot1: bars.map((b, i) => ({ time: b.time, value: cfg.displayBands ? center[i] + range[i] : NaN, color: upperCol })),
      // plot(displayBands ? lowerTrack : na, "Lower Track", color.new(fallingColor, 65))
      plot2: bars.map((b, i) => ({ time: b.time, value: cfg.displayBands ? center[i] - range[i] : NaN, color: lowerCol }))
    },
    fills: [
      // fill(upperPlot, centerPlot, displayFill ? color.new(risingColor, 90) : na, "Upper Fill")
      { plot1: "plot1", plot2: "plot0", options: { title: "Upper Fill" }, colors: new Array(n).fill(upperFill) },
      // fill(lowerPlot, centerPlot, displayFill ? color.new(fallingColor, 90) : na, "Lower Fill")
      { plot1: "plot2", plot2: "plot0", options: { title: "Lower Fill" }, colors: new Array(n).fill(lowerFill) }
    ],
    markers,
    barColors,
    // alertcondition(alertsEnabled and greenSignal) / (alertsEnabled and redSignal) / (alertsEnabled and (greenSignal or redSignal))
    alerts: alertStates(alertConditions, bars, [greenAlert, redAlert, greenAlert.map((g, i) => g || redAlert[i])])
  };
}
var alertConditions = [
  { id: "alert0", title: "Pulse Range \u2014 Green Signal", message: "Pulse Range: center line changed from red to green" },
  { id: "alert1", title: "Pulse Range \u2014 Red Signal", message: "Pulse Range: center line changed from green to red" },
  { id: "alert2", title: "Pulse Range \u2014 Direction Change", message: "Pulse Range: center line changed direction" }
];
var PulseRange = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  PulseRange,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

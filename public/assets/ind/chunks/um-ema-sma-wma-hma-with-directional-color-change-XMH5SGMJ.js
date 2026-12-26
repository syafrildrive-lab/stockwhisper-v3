import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/um-ema-sma-wma-hma-with-directional-color-change.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  srcOption: "OHLC4",
  len: 65,
  offset: 0,
  typeMA: "EMA",
  smoothingLength: 2,
  showArrows: false,
  enableAlerts: true
};
var inputConfig = [
  {
    id: "srcOption",
    type: "string",
    title: "Source",
    defval: "OHLC4",
    options: ["Close", "Open", "High", "Low", "OHLC4"],
    tooltip: "Select the price source for the MA calculation."
  },
  { id: "len", type: "int", title: "Length", defval: 65, min: 1 },
  { id: "offset", type: "int", title: "Offset", defval: 0, min: -500, max: 500 },
  { id: "typeMA", type: "string", title: "Method", defval: "EMA", options: ["EMA", "SMA", "WMA", "HMA"] },
  { id: "smoothingLength", type: "int", title: "Smoothing Length", defval: 2, min: 1, max: 100 },
  { id: "showArrows", type: "bool", title: "Show Arrows", defval: false },
  { id: "enableAlerts", type: "bool", title: "Enable Alerts", defval: true }
];
var PRICE_COL = String(color.new(color.gray, 100));
var FILL_UP_80 = String(color.new(color.green, 80));
var FILL_DN_80 = String(color.new(color.red, 80));
var FILL_UP_90 = String(color.new(color.green, 90));
var FILL_DN_90 = String(color.new(color.red, 90));
var plotConfig = [
  { id: "plot0", title: "MA", color: color.green, lineWidth: 1 },
  { id: "plot1", title: "Smoothing Line", color: color.green, lineWidth: 1 },
  { id: "plot2", title: "Price", color: PRICE_COL, lineWidth: 1 }
];
var metadata = {
  title: "UM EMA SMA WMA HMA with Directional Color Change",
  shortTitle: "UM-MA-w-Color-Change",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const source = (b) => {
    switch (cfg.srcOption) {
      case "Close":
        return b.close;
      case "Open":
        return b.open;
      case "High":
        return b.high;
      case "Low":
        return b.low;
      default:
        return (b.open + b.high + b.low + b.close) / 4;
    }
  };
  const maStep = (length) => {
    switch (cfg.typeMA) {
      case "SMA":
        return new WindowSma(length);
      case "WMA": {
        const m = taStep.wma();
        return { step: (v) => m.step(v, length), commit: () => m.commit() };
      }
      case "HMA": {
        if (Math.floor(length / 2) < 1) {
          throw new Error("Error on bar 0: Invalid value of the 'length' argument (0.0) in the 'wma' function. It must be > 0.");
        }
        const half = taStep.wma();
        const full = taStep.wma();
        const hull = taStep.wma();
        const sqrtLength = Math.round(Math.sqrt(length));
        return {
          step: (v) => hull.step(2 * half.step(v, length / 2) - full.step(v, length), sqrtLength),
          commit: () => {
            half.commit();
            full.commit();
            hull.commit();
          }
        };
      }
      default:
        return taStep.ema(length);
    }
  };
  const isHMA = cfg.typeMA === "HMA";
  return {
    init() {
      const ma = maStep(cfg.len);
      const smooth = maStep(cfg.smoothingLength);
      const s = {
        ma,
        smooth,
        src: [],
        out: [],
        smoothingLine: [],
        up: [],
        maFill: [],
        priceFill: [],
        flags: [[], []],
        times: [[], []],
        markers: [],
        steps: [ma, smooth],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.markers];
      s.series = [s.src, s.out, s.smoothingLine, s.up, s.maFill, s.priceFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const src = source(b);
      const out = s.ma.step(src);
      const smoothingLine = s.smooth.step(out);
      s.src[i] = src;
      s.out[i] = out;
      s.smoothingLine[i] = smoothingLine;
      const up = isHMA ? lt(out, smoothingLine) : gt(out, smoothingLine);
      s.up[i] = up;
      const prevUp = i > 0 && s.up[i - 1];
      const plotLong = !prevUp && up;
      const plotShort = prevUp && !up;
      const long = plotLong && cfg.enableAlerts;
      const short = plotShort && cfg.enableAlerts;
      s.flags[0][i] = long;
      s.flags[1][i] = short;
      if (long)
        s.times[0].push(b.time);
      if (short)
        s.times[1].push(b.time);
      if (cfg.showArrows && plotLong) {
        s.markers.push({ time: b.time, position: "belowBar", shape: "triangleUp", color: color.green });
      }
      if (cfg.showArrows && plotShort) {
        s.markers.push({ time: b.time, position: "aboveBar", shape: "triangleDown", color: color.red });
      }
      s.maFill[i] = gt(out, smoothingLine) ? FILL_UP_80 : FILL_DN_80;
      s.priceFill[i] = i > 0 && gt(out, s.out[i - 1]) ? FILL_UP_90 : FILL_DN_90;
    },
    result(s, bars) {
      const n = bars.length;
      const interval = barInterval(bars);
      const k = cfg.offset;
      const shifted = (values, colorAt) => {
        const pts = [];
        for (let i = 0; i < n; i++) {
          if (i + k < 0)
            continue;
          pts.push({ time: barTime(bars, i + k, interval), value: Number.isFinite(values[i]) ? values[i] : NaN, color: colorAt(i) });
        }
        return pts;
      };
      const colorOf = (i) => s.up[i] ? color.green : color.red;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: shifted(s.out, colorOf),
          plot1: shifted(s.smoothingLine, colorOf),
          plot2: shifted(s.src, () => PRICE_COL)
        },
        fills: [
          { plot1: "plot0", plot2: "plot1", colors: s.maFill.slice() },
          { plot1: "plot2", plot2: "plot0", colors: s.priceFill.slice() }
        ],
        markers: s.markers.slice(),
        // alertcondition(plotLong and enableAlerts) / alertcondition(plotShort and enableAlerts)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1]))
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}) {
  return fullResult(createRun(inputs).update(bars));
}
var alertConditions = [
  { id: "alert0", title: "Bullish Color Change", message: "MA and Smoothing Line Bullish Color Change (Red to Green)" },
  { id: "alert1", title: "Bearish Color Change", message: "MA and Smoothing Line Bearish Color Change (Green to Red)" }
];
var UmEmaSmaWmaHmaWithDirectionalColorChange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  UmEmaSmaWmaHmaWithDirectionalColorChange,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

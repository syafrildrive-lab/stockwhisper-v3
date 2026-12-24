import {
  WindowSma,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-sentiment-profile-lupen.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  length: 14,
  smooth: 5,
  showCrossings: false,
  bullStrong: "#29ff7b",
  bullWeak: "#29ff7f",
  bearStrong: "#ff6685",
  bearWeak: "#ff668f",
  neutral: "#455A64"
};
var GRP_CALC = "\u2550\u2550\u2550 SIGNAL INPUTS \u2550\u2550\u2550";
var GRP_VIS = "\u2550\u2550\u2550 COLORS GROUP \u2550\u2550\u2550";
var inputConfig = [
  { id: "length", type: "int", title: "LENGHT", defval: 14, min: 1, group: GRP_CALC },
  { id: "smooth", type: "int", title: "SMOOTHING", defval: 5, min: 1, group: GRP_CALC },
  { id: "showCrossings", type: "bool", title: "Show the corsings?", defval: false, group: GRP_CALC },
  { id: "bullStrong", type: "color", title: "Bull Strong HEX", defval: "#29ff7b", group: GRP_VIS },
  { id: "bullWeak", type: "color", title: "Bull Weak HEX", defval: "#29ff7f", group: GRP_VIS },
  { id: "bearStrong", type: "color", title: "Bear Strong HEX", defval: "#ff6685", group: GRP_VIS },
  { id: "bearWeak", type: "color", title: "Bear Weak HEX", defval: "#ff668f", group: GRP_VIS },
  { id: "neutral", type: "color", title: "Neutral HEX", defval: "#455A64", group: GRP_VIS }
];
var plotConfig = [
  { id: "plot0", title: "Zero Base", color: "#90A4AE", lineWidth: 1, display: "none" },
  { id: "plot1", title: "LSP Intensity Area", color: String(color.new("#29ff7b", 80)), lineWidth: 1, style: "area" },
  { id: "plot2", title: "LSP Line", color: "#29ff7b", lineWidth: 2, display: "none" },
  { id: "plot3", title: "Signal Line", color: "#FFEB3B", lineWidth: 1, display: "none" }
];
var hlineConfig = [
  { id: "hline_upper", price: 50, title: "Upper Zone", color: "#546E7A", linestyle: "dotted" },
  { id: "hline_lower", price: -50, title: "Lower Zone", color: "#546E7A", linestyle: "dotted" }
];
var metadata = {
  title: "Liquidity Sentiment Profile | LUPEN",
  shortTitle: "LSP",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ne = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) > EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  return {
    init() {
      const s = {
        smaBull: new WindowSma(cfg.length),
        smaBear: new WindowSma(cfg.length),
        ema: taStep.ema(cfg.smooth),
        lspRaw: [],
        lspSignal: [],
        plots: [[], [], [], []],
        coreColors: [],
        baseColors: [],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      s.steps = [s.smaBull, s.smaBear, s.ema];
      s.lists = [s.markers, ...s.times];
      s.series = [s.lspRaw, s.lspSignal, ...s.plots, s.coreColors, s.baseColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const { open, high, low, close, time } = bars[i];
      const volume = bars[i].volume ?? NaN;
      const bodySize = Math.abs(close - open);
      const upperWick = high - Math.max(close, open);
      const lowerWick = Math.min(close, open) - low;
      const bullPressureRaw = (gt(close, open) ? bodySize : 0) + lowerWick;
      const bearPressureRaw = (lt(close, open) ? bodySize : 0) + upperWick;
      const sumBull = s.smaBull.step(bullPressureRaw * volume) * cfg.length;
      const sumBear = s.smaBear.step(bearPressureRaw * volume) * cfg.length;
      const totalFlow = sumBull + sumBear;
      const raw = ne(totalFlow, 0) ? (sumBull - sumBear) / totalFlow * 100 : 0;
      const sig = s.ema.step(raw);
      s.lspRaw[i] = raw;
      s.lspSignal[i] = sig;
      const prevRaw = i > 0 ? s.lspRaw[i - 1] : NaN;
      const prevSig = i > 0 ? s.lspSignal[i - 1] : NaN;
      const isBullish = gt(raw, 0);
      const isGrowing = i > 0 && gt(raw, prevRaw);
      const isAboveSignal = gt(raw, sig);
      const colDynamic = isBullish ? isGrowing ? cfg.bullStrong : cfg.bullWeak : isGrowing ? cfg.bearWeak : cfg.bearStrong;
      s.coreColors[i] = String(isAboveSignal ? isGrowing ? color.new(cfg.bullStrong, 40) : color.new(cfg.bullWeak, 60) : isGrowing ? color.new(cfg.bearWeak, 60) : color.new(cfg.bearStrong, 40));
      s.baseColors[i] = String(isBullish ? color.new(cfg.bullStrong, 90) : color.new(cfg.bearStrong, 90));
      s.plots[0][i] = { time, value: 0, color: "#90A4AE" };
      s.plots[1][i] = { time, value: fin(raw), color: String(color.new(colDynamic, 80)) };
      s.plots[2][i] = { time, value: fin(raw), color: colDynamic };
      s.plots[3][i] = { time, value: fin(sig), color: "#FFEB3B" };
      if (cfg.showCrossings && i > 0) {
        if (raw > sig && prevRaw <= prevSig) {
          s.markers.push({ time, position: "atPriceMiddle", price: -105, shape: "triangleUp", color: "#00E676", size: "small" });
        }
        if (raw < sig && prevRaw >= prevSig) {
          s.markers.push({ time, position: "atPriceMiddle", price: 105, shape: "triangleDown", color: "#FF1744", size: "small" });
        }
      }
      const up = raw > sig && prevRaw <= prevSig;
      const down = raw < sig && prevRaw >= prevSig;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(time);
      if (down)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        hlines: [
          { value: 50, options: { title: "Upper Zone", color: "#546E7A", linestyle: "dotted" } },
          { value: -50, options: { title: "Lower Zone", color: "#546E7A", linestyle: "dotted" } }
        ],
        fills: [
          // fill(p_lsp, p_sig, color = fill_core_color, title = 'Trend Intensity Core')
          { plot1: "plot2", plot2: "plot3", options: { title: "Trend Intensity Core" }, colors: s.coreColors.slice() },
          // fill(p_lsp, p_zero, color = fill_base_color, title = 'Volume Depth')
          { plot1: "plot2", plot2: "plot0", options: { title: "Volume Depth" }, colors: s.baseColors.slice() }
        ],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "LSP Buy", message: "LSP Bullish Crossover" },
  { id: "alert1", title: "LSP Sell", message: "LSP Bearish Crossover" }
];
var LiquiditySentimentProfileLupen = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  alertConditions
};
export {
  LiquiditySentimentProfileLupen,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

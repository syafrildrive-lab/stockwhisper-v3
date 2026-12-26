import {
  alertStates
} from "./chunk-JJ5JHFUC.js";
import {
  backgroundColorOf,
  lastBarConfirmedOf,
  mintickOf,
  tickeridOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/self-aware-trend-system.ts
import {
  ta,
  math,
  str,
  color,
  timeframe,
  Series,
  getSourceSeries,
  barInterval,
  barTime
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  preset: "Auto",
  atrLen: 13,
  baseMult: 2,
  source: "close",
  useAdaptive: true,
  erLength: 20,
  adaptStrength: 0.5,
  atrBaselineLen: 100,
  useTqi: true,
  qualityStrength: 0.4,
  qualityCurve: 1.5,
  multSmooth: true,
  useAsymBands: true,
  asymStrength: 0.5,
  useEffAtr: true,
  useCharFlip: true,
  charFlipMinAge: 5,
  charFlipHigh: 0.55,
  charFlipLow: 0.25,
  tqiWeightEr: 0.35,
  tqiWeightVol: 0.2,
  tqiWeightStruct: 0.25,
  tqiWeightMom: 0.2,
  tqiStructLen: 20,
  tqiMomLen: 10,
  useStructure: true,
  pivotLen: 3,
  useRsi: true,
  rsiLen: 14,
  rsiOB: 70,
  rsiOS: 30,
  rsiLookback: 20,
  useVol: true,
  volLen: 20,
  showRisk: true,
  slAtrMult: 1.5,
  slMaxDist: 4,
  tpMode: "Fixed",
  tp1R: 1,
  tp2R: 2,
  tp3R: 3,
  dynTpTqiWeight: 0.6,
  dynTpVolWeight: 0.4,
  dynTpMinScale: 0.5,
  dynTpMaxScale: 2,
  dynTpFloorR1: 0.5,
  dynTpCeilR3: 8,
  labelOffset: 10,
  showHits: true,
  tradeMaxAge: 100,
  useAutoCalib: false,
  calibWindow: 20,
  calibBadR: 0,
  calibGoodR: 0.7,
  calibStepQ: 0.05,
  calibCooldown: 5,
  calibMinQ: 0.1,
  calibMaxQ: 0.9,
  alertInstance: "default",
  feePct: 0,
  slippageTicks: 0,
  minRiskTicks: 2,
  pivotMaxAge: 100,
  tqiVolMode: "ATR regime",
  showTraderCard: true,
  traderPos: "Bottom Left",
  lateEntryR: 0.5,
  chopWindow: 20,
  chopCount: 4,
  theme: "Auto",
  showBands: true,
  showTqiColor: true,
  showSignals: true,
  showBg: false,
  showWatermark: true,
  showDash: true,
  showTqiBreakdown: true,
  showBreakdown: false,
  showPerf: true,
  dashPos: "Top Right",
  bullColor: "#00E676",
  bearColor: "#FF5252",
  slColor: "#FF1744",
  tpColor: "#00E676",
  enableAlerts: true,
  webhook: false
};
var GRP_MAIN = "\u2699\uFE0F Main Settings";
var GRP_ADAPT = "\u{1F9E0} Adaptive Engine";
var GRP_TQI = "\u{1F4D0} Trend Quality Engine";
var GRP_FILTER = "\u{1F50D} Score Components (not entry filters)";
var GRP_RISK = "\u{1F3AF} Risk Management";
var GRP_DYN_TP = "\u{1F3AF} Dynamic TP Settings";
var GRP_LEARN = "\u{1F916} Self-Learning";
var GRP_VISUAL = "\u{1F3A8} Visual";
var GRP_DASH = "\u{1F4CA} Dashboard";
var GRP_ALERT = "\u{1F514} Alerts";
var GRP_COLORS = "\u{1F3A8} Colors";
var GRP_MODEL = "\u{1F9FE} Model & Trader Card";
var CORNERS = ["Top Left", "Top Right", "Bottom Left", "Bottom Right", "Middle Right"];
var inputConfig = [
  { id: "preset", type: "string", title: "Preset", defval: "Auto", options: ["Auto", "Custom", "Scalping", "Default", "Swing", "Crypto 24/7"], group: GRP_MAIN, tooltip: "Quick presets that override key parameters." },
  { id: "atrLen", type: "int", title: "ATR Length", defval: 13, min: 5, max: 100, group: GRP_MAIN },
  { id: "baseMult", type: "float", title: "Base Band Width (xATR)", defval: 2, min: 0.5, max: 5, step: 0.1, group: GRP_MAIN },
  { id: "source", type: "source", title: "Source", defval: "close", group: GRP_MAIN },
  { id: "useAdaptive", type: "bool", title: "Enable Vol-Adaptive Bands (legacy ER)", defval: true, group: GRP_ADAPT, tooltip: "Legacy linear ER modulation. Kept for backwards compat \u2014 TQI Engine below is recommended." },
  { id: "erLength", type: "int", title: "Efficiency Window", defval: 20, min: 5, max: 100, group: GRP_ADAPT },
  { id: "adaptStrength", type: "float", title: "Adaptation Strength", defval: 0.5, min: 0, max: 1, step: 0.05, group: GRP_ADAPT },
  { id: "atrBaselineLen", type: "int", title: "ATR Baseline Length", defval: 100, min: 20, max: 500, group: GRP_ADAPT },
  { id: "useTqi", type: "bool", title: "Enable Trend Quality Engine", defval: true, group: GRP_TQI, tooltip: "Master switch. Computes continuous Trend Quality Index (TQI 0..1) each bar from 4 factors. Modulates band width non-linearly." },
  { id: "qualityStrength", type: "float", title: "Quality Influence", defval: 0.4, min: 0, max: 1, step: 0.05, group: GRP_TQI, tooltip: "How aggressively TQI compresses/expands bands. 0 = no effect, 1 = maximum." },
  { id: "qualityCurve", type: "float", title: "Quality Curve Power", defval: 1.5, min: 1, max: 3, step: 0.1, group: GRP_TQI, tooltip: "Non-linearity. 1.0 = linear, >1 = bands expand slowly for mild quality drops, rapidly for severe ones." },
  { id: "multSmooth", type: "bool", title: "Smooth Adaptive Multipliers", defval: true, group: GRP_TQI, tooltip: "EMA-smooths band multipliers before applying ratchet logic. Reduces abrupt multiplier changes; the band ratchet still applies." },
  { id: "useAsymBands", type: "bool", title: "Asymmetric Bands", defval: true, group: GRP_TQI, tooltip: "Active side (in direction of trend) tightens, passive side widens. Creates ratchet-with-leverage effect in strong trends." },
  { id: "asymStrength", type: "float", title: "Asymmetry Strength", defval: 0.5, min: 0, max: 1, step: 0.05, group: GRP_TQI },
  { id: "useEffAtr", type: "bool", title: "Efficiency-Weighted ATR", defval: true, group: GRP_TQI, tooltip: "Scale ATR by (0.5 + 0.5*ER). Clean trending volatility counts full; noisy volatility is halved." },
  { id: "useCharFlip", type: "bool", title: "Character-Flip Detection", defval: true, group: GRP_TQI, tooltip: "Allow SuperTrend to flip on quality collapse, not just price break. TQI must collapse from above High threshold (anywhere within the lookback window) to below Low threshold, with price already moving against the trend." },
  { id: "charFlipMinAge", type: "int", title: "Char-Flip: Min Trend Age / Window", defval: 5, min: 1, max: 50, group: GRP_TQI, tooltip: "Minimum bars current trend must hold before char-flip can fire. Also defines the TQI collapse lookback window (min 3 bars)." },
  { id: "charFlipHigh", type: "float", title: "Char-Flip: High TQI", defval: 0.55, min: 0.3, max: 0.9, step: 0.05, group: GRP_TQI },
  { id: "charFlipLow", type: "float", title: "Char-Flip: Low TQI", defval: 0.25, min: 0, max: 0.5, step: 0.05, group: GRP_TQI },
  { id: "tqiWeightEr", type: "float", title: "Weight: Efficiency", defval: 0.35, min: 0, max: 1, step: 0.05, group: GRP_TQI },
  { id: "tqiWeightVol", type: "float", title: "Weight: Selected Vol Factor", defval: 0.2, min: 0, max: 1, step: 0.05, group: GRP_TQI },
  { id: "tqiWeightStruct", type: "float", title: "Weight: Structure", defval: 0.25, min: 0, max: 1, step: 0.05, group: GRP_TQI },
  { id: "tqiWeightMom", type: "float", title: "Weight: Momentum Persist", defval: 0.2, min: 0, max: 1, step: 0.05, group: GRP_TQI },
  { id: "tqiStructLen", type: "int", title: "Structure Window", defval: 20, min: 5, max: 100, group: GRP_TQI, tooltip: "Lookback for structural price-position calculation." },
  { id: "tqiMomLen", type: "int", title: "Momentum Persist Window", defval: 10, min: 3, max: 50, group: GRP_TQI },
  { id: "useStructure", type: "bool", title: "Use Structure in Score (display)", defval: true, group: GRP_FILTER },
  { id: "pivotLen", type: "int", title: "Pivot Strength", defval: 3, min: 2, max: 10, group: GRP_FILTER },
  { id: "useRsi", type: "bool", title: "Use RSI in Score (display)", defval: true, group: GRP_FILTER },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, min: 5, max: 50, group: GRP_FILTER },
  { id: "rsiOB", type: "int", title: "RSI Overbought", defval: 70, min: 55, max: 90, group: GRP_FILTER },
  { id: "rsiOS", type: "int", title: "RSI Oversold", defval: 30, min: 10, max: 45, group: GRP_FILTER },
  { id: "rsiLookback", type: "int", title: "RSI Memory (bars)", defval: 20, min: 3, max: 100, group: GRP_FILTER },
  { id: "useVol", type: "bool", title: "Use Volume in Score (display)", defval: true, group: GRP_FILTER },
  { id: "volLen", type: "int", title: "Volume Z Window", defval: 20, min: 5, max: 100, group: GRP_FILTER },
  { id: "showRisk", type: "bool", title: "Show TP/SL Levels", defval: true, group: GRP_RISK },
  { id: "slAtrMult", type: "float", title: "SL Buffer (xATR)", defval: 1.5, min: 0.3, max: 5, step: 0.1, group: GRP_RISK },
  { id: "slMaxDist", type: "float", title: "Max SL Distance (xATR)", defval: 4, min: 1, max: 15, step: 0.5, group: GRP_RISK, tooltip: "Hard cap on stop distance from entry. Protects against stale/far pivots producing oversized risk per trade. The effective cap is never tighter than SL Buffer." },
  { id: "tpMode", type: "string", title: "TP Mode", defval: "Fixed", options: ["Fixed", "Dynamic"], group: GRP_RISK, tooltip: "Fixed: classic fixed R-multiples.\nDynamic: TP levels adapt to TQI and volatility regime. High TQI + trending = wider targets; low TQI + choppy = tighter targets." },
  { id: "tp1R", type: "float", title: "TP1 (R-multiple)", defval: 1, min: 0.5, max: 10, step: 0.1, group: GRP_RISK },
  { id: "tp2R", type: "float", title: "TP2 (R-multiple)", defval: 2, min: 0.5, max: 10, step: 0.1, group: GRP_RISK },
  { id: "tp3R", type: "float", title: "TP3 (R-multiple)", defval: 3, min: 0.5, max: 10, step: 0.1, group: GRP_RISK },
  { id: "dynTpTqiWeight", type: "float", title: "TQI Influence on TP", defval: 0.6, min: 0, max: 1, step: 0.05, group: GRP_DYN_TP, tooltip: "\u26A0 These settings only apply when TP Mode = Dynamic.\nHow much TQI affects target expansion. 0 = TQI ignored, 1 = full influence." },
  { id: "dynTpVolWeight", type: "float", title: "Volatility Influence on TP", defval: 0.4, min: 0, max: 1, step: 0.05, group: GRP_DYN_TP, tooltip: "How much vol regime affects targets. High vol = wider targets." },
  { id: "dynTpMinScale", type: "float", title: "Min TP Scale", defval: 0.5, min: 0.2, max: 1, step: 0.05, group: GRP_DYN_TP, tooltip: "Floor multiplier \u2014 TPs never shrink below base \xD7 this value. Prevents absurdly tight targets in chop." },
  { id: "dynTpMaxScale", type: "float", title: "Max TP Scale", defval: 2, min: 1, max: 4, step: 0.1, group: GRP_DYN_TP, tooltip: "Ceiling multiplier \u2014 TPs never expand beyond base \xD7 this value. Prevents unreachable targets." },
  { id: "dynTpFloorR1", type: "float", title: "TP1 Absolute Floor (R)", defval: 0.5, min: 0.2, max: 2, step: 0.1, group: GRP_DYN_TP, tooltip: "TP1 will never go below this R value regardless of scaling. TP2/TP3 floors scale proportionally and are capped by the absolute ceiling." },
  { id: "dynTpCeilR3", type: "float", title: "TP Absolute Ceiling (R)", defval: 8, min: 2, max: 20, step: 0.5, group: GRP_DYN_TP, tooltip: "No TP level will ever exceed this R value regardless of scaling." },
  { id: "labelOffset", type: "int", title: "Label Offset (bars)", defval: 10, min: 10, max: 100, group: GRP_RISK },
  { id: "showHits", type: "bool", title: "Mark TP Hits (visual)", defval: true, group: GRP_RISK },
  { id: "tradeMaxAge", type: "int", title: "Trade Timeout (bars)", defval: 100, min: 10, max: 500, group: GRP_RISK },
  { id: "useAutoCalib", type: "bool", title: "Enable Auto-Calibration (experimental)", defval: false, group: GRP_LEARN, tooltip: "EXPERIMENTAL hill-climbing: on poor edge, Quality Influence is shifted by one step; if the previous shift made avgR worse, the direction is reversed. On good edge the search is frozen. Note: changing ANY input fully recalculates the script and resets learning memory." },
  { id: "calibWindow", type: "int", title: "Calibration Window", defval: 20, min: 5, max: 100, group: GRP_LEARN },
  { id: "calibBadR", type: "float", title: "Bad-Edge Threshold (R)", defval: 0, min: -2, max: 1, step: 0.1, group: GRP_LEARN },
  { id: "calibGoodR", type: "float", title: "Good-Edge Threshold (R)", defval: 0.7, min: 0, max: 5, step: 0.1, group: GRP_LEARN },
  { id: "calibStepQ", type: "float", title: "Quality Step", defval: 0.05, min: 0.01, max: 0.3, step: 0.01, group: GRP_LEARN },
  { id: "calibCooldown", type: "int", title: "Calibration Cooldown (signals)", defval: 5, min: 1, max: 50, group: GRP_LEARN },
  { id: "calibMinQ", type: "float", title: "Quality Floor", defval: 0.1, min: 0, max: 1, step: 0.05, group: GRP_LEARN },
  { id: "calibMaxQ", type: "float", title: "Quality Ceiling", defval: 0.9, min: 0, max: 1, step: 0.05, group: GRP_LEARN },
  { id: "alertInstance", type: "string", title: "Alert instance ID", defval: "default", group: GRP_ALERT, tooltip: "Use a different ID for each running settings profile. Webhook schema v2 sends an ordered events array; update your receiver before enabling it." },
  { id: "feePct", type: "float", title: "Commission per fill (%)", defval: 0, min: 0, max: 5, step: 0.01, group: GRP_MODEL, tooltip: "Applied to entry and each exited fraction. 0 = no commission. Linear price-return model; excludes funding and inverse contracts." },
  { id: "slippageTicks", type: "int", title: "Market slippage (ticks)", defval: 0, min: 0, max: 1e3, group: GRP_MODEL, tooltip: "Adverse slippage on entry, SL, flip and timeout. TP fills remain at their limit. Stop gaps fill at the worse of open and stop, plus slippage." },
  { id: "minRiskTicks", type: "int", title: "Minimum initial risk (ticks)", defval: 2, min: 1, max: 1e4, group: GRP_MODEL },
  { id: "pivotMaxAge", type: "int", title: "Maximum pivot age (bars)", defval: 100, min: 5, max: 5e3, group: GRP_MODEL },
  { id: "tqiVolMode", type: "string", title: "TQI volatility factor", defval: "ATR regime", options: ["ATR regime", "Volume activity"], group: GRP_TQI, tooltip: "Explicit source; no silent switch between volume and volatility. Missing volume is excluded from TQI weights." },
  { id: "showTraderCard", type: "bool", title: "Show trader card", defval: true, group: GRP_MODEL },
  { id: "traderPos", type: "string", title: "Trader card position", defval: "Bottom Left", options: CORNERS, group: GRP_MODEL },
  { id: "lateEntryR", type: "float", title: "Late entry warning (initial R)", defval: 0.5, min: 0, max: 10, step: 0.1, group: GRP_MODEL },
  { id: "chopWindow", type: "int", title: "Flip count window", defval: 20, min: 5, max: 200, group: GRP_MODEL },
  { id: "chopCount", type: "int", title: "Frequent flips warning", defval: 4, min: 2, max: 50, group: GRP_MODEL },
  { id: "theme", type: "string", title: "Theme", defval: "Auto", options: ["Auto", "Dark", "Light"], group: GRP_VISUAL },
  { id: "showBands", type: "bool", title: "Show SuperTrend Bands", defval: true, group: GRP_VISUAL },
  { id: "showTqiColor", type: "bool", title: "Color Line by TQI", defval: true, group: GRP_VISUAL, tooltip: "Line transparency reflects current TQI. Bright = high quality, faded = low quality." },
  { id: "showSignals", type: "bool", title: "Show Signal Labels", defval: true, group: GRP_VISUAL },
  { id: "showBg", type: "bool", title: "Show Trend Background", defval: false, group: GRP_VISUAL },
  { id: "showWatermark", type: "bool", title: "Show Watermark", defval: true, group: GRP_VISUAL },
  { id: "showDash", type: "bool", title: "Show Dashboard", defval: true, group: GRP_DASH },
  { id: "showTqiBreakdown", type: "bool", title: "Show TQI Breakdown", defval: true, group: GRP_DASH },
  { id: "showBreakdown", type: "bool", title: "Show Score Breakdown (raw contributions)", defval: false, group: GRP_DASH },
  { id: "showPerf", type: "bool", title: "Show Performance Stats", defval: true, group: GRP_DASH },
  { id: "dashPos", type: "string", title: "Dashboard Position", defval: "Top Right", options: CORNERS, group: GRP_DASH },
  { id: "bullColor", type: "color", title: "Bull", defval: "#00E676", inline: "c1", group: GRP_COLORS },
  { id: "bearColor", type: "color", title: "Bear", defval: "#FF5252", inline: "c1", group: GRP_COLORS },
  { id: "slColor", type: "color", title: "SL", defval: "#FF1744", inline: "c2", group: GRP_COLORS },
  { id: "tpColor", type: "color", title: "TP", defval: "#00E676", inline: "c2", group: GRP_COLORS },
  { id: "enableAlerts", type: "bool", title: "Enable Alert Signals", defval: true, group: GRP_ALERT },
  { id: "webhook", type: "bool", title: "Webhook JSON v2 (events array)", defval: false, group: GRP_ALERT, tooltip: "Applies to combined alert() calls only.\nThe individual alertcondition() alerts (Buy/Sell variants, TP/SL events, timeout, flip-exit, char-flip)\nuse the message you type into the alert dialog." }
];
var plotConfig = [
  { id: "plot0", title: "SuperTrend", color: "#00E676", lineWidth: 2 }
];
var metadata = {
  title: "Self-Aware Trend System [WillyAlgoTrader]",
  shortTitle: "SATS",
  overlay: true
};
var INDICATOR_VERSION = "v1.13.1";
var WARMUP_FLOOR = 50;
var MAX_HISTORY_SIGS = 100;
var MAX_SCORE_REF = 100;
var ER_LOW_THRESH = 0.25;
var ER_HIGH_THRESH = 0.5;
var VOL_LOW_THRESH = 0.7;
var VOL_HIGH_THRESH = 1.3;
var EWMA_ALPHA = 0.2;
var MULT_SMOOTH_ALPHA = 0.15;
var TQI_MULT_FLOOR = 0.6;
var TQI_MULT_RANGE = 0.8;
var ASYM_TIGHTEN_MAX = 0.3;
var ASYM_WIDEN_MAX = 0.4;
var MAX_LABELS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var safeDiv = (num, den, fallback = 0) => ne(den, 0) && !Number.isNaN(num) && !Number.isNaN(den) ? num / den : fallback;
var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
var mapClamp = (v, inLo, inHi, outLo, outHi) => outLo + clamp(safeDiv(v - inLo, inHi - inLo, 0), 0, 1) * (outHi - outLo);
var mapClampInv = (v, inLo, inHi, outHigh, outLow) => outHigh - clamp(safeDiv(v - inLo, inHi - inLo, 0), 0, 1) * (outHigh - outLow);
var signedR = (v) => Number.isNaN(v) ? "\u2014" : (gt(v, 0) ? "+" : "") + str.tostring(v, "0.00");
var cornerOf = (s) => {
  switch (s) {
    case "Top Left":
      return "top_left";
    case "Top Right":
      return "top_right";
    case "Bottom Left":
      return "bottom_left";
    case "Bottom Right":
      return "bottom_right";
    default:
      return "middle_right";
  }
};
var LiveLabels = class {
  items = [];
  held = /* @__PURE__ */ new Set();
  add(o) {
    this.items.push(o);
    if (this.items.length > MAX_LABELS + 5) {
      let excess = this.items.length - MAX_LABELS;
      this.items = this.items.filter((x) => this.held.has(x) || excess-- <= 0);
    }
    return o;
  }
  delete(o) {
    if (!o)
      return;
    this.held.delete(o);
    const k = this.items.lastIndexOf(o);
    if (k >= 0)
      this.items.splice(k, 1);
  }
};
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const MINTICK = mintickOf(chart);
  const TIMEZONE = timezoneOf(chart);
  const CHART_IS_DARK = color.r(backgroundColorOf(chart)) < 128;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const roundDownTick = (v) => Math.floor(v / MINTICK + 1e-9) * MINTICK;
  const roundUpTick = (v) => Math.ceil(v / MINTICK - 1e-9) * MINTICK;
  const roundTick = (v) => math.round_to_mintick(v, MINTICK);
  const tickText = (v) => str.tostring(v, "mintick", MINTICK);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const S = (a) => Series.fromArray(bars, a);
  if (cfg.alertInstance.length === 0 || cfg.alertInstance.length > 64 || !/^[A-Za-z0-9_.-]+$/.test(cfg.alertInstance)) {
    throw new Error("Alert instance ID: use 1-64 ASCII letters, digits, underscore, dot or hyphen.");
  }
  if (cfg.useTqi && le(cfg.tqiWeightEr + cfg.tqiWeightVol + cfg.tqiWeightStruct + cfg.tqiWeightMom, 0)) {
    throw new Error("TQI requires at least one positive weight.");
  }
  if (cfg.useCharFlip && cfg.useTqi && ge(cfg.charFlipLow, cfg.charFlipHigh)) {
    throw new Error("Char-Flip Low must be below High.");
  }
  if (cfg.useAutoCalib && (ge(cfg.calibMinQ, cfg.calibMaxQ) || ge(cfg.calibBadR, cfg.calibGoodR))) {
    throw new Error("Calibration requires Min Q < Max Q and Bad R < Good R.");
  }
  const chartTf = chartTimeframe(bars, chart);
  const tfMinutes = chartTf === "" ? NaN : timeframe.in_seconds(chartTf) / 60;
  const resolvedPreset = cfg.preset === "Auto" ? tfMinutes <= 5 ? "Scalping" : tfMinutes <= 240 ? "Default" : "Swing" : cfg.preset;
  const pick = (scalping, def, swing, crypto, custom) => {
    switch (resolvedPreset) {
      case "Scalping":
        return scalping;
      case "Default":
        return def;
      case "Swing":
        return swing;
      case "Crypto 24/7":
        return crypto;
      default:
        return custom;
    }
  };
  const effectiveAtrLen = pick(10, 14, 21, 14, cfg.atrLen);
  const effectiveBaseMult = pick(1.5, 2, 2.5, 2.8, cfg.baseMult);
  const effectiveErLen = pick(14, 20, 30, 20, cfg.erLength);
  const effectiveRsiLen = pick(9, 14, 21, 14, cfg.rsiLen);
  const effectiveSlMult = pick(1, 1.5, 2, 2.5, cfg.slAtrMult);
  const fixedTp1R = Math.min(cfg.tp1R, Math.min(cfg.tp2R, cfg.tp3R));
  const fixedTp3R = Math.max(cfg.tp1R, Math.max(cfg.tp2R, cfg.tp3R));
  const fixedTp2R = cfg.tp1R + cfg.tp2R + cfg.tp3R - fixedTp1R - fixedTp3R;
  const isDark = cfg.theme === "Dark" ? true : cfg.theme === "Light" ? false : CHART_IS_DARK;
  const C = (c, t) => String(color.new(c, t));
  const TEXT_COLOR = isDark ? "#E0E0E0" : "#1A1A1A";
  const TEXT_MUTED = isDark ? C("#9E9E9E", 0) : C("#757575", 0);
  const TEXT_BRIGHT = isDark ? "#FFFFFF" : "#000000";
  const TABLE_BG = isDark ? C("#131722", 5) : C("#FFFFFF", 5);
  const TABLE_BORDER = isDark ? C("#2A2E39", 0) : C("#D0D0D0", 0);
  const TABLE_ROW_ALT = isDark ? C("#1C2030", 0) : C("#F0F4F8", 0);
  const HEADER_BG = C("#2962FF", 0);
  const HEADER_TEXT = "#FFFFFF";
  const LABEL_TEXT = "#FFFFFF";
  const WM_COLOR = isDark ? C("#FFFFFF", 80) : C("#000000", 80);
  const BULL_BG = C(cfg.bullColor, 92);
  const BEAR_BG = C(cfg.bearColor, 92);
  const NEUTRAL_YELLOW = C("#FFEB3B", 0);
  const HIT_COLOR = C("#40E0D0", 0);
  const GRAY = String(color.gray);
  const GRAY_0 = C(color.gray, 0);
  const GRAY_60 = C(color.gray, 60);
  const empty = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0: [] },
    lines: [],
    labels: [],
    tables: [],
    bgColors: [],
    alerts: alertStates(alertConditions, bars, []),
    alertCalls: []
  };
  if (n === 0)
    return empty;
  const close = bars.map((b) => b.close);
  const high = bars.map((b) => b.high);
  const low = bars.map((b) => b.low);
  const volume = bars.map((b) => b.volume ?? NaN);
  const src = A(getSourceSeries(bars, cfg.source));
  const at = (a, i) => i >= 0 ? a[i] : NaN;
  const warmupBars = Math.max(WARMUP_FLOOR, Math.max(
    effectiveAtrLen + cfg.atrBaselineLen - 2,
    Math.max(effectiveRsiLen + cfg.rsiLookback - 1, Math.max(effectiveErLen, Math.max(cfg.tqiMomLen, cfg.tqiStructLen)))
  ));
  const rawAtrS = ta.atr(bars, effectiveAtrLen);
  const rawAtr = A(rawAtrS);
  const atrBaseline = A(ta.sma(rawAtrS, cfg.atrBaselineLen));
  const rsiS = ta.rsi(S(close), effectiveRsiLen);
  const rsiVal = A(rsiS);
  const validSourcePairs = A(math.sum(S(src.map((v, i) => !Number.isNaN(v) && !Number.isNaN(at(src, i - 1)) ? 1 : 0)), effectiveErLen));
  const erVolatility = A(math.sum(S(src.map((v, i) => Math.abs(v - at(src, i - 1)))), effectiveErLen));
  const erValue = src.map((v, i) => safeDiv(Math.abs(v - at(src, i - effectiveErLen)), erVolatility[i], 0));
  const atrValue = rawAtr.map((v, i) => cfg.useEffAtr ? v * (0.5 + 0.5 * erValue[i]) : v);
  const volRatio = rawAtr.map((v, i) => safeDiv(v, atrBaseline[i], 1));
  const volumeS = S(volume);
  const volumeValidCount = A(math.sum(S(volume.map((v) => !Number.isNaN(v) ? 1 : 0)), cfg.volLen));
  const volumeStd = A(ta.stdev(volumeS, cfg.volLen));
  const volumeMean = A(ta.sma(volumeS, cfg.volLen));
  const volZRaw = volume.map((v, i) => safeDiv(v - volumeMean[i], volumeStd[i], 0));
  const hasVolume = volume.map((_, i) => eq(volumeValidCount[i], cfg.volLen) && gt(volumeStd[i], 0));
  const atrRegime = cfg.tqiVolMode === "ATR regime";
  const structHi = A(ta.highest(S(high), cfg.tqiStructLen));
  const structLo = A(ta.lowest(S(low), cfg.tqiStructLen));
  const upMoves = A(math.sum(S(close.map((v, i) => gt(v, at(close, i - 1)) ? 1 : 0)), cfg.tqiMomLen));
  const downMoves = A(math.sum(S(close.map((v, i) => lt(v, at(close, i - 1)) ? 1 : 0)), cfg.tqiMomLen));
  const tqiEr = new Array(n);
  const tqiVol = new Array(n);
  const tqiStruct = new Array(n);
  const tqiMom = new Array(n);
  const tqiVolAvailable = new Array(n);
  const tqiReady = new Array(n);
  const tqi = new Array(n);
  for (let i = 0; i < n; i++) {
    tqiEr[i] = clamp(erValue[i], 0, 1);
    tqiVolAvailable[i] = atrRegime || hasVolume[i];
    tqiVol[i] = atrRegime ? mapClamp(volRatio[i], 0.6, 1.8, 0, 1) : hasVolume[i] ? mapClamp(volZRaw[i], -1, 2, 0, 1) : 0;
    const pricePos = safeDiv(close[i] - structLo[i], structHi[i] - structLo[i], 0.5);
    tqiStruct[i] = clamp(Math.abs(pricePos - 0.5) * 2, 0, 1);
    const windowChange = close[i] - at(close, i - cfg.tqiMomLen);
    const up = Number.isNaN(upMoves[i]) ? 0 : upMoves[i];
    const down = Number.isNaN(downMoves[i]) ? 0 : downMoves[i];
    tqiMom[i] = gt(windowChange, 0) ? up / cfg.tqiMomLen : lt(windowChange, 0) ? down / cfg.tqiMomLen : 0;
    const availableVolWeight = tqiVolAvailable[i] ? cfg.tqiWeightVol : 0;
    const tqiWeightSum = cfg.tqiWeightEr + availableVolWeight + cfg.tqiWeightStruct + cfg.tqiWeightMom;
    tqiReady[i] = !cfg.useTqi || gt(tqiWeightSum, 0);
    const tqiWeightDenom = gt(tqiWeightSum, 0) ? tqiWeightSum : 1;
    const tqiRaw = cfg.useTqi ? (tqiEr[i] * cfg.tqiWeightEr + tqiVol[i] * availableVolWeight + tqiStruct[i] * cfg.tqiWeightStruct + tqiMom[i] * cfg.tqiWeightMom) / tqiWeightDenom : 0.5;
    tqi[i] = clamp(tqiRaw, 0, 1);
  }
  const charFlipWindow = Math.max(cfg.charFlipMinAge, 3);
  const tqiWindowHigh = A(ta.highest(S(tqi), charFlipWindow));
  const rsiLowestG = A(ta.lowest(rsiS, cfg.rsiLookback));
  const rsiHighestG = A(ta.highest(rsiS, cfg.rsiLookback));
  const pivotHigh = A(ta.pivothigh(S(high), cfg.pivotLen, cfg.pivotLen));
  const pivotLow = A(ta.pivotlow(S(low), cfg.pivotLen, cfg.pivotLen));
  const useDynTp = cfg.tpMode === "Dynamic";
  const tp1Floor = Math.min(cfg.dynTpFloorR1, cfg.dynTpCeilR3);
  const tp2Floor = Math.min(cfg.dynTpFloorR1 * (fixedTp2R / Math.max(fixedTp1R, 0.01)), cfg.dynTpCeilR3);
  const tp3Floor = Math.min(cfg.dynTpFloorR1 * (fixedTp3R / Math.max(fixedTp1R, 0.01)), cfg.dynTpCeilR3);
  const signalRBuffer = [];
  const gridCount = new Array(9).fill(0);
  const gridEwmR = new Array(9).fill(0);
  const learn = {
    allTimeCount: 0,
    allTimePeak: 0,
    allTimeTrough: 0,
    allTimeCumR: 0,
    curWinStreak: 0,
    curLossStreak: 0,
    maxWinStreak: 0,
    maxLossStreak: 0,
    signalsSinceCalib: 0,
    breakEvenCount: 0,
    epoch: 0,
    epochSum: 0,
    calibStatus: "Collecting epoch",
    effQ: NaN,
    lastShiftDir: 0,
    avgRAtLastShift: NaN
  };
  const record = (r, cIdx, entryEpoch) => {
    signalRBuffer.push(r);
    while (signalRBuffer.length > MAX_HISTORY_SIGS)
      signalRBuffer.shift();
    learn.allTimeCount += 1;
    learn.allTimeCumR += r;
    if (gt(learn.allTimeCumR, learn.allTimePeak))
      learn.allTimePeak = learn.allTimeCumR;
    const curDD = learn.allTimeCumR - learn.allTimePeak;
    if (lt(curDD, learn.allTimeTrough))
      learn.allTimeTrough = curDD;
    if (gt(r, 1e-8)) {
      learn.curWinStreak += 1;
      learn.curLossStreak = 0;
      if (learn.curWinStreak > learn.maxWinStreak)
        learn.maxWinStreak = learn.curWinStreak;
    } else if (lt(r, -1e-8)) {
      learn.curLossStreak += 1;
      learn.curWinStreak = 0;
      if (learn.curLossStreak > learn.maxLossStreak)
        learn.maxLossStreak = learn.curLossStreak;
    } else {
      learn.breakEvenCount += 1;
      learn.curWinStreak = 0;
      learn.curLossStreak = 0;
    }
    if (cIdx >= 0 && cIdx < 9) {
      const c = gridCount[cIdx] + 1;
      gridEwmR[cIdx] = c === 1 ? r : gridEwmR[cIdx] * (1 - EWMA_ALPHA) + r * EWMA_ALPHA;
      gridCount[cIdx] = c;
    }
    if (cfg.useAutoCalib && cfg.useTqi && entryEpoch === learn.epoch) {
      learn.signalsSinceCalib += 1;
      learn.epochSum += r;
      const required = Math.max(cfg.calibWindow, cfg.calibCooldown);
      if (learn.signalsSinceCalib >= required) {
        const postAvgR = learn.epochSum / learn.signalsSinceCalib;
        if (lt(postAvgR, cfg.calibBadR)) {
          let dir = learn.lastShiftDir === 0 ? 1 : Number.isNaN(learn.avgRAtLastShift) || ge(postAvgR, learn.avgRAtLastShift) ? learn.lastShiftDir : -learn.lastShiftDir;
          if (dir > 0 && ge(learn.effQ, cfg.calibMaxQ) || dir < 0 && le(learn.effQ, cfg.calibMinQ))
            dir = -dir;
          const nextQ = clamp(learn.effQ + dir * cfg.calibStepQ, cfg.calibMinQ, cfg.calibMaxQ);
          learn.calibStatus = str.tostring(learn.effQ, "0.00") + " -> " + str.tostring(nextQ, "0.00") + " (poor epoch)";
          learn.effQ = nextQ;
          learn.lastShiftDir = dir;
        } else {
          learn.calibStatus = gt(postAvgR, cfg.calibGoodR) ? "Good epoch: hold Q" : "Neutral epoch: hold Q";
          if (gt(postAvgR, cfg.calibGoodR))
            learn.lastShiftDir = 0;
        }
        learn.avgRAtLastShift = postAvgR;
        learn.signalsSinceCalib = 0;
        learn.epochSum = 0;
        learn.epoch += 1;
      }
    }
  };
  const trade = {
    dir: 0,
    side: 0,
    entryBar: 0,
    entryTime: 0,
    cell: -1,
    epoch: 0,
    entry: NaN,
    sl: NaN,
    risk: NaN,
    tp1: NaN,
    tp2: NaN,
    tp3: NaN,
    r1: NaN,
    r2: NaN,
    r3: NaN,
    hit1: false,
    hit2: false,
    hit3: false,
    takenR: 0,
    costR: 0,
    remaining: 0,
    entryTqi: NaN,
    entryScore: NaN,
    signalPrice: NaN,
    id: "",
    reason: "",
    limitations: ""
  };
  const takeFill = (fill, fraction) => {
    trade.takenR += fraction * trade.side * (fill - trade.entry) / trade.risk;
    trade.costR += fraction * Math.abs(fill) * cfg.feePct / 100 / trade.risk;
    trade.remaining = Math.max(0, trade.remaining - fraction);
  };
  let lastM = NaN;
  let lastE = NaN;
  let lastV = NaN;
  let lastR = NaN;
  let lastS = NaN;
  let lastB = NaN;
  let lastScoreMax = NaN;
  let lastDisplaySide = 0;
  let lastSignalBar = 0;
  let lastExitReason = "No completed trade";
  let lastExitR = NaN;
  let lastExitTime = NaN;
  let lastRejected = "";
  const slipPrice = cfg.slippageTicks * MINTICK;
  const timeMs = (i) => bars[i].time >= 1e12 ? bars[i].time : bars[i].time * 1e3;
  const TICKERID = tickeridOf(chart);
  const PERIOD = chartTf;
  const jsonNumber = (v) => Number.isNaN(v) ? "null" : str.tostring(v, "0.################");
  const jsonString = (v) => '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t") + '"';
  const alertFlags = alertConditions.map(() => new Array(n).fill(false));
  const alertCalls = [];
  let barEvents = [];
  let barNotes = [];
  const emitEvent = (i, kind, level, fill, fraction, reason) => {
    const t = str.tostring(timeMs(i));
    const eventId = INDICATOR_VERSION + ":" + trade.id + ":" + t + ":" + kind;
    barEvents.push('{"event":' + jsonString(kind) + ',"event_id":' + jsonString(eventId) + ',"trade_id":' + jsonString(trade.id) + ',"side":' + jsonString(trade.side === 1 ? "long" : "short") + ',"bar_time":' + t + ',"level_price":' + jsonNumber(level) + ',"fill_price":' + jsonNumber(fill) + ',"close_price":' + jsonNumber(close[i]) + ',"fraction":' + jsonNumber(fraction) + ',"remaining":' + jsonNumber(trade.remaining) + ',"realized_net_r":' + jsonNumber(trade.takenR - trade.costR) + ',"entry":' + jsonNumber(trade.entry) + ',"sl":' + jsonNumber(trade.sl) + ',"tp1":' + jsonNumber(trade.tp1) + ',"tp2":' + jsonNumber(trade.tp2) + ',"tp3":' + jsonNumber(trade.tp3) + ',"score":' + jsonNumber(trade.entryScore) + ',"tqi":' + jsonNumber(cfg.useTqi ? trade.entryTqi : NaN) + ',"reason":' + jsonString(reason) + "}");
    barNotes.push(kind + " " + (trade.side === 1 ? "LONG" : "SHORT") + " @ " + tickText(fill) + " (" + reason + ")");
  };
  const labels = new LiveLabels();
  let lineEntry = null;
  let lineSL = null;
  let lineTp1 = null;
  let lineTp2 = null;
  let lineTp3 = null;
  let lbEntry = null;
  let lbSL = null;
  let lbTp1 = null;
  let lbTp2 = null;
  let lbTp3 = null;
  const scoreRefStr = "/" + str.tostring(MAX_SCORE_REF);
  const lowerBand = new Array(n);
  const upperBand = new Array(n);
  const stTrend = new Array(n);
  const flips = new Array(n);
  let activeMultSm = NaN;
  let passiveMultSm = NaN;
  let trendStartBar = 0;
  let lastPivotHigh = NaN;
  let lastPivotLow = NaN;
  let lastPivotHighBar = NaN;
  let lastPivotLowBar = NaN;
  const plot0 = [];
  const bgColors = [];
  let isWarmedUp = false;
  let validLowPivot = false;
  let validHighPivot = false;
  let confirmedBuy = false;
  let confirmedSell = false;
  let dynScale = 1;
  let liveTp1R = fixedTp1R;
  let liveTp2R = fixedTp2R;
  let liveTp3R = fixedTp3R;
  let curCellIdx = 0;
  let volZ = 0;
  for (let i = 0; i < n; i++) {
    const c = close[i];
    isWarmedUp = i >= warmupBars && !Number.isNaN(atrBaseline[i]) && gt(rawAtr[i], 0) && gt(atrBaseline[i], 0) && !Number.isNaN(src[i]) && !Number.isNaN(at(src, i - effectiveErLen)) && (!cfg.useRsi || !Number.isNaN(at(rsiVal, i - (cfg.rsiLookback - 1))));
    isWarmedUp = isWarmedUp && eq(validSourcePairs[i], effectiveErLen);
    isWarmedUp = isWarmedUp && tqiReady[i];
    const legacyAdaptFactor = cfg.useAdaptive ? 1 + cfg.adaptStrength * (0.5 - erValue[i]) : 1;
    if (i === 0)
      learn.effQ = cfg.useAutoCalib ? clamp(cfg.qualityStrength, cfg.calibMinQ, cfg.calibMaxQ) : cfg.qualityStrength;
    if (!cfg.useAutoCalib)
      learn.effQ = cfg.qualityStrength;
    const effectiveQualityStrength = learn.effQ;
    const qualityDeviation = cfg.useTqi ? math.pow(1 - tqi[i], cfg.qualityCurve) : 0.5;
    const tqiMult = 1 - effectiveQualityStrength + effectiveQualityStrength * (TQI_MULT_FLOOR + TQI_MULT_RANGE * qualityDeviation);
    const symMult = effectiveBaseMult * legacyAdaptFactor * tqiMult;
    let activeMultRaw = symMult;
    let passiveMultRaw = symMult;
    if (cfg.useTqi && cfg.useAsymBands) {
      activeMultRaw = symMult * (1 - cfg.asymStrength * tqi[i] * ASYM_TIGHTEN_MAX);
      passiveMultRaw = symMult * (1 + cfg.asymStrength * tqi[i] * ASYM_WIDEN_MAX);
    }
    activeMultSm = Number.isNaN(activeMultSm) ? activeMultRaw : cfg.multSmooth ? activeMultSm * (1 - MULT_SMOOTH_ALPHA) + activeMultRaw * MULT_SMOOTH_ALPHA : activeMultRaw;
    passiveMultSm = Number.isNaN(passiveMultSm) ? passiveMultRaw : cfg.multSmooth ? passiveMultSm * (1 - MULT_SMOOTH_ALPHA) + passiveMultRaw * MULT_SMOOTH_ALPHA : passiveMultRaw;
    const prevTrend = i === 0 ? 1 : stTrend[i - 1];
    const lowerMult = prevTrend === 1 ? activeMultSm : passiveMultSm;
    const upperMult = prevTrend === 1 ? passiveMultSm : activeMultSm;
    const lowerBandRaw = src[i] - lowerMult * atrValue[i];
    const upperBandRaw = src[i] + upperMult * atrValue[i];
    const lowerPrev = at(lowerBand, i - 1);
    const upperPrev = at(upperBand, i - 1);
    const closePrev = at(close, i - 1);
    lowerBand[i] = Number.isNaN(lowerPrev) ? lowerBandRaw : gt(closePrev, lowerPrev) ? Math.max(lowerBandRaw, lowerPrev) : lowerBandRaw;
    upperBand[i] = Number.isNaN(upperPrev) ? upperBandRaw : lt(closePrev, upperPrev) ? Math.min(upperBandRaw, upperPrev) : upperBandRaw;
    const priceFlipUp = prevTrend === -1 && gt(c, upperPrev);
    const priceFlipDown = prevTrend === 1 && lt(c, lowerPrev);
    const trendAge = i - trendStartBar;
    const charFlipCondBase = cfg.useCharFlip && cfg.useTqi && trendAge >= cfg.charFlipMinAge && gt(tqiWindowHigh[i], cfg.charFlipHigh) && lt(tqi[i], cfg.charFlipLow);
    const charFlipDown = charFlipCondBase && prevTrend === 1 && lt(c, at(close, i - charFlipWindow));
    const charFlipUp = charFlipCondBase && prevTrend === -1 && gt(c, at(close, i - charFlipWindow));
    const finalFlipUp = priceFlipUp || charFlipUp;
    const finalFlipDown = priceFlipDown || charFlipDown;
    stTrend[i] = i === 0 ? 1 : finalFlipUp ? 1 : finalFlipDown ? -1 : prevTrend;
    if (stTrend[i] !== prevTrend)
      trendStartBar = i;
    const trend2 = stTrend[i];
    const stLine = trend2 === 1 ? lowerBand[i] : upperBand[i];
    const flipUp = i > 0 && trend2 === 1 && stTrend[i - 1] === -1;
    const flipDown = i > 0 && trend2 === -1 && stTrend[i - 1] === 1;
    flips[i] = flipUp || flipDown ? 1 : 0;
    const charFlipFired = charFlipUp && !priceFlipUp && flipUp || charFlipDown && !priceFlipDown && flipDown;
    if (useDynTp) {
      const tqiComp = clamp(tqi[i], 0, 1);
      const volComp = clamp(mapClamp(volRatio[i], 0.5, 2, 0, 1), 0, 1);
      const wSum = cfg.dynTpTqiWeight + cfg.dynTpVolWeight;
      const wDenom = gt(wSum, 0) ? wSum : 1;
      const rawScale = (tqiComp * cfg.dynTpTqiWeight + volComp * cfg.dynTpVolWeight) / wDenom;
      const finalScale = cfg.dynTpMinScale + rawScale * (cfg.dynTpMaxScale - cfg.dynTpMinScale);
      dynScale = gt(wSum, 0) ? finalScale : 1;
    } else {
      dynScale = 1;
    }
    const effTp1R = useDynTp ? clamp(fixedTp1R * dynScale, tp1Floor, cfg.dynTpCeilR3) : fixedTp1R;
    const effTp2R = useDynTp ? clamp(fixedTp2R * dynScale, tp2Floor, cfg.dynTpCeilR3) : fixedTp2R;
    const effTp3R = useDynTp ? clamp(fixedTp3R * dynScale, tp3Floor, cfg.dynTpCeilR3) : fixedTp3R;
    liveTp1R = Math.min(effTp1R, Math.min(effTp2R, effTp3R));
    liveTp3R = Math.max(effTp1R, Math.max(effTp2R, effTp3R));
    liveTp2R = effTp1R + effTp2R + effTp3R - liveTp1R - liveTp3R;
    volZ = hasVolume[i] ? volZRaw[i] : 0;
    if (!Number.isNaN(pivotHigh[i])) {
      lastPivotHigh = pivotHigh[i];
      lastPivotHighBar = i - cfg.pivotLen;
    }
    if (!Number.isNaN(pivotLow[i])) {
      lastPivotLow = pivotLow[i];
      lastPivotLowBar = i - cfg.pivotLen;
    }
    validLowPivot = !Number.isNaN(lastPivotLow) && i - lastPivotLowBar <= cfg.pivotMaxAge && lt(lastPivotLow, c);
    validHighPivot = !Number.isNaN(lastPivotHigh) && i - lastPivotHighBar <= cfg.pivotMaxAge && gt(lastPivotHigh, c);
    const isBuy = trend2 === 1;
    const close3 = at(close, i - 3);
    const dirMove = isBuy ? c - close3 : close3 - c;
    const bdMom = mapClamp(safeDiv(dirMove, atrValue[i], 0), 0.3, 2, 0, 17);
    const bdEr = mapClamp(erValue[i], 0.15, 0.7, 0, 17);
    const bdVol = cfg.useVol && hasVolume[i] ? mapClamp(volZ, 0, 3, 0, 17) : 0;
    const rsiDepth = isBuy ? Math.max(0, cfg.rsiOS - rsiLowestG[i]) : Math.max(0, rsiHighestG[i] - cfg.rsiOB);
    const bdRsi = cfg.useRsi ? mapClamp(rsiDepth, 0, 15, 0, 17) : 0;
    const pivDist = isBuy && !Number.isNaN(lastPivotLow) ? Math.abs(c - lastPivotLow) : !isBuy && !Number.isNaN(lastPivotHigh) ? Math.abs(lastPivotHigh - c) : 0;
    const pivotAvailable = isBuy ? validLowPivot : validHighPivot;
    const bdStruct = cfg.useStructure && pivotAvailable ? mapClampInv(safeDiv(pivDist, atrValue[i], 0), 0, 1.5, 16, 6) : 0;
    const breakDepth = isBuy ? Math.max(0, c - upperPrev) : Math.max(0, lowerPrev - c);
    const bdBreak = mapClamp(safeDiv(breakDepth, atrValue[i], 0), 0, 1, 0, 16);
    const scoreAvailableMax = 50 + (cfg.useVol && hasVolume[i] ? 17 : 0) + (cfg.useRsi ? 17 : 0) + (cfg.useStructure && pivotAvailable ? 16 : 0);
    const bdTotal = 100 * (bdMom + bdEr + bdVol + bdRsi + bdStruct + bdBreak) / scoreAvailableMax;
    const curErBin = lt(erValue[i], ER_LOW_THRESH) ? 0 : lt(erValue[i], ER_HIGH_THRESH) ? 1 : 2;
    const curVolBin = lt(volRatio[i], VOL_LOW_THRESH) ? 0 : lt(volRatio[i], VOL_HIGH_THRESH) ? 1 : 2;
    curCellIdx = curErBin * 3 + curVolBin;
    const buyScore = flipUp ? bdTotal : 0;
    const sellScore = flipDown ? bdTotal : 0;
    confirmedBuy = false;
    confirmedSell = false;
    let tp1Event = false;
    let tp2Event = false;
    let tp3Event = false;
    let slEvent = false;
    let timeoutFlag = false;
    let flipExitFlag = false;
    let closedThisBar = false;
    barEvents = [];
    barNotes = [];
    const isConfirmed = i < n - 1 || lastConfirmed;
    const rawBuy = flipUp && isConfirmed && isWarmedUp;
    const rawSell = flipDown && isConfirmed && isWarmedUp;
    const confirmedCharFlip = charFlipFired && isConfirmed && isWarmedUp;
    const calculationEpoch = learn.epoch;
    if (trade.dir !== 0 && isConfirmed && i > trade.entryBar) {
      const stopHit = trade.side === 1 ? le(low[i], trade.sl) : ge(high[i], trade.sl);
      const opposite = trade.side !== trend2;
      const timedOut = i - trade.entryBar >= cfg.tradeMaxAge;
      let exitReason = "";
      let exitFill = NaN;
      if (stopHit) {
        exitFill = (trade.side === 1 ? Math.min(bars[i].open, trade.sl) : Math.max(bars[i].open, trade.sl)) - trade.side * slipPrice;
        const exiting = trade.remaining;
        takeFill(exitFill, exiting);
        slEvent = true;
        exitReason = "SL";
        emitEvent(i, "sl_hit", trade.sl, exitFill, exiting, "Stop/gap; SL first on ambiguous OHLC");
      } else {
        if (!trade.hit1 && (trade.side === 1 ? ge(high[i], trade.tp1) : le(low[i], trade.tp1))) {
          trade.hit1 = true;
          takeFill(trade.tp1, 1 / 3);
          tp1Event = true;
          emitEvent(i, "tp1_hit", trade.tp1, trade.tp1, 1 / 3, "Partial limit fill");
        }
        if (!trade.hit2 && (trade.side === 1 ? ge(high[i], trade.tp2) : le(low[i], trade.tp2))) {
          trade.hit2 = true;
          takeFill(trade.tp2, 1 / 3);
          tp2Event = true;
          emitEvent(i, "tp2_hit", trade.tp2, trade.tp2, 1 / 3, "Partial limit fill");
        }
        if (!trade.hit3 && (trade.side === 1 ? ge(high[i], trade.tp3) : le(low[i], trade.tp3))) {
          trade.hit3 = true;
          takeFill(trade.tp3, trade.remaining);
          tp3Event = true;
          exitReason = "TP3";
          exitFill = trade.tp3;
          emitEvent(i, "tp3_hit", trade.tp3, trade.tp3, 1 / 3, "Final limit fill");
        } else if (opposite || timedOut) {
          exitFill = c - trade.side * slipPrice;
          const exiting = trade.remaining;
          takeFill(exitFill, exiting);
          flipExitFlag = opposite;
          timeoutFlag = !opposite;
          exitReason = opposite ? "FLIP" : "TIMEOUT";
          emitEvent(i, opposite ? "flip_exit" : "timeout_exit", c, exitFill, exiting, exitReason);
        }
      }
      if (exitReason !== "") {
        lastExitReason = exitReason;
        lastExitR = trade.takenR - trade.costR;
        lastExitTime = timeMs(i);
        record(lastExitR, trade.cell, trade.epoch);
        emitEvent(i, "trade_closed", NaN, exitFill, 0, exitReason);
        trade.dir = 0;
        closedThisBar = true;
      }
    }
    if ((rawBuy || rawSell) && trade.dir === 0) {
      const direction = rawBuy ? 1 : -1;
      const newEntry = roundTick(c + direction * slipPrice);
      const pivotUsable = direction === 1 ? validLowPivot : validHighPivot;
      const pivotBase = direction === 1 ? pivotUsable ? lastPivotLow : low[i] : pivotUsable ? lastPivotHigh : high[i];
      const buffer = effectiveSlMult * atrValue[i];
      const cap = Math.max(cfg.slMaxDist, effectiveSlMult) * atrValue[i];
      const rawStop = direction === 1 ? Math.max(Math.min(pivotBase - buffer, newEntry - buffer), newEntry - cap) : Math.min(Math.max(pivotBase + buffer, newEntry + buffer), newEntry + cap);
      const newStop = direction === 1 ? roundDownTick(rawStop) : roundUpTick(rawStop);
      const newRisk = direction * (newEntry - newStop);
      const distance1 = Math.max(MINTICK, Math.max(roundDownTick(newRisk * liveTp1R), useDynTp ? roundUpTick(newRisk * tp1Floor) : 0));
      const distance2 = Math.max(distance1, Math.max(roundDownTick(newRisk * liveTp2R), useDynTp ? roundUpTick(newRisk * tp2Floor) : 0));
      const distance3 = Math.max(distance2, Math.max(roundDownTick(newRisk * liveTp3R), useDynTp ? roundUpTick(newRisk * tp3Floor) : 0));
      const newTp1 = roundTick(newEntry + direction * distance1);
      const newTp2 = roundTick(newEntry + direction * distance2);
      const newTp3 = roundTick(newEntry + direction * distance3);
      const tickTolerance = MINTICK * 1e-6;
      const ceilingValid = !useDynTp || le(distance3, newRisk * cfg.dynTpCeilR3 + tickTolerance);
      const stopLive = !Number.isNaN(newStop) && gt(direction * (c - newStop), tickTolerance);
      const levelsValid = stopLive && !Number.isNaN(newRisk) && ge(newRisk, cfg.minRiskTicks * MINTICK - tickTolerance) && ge(direction * (newTp1 - newEntry), MINTICK - tickTolerance) && ge(direction * (newTp2 - newTp1), -tickTolerance) && ge(direction * (newTp3 - newTp2), -tickTolerance) && ceilingValid;
      if (levelsValid) {
        trade.dir = direction;
        trade.side = direction;
        trade.entryBar = i;
        trade.entryTime = timeMs(i);
        trade.entry = newEntry;
        trade.signalPrice = c;
        trade.sl = newStop;
        trade.risk = newRisk;
        trade.tp1 = newTp1;
        trade.tp2 = newTp2;
        trade.tp3 = newTp3;
        trade.r1 = direction * (newTp1 - newEntry) / newRisk;
        trade.r2 = direction * (newTp2 - newEntry) / newRisk;
        trade.r3 = direction * (newTp3 - newEntry) / newRisk;
        trade.hit1 = false;
        trade.hit2 = false;
        trade.hit3 = false;
        trade.takenR = 0;
        trade.costR = Math.abs(newEntry) * cfg.feePct / 100 / newRisk;
        trade.remaining = 1;
        trade.cell = curCellIdx;
        trade.epoch = calculationEpoch;
        trade.id = cfg.alertInstance + ":" + TICKERID + ":" + PERIOD + ":" + str.tostring(timeMs(i)) + ":" + str.tostring(direction);
        trade.entryTqi = tqi[i];
        trade.entryScore = bdTotal;
        const viaPrice = direction === 1 ? priceFlipUp : priceFlipDown;
        const viaQuality = direction === 1 ? charFlipUp : charFlipDown;
        trade.reason = viaPrice && viaQuality ? "Price break + quality collapse" : viaQuality ? "Quality collapse" : "Price band break";
        trade.limitations = (hasVolume[i] ? "" : "Volume unavailable/flat; ") + (pivotUsable ? "" : "No recent valid pivot; ") + (ge(newRisk, cap) ? "SL capped/rounded; " : "");
        confirmedBuy = direction === 1;
        confirmedSell = direction === -1;
        lastM = bdMom;
        lastE = bdEr;
        lastV = bdVol;
        lastR = bdRsi;
        lastS = bdStruct;
        lastB = bdBreak;
        lastScoreMax = scoreAvailableMax;
        lastDisplaySide = direction;
        lastSignalBar = i;
        lastRejected = "";
        emitEvent(i, direction === 1 ? "buy" : "sell", c, newEntry, 1, trade.reason);
      } else {
        lastRejected = "Rejected " + (direction === 1 ? "BUY" : "SELL") + (!stopLive ? ": SL already breached at signal close after slippage" : ": invalid/sub-tick risk or targets");
      }
    } else if (rawBuy || rawSell) {
      lastRejected = "Entry skipped: model position is still active";
    }
    if (confirmedCharFlip) {
      const t = str.tostring(timeMs(i));
      barEvents.push('{"event":"char_flip","event_id":' + jsonString(INDICATOR_VERSION + ":" + cfg.alertInstance + ":" + TICKERID + ":" + PERIOD + ":" + t + ":char") + ',"bar_time":' + t + ',"side":' + jsonString(trend2 === 1 ? "long" : "short") + ',"tqi":' + jsonNumber(tqi[i]) + "}");
      barNotes.push("Confirmed character flip");
    }
    if (cfg.enableAlerts && isConfirmed && barEvents.length > 0) {
      const packet = '{"schema":"sats.events.v2","version":' + jsonString(INDICATOR_VERSION) + ',"ticker":' + jsonString(TICKERID) + ',"tf":' + jsonString(PERIOD) + ',"bar_time":' + str.tostring(timeMs(i)) + ',"events":[' + barEvents.join(",") + "]}";
      const readable = "SATS " + TICKERID + " " + PERIOD + " | " + barNotes.join(" | ");
      alertCalls.push({ time: bars[i].time, message: cfg.webhook ? packet : readable, freq: "once_per_bar_close" });
    }
    if (cfg.enableAlerts) {
      const flags = [
        confirmedBuy,
        confirmedSell,
        confirmedBuy && ge(buyScore, 80),
        confirmedSell && ge(sellScore, 80),
        confirmedBuy && ge(buyScore, 60),
        confirmedSell && ge(sellScore, 60),
        confirmedBuy && ge(buyScore, 40),
        confirmedSell && ge(sellScore, 40),
        cfg.useTqi && confirmedBuy && ge(tqi[i], 0.7),
        cfg.useTqi && confirmedSell && ge(tqi[i], 0.7),
        cfg.useTqi && confirmedBuy && ge(tqi[i], 0.5),
        cfg.useTqi && confirmedSell && ge(tqi[i], 0.5),
        cfg.useTqi && confirmedBuy && ge(tqi[i], 0.35),
        cfg.useTqi && confirmedSell && ge(tqi[i], 0.35),
        tp1Event,
        tp2Event,
        tp3Event,
        slEvent,
        timeoutFlag,
        flipExitFlag,
        confirmedCharFlip,
        confirmedBuy || confirmedSell
      ];
      flags.forEach((f, k) => {
        alertFlags[k][i] = f;
      });
    }
    const lineTransp = cfg.showTqiColor && cfg.useTqi ? Math.max(0, Math.min(100, Math.trunc(math.round(mapClampInv(tqi[i], 0.1, 0.9, 70, 0))))) : 0;
    plot0.push({
      time: bars[i].time,
      value: cfg.showBands && isWarmedUp && Number.isFinite(stLine) ? stLine : NaN,
      color: trend2 === 1 ? C(cfg.bullColor, lineTransp) : C(cfg.bearColor, lineTransp)
    });
    if (cfg.showBg && isWarmedUp)
      bgColors.push({ time: bars[i].time, color: trend2 === 1 ? BULL_BG : BEAR_BG });
    if (cfg.showSignals && (confirmedBuy || confirmedSell)) {
      const score = confirmedBuy ? buyScore : sellScore;
      const tpModeTag = useDynTp ? "Dynamic \xD7" + str.tostring(dynScale, "0.00") : "Fixed";
      const tooltip = "SATS \u2014 " + (confirmedBuy ? "BUY" : "SELL") + "\nScore: " + str.tostring(score, "#.0") + scoreRefStr + "\nTQI: " + str.tostring(tqi[i], "0.00") + "\nER: " + str.tostring(erValue[i], "0.00") + "\nRSI: " + str.tostring(rsiVal[i], "#.0") + "\nVol Z: " + str.tostring(volZ, "0.00") + "\nTP Mode: " + tpModeTag + "\nR: " + str.tostring(trade.r1, "0.00") + "/" + str.tostring(trade.r2, "0.00") + "/" + str.tostring(trade.r3, "0.00");
      labels.add(confirmedBuy ? { x: i, y: low[i], text: "\u25B2 BUY  " + str.tostring(score, "#"), color: cfg.bullColor, textColor: LABEL_TEXT, style: "label_up", tooltip } : { x: i, y: high[i], text: "\u25BC SELL  " + str.tostring(score, "#"), color: cfg.bearColor, textColor: LABEL_TEXT, style: "label_down", tooltip });
    }
    if (cfg.showRisk) {
      if ((confirmedBuy || confirmedSell) && !Number.isNaN(trade.sl)) {
        for (const old of [lbEntry, lbSL, lbTp1, lbTp2, lbTp3])
          labels.delete(old);
        const lineEnd = i + cfg.labelOffset;
        const labelPos = i + cfg.labelOffset + 2;
        const rText = (r) => useDynTp ? " (" + str.tostring(r, "#.0") + "R)" : "";
        const tp1Lbl = "TP1 " + tickText(trade.tp1) + rText(trade.r1);
        const tp2Lbl = "TP2 " + tickText(trade.tp2) + rText(trade.r2);
        const tp3Lbl = "TP3 " + tickText(trade.tp3) + rText(trade.r3);
        const ln = (y, col, width, style) => ({ x1: i, y1: y, x2: lineEnd, y2: y, color: col, width, style });
        lineEntry = ln(trade.entry, GRAY_0, 2, "solid");
        lineSL = ln(trade.sl, cfg.slColor, 2, "solid");
        lineTp1 = ln(trade.tp1, cfg.tpColor, 1, "dashed");
        lineTp2 = ln(trade.tp2, cfg.tpColor, 1, "dashed");
        lineTp3 = ln(trade.tp3, cfg.tpColor, 2, "dashed");
        const lb = (y, text, col) => {
          const o = labels.add({ x: labelPos, y, text, color: col, textColor: TEXT_BRIGHT, style: "label_left" });
          labels.held.add(o);
          return o;
        };
        lbEntry = lb(trade.entry, "ENTRY " + tickText(trade.entry), GRAY_60);
        lbSL = lb(trade.sl, "SL " + tickText(trade.sl), C(cfg.slColor, 60));
        lbTp1 = lb(trade.tp1, tp1Lbl, C(cfg.tpColor, 60));
        lbTp2 = lb(trade.tp2, tp2Lbl, C(cfg.tpColor, 60));
        lbTp3 = lb(trade.tp3, tp3Lbl, C(cfg.tpColor, 60));
      } else if (trade.dir !== 0 && lineEntry && lineSL && lineTp1 && lineTp2 && lineTp3 && lbEntry && lbSL && lbTp1 && lbTp2 && lbTp3) {
        const newLineEnd = i + cfg.labelOffset;
        const newLabelPos = i + cfg.labelOffset + 2;
        for (const l of [lineEntry, lineSL, lineTp1, lineTp2, lineTp3])
          l.x2 = newLineEnd;
        for (const l of [lbEntry, lbSL, lbTp1, lbTp2, lbTp3])
          l.x = newLabelPos;
      }
      if ((tp1Event || tp2Event || tp3Event) && !(confirmedBuy || confirmedSell)) {
        if (tp1Event && cfg.showHits && lineTp1 && lbTp1) {
          lineTp1.color = HIT_COLOR;
          lbTp1.text = "TP1 HIT";
        }
        if (tp2Event && cfg.showHits && lineTp2 && lbTp2) {
          lineTp2.color = HIT_COLOR;
          lbTp2.text = "TP2 HIT";
        }
        if (tp3Event && cfg.showHits && lineTp3 && lbTp3) {
          lineTp3.color = HIT_COLOR;
          lbTp3.text = "TP3 HIT";
        }
      }
      if (closedThisBar && !(confirmedBuy || confirmedSell) && lbEntry) {
        lbEntry.text = lastExitReason + " | " + signedR(lastExitR) + "R";
        lbEntry.color = GRAY_60;
        for (const l of [lineEntry, lineSL, lineTp1, lineTp2, lineTp3])
          if (l)
            l.color = GRAY;
      }
    }
  }
  const last = n - 1;
  const trend = stTrend[last];
  const tables = [];
  const small = "small";
  if (cfg.showDash) {
    const cells = [];
    const cell = (column, row2, text, textColor, bgColor, center = false) => {
      cells.push({ column, row: row2, text, textColor, textSize: small, ...bgColor ? { bgColor } : {}, ...center ? { textHAlign: "center" } : {} });
    };
    let dashWinRate = 0;
    let dashAvgR = 0;
    let dashWindowDD = 0;
    const sigCount = signalRBuffer.length;
    if (sigCount > 0) {
      const startIdx = Math.max(0, sigCount - cfg.calibWindow);
      let sumR = 0;
      let wins = 0;
      let runningR = 0;
      let minRun = 0;
      let peakRun = 0;
      for (let k = startIdx; k <= sigCount - 1; k++) {
        const r = signalRBuffer[k];
        sumR += r;
        if (gt(r, 1e-8))
          wins += 1;
        runningR += r;
        peakRun = Math.max(peakRun, runningR);
        minRun = Math.min(minRun, runningR - peakRun);
      }
      const cnt = sigCount - startIdx;
      dashWinRate = cnt > 0 ? wins / cnt : 0;
      dashAvgR = cnt > 0 ? sumR / cnt : 0;
      dashWindowDD = minRun;
    }
    const curRegimeCount = gridCount[curCellIdx];
    const curRegimeEdge = gridEwmR[curCellIdx];
    const er = erValue[last];
    const effQ = learn.effQ;
    const trendStr = trend === 1 ? "Bullish \u25B2" : "Bearish \u25BC";
    const trendCol = trend === 1 ? cfg.bullColor : cfg.bearColor;
    const signalStr = confirmedBuy ? "BUY" : confirmedSell ? "SELL" : "\u2014";
    const signalCol = confirmedBuy ? cfg.bullColor : confirmedSell ? cfg.bearColor : TEXT_MUTED;
    const regimeStr = ge(er, ER_HIGH_THRESH) ? "Trending" : ge(er, ER_LOW_THRESH) ? "Mixed" : "Choppy";
    const regimeCol = ge(er, ER_HIGH_THRESH) ? cfg.bullColor : ge(er, ER_LOW_THRESH) ? NEUTRAL_YELLOW : cfg.bearColor;
    const volRegStr = lt(volRatio[last], VOL_LOW_THRESH) ? "Low Vol" : lt(volRatio[last], VOL_HIGH_THRESH) ? "Norm Vol" : "High Vol";
    const tqiStr = cfg.useTqi ? str.tostring(tqi[last], "0.00") : "off";
    const tqiCol = cfg.useTqi ? gt(tqi[last], 0.6) ? cfg.bullColor : gt(tqi[last], 0.35) ? NEUTRAL_YELLOW : cfg.bearColor : TEXT_MUTED;
    const qStrStr = cfg.useTqi ? str.tostring(effQ, "0.00") : "off";
    const qStrCol = cfg.useTqi ? gt(effQ, cfg.qualityStrength) ? NEUTRAL_YELLOW : lt(effQ, cfg.qualityStrength) ? cfg.bullColor : TEXT_COLOR : TEXT_MUTED;
    const erStr = str.tostring(er, "0.00");
    const rsiStr = str.tostring(rsiVal[last], "#.0");
    const volStr = hasVolume[last] ? str.tostring(volZ, "0.00") + "\u03C3" : "n/a";
    const warmStr = isWarmedUp ? "Ready" : str.tostring(Math.max(0, warmupBars - last)) + " bars / awaiting valid data";
    const barsAgo = last - lastSignalBar;
    const sideHdr = lastDisplaySide === 1 ? "Last: BUY (" + str.tostring(barsAgo) + "b ago)" : lastDisplaySide === -1 ? "Last: SELL (" + str.tostring(barsAgo) + "b ago)" : "Last: \u2014";
    const sideCol = lastDisplaySide === 1 ? cfg.bullColor : lastDisplaySide === -1 ? cfg.bearColor : TEXT_MUTED;
    const hasBreakdown = lastDisplaySide !== 0 && cfg.showBreakdown;
    const bd = (v) => lastDisplaySide !== 0 && !Number.isNaN(v) ? str.tostring(v, "#.0") : "\u2014";
    const tqiErStr = cfg.useTqi ? str.tostring(tqiEr[last], "0.00") : "\u2014";
    const tqiVolStr = cfg.useTqi && tqiVolAvailable[last] ? str.tostring(tqiVol[last], "0.00") : "n/a";
    const tqiStructStr = cfg.useTqi ? str.tostring(tqiStruct[last], "0.00") : "\u2014";
    const tqiMomStr = cfg.useTqi ? str.tostring(tqiMom[last], "0.00") : "\u2014";
    const winRateStr = sigCount === 0 ? "\u2014" : str.tostring(dashWinRate * 100, "#.0") + "%";
    const avgRStr = sigCount === 0 ? "\u2014" : signedR(dashAvgR) + "R";
    const winDDStr = sigCount === 0 ? "\u2014" : str.tostring(dashWindowDD, "0.00") + "R";
    const allDDStr = learn.allTimeCount === 0 ? "\u2014" : str.tostring(learn.allTimeTrough, "0.00") + "R";
    const streakStr = learn.allTimeCount === 0 ? "\u2014" : "W:" + str.tostring(learn.curWinStreak) + "/" + str.tostring(learn.maxWinStreak) + " L:" + str.tostring(learn.curLossStreak) + "/" + str.tostring(learn.maxLossStreak);
    const sampleStr = "N=" + str.tostring(Math.min(sigCount, cfg.calibWindow)) + " | all signals";
    const regimeEdgeStr = curRegimeCount === 0 ? "\u2014" : signedR(curRegimeEdge) + "R (" + str.tostring(curRegimeCount) + ")";
    const winRateCol = sigCount < 5 ? TEXT_MUTED : ge(dashWinRate, 0.5) ? cfg.bullColor : cfg.bearColor;
    const avgRCol = sigCount < 5 ? TEXT_MUTED : gt(dashAvgR, 0) ? cfg.bullColor : cfg.bearColor;
    const regEdgeCol = curRegimeCount < 5 ? TEXT_MUTED : gt(curRegimeEdge, 0) ? cfg.bullColor : cfg.bearColor;
    const tpModeStr = useDynTp ? "Dynamic" : "Fixed";
    const dynScaleStr = useDynTp ? "\xD7" + str.tostring(dynScale, "0.00") : "\u2014";
    const liveRStr = trade.dir !== 0 ? str.tostring(trade.r1, "0.00") + " / " + str.tostring(trade.r2, "0.00") + " / " + str.tostring(trade.r3, "0.00") : str.tostring(liveTp1R, "0.0") + " / " + str.tostring(liveTp2R, "0.0") + " / " + str.tostring(liveTp3R, "0.0");
    const tpModeCol = useDynTp ? gt(dynScale, 1.2) ? cfg.bullColor : lt(dynScale, 0.8) ? cfg.bearColor : TEXT_COLOR : TEXT_COLOR;
    cell(0, 0, "WillyAlgoTrader", HEADER_TEXT, HEADER_BG, true);
    cell(1, 0, "SATS", HEADER_TEXT, HEADER_BG, true);
    cell(0, 1, "Preset", TEXT_MUTED, TABLE_ROW_ALT);
    cell(1, 1, resolvedPreset, TEXT_COLOR, TABLE_ROW_ALT);
    cell(0, 2, "Trend", TEXT_MUTED);
    cell(1, 2, trendStr, trendCol);
    cell(0, 3, "TQI", TEXT_MUTED, TABLE_ROW_ALT);
    cell(1, 3, tqiStr, tqiCol, TABLE_ROW_ALT);
    cell(0, 4, "Q.Strength", TEXT_MUTED);
    cell(1, 4, qStrStr, qStrCol);
    cell(0, 5, "Signal", TEXT_MUTED, TABLE_ROW_ALT);
    cell(1, 5, signalStr, signalCol, TABLE_ROW_ALT);
    cell(0, 6, "Regime", TEXT_MUTED);
    cell(1, 6, regimeStr + " / " + volRegStr, regimeCol);
    cell(0, 7, "ER", TEXT_MUTED, TABLE_ROW_ALT);
    cell(1, 7, erStr, TEXT_COLOR, TABLE_ROW_ALT);
    cell(0, 8, "RSI", TEXT_MUTED);
    cell(1, 8, rsiStr, TEXT_COLOR);
    cell(0, 9, "Vol Z", TEXT_MUTED, TABLE_ROW_ALT);
    cell(1, 9, volStr, TEXT_COLOR, TABLE_ROW_ALT);
    cell(0, 10, "TP Mode", TEXT_MUTED);
    cell(1, 10, tpModeStr, tpModeCol);
    cell(0, 11, "Next TP Scale", TEXT_MUTED, TABLE_ROW_ALT);
    cell(1, 11, dynScaleStr, tpModeCol, TABLE_ROW_ALT);
    cell(0, 12, trade.dir !== 0 ? "Active R" : "Next R", TEXT_MUTED);
    cell(1, 12, liveRStr, TEXT_COLOR);
    cell(0, 13, "Status", TEXT_MUTED, TABLE_ROW_ALT);
    cell(1, 13, warmStr, isWarmedUp ? cfg.bullColor : NEUTRAL_YELLOW, TABLE_ROW_ALT);
    cell(0, 14, "Version", TEXT_MUTED);
    cell(1, 14, INDICATOR_VERSION, TEXT_MUTED);
    let row = 15;
    if (cfg.showTqiBreakdown && cfg.useTqi) {
      cell(0, row, "TQI Components", HEADER_TEXT, HEADER_BG, true);
      cell(1, row, "0..1", HEADER_TEXT, HEADER_BG, true);
      row += 1;
      cell(0, row, "Efficiency", TEXT_MUTED);
      cell(1, row, tqiErStr, TEXT_COLOR);
      row += 1;
      cell(0, row, cfg.tqiVolMode, TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, tqiVolStr, TEXT_COLOR, TABLE_ROW_ALT);
      row += 1;
      cell(0, row, "Structure", TEXT_MUTED);
      cell(1, row, tqiStructStr, TEXT_COLOR);
      row += 1;
      cell(0, row, "Mom Persist", TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, tqiMomStr, TEXT_COLOR, TABLE_ROW_ALT);
      row += 1;
    }
    if (cfg.showPerf) {
      cell(0, row, gt(cfg.feePct, 0) || cfg.slippageTicks > 0 ? "Model net R" : "Model gross R", HEADER_TEXT, HEADER_BG, true);
      cell(1, row, sampleStr, HEADER_TEXT, HEADER_BG, true);
      row += 1;
      cell(0, row, "Win Rate", TEXT_MUTED);
      cell(1, row, winRateStr, winRateCol);
      row += 1;
      cell(0, row, "Avg R", TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, avgRStr, avgRCol, TABLE_ROW_ALT);
      row += 1;
      cell(0, row, "Closed DD (window R)", TEXT_MUTED);
      cell(1, row, winDDStr, sigCount < 5 ? TEXT_MUTED : cfg.bearColor);
      row += 1;
      cell(0, row, "Closed DD (loaded R)", TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, allDDStr, learn.allTimeCount === 0 ? TEXT_MUTED : cfg.bearColor, TABLE_ROW_ALT);
      row += 1;
      cell(0, row, "Streak W/L", TEXT_MUTED);
      cell(1, row, streakStr, TEXT_COLOR);
      row += 1;
      cell(0, row, "Regime Edge", TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, regimeEdgeStr, regEdgeCol, TABLE_ROW_ALT);
      row += 1;
    }
    if (hasBreakdown) {
      cell(0, row, sideHdr, sideCol, HEADER_BG, true);
      cell(1, row, "/" + str.tostring(lastScoreMax, "0") + " raw", HEADER_TEXT, HEADER_BG, true);
      row += 1;
      cell(0, row, "Momentum", TEXT_MUTED);
      cell(1, row, bd(lastM), TEXT_COLOR);
      row += 1;
      cell(0, row, "Efficiency", TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, bd(lastE), TEXT_COLOR, TABLE_ROW_ALT);
      row += 1;
      cell(0, row, "Volume", TEXT_MUTED);
      cell(1, row, bd(lastV), TEXT_COLOR);
      row += 1;
      cell(0, row, "RSI Depth", TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, bd(lastR), TEXT_COLOR, TABLE_ROW_ALT);
      row += 1;
      cell(0, row, "Structure", TEXT_MUTED);
      cell(1, row, bd(lastS), TEXT_COLOR);
      row += 1;
      cell(0, row, "ST Break", TEXT_MUTED, TABLE_ROW_ALT);
      cell(1, row, bd(lastB), TEXT_COLOR, TABLE_ROW_ALT);
    }
    const dashCorner = cfg.showTraderCard && cfg.dashPos === cfg.traderPos ? cfg.dashPos === "Top Right" ? "Top Left" : "Top Right" : cfg.dashPos;
    tables.push({
      position: cornerOf(dashCorner),
      columns: 2,
      rows: 50,
      cells,
      bgColor: TABLE_BG,
      borderColor: TABLE_BORDER,
      borderWidth: 1,
      frameColor: TABLE_BORDER,
      frameWidth: 1
    });
  }
  if (cfg.showWatermark) {
    const clear = C(color.black, 100);
    tables.push({
      position: "bottom_center",
      columns: 1,
      rows: 1,
      cells: [{ column: 0, row: 0, text: "WillyAlgoTrader", textColor: WM_COLOR, textSize: "normal", textHAlign: "center", bgColor: clear }],
      bgColor: clear,
      borderColor: clear,
      borderWidth: 0,
      frameColor: clear,
      frameWidth: 0
    });
  }
  if (cfg.showTraderCard) {
    const c = close[last];
    const recentFlipCount = A(math.sum(S(flips), cfg.chopWindow))[last];
    const havePlan = !Number.isNaN(trade.entry);
    const active = trade.dir !== 0;
    const openR = active ? trade.remaining * trade.side * (c - trade.entry) / trade.risk : 0;
    const realized = havePlan ? trade.takenR - trade.costR : NaN;
    const totalR = havePlan ? realized + openR : NaN;
    const driftR = havePlan ? trade.side * (c - trade.signalPrice) / trade.risk : NaN;
    const insidePlan = active && !trade.hit2 && gt(trade.side * (c - trade.sl), 0) && gt(trade.side * (trade.tp2 - c), 0);
    const newRR = insidePlan ? Math.abs(trade.tp2 - c) / Math.abs(c - trade.sl) : NaN;
    const nextTarget = trade.hit1 ? trade.hit2 ? trade.tp3 : trade.tp2 : trade.tp1;
    const stamp = (t) => str.format_time(t, "MM-dd HH:mm", TIMEZONE);
    const stateText = active ? (trade.side === 1 ? "LONG" : "SHORT") + " | confirmed " + stamp(trade.entryTime) : havePlan ? "CLOSED: " + lastExitReason + " " + stamp(lastExitTime) : "No model trade";
    let healthText = !isWarmedUp ? "Warming up / missing data" : "Data ready";
    healthText += !hasVolume[last] ? " | volume n/a" : "";
    healthText += !(trend === 1 ? validLowPivot : validHighPivot) ? " | no recent pivot" : "";
    healthText += ge(recentFlipCount, cfg.chopCount) ? " | frequent flips" : "";
    healthText += !lastConfirmed ? " | current bar provisional" : "";
    const planText = havePlan ? tickText(trade.entry) + " / " + tickText(trade.sl) : "\u2014";
    const riskText = havePlan ? tickText(trade.risk) + " | " + str.tostring(trade.risk / MINTICK, "0") + " ticks | " + str.tostring(safeDiv(trade.risk * 100, Math.abs(trade.entry)), "0.00") + "%" : "\u2014";
    const targetsText = havePlan ? tickText(trade.tp1) + " / " + tickText(trade.tp2) + " / " + tickText(trade.tp3) : "\u2014";
    const amountText = havePlan ? str.tostring(trade.remaining * 100, "0.0") + "% | TP " + (trade.hit1 ? "1\u2713 " : "1\u2014 ") + (trade.hit2 ? "2\u2713 " : "2\u2014 ") + (trade.hit3 ? "3\u2713" : "3\u2014") : "\u2014";
    const pnlText = havePlan ? signedR(realized) + " / " + signedR(openR) + " / " + signedR(totalR) + " R0" : "\u2014";
    const distanceText = active ? str.tostring(trade.side * (c - trade.sl) / trade.risk, "0.00") + " / " + str.tostring(trade.side * (nextTarget - c) / trade.risk, "0.00") + " R0" : "\u2014";
    const ageText = active ? str.tostring(last - trade.entryBar) + " bars | timeout in " + str.tostring(Math.max(0, cfg.tradeMaxAge - (last - trade.entryBar))) : "\u2014";
    const lateText = !active ? "No active plan" : trade.hit2 ? "TP2 already filled; re-entry not modeled" : !insidePlan ? "SL breached / TP2 reached" : "TP2 RR " + str.tostring(newRR, "0.00") + " | drift " + signedR(driftR) + "R0" + (gt(driftR, cfg.lateEntryR) ? " | LATE" : "");
    const snapshotText = havePlan ? trade.reason + " | score " + str.tostring(trade.entryScore, "0") + " | TQI " + (cfg.useTqi ? str.tostring(trade.entryTqi, "0.00") : "off") : "\u2014";
    const calibText = !cfg.useAutoCalib || !cfg.useTqi ? "Off" : "Q " + str.tostring(learn.effQ, "0.00") + " | " + learn.calibStatus + " | n=" + str.tostring(learn.signalsSinceCalib);
    const names = [
      "SATS MODEL TRADE",
      "State",
      "Signal snapshot",
      "Entry / SL",
      "Initial risk",
      "TP1 / TP2 / TP3",
      "Remaining / hits",
      "Taken / open / total*",
      "To SL / next TP",
      "Age / timeout",
      "Entry now (gross)",
      "Data status",
      "Signal limitations",
      "Last rejected",
      "Calibration",
      "Execution model"
    ];
    const values = [
      INDICATOR_VERSION,
      stateText,
      snapshotText,
      planText,
      riskText,
      targetsText,
      amountText,
      pnlText,
      distanceText,
      ageText,
      lateText,
      healthText,
      havePlan ? trade.limitations === "" ? "No data limitations at entry" : trade.limitations : "\u2014",
      lastRejected === "" ? "\u2014" : lastRejected,
      calibText,
      "Fee " + str.tostring(cfg.feePct, "0.00") + "% / slip " + str.tostring(cfg.slippageTicks) + "t; *open excludes exit costs"
    ];
    const cells = [];
    for (let row = 0; row <= 15; row++) {
      const bgColor = row === 0 ? HEADER_BG : row % 2 === 0 ? TABLE_ROW_ALT : TABLE_BG;
      cells.push({ column: 0, row, text: names[row], textColor: row === 0 ? HEADER_TEXT : TEXT_MUTED, textSize: small, bgColor });
      cells.push({
        column: 1,
        row,
        text: values[row],
        textColor: row === 11 && (!isWarmedUp || !hasVolume[last]) ? NEUTRAL_YELLOW : TEXT_COLOR,
        textSize: small,
        bgColor
      });
    }
    tables.push({ position: cornerOf(cfg.traderPos), columns: 2, rows: 16, cells, bgColor: TABLE_BG, borderColor: TABLE_BORDER, borderWidth: 1 });
  }
  const interval = barInterval(bars);
  const X = (index) => barTime(bars, index, interval);
  const lines = [lineEntry, lineSL, lineTp1, lineTp2, lineTp3].filter((l) => l !== null).map((l) => ({
    time1: X(l.x1),
    price1: l.y1,
    time2: X(l.x2),
    price2: l.y2,
    color: l.color,
    width: l.width,
    style: l.style
  }));
  const outLabels = labels.items.map((l) => ({
    time: X(l.x),
    price: l.y,
    text: l.text,
    color: l.color,
    textColor: l.textColor,
    style: l.style,
    size: small,
    ...l.tooltip !== void 0 ? { tooltip: l.tooltip } : {}
  }));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0 },
    lines,
    labels: outLabels,
    tables,
    bgColors,
    alerts: alertStates(alertConditions, bars, alertFlags),
    alertCalls
  };
}
var MSG = (what) => what + " on {{ticker}} | TF: {{interval}} | Price: {{close}}";
var alertConditions = [
  { id: "alert0", title: "\u{1F7E2} Buy Signal", message: MSG("\u{1F7E2} BUY") },
  { id: "alert1", title: "\u{1F534} Sell Signal", message: MSG("\u{1F534} SELL") },
  { id: "alert2", title: "\u{1F7E2} Buy Signal (Score A+ only, \u226580)", message: MSG("\u{1F7E2} BUY A+ (score)") },
  { id: "alert3", title: "\u{1F534} Sell Signal (Score A+ only, \u226580)", message: MSG("\u{1F534} SELL A+ (score)") },
  { id: "alert4", title: "\u{1F7E2} Buy Signal (Score A+ and A, \u226560)", message: MSG("\u{1F7E2} BUY A+/A (score)") },
  { id: "alert5", title: "\u{1F534} Sell Signal (Score A+ and A, \u226560)", message: MSG("\u{1F534} SELL A+/A (score)") },
  { id: "alert6", title: "\u{1F7E2} Buy Signal (Score A+/A/B, \u226540)", message: MSG("\u{1F7E2} BUY A+/A/B (score)") },
  { id: "alert7", title: "\u{1F534} Sell Signal (Score A+/A/B, \u226540)", message: MSG("\u{1F534} SELL A+/A/B (score)") },
  { id: "alert8", title: "\u{1F7E2} Buy Signal (TQI A+ only, \u22650.70)", message: MSG("\u{1F7E2} BUY A+ (TQI)") },
  { id: "alert9", title: "\u{1F534} Sell Signal (TQI A+ only, \u22650.70)", message: MSG("\u{1F534} SELL A+ (TQI)") },
  { id: "alert10", title: "\u{1F7E2} Buy Signal (TQI A+ and A, \u22650.50)", message: MSG("\u{1F7E2} BUY A+/A (TQI)") },
  { id: "alert11", title: "\u{1F534} Sell Signal (TQI A+ and A, \u22650.50)", message: MSG("\u{1F534} SELL A+/A (TQI)") },
  { id: "alert12", title: "\u{1F7E2} Buy Signal (TQI A+/A/B, \u22650.35)", message: MSG("\u{1F7E2} BUY A+/A/B (TQI)") },
  { id: "alert13", title: "\u{1F534} Sell Signal (TQI A+/A/B, \u22650.35)", message: MSG("\u{1F534} SELL A+/A/B (TQI)") },
  { id: "alert14", title: "\u{1F3AF} TP1 Hit", message: MSG("\u{1F3AF} TP1 HIT") },
  { id: "alert15", title: "\u{1F3AF} TP2 Hit", message: MSG("\u{1F3AF} TP2 HIT") },
  { id: "alert16", title: "\u{1F3C6} TP3 Hit", message: MSG("\u{1F3C6} TP3 HIT") },
  { id: "alert17", title: "\u{1F6D1} SL Hit", message: MSG("\u{1F6D1} SL HIT") },
  { id: "alert18", title: "\u23F1 Timeout Exit", message: MSG("\u23F1 TIMEOUT EXIT") },
  { id: "alert19", title: "\u{1F501} Flip Exit", message: MSG("\u{1F501} FLIP EXIT") },
  { id: "alert20", title: "\u{1F504} Character-Flip", message: MSG("\u{1F504} CHAR-FLIP") + " (TQI collapsed)" },
  { id: "alert21", title: "\u26A1 Any Signal (Buy or Sell)", message: MSG("\u26A1 Signal") }
];
var SelfAwareTrendSystem = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  SelfAwareTrendSystem,
  alertConditions,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

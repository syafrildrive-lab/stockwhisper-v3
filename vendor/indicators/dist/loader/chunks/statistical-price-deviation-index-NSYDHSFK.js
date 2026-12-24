import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/statistical-price-deviation-index.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  lenIn: 100,
  clipK: 5,
  alpha: 0.6,
  outMode: "-1..+1",
  showPriceRaw: false,
  showVwmaRaw: false,
  smooth: 1,
  levelHigh: 0.8,
  levelLow: -0.8,
  fillBand: true,
  useVwmaLine: true,
  vwmaLenSame: true,
  vwmaLenCustom: 100,
  confluenceEnable: true,
  confluenceWindow: 0,
  alertsPriceOnly: false,
  alertsVwmaOnly: false,
  topColor: "#F2364533",
  botColor: "#4CAF5033",
  bandFillColor: "#A0A0A01A"
};
var inputConfig = [
  { id: "lenIn", type: "int", title: "Lookback (median & MAD)", defval: 100, min: 3, max: 500 },
  { id: "clipK", type: "float", title: "Clip after normalization (\xB1K)", defval: 5, step: 0.1 },
  { id: "alpha", type: "float", title: "Mapping scale (alpha)", defval: 0.6, min: 0.01, step: 0.01 },
  { id: "outMode", type: "string", title: "Output scale", defval: "-1..+1", options: ["-1..+1", "0..100"] },
  { id: "showPriceRaw", type: "bool", title: "Show raw price z (clipped)", defval: false },
  { id: "showVwmaRaw", type: "bool", title: "Show raw VWMA z (clipped)", defval: false },
  { id: "smooth", type: "int", title: "Smoothing (RMA) length (1 = none)", defval: 1, min: 1 },
  { id: "levelHigh", type: "float", title: "Top level (default 0.8)", defval: 0.8, step: 0.01 },
  { id: "levelLow", type: "float", title: "Bottom level (default -0.8)", defval: -0.8, step: 0.01 },
  { id: "fillBand", type: "bool", title: "Fill main working band (Mid \u2194 Top and Mid \u2194 Bot)", defval: true },
  { id: "useVwmaLine", type: "bool", title: "Enable VWMA Disp oscillator (second line)", defval: true },
  { id: "vwmaLenSame", type: "bool", title: "Use VWMA length = main lookback", defval: true },
  { id: "vwmaLenCustom", type: "int", title: "VWMA length (if not using main lookback)", defval: 100, min: 1 },
  { id: "confluenceEnable", type: "bool", title: "Enable confluence signals/alerts (both extremes)", defval: true },
  { id: "confluenceWindow", type: "int", title: "Confluence window bars (0 = same bar)", defval: 0, min: 0 },
  { id: "alertsPriceOnly", type: "bool", title: "Enable single-series price BG alerts (Top/Bottom)", defval: false },
  { id: "alertsVwmaOnly", type: "bool", title: "Enable single-series VWMA BG alerts (Top/Bottom)", defval: false },
  { id: "topColor", type: "color", title: "Top (Overbought) BG color - single", defval: "#F2364533" },
  { id: "botColor", type: "color", title: "Bottom (Oversold) BG color - single", defval: "#4CAF5033" },
  { id: "bandFillColor", type: "color", title: "Working band fill color (Mid\u2194Top\u2194Bot)", defval: "#A0A0A01A" }
];
var plotConfig = [
  { id: "plot0", title: "Price MAD Osc", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "VWMA Disp Osc", color: color.green, lineWidth: 1 },
  { id: "plot2", title: "Price raw z (clipped)", color: String(color.new(color.blue, 80)), lineWidth: 1 },
  { id: "plot3", title: "VWMA raw z (clipped)", color: String(color.new(color.green, 80)), lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_mid", price: 0, title: "MID", color: color.gray, linestyle: "dashed" },
  { id: "hline_top", price: 0.8, title: "Top", color: color.red, linestyle: "dashed" },
  { id: "hline_bot", price: -0.8, title: "Bot", color: color.green, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_band", plot1: "hline_top", plot2: "hline_bot", color: "#A0A0A01A", title: "Hlines Background" }
];
var metadata = {
  title: "Statistical Price Deviation Index (MAD/VWMA)",
  shortTitle: "SPDI",
  overlay: false
};
var EPS = 1e-10;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
function rollingMedianAndMad(src, n, b) {
  const avail = Math.min(n, b + 1);
  const arr = [];
  for (let i = 0; i <= avail - 1; i++) {
    const v = src[b - i];
    arr.push(Number.isFinite(v) ? v : 0);
  }
  arr.sort((x, y) => x - y);
  let midVal = 0;
  if (avail % 2 === 1) {
    midVal = arr[Math.trunc(avail / 2)];
  } else {
    midVal = (arr[Math.trunc(avail / 2) - 1] + arr[Math.trunc(avail / 2)]) / 2;
  }
  let sumAbs = 0;
  for (let j = 0; j <= avail - 1; j++)
    sumAbs += Math.abs(arr[j] - midVal);
  return [midVal, sumAbs / Math.max(avail, 1)];
}
var tanhMap = (x) => {
  const y = Math.max(Math.min(x, 50), -50);
  const e = Math.exp(2 * y);
  return (e - 1) / (e + 1);
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const tiny = 1e-9;
  const len = Math.max(3, Math.min(cfg.lenIn, 500));
  const { clipK, alpha, smooth } = cfg;
  const oneScale = cfg.outMode === "-1..+1";
  const vwlen = cfg.vwmaLenSame ? len : Math.max(1, cfg.vwmaLenCustom);
  const bandColor = cfg.fillBand ? cfg.bandFillColor : "transparent";
  const plotColors = [color.blue, color.green, String(color.new(color.blue, 80)), String(color.new(color.green, 80))];
  const shows = [true, cfg.useVwmaLine, cfg.showPriceRaw, cfg.showVwmaRaw];
  const oscillator = (x, i, rma) => {
    const [median, mad] = rollingMedianAndMad(x, len, i);
    const v = x[i];
    const zClipped = Math.max(Math.min((v - median) / Math.max(mad, tiny), clipK), -clipK);
    const mapped = tanhMap(alpha * zClipped);
    const final = rma ? rma.step(mapped) : mapped;
    const out = oneScale ? final : (final + 1) * 50;
    const zDisplay = oneScale ? zClipped : (zClipped + clipK) * (100 / (2 * clipK));
    return { final, out, zDisplay };
  };
  return {
    init() {
      const priceRma = smooth > 1 ? taStep.rma(smooth) : null;
      const vwmaRma = smooth > 1 ? taStep.rma(smooth) : null;
      const vwmaMid = taStep.vwma(vwlen);
      const since = cfg.confluenceWindow === 0 ? [] : [0, 1, 2, 3].map(() => taStep.barssince());
      const s = {
        priceRma,
        vwmaRma,
        vwmaMid,
        since,
        mid: [],
        disp: [],
        plots: [[], [], [], []],
        bandColors: [],
        flags: [[], [], [], [], [], []],
        times: [[], [], [], [], [], []],
        bgColors: [],
        steps: [...priceRma ? [priceRma] : [], ...vwmaRma ? [vwmaRma] : [], vwmaMid, ...since],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [...s.times, s.bgColors];
      s.series = [s.mid, s.disp, ...s.plots, s.bandColors, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      s.mid[i] = (b.high + b.low) / 2;
      const price = oscillator(s.mid, i, s.priceRma);
      const vwmaMid = s.vwmaMid.step(s.mid[i], b.volume ?? NaN);
      s.disp[i] = s.mid[i] - vwmaMid;
      const vwma = oscillator(s.disp, i, s.vwmaRma);
      const priceCondTop = ge(price.final, cfg.levelHigh);
      const priceCondBot = le(price.final, cfg.levelLow);
      const vwmaCondTop = ge(vwma.final, cfg.levelHigh);
      const vwmaCondBot = le(vwma.final, cfg.levelLow);
      const checkWithin = (cond, k) => {
        if (cfg.confluenceWindow === 0)
          return cond;
        const since = s.since[k].step(cond ? 1 : 0);
        return !isNaN(since) && since <= cfg.confluenceWindow;
      };
      const priceTopOk = checkWithin(priceCondTop, 0);
      const priceBotOk = checkWithin(priceCondBot, 1);
      const vwmaTopOk = checkWithin(vwmaCondTop, 2);
      const vwmaBotOk = checkWithin(vwmaCondBot, 3);
      const conflTop = cfg.confluenceEnable && priceTopOk && vwmaTopOk;
      const conflBot = cfg.confluenceEnable && priceBotOk && vwmaBotOk;
      const isVwmaTop = cfg.useVwmaLine && vwmaCondTop;
      const isVwmaBot = cfg.useVwmaLine && vwmaCondBot;
      const flags = [
        cfg.alertsPriceOnly && priceCondTop,
        cfg.alertsPriceOnly && priceCondBot,
        cfg.alertsVwmaOnly && isVwmaTop,
        cfg.alertsVwmaOnly && isVwmaBot,
        cfg.confluenceEnable && conflTop,
        cfg.confluenceEnable && conflBot
      ];
      flags.forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(b.time);
      });
      let bg = null;
      if (conflTop && cfg.confluenceEnable)
        bg = cfg.topColor;
      else if (conflBot && cfg.confluenceEnable)
        bg = cfg.botColor;
      else if (priceCondTop && cfg.alertsPriceOnly)
        bg = cfg.topColor;
      else if (priceCondBot && cfg.alertsPriceOnly)
        bg = cfg.botColor;
      else if (isVwmaTop && cfg.alertsVwmaOnly)
        bg = cfg.topColor;
      else if (isVwmaBot && cfg.alertsVwmaOnly)
        bg = cfg.botColor;
      if (bg)
        s.bgColors.push({ time: b.time, color: bg });
      const vals = [price.out, vwma.out, price.zDisplay, vwma.zDisplay];
      vals.forEach((v, k) => {
        s.plots[k][i] = { time: b.time, value: shows[k] ? v : NaN, color: plotColors[k] };
      });
      s.bandColors[i] = bandColor;
    },
    result(s, bars) {
      const n = bars.length;
      const midNum = oneScale ? 0 : 50;
      const topNum = oneScale ? cfg.levelHigh : (cfg.levelHigh + 1) * 50;
      const botNum = oneScale ? cfg.levelLow : (cfg.levelLow + 1) * 50;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plots[0].slice(), plot1: s.plots[1].slice(), plot2: s.plots[2].slice(), plot3: s.plots[3].slice() },
        hlines: [
          { value: midNum, options: { title: "MID", color: color.gray, linestyle: "dashed" } },
          { value: topNum, options: { title: "Top", color: color.red, linestyle: "dashed" } },
          { value: botNum, options: { title: "Bot", color: color.green, linestyle: "dashed" } }
        ],
        fills: [
          // fill(h_top, h_bot, fill_band ? band_fill_color : na)
          {
            plot1: "hline_top",
            plot2: "hline_bot",
            options: { title: "Hlines Background" },
            colors: s.bandColors.slice()
          }
        ],
        bgColors: s.bgColors.slice(),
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
  { id: "alert0", title: "Price Top Alert", message: "SPDI \u2014 Price MAD OSC entered TOP extreme" },
  { id: "alert1", title: "Price Bot Alert", message: "SPDI \u2014 Price MAD OSC entered BOTTOM extreme" },
  { id: "alert2", title: "VWMA Top Alert", message: "SPDI \u2014 VWMA DISP OSC entered TOP extreme" },
  { id: "alert3", title: "VWMA Bot Alert", message: "SPDI \u2014 VWMA DISP OSC entered BOTTOM extreme" },
  { id: "alert4", title: "Confluence Top Alert", message: "SPDI \u2014 BOTH Price MAD and VWMA DISP in TOP extreme (confluence)." },
  { id: "alert5", title: "Confluence Bottom Alert", message: "SPDI \u2014 BOTH Price MAD and VWMA DISP in BOTTOM extreme (confluence)." }
];
var StatisticalPriceDeviationIndex = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  StatisticalPriceDeviationIndex,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

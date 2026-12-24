import {
  WindowSma,
  barSource,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/pmax-on-rsi-with-tillson-t3.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  src: "hl2",
  multiplier: 3,
  length: 8,
  t3a1: 0.7,
  periods: 10,
  rsiLength: 14,
  showRsi: true,
  showSupport: true,
  showSignals: true,
  highlighting: true
};
var inputConfig = [
  { id: "src", type: "source", title: "Source", defval: "hl2" },
  { id: "multiplier", type: "float", title: "ATR Multiplier", defval: 3, step: 0.1 },
  { id: "length", type: "int", title: "Tillson T3 Length", defval: 8, min: 1 },
  { id: "t3a1", type: "float", title: "TILLSON T3 Volume Factor", defval: 0.7, step: 0.1 },
  { id: "periods", type: "int", title: "ATR Length", defval: 10 },
  { id: "rsiLength", type: "int", title: "RSI Length", defval: 14, min: 1 },
  { id: "showRsi", type: "bool", title: "Show RSI?", defval: true },
  { id: "showSupport", type: "bool", title: "Show Moving Average?", defval: true },
  { id: "showSignals", type: "bool", title: "Show Crossing Signals?", defval: true },
  { id: "highlighting", type: "bool", title: "Highlighter On/Off ?", defval: true }
];
var BLACK = "#363A45";
var RED = "#FF5252";
var GREEN = "#4CAF50";
var WHITE = "#FFFFFF";
var GREEN_FILL = String(color.new(GREEN, 90));
var RED_FILL = String(color.new(RED, 90));
var BAND_FILL = String(color.new("#9915FF", 90));
var plotConfig = [
  { id: "plot0", title: "RSI", color: "#8E1599", lineWidth: 1 },
  { id: "plot1", title: "T3", color: BLACK, lineWidth: 2 },
  { id: "plot2", title: "PMax", color: RED, lineWidth: 2 },
  // plot(rsi, title = "", style = plot.style_circles, linewidth = 0, display = display.none): the edge of the fills
  { id: "plot3", title: "RSI (fill edge)", color: "transparent", lineWidth: 1, style: "circles", display: "none" }
];
var hlineConfig = [
  { id: "hline_upper", price: 70, title: "Upper Band", color: "#C0C0C0", linestyle: "dashed" },
  { id: "hline_lower", price: 30, title: "Lower Band", color: "#C0C0C0", linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_bands", plot1: "hline_upper", plot2: "hline_lower", color: BAND_FILL, title: "Background" },
  { id: "fill_up", plot1: "plot3", plot2: "plot2", color: GREEN_FILL, title: "UpTrend Highligter" },
  { id: "fill_down", plot1: "plot3", plot2: "plot2", color: RED_FILL, title: "DownTrend Highligter" }
];
var metadata = {
  title: "PMax on Rsi w T3",
  shortTitle: "PmR3",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var max3 = (a, b, c) => isNaN(a) || isNaN(b) || isNaN(c) ? NaN : Math.max(a, b, c);
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { multiplier, length, t3a1, periods, rsiLength } = cfg;
  const src = barSource(cfg.src);
  const rsiOf = (rs) => eq(rs, -1) ? 0 : 100 - 100 / (1 + rs);
  const wwalpha = 1 / rsiLength;
  const c1 = -t3a1 * t3a1 * t3a1;
  const c2 = 3 * t3a1 * t3a1 + 3 * t3a1 * t3a1 * t3a1;
  const c3 = -6 * t3a1 * t3a1 - 3 * t3a1 - 3 * t3a1 * t3a1 * t3a1;
  const c4 = 1 + 3 * t3a1 + t3a1 * t3a1 * t3a1 + 3 * t3a1 * t3a1;
  const plotValue = (v) => Number.isFinite(v) ? v : NaN;
  return {
    fullRunReason: () => isBarSource(cfg.src) ? null : "source of another study",
    init() {
      const s = {
        avgUp: new WindowSma(rsiLength),
        avgDown: new WindowSma(rsiLength),
        atr: new WindowSma(periods),
        ema: Array.from({ length: 6 }, () => taStep.ema(length)),
        buy: taStep.crossover(),
        sell: taStep.crossunder(),
        srcOver: taStep.crossover(),
        srcUnder: taStep.crossunder(),
        plot0: [],
        plot1: [],
        plot2: [],
        plot3: [],
        upFill: [],
        downFill: [],
        markers: [],
        flags: alertConditions.map(() => []),
        times: alertConditions.map(() => []),
        steps: [],
        vars: {
          prevClose: NaN,
          avUp: 0,
          avDown: 0,
          prevRsi: NaN,
          longStopBefore: NaN,
          shortStopBefore: NaN,
          dirBefore: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.avgUp, s.avgDown, s.atr, ...s.ema, s.buy, s.sell, s.srcOver, s.srcUnder];
      s.lists = [s.markers, ...s.times];
      s.series = [s.plot0, s.plot1, s.plot2, s.plot3, s.upFill, s.downFill, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const c = b.close;
      const cl1 = v.prevClose;
      v.prevClose = c;
      const up = ge(c, cl1) ? c - cl1 : 0;
      const down = lt(c, cl1) ? cl1 - c : 0;
      const avgUp = s.avgUp.step(up);
      const avgDown = s.avgDown.step(down);
      v.avUp = wwalpha * up + (1 - wwalpha) * v.avUp;
      v.avDown = wwalpha * down + (1 - wwalpha) * v.avDown;
      const rsi = rsiOf(v.avUp / v.avDown);
      const k1 = gt(b.high, cl1) ? b.high - cl1 : 0;
      const k2 = lt(b.high, cl1) ? cl1 - b.high : 0;
      const k3 = gt(b.low, cl1) ? b.low - cl1 : 0;
      const k4 = lt(b.low, cl1) ? cl1 - b.low : 0;
      const avgUpH = (avgUp * (rsiLength - 1) + k1) / rsiLength;
      const avgDownH = (avgDown * (rsiLength - 1) + k2) / rsiLength;
      const avgUpL = (avgUp * (rsiLength - 1) + k3) / rsiLength;
      const avgDownL = (avgDown * (rsiLength - 1) + k4) / rsiLength;
      const rsih = rsiOf(avgUpH / avgDownH);
      const rsil = rsiOf(avgUpL / avgDownL);
      const rsi1 = v.prevRsi;
      v.prevRsi = rsi;
      const tr = max3(rsih - rsil, Math.abs(rsih - rsi1), Math.abs(rsil - rsi1));
      const atr = s.atr.step(tr);
      const e1 = s.ema[0].step(rsi);
      const e2 = s.ema[1].step(e1);
      const e3 = s.ema[2].step(e2);
      const e4 = s.ema[3].step(e3);
      const e5 = s.ema[4].step(e4);
      const e6 = s.ema[5].step(e5);
      const m = c1 * e6 + c2 * e5 + c3 * e4 + c4 * e3;
      let longStop = m - multiplier * atr;
      const longStopPrev = Number.isFinite(v.longStopBefore) ? v.longStopBefore : longStop;
      longStop = gt(m, longStopPrev) ? Math.max(longStop, longStopPrev) : longStop;
      let shortStop = m + multiplier * atr;
      const shortStopPrev = Number.isFinite(v.shortStopBefore) ? v.shortStopBefore : shortStop;
      shortStop = lt(m, shortStopPrev) ? Math.min(shortStop, shortStopPrev) : shortStop;
      let dir = isNaN(v.dirBefore) ? 1 : v.dirBefore;
      dir = dir === -1 && gt(m, shortStopPrev) ? 1 : dir === 1 && lt(m, longStopPrev) ? -1 : dir;
      const pmax = dir === 1 ? longStop : shortStop;
      v.longStopBefore = longStop;
      v.shortStopBefore = shortStop;
      v.dirBefore = dir;
      const buy = s.buy.step(m, pmax);
      const sell = s.sell.step(m, pmax);
      const sv = src(b);
      const srcOver = s.srcOver.step(sv, pmax);
      const srcUnder = s.srcUnder.step(sv, pmax);
      const time = b.time;
      s.plot0[i] = { time, value: cfg.showRsi ? plotValue(rsi) : NaN };
      s.plot1[i] = { time, value: cfg.showSupport ? plotValue(m) : NaN };
      s.plot2[i] = { time, value: plotValue(pmax) };
      s.plot3[i] = { time, value: plotValue(rsi) };
      s.upFill[i] = cfg.highlighting && gt(m, pmax) ? GREEN_FILL : "transparent";
      s.downFill[i] = cfg.highlighting && lt(m, pmax) ? RED_FILL : "transparent";
      if (cfg.showSignals && buy && Number.isFinite(pmax)) {
        s.markers.push({
          time,
          position: "atPriceBottom",
          price: pmax * 0.995,
          shape: "labelUp",
          color: GREEN,
          text: "Buy",
          textColor: WHITE,
          size: "tiny"
        });
      }
      if (cfg.showSignals && sell && Number.isFinite(pmax)) {
        s.markers.push({
          time,
          position: "atPriceTop",
          price: pmax * 1.005,
          shape: "labelDown",
          color: RED,
          text: "Sell",
          textColor: WHITE,
          size: "tiny"
        });
      }
      const flags = [buy || sell, buy, sell, srcOver || srcUnder, srcOver, srcUnder];
      for (let k = 0; k < flags.length; k++) {
        s.flags[k][i] = flags[k];
        if (flags[k])
          s.times[k].push(time);
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice(), plot2: s.plot2.slice(), plot3: s.plot3.slice() },
        hlines: [
          { value: 70, options: { title: "Upper Band", color: "#C0C0C0", linestyle: "dashed" } },
          { value: 30, options: { title: "Lower Band", color: "#C0C0C0", linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_upper", plot2: "hline_lower", options: { title: "Background", color: BAND_FILL } },
          { plot1: "plot3", plot2: "plot2", options: { title: "UpTrend Highligter" }, colors: s.upFill.slice() },
          { plot1: "plot3", plot2: "plot2", options: { title: "DownTrend Highligter" }, colors: s.downFill.slice() }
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
  { id: "alert0", title: "Cross Alert", message: "PMax - Moving Avg Crossing!" },
  { id: "alert1", title: "Crossover Alarm", message: "Moving Avg BUY SIGNAL!" },
  { id: "alert2", title: "Crossunder Alarm", message: "Moving Avg SELL SIGNAL!" },
  { id: "alert3", title: "Price Cross Alert", message: "PMax - Price Crossing!" },
  { id: "alert4", title: "Price Crossover Alarm", message: "PRICE OVER PMax - BUY SIGNAL!" },
  { id: "alert5", title: "Price Crossunder Alarm", message: "PRICE UNDER PMax - SELL SIGNAL!" }
];
var PmaxOnRsiWithTillsonT3 = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig, hlineConfig, fillConfig, alertConditions };
export {
  PmaxOnRsiWithTillsonT3,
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

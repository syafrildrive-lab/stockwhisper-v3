import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/superbands.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  bullSmoothing: 18,
  bullAtrPeriod: 12,
  bullMultiplier: 1,
  bullUpColor: "#26A69A",
  bullDownColor: "#B2DFDB",
  bullStartAlpha: 86,
  bullEndAlpha: 98,
  bearSmoothing: 18,
  bearAtrPeriod: 12,
  bearMultiplier: 1,
  bearDownColor: "#FF5252",
  bearUpColor: "#FFCDD2",
  bearStartAlpha: 86,
  bearEndAlpha: 98
};
var BULL = "Bullish Settings";
var BEAR = "Bearish Settings";
var inputConfig = [
  {
    id: "bullSmoothing",
    type: "float",
    title: "Smoothing",
    defval: 18,
    min: 1,
    step: 0.125,
    group: BULL,
    tooltip: "Trail smoothing period for the bullish leg.\nHigher values smooth more but react slower."
  },
  {
    id: "bullAtrPeriod",
    type: "float",
    title: "ATR Period",
    defval: 12,
    min: 1,
    step: 0.125,
    group: BULL,
    tooltip: "ATR length used to compute the bullish trail offset."
  },
  {
    id: "bullMultiplier",
    type: "float",
    title: "Multiplier",
    defval: 1,
    min: 0,
    step: 0.125,
    group: BULL,
    tooltip: "Multiplier applied to ATR to size the bullish trail.\nLarger = wider distance from price."
  },
  {
    id: "bullUpColor",
    type: "color",
    title: "Color",
    defval: "#26A69A",
    inline: "bull_color_inline",
    group: BULL,
    tooltip: "Primary color for bullish up-trend visual."
  },
  { id: "bullDownColor", type: "color", title: "", defval: "#B2DFDB", inline: "bull_color_inline", group: BULL },
  { id: "bullStartAlpha", type: "int", title: "BG Alpha", defval: 86, min: 0, max: 100, inline: "bull_bg_inline", group: BULL },
  { id: "bullEndAlpha", type: "int", title: "", defval: 98, min: 0, max: 100, inline: "bull_bg_inline", group: BULL },
  {
    id: "bearSmoothing",
    type: "float",
    title: "Smoothing",
    defval: 18,
    min: 1,
    step: 0.125,
    group: BEAR,
    tooltip: "Trail smoothing period for the bearish leg.\nHigher values smooth more but react slower."
  },
  {
    id: "bearAtrPeriod",
    type: "float",
    title: "ATR Period",
    defval: 12,
    min: 1,
    step: 0.125,
    group: BEAR,
    tooltip: "ATR length used to compute the bearish trail offset."
  },
  {
    id: "bearMultiplier",
    type: "float",
    title: "Multiplier",
    defval: 1,
    min: 0,
    step: 0.125,
    group: BEAR,
    tooltip: "Multiplier applied to ATR to size the bearish trail.\nLarger = wider distance from price."
  },
  {
    id: "bearDownColor",
    type: "color",
    title: "Color",
    defval: "#FF5252",
    inline: "bear_color_inline",
    group: BEAR,
    tooltip: "Primary color for bearish down-trend visual."
  },
  { id: "bearUpColor", type: "color", title: "", defval: "#FFCDD2", inline: "bear_color_inline", group: BEAR },
  { id: "bearStartAlpha", type: "int", title: "BG Alpha", defval: 86, min: 0, max: 100, inline: "bear_bg_inline", group: BEAR },
  { id: "bearEndAlpha", type: "int", title: "", defval: 98, min: 0, max: 100, inline: "bear_bg_inline", group: BEAR }
];
var plotConfig = [
  { id: "plot0", title: "Center", color: "#26A69A", lineWidth: 1 },
  { id: "plot1", title: "Up Trend", color: String(color.new("#26A69A", 80)), lineWidth: 4, style: "linebr" },
  { id: "plot2", title: "Down Trend", color: String(color.new("#FF5252", 80)), lineWidth: 4, style: "linebr" },
  { id: "plot3", title: "Up Trend", color: String(color.new("#26A69A", 60)), lineWidth: 2, style: "linebr" },
  { id: "plot4", title: "Down Trend", color: String(color.new("#FF5252", 60)), lineWidth: 2, style: "linebr" },
  { id: "plot5", title: "Up Trend", color: String(color.new("#26A69A", 5)), lineWidth: 1, style: "linebr" },
  { id: "plot6", title: "Down Trend", color: String(color.new("#FF5252", 5)), lineWidth: 1, style: "linebr" },
  { id: "plot7", title: "High", color: "#0000001a", lineWidth: 1, style: "linebr", display: "pane" },
  { id: "plot8", title: "Low", color: "#0000001a", lineWidth: 1, style: "linebr", display: "pane" }
];
var metadata = {
  title: "SuperBands",
  shortTitle: "SuperBands",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var gradient = (v, lo, hi, cLo, cHi) => isNaN(v) ? null : color.from_gradient(v, lo, hi, cLo, cHi);
var withTransp = (c, t) => String(color.new(c ?? "#000000", t));
var Leg = class _Leg {
  constructor(direction, atrPeriod, multiplier, smoothing, colorLo, colorHi) {
    this.direction = direction;
    this.atrPeriod = atrPeriod;
    this.multiplier = multiplier;
    this.smoothing = smoothing;
    this.colorLo = colorLo;
    this.colorHi = colorHi;
  }
  // var SuperTrend trend = SuperTrend.new()
  stDirection = "nan";
  stLastDirection = "nan";
  current = NaN;
  last = NaN;
  active = false;
  trendAtr = 0;
  // var float trend_atr = 0
  rma = NaN;
  /** The trail price and colour of the last bar calculated */
  price = NaN;
  col = null;
  clone() {
    return Object.assign(new _Leg(this.direction, this.atrPeriod, this.multiplier, this.smoothing, this.colorLo, this.colorHi), this);
  }
  step(bars, i) {
    const { direction, atrPeriod, multiplier, smoothing, colorLo, colorHi } = this;
    const alphaT = 2 / (smoothing * 2 + 1);
    const betaT = 1 - alphaT;
    const rmaBeta = 1 / atrPeriod;
    const rmaAlpha = 1 - rmaBeta;
    const gradMin = direction === "up" ? 0 : -65;
    const gradMax = direction === "up" ? 65 : 0;
    const stAlpha = 2 / (1 + smoothing);
    const stBeta = 1 - stAlpha;
    const { high, low, open, close } = bars[i];
    const prevClose = i > 0 ? bars[i - 1].close : NaN;
    const tr = Math.max(
      high - low,
      Math.abs(high - (isNaN(prevClose) ? Math.max(open, close) : prevClose)),
      Math.abs(low - (isNaN(prevClose) ? Math.min(open, close) : prevClose))
    );
    if (i === 0)
      this.rma = isNaN(tr) ? 0 : tr;
    this.rma = tr * rmaBeta + this.rma * rmaAlpha;
    const legAtr = this.rma * multiplier;
    if (this.active && this.stDirection === direction) {
      const ref = isNaN(this.last) ? close : this.last;
      this.active = direction === "up" ? !lt(close, ref) : !gt(close, ref);
      if (!this.active) {
        this.stDirection = "nan";
        this.last = NaN;
        this.current = NaN;
      }
    }
    this.stLastDirection = this.stDirection;
    if (!this.active)
      this.stDirection = direction;
    if (this.stLastDirection !== this.stDirection && !this.active)
      this.active = true;
    const current = this.current;
    if (this.active) {
      let trend = this.stDirection === "up" ? Math.max(low - legAtr, isNaN(current) ? low - legAtr : current) : this.stDirection === "down" ? Math.min(high + legAtr, isNaN(current) ? high + legAtr : current) : NaN;
      trend = trend * stAlpha + (isNaN(current) ? trend : current) * stBeta;
      this.last = isNaN(current) ? trend : current;
      this.current = trend;
    }
    const delta = this.current - this.last;
    if (!isNaN(delta))
      this.trendAtr = Math.abs(delta) * alphaT + this.trendAtr * betaT;
    const d = isNaN(delta) ? 0 : delta;
    const angle = this.trendAtr === 0 ? NaN : Math.atan(d / this.trendAtr) * 180 / Math.PI * (10 / 9);
    this.col = gradient(angle, gradMin, gradMax, colorLo, colorHi);
    this.price = this.current;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const shadow = "#0000001a";
  return {
    init() {
      const s = {
        center: [],
        plots: Array.from({ length: 9 }, () => []),
        upTop: [],
        upBottom: [],
        upTopColor: [],
        upBottomColor: [],
        downTop: [],
        downBottom: [],
        downTopColor: [],
        downBottomColor: [],
        steps: [],
        vars: {
          up: new Leg("up", cfg.bullAtrPeriod, cfg.bullMultiplier, cfg.bullSmoothing, cfg.bullDownColor, cfg.bullUpColor),
          down: new Leg("down", cfg.bearAtrPeriod, cfg.bearMultiplier, cfg.bearSmoothing, cfg.bearDownColor, cfg.bearUpColor)
        },
        lists: [],
        series: []
      };
      s.series = [
        s.center,
        ...s.plots,
        s.upTop,
        s.upBottom,
        s.upTopColor,
        s.upBottomColor,
        s.downTop,
        s.downBottom,
        s.downTopColor,
        s.downBottomColor
      ];
      return s;
    },
    copyVars: (v) => ({ up: v.up.clone(), down: v.down.clone() }),
    bar(s, i, bars) {
      const { up, down } = s.vars;
      up.step(bars, i);
      down.step(bars, i);
      const b = bars[i];
      const time = b.time;
      const center = (up.price + down.price) / 2;
      s.center[i] = center;
      const prev = i > 0 && !isNaN(s.center[i - 1]) ? s.center[i - 1] : center;
      const centerDelta = center - prev;
      const centerColor = gt(centerDelta, 0) ? up.col : lt(centerDelta, 0) ? down.col : gradient(0.5, 0, 1, down.col, up.col);
      const hl2 = (b.high + b.low) / 2;
      const p = s.plots;
      p[0][i] = { time, value: center, color: centerColor ?? "transparent" };
      p[1][i] = { time, value: up.price, color: withTransp(up.col, 80) };
      p[2][i] = { time, value: down.price, color: withTransp(down.col, 80) };
      p[3][i] = { time, value: up.price, color: withTransp(up.col, 60) };
      p[4][i] = { time, value: down.price, color: withTransp(down.col, 60) };
      p[5][i] = { time, value: up.price, color: withTransp(up.col, 5) };
      p[6][i] = { time, value: down.price, color: withTransp(down.col, 5) };
      p[7][i] = { time, value: isNaN(down.price) ? NaN : hl2, color: shadow };
      p[8][i] = { time, value: isNaN(up.price) ? NaN : hl2, color: shadow };
      s.upTop[i] = b.high;
      s.upBottom[i] = up.price;
      s.upTopColor[i] = withTransp(cfg.bullUpColor, cfg.bullEndAlpha);
      s.upBottomColor[i] = withTransp(up.col, cfg.bullStartAlpha);
      s.downTop[i] = down.price;
      s.downBottom[i] = b.low;
      s.downTopColor[i] = withTransp(down.col, cfg.bearStartAlpha);
      s.downBottomColor[i] = withTransp(cfg.bearDownColor, cfg.bearEndAlpha);
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice(),
          plot7: p[7].slice(),
          plot8: p[8].slice()
        },
        fills: [
          {
            plot1: "plot5",
            plot2: "plot8",
            gradient: {
              topValue: s.upTop.slice(),
              bottomValue: s.upBottom.slice(),
              topColor: s.upTopColor.slice(),
              bottomColor: s.upBottomColor.slice()
            }
          },
          {
            plot1: "plot6",
            plot2: "plot7",
            gradient: {
              topValue: s.downTop.slice(),
              bottomValue: s.downBottom.slice(),
              topColor: s.downTopColor.slice(),
              bottomColor: s.downBottomColor.slice()
            }
          }
        ]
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
var SuperBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SuperBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

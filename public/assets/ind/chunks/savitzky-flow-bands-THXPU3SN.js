import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowSma,
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/savitzky-flow-bands.ts
import { color } from "oakscriptjs";
var defaultInputs = {
  length: 15,
  colorUp: "#31ca45",
  colorDn: "#FF7112",
  candles: true
};
var inputConfig = [
  { id: "length", type: "int", title: "Length", defval: 15 },
  { id: "colorUp", type: "color", title: "Up", defval: "#31ca45" },
  { id: "colorDn", type: "color", title: "Down", defval: "#FF7112" },
  { id: "candles", type: "bool", title: "CandleStick Color", defval: true }
];
var plotConfig = [
  { id: "plot0", title: "Filter", color: "#31ca45", lineWidth: 1, style: "circles" },
  { id: "plot1", title: "Trend Band", color: "#31ca45", lineWidth: 1, style: "linebr" },
  { id: "plot2", title: "Trend Extinguishing", color: "#31ca45", lineWidth: 4, style: "linebr" }
];
var metadata = {
  title: "Savitzky Flow Bands [ChartPrime]",
  shortTitle: "Savitzky Flow Bands",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function coefficients() {
  const c = new Array(16).fill(NaN);
  for (let i = -4; i <= 4; i++) {
    c[i + 4] = i;
    if (i === 4) {
      for (let j = 5; j >= -4; j--) {
        for (let g = 8; g <= 15; g++)
          c[g] = j;
      }
    }
  }
  return c;
}
function study(inputs) {
  const { length, colorUp, colorDn, candles } = { ...defaultInputs, ...inputs };
  const coef = coefficients();
  const normFactor = coef.reduce((s, v) => s + v, 0);
  const last = length - 1;
  const upFaded = String(color.new(colorUp, 70));
  return {
    init() {
      if (length < 2) {
        throw new Error("Invalid value of the 'length' argument (0) in the 'sum' function. It must be > 0.");
      }
      const s = {
        poly: new WindowSum(last),
        dist: new WindowSma(100),
        close: [],
        basis: [],
        lBand: [],
        hBand: [],
        direction: [],
        plots: [[], [], []],
        barColors: [],
        candleData: [],
        changeBars: [],
        changeBands: [],
        steps: [],
        vars: { dir: NaN, cnt: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.poly, s.dist];
      s.lists = [s.changeBars, s.changeBands];
      s.series = [s.close, s.basis, s.lBand, s.hBand, s.direction, ...s.plots];
      if (candles)
        s.series.push(s.barColors, s.candleData);
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const v = s.vars;
      const close = s.close;
      close[i] = b.close;
      let sum = 0;
      for (let k = 0; k < coef.length; k++)
        sum += coef[k] * (i - k >= 0 ? close[i - k] : NaN);
      const basis = s.poly.step(sum / normFactor) / last;
      s.basis[i] = basis;
      const distance = s.dist.step(b.high - b.low) * 2;
      let l = basis - distance;
      let h = basis + distance;
      const prevL = i > 0 && !isNaN(s.lBand[i - 1]) ? s.lBand[i - 1] : 0;
      const prevU = i > 0 && !isNaN(s.hBand[i - 1]) ? s.hBand[i - 1] : 0;
      const prevClose = i > 0 ? close[i - 1] : NaN;
      l = gt(l, prevL) || lt(prevClose, prevL) ? l : prevL;
      h = lt(h, prevU) || gt(prevClose, prevU) ? h : prevU;
      s.lBand[i] = l;
      s.hBand[i] = h;
      if (gt(b.close, h))
        v.dir = 1;
      if (lt(b.close, l))
        v.dir = 0;
      const dir = v.dir;
      s.direction[i] = dir;
      const prevDir = i > 0 ? s.direction[i - 1] : NaN;
      const change = !isNaN(dir) && !isNaN(prevDir) && dir !== prevDir;
      if (!isNaN(dir))
        v.cnt += 1;
      if (change)
        v.cnt = 0;
      const count = v.cnt;
      const up = dir > 0;
      const tColor = i >= 2 && gt(basis, s.basis[i - 2]) ? colorUp : colorDn;
      s.plots[0][i] = { time: t, value: basis, color: tColor };
      const tBand = up ? l : h;
      if (change && !isNaN(tBand)) {
        s.changeBars.push(i);
        s.changeBands.push(tBand);
      }
      const band = change ? NaN : tBand;
      s.plots[1][i] = { time: t, value: band, color: colorUp };
      s.plots[2][i] = { time: t, value: band, color: String(color.from_gradient(count, 10, 100, colorUp, "#00000000")) };
      const candleColor = up ? colorUp : colorDn;
      if (candles) {
        s.barColors[i] = { time: t, color: candleColor };
        s.candleData[i] = {
          time: t,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          color: candleColor,
          wickColor: candleColor,
          borderColor: candleColor,
          forceOverlay: true
        };
      }
    },
    result(s, bars) {
      const n = bars.length;
      const cb = s.changeBars;
      const interval = cb.length > 0 && cb[cb.length - 1] + 1 >= n ? barInterval(bars) : void 0;
      const markers = [];
      for (let k = 0; k < cb.length; k++) {
        const mt = barTime(bars, cb[k] + 1, interval);
        const price = s.changeBands[k];
        markers.push({ time: mt, position: "atPriceMiddle", price, shape: "diamond", color: colorUp, size: "tiny", id: "shape0" });
        markers.push({ time: mt, position: "atPriceMiddle", price, shape: "diamond", color: upFaded, size: "small", id: "shape1" });
      }
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice() },
        markers,
        barColors: s.barColors.slice(),
        plotCandles: candles ? { candle0: s.candleData.slice() } : {}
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
var SavitzkyFlowBands = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  SavitzkyFlowBands,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

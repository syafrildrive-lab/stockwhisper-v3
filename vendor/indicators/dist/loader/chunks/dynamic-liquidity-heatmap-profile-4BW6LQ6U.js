import {
  backgroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/dynamic-liquidity-heatmap-profile.ts
import {
  taStep,
  str,
  color,
  array,
  barInterval,
  barTime
} from "oakscriptjs";
var defaultInputs = {
  lookBack: 300,
  displayProfile: true,
  bins: 50,
  sellColor: "#2962FF",
  buyColor: "#00E676",
  poc: true,
  maxColor: "#FF9800"
};
var inputConfig = [
  { id: "lookBack", type: "int", title: "Calculated Bars", defval: 300 },
  { id: "displayProfile", type: "bool", title: "Profile", defval: true, group: "Profile" },
  { id: "bins", type: "int", title: "Resolution", defval: 50, group: "Profile" },
  { id: "sellColor", type: "color", title: "Sell Liquidity", defval: "#2962FF" },
  { id: "buyColor", type: "color", title: "Buy  Liquidity", defval: "#00E676" },
  { id: "poc", type: "bool", title: "", defval: true, inline: "maxp" },
  { id: "maxColor", type: "color", title: "Max Point Liquidity", defval: "#FF9800", inline: "maxp" }
];
var plotConfig = [];
var metadata = {
  title: "Dynamic Liquidity HeatMap Profile [BigBeluga]",
  shortTitle: "Dynamic Liquidity HeatMap Profile [BigBeluga]",
  overlay: true
};
var RESOLUTION = 100;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var NA_COLOR = null;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const lookBack = cfg.lookBack;
  const bins = cfg.bins;
  return {
    init() {
      const hiStep = taStep.highest();
      const loStep = taStep.lowest();
      const sumStep = taStep.sum();
      const atrStep = taStep.atr(5);
      const offStep = taStep.highest();
      const s = {
        hiStep,
        loStep,
        sumStep,
        atrStep,
        offStep,
        h: [],
        l: [],
        vol: [],
        dist: [],
        offset: [],
        steps: [hiStep, loStep, sumStep, atrStep, offStep],
        vars: {},
        lists: [],
        series: []
      };
      s.series = [s.h, s.l, s.vol, s.dist, s.offset];
      return s;
    },
    bar(s, t, bars) {
      if (lookBack < 1)
        throw new Error("Calculated Bars must be at least 1.");
      if (bins < 1)
        throw new Error("Resolution must be at least 1.");
      const b = bars[t];
      s.h[t] = s.hiStep.step(b.high, 2);
      s.l[t] = s.loStep.step(b.low, 2);
      const vol = s.sumStep.step(b.volume ?? NaN, 10);
      s.vol[t] = vol;
      const atr = s.atrStep.step(b.high, b.low, b.close) / 50;
      let m = NaN;
      for (let i = Math.max(0, t - lookBack + 1); i <= t; i++) {
        const v = s.vol[i];
        if (!Number.isNaN(v) && (Number.isNaN(m) || v > m))
          m = v;
      }
      const nVol = vol / m * 100;
      const dist = atr * nVol;
      s.dist[t] = dist;
      s.offset[t] = s.offStep.step(dist, lookBack);
    },
    result(s, bars, chart) {
      const n = bars.length;
      const result = {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        lines: [],
        boxes: []
      };
      if (n === 0)
        return result;
      const high = bars.map((b) => b.high);
      const low = bars.map((b) => b.low);
      const close = bars[n - 1].close;
      const { h, l, vol, dist, offset } = s;
      const rangeOf = (t) => {
        let top2 = NaN;
        let bot2 = NaN;
        for (let i = Math.max(0, t - lookBack + 1); i <= t; i++) {
          const a = high[i] + offset[i];
          const b = low[i] - offset[i];
          for (const v of [a, b]) {
            if (Number.isNaN(v))
              continue;
            if (Number.isNaN(top2) || v > top2)
              top2 = v;
            if (Number.isNaN(bot2) || v < bot2)
              bot2 = v;
          }
        }
        return { top: top2, bot: bot2 };
      };
      const levels = [];
      for (let t = Math.max(0, n - lookBack); t < n; t++) {
        const { top: top2, bot: bot2 } = rangeOf(t);
        const step2 = (top2 - bot2) / RESOLUTION;
        const level1 = high[t] + dist[t];
        const level2 = low[t] - dist[t];
        if (eq(h[t], high[t])) {
          for (let i = 0; i < RESOLUTION; i++) {
            const mid = bot2 + step2 * i + step2 / 2;
            if (le(Math.abs(level1 - mid), step2))
              levels.push({ value: mid, vol: vol[t], isLower: false });
          }
        }
        if (eq(l[t], low[t])) {
          for (let i = 0; i < RESOLUTION; i++) {
            const mid = bot2 + step2 * i + step2 / 2;
            if (le(Math.abs(level2 - mid), step2))
              levels.push({ value: mid - dist[t], vol: vol[t], isLower: true });
          }
        }
        for (let k = 0; k < levels.length; k++) {
          const p = levels[k];
          let removed = false;
          if (p.isLower && lt(low[t], p.value)) {
            levels.splice(k, 1);
            removed = true;
          }
          if (!p.isLower && gt(high[t], p.value)) {
            if (!removed)
              levels.splice(k, 1);
          }
        }
      }
      const last = n - 1;
      if (levels.length === 0)
        return result;
      const { top, bot } = rangeOf(last);
      const step = (top - bot) / bins;
      const volumeBins = new Array(bins).fill(0);
      for (const lvl of levels) {
        for (let j = 0; j < bins; j++) {
          const mid = bot + step * j + step / 2;
          if (lt(Math.abs(lvl.value - mid), step))
            volumeBins[j] += lvl.vol;
        }
      }
      const binMax = array.max(volumeBins);
      const binMin = array.min(volumeBins);
      const binAvg = array.avg(volumeBins);
      const chartBg = backgroundColorOf(chart);
      const interval = barInterval(bars);
      const X = (index) => barTime(bars, index, interval);
      const C = (c, t) => String(color.new(c, t));
      let start = 0;
      for (let j = 0; j < bins; j++) {
        const lower = bot + step * j;
        const upper = lower + step;
        const mid = lower + step / 2;
        const voll = volumeBins[j];
        const valueVol = voll / binMax * 50;
        const col = gt(close, mid) ? cfg.buyColor : cfg.sellColor;
        const mCol = String(color.from_gradient(voll, binMin, binMax, C(col, 80), C(col, 0)));
        const mCol1 = String(color.from_gradient(voll, binMin, binMax, C(col, 50), C(col, 0)));
        const isMax = eq(voll, binMax);
        if (lt(close, upper) && gt(close, lower))
          continue;
        if (cfg.displayProfile && ne(valueVol, 0)) {
          result.boxes.push({
            time1: X(last + 20),
            price1: upper,
            time2: X(last + 20 + Math.trunc(valueVol)),
            price2: lower,
            bgColor: isMax && cfg.poc ? cfg.maxColor : mCol,
            borderColor: chartBg,
            text: gt(voll, binAvg) ? str.tostring(voll, "volume") : "",
            textColor: "#FFFFFF",
            textHAlign: "left"
          });
          result.boxes.push({
            time1: X(last + 20),
            price1: upper,
            time2: X(last + 5),
            price2: lower,
            text: str.tostring(valueVol * 2, "percent"),
            bgColor: "transparent",
            borderColor: "transparent",
            textColor: isMax ? cfg.maxColor : mCol1
          });
        }
        const isLower = gt(close, mid);
        for (let i = 0; i < lookBack; i++) {
          const k = last - i;
          if (isLower ? k >= 0 && lt(low[k], mid) : k >= 0 && gt(high[k], mid)) {
            start = last - i;
            break;
          }
          if (i === lookBack - 1) {
            start = last - i;
            break;
          }
        }
        const lineColor = isMax && cfg.poc ? cfg.maxColor : String(color.from_gradient(valueVol, 0, 50, NA_COLOR, isLower ? C(cfg.buyColor, 30) : C(cfg.sellColor, 30)));
        result.lines.push({
          time1: X(start + 3),
          price1: mid,
          time2: X(last + 5),
          price2: mid,
          width: Math.trunc(valueVol / 5),
          color: lineColor
        });
      }
      return result;
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var DynamicLiquidityHeatmapProfile = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  createRun
};
export {
  DynamicLiquidityHeatmapProfile,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

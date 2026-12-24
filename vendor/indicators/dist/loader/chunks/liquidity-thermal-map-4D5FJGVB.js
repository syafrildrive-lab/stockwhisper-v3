import {
  foregroundColorOf
} from "./chunk-H55OUSQC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/liquidity-thermal-map.ts
import { taStep, color, str, barTime } from "oakscriptjs";
var defaultInputs = {
  profileType: "Balanced Profile",
  sensitivityMode: "Balanced",
  pocCol1: "#BD2B2B",
  pocCol2: "#29B453",
  removeCol: true
};
var inputConfig = [
  {
    id: "profileType",
    type: "string",
    title: "Profile Depth",
    defval: "Balanced Profile",
    options: ["Shallow Profile", "Balanced Profile", "Deep Profile"],
    tooltip: "Controls how much historical data is used to build the liquidity profile.\n\nShallow Profile  \u2192 Short-term structure\nBalanced Profile \u2192 Medium-term structure\nDeep Profile     \u2192 Broad structural distribution"
  },
  {
    id: "sensitivityMode",
    type: "string",
    title: "Thermal Sensitivity",
    defval: "Balanced",
    options: ["High Contrast", "Balanced", "Smooth"],
    tooltip: "Controls heatmap intensity.\n\nHigh Contrast \u2192 Strong color separation\nBalanced      \u2192 Default behavior\nSmooth        \u2192 Softer gradient blending"
  },
  {
    id: "pocCol1",
    type: "color",
    title: "Upper Liquidity Color",
    defval: "#BD2B2B",
    tooltip: "Color used for liquidity located above current price.\nTypically represents overhead resistance zones."
  },
  {
    id: "pocCol2",
    type: "color",
    title: "Lower Liquidity Color",
    defval: "#29B453",
    tooltip: "Color used for liquidity located below current price.\nTypically represents structural support zones."
  },
  {
    id: "removeCol",
    type: "bool",
    title: "Hide Active Candle Color",
    defval: true,
    tooltip: "Removes heatmap coloring around the active candle\nto improve real-time price visibility."
  }
];
var BINS = 31;
var COLOR_NA = "#44444400";
var CALC_BARS = 1500;
var plotConfig = [
  ...Array.from({ length: BINS }, (_, k) => ({ id: `plot${k}`, title: `Level ${k}`, color: COLOR_NA, lineWidth: 1 })),
  { id: "plot31", title: "Highest", color: COLOR_NA, lineWidth: 1 }
];
var metadata = {
  title: "Liquidity Thermal Map [BigBeluga]",
  shortTitle: "Liquidity Thermal Map [BigBeluga]",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { pocCol1, pocCol2, removeCol } = cfg;
  const period = cfg.profileType === "Shallow Profile" ? 100 : cfg.profileType === "Balanced Profile" ? 300 : 600;
  const min = cfg.sensitivityMode === "High Contrast" ? 0.5 : cfg.sensitivityMode === "Balanced" ? 0.25 : 0;
  let start = 0;
  const inBand = (x, loww, upp) => ge(x, loww) && le(x, upp);
  const gradient = (lv, b, number) => {
    const { open, high, low, close } = b;
    const hl2 = (high + low) / 2;
    const hlc3 = (high + low + close) / 3;
    const val = lv.volBins[number] / lv.binMax;
    const loww = lv.levels[number];
    const upp = lv.levels[number + 1 > 29 ? 29 : number + 1];
    let pocCol = le(close, loww) ? pocCol1 : pocCol2;
    if (removeCol && (inBand(open, loww, upp) || inBand(close, loww, upp) || inBand(hl2, loww, upp) || inBand(hlc3, loww, upp))) {
      pocCol = COLOR_NA;
    }
    const col = eq(lv.volBins[number], lv.binMax) ? color.new(pocCol, 20) : color.from_gradient(val, min, 1, COLOR_NA, color.new(pocCol, 50));
    return col === null || col === void 0 || Number.isNaN(col) ? "transparent" : String(col);
  };
  return {
    // the first calculated bar follows the bar count
    key: (bars) => String(Math.max(0, bars.length - CALC_BARS)),
    init(bars) {
      start = Math.max(0, bars.length - CALC_BARS);
      const s = {
        highest: taStep.highest(),
        lowest: taStep.lowest(),
        plots: Array.from({ length: BINS + 1 }, () => []),
        fillColors: Array.from({ length: BINS }, () => []),
        steps: [],
        vars: { last: null },
        lists: [],
        series: []
      };
      s.steps = [s.highest, s.lowest];
      s.series = [...s.plots, ...s.fillColors];
      return s;
    },
    bar(s, bi, bars) {
      const b = bars[bi];
      const time = b.time;
      if (bi < start) {
        for (const p of s.plots)
          p[bi] = { time, value: NaN };
        for (const f of s.fillColors)
          f[bi] = "transparent";
        return;
      }
      const H = s.highest.step(b.high, period) ?? NaN;
      const L = s.lowest.step(b.low, period) ?? NaN;
      const step = (H - L) / BINS;
      const levels = new Array(BINS).fill(NaN);
      const volBins = new Array(BINS).fill(0);
      for (let i = 0; i < BINS; i++) {
        const ll = L + step * i;
        const mid = ll + step / 2;
        levels[i] = ll;
        for (let k = 0; k <= period - 1; k++) {
          const c = bi - k >= start ? bars[bi - k].close : NaN;
          if (lt(Math.abs(c - mid), step))
            volBins[i] += bi - k >= start ? bars[bi - k].volume ?? NaN : NaN;
        }
      }
      const binValues = volBins.filter((v) => !Number.isNaN(v));
      const binMax = binValues.length > 0 ? Math.max(...binValues) : NaN;
      const lv = { H, L, step, levels, volBins, binMax };
      s.vars.last = lv;
      for (let i = 0; i < BINS; i++)
        s.plots[i][bi] = { time, value: levels[i] };
      s.plots[BINS][bi] = { time, value: H };
      for (let i = 0; i < BINS; i++)
        s.fillColors[i][bi] = gradient(lv, b, i);
    },
    result(s, bars, chart) {
      const n = bars.length;
      const lines = [];
      const boxes = [];
      const labels = [];
      const linefills = [];
      const lv = s.vars.last;
      if (n > 0 && lv) {
        const chartFg = foregroundColorOf(chart);
        const b = bars[n - 1];
        const { time, close } = b;
        const { H, L, step, levels, volBins, binMax } = lv;
        const barIndex = n - 1;
        const lastIdx = BINS - 1;
        let buyVol = 0;
        let sellVol = 0;
        let splitIdx = Math.trunc(Math.floor((close - L) / step));
        splitIdx = Math.max(0, Math.min(lastIdx, splitIdx));
        for (let i = 0; i <= lastIdx; i++) {
          const mid = L + step * i + step / 2;
          if (lt(mid, close))
            buyVol += volBins[i];
          else
            sellVol += volBins[i];
        }
        const totalVol = buyVol + sellVol;
        const buyPct = gt(totalVol, 0) ? buyVol / totalVol : 0;
        const sellPct = gt(totalVol, 0) ? sellVol / totalVol : 0;
        const imbalance = gt(sellVol, 0) ? buyVol - sellVol : NaN;
        const vol = (v) => str.tostring(v, "volume");
        const labelTime = barTime(bars, barIndex + 40);
        labels.push({
          time: labelTime,
          price: L + (close - L) / 2,
          text: `BUY LIQ
${vol(buyVol)}
${str.tostring(buyPct * 100, "#.0")}%`,
          style: "label_left",
          textColor: pocCol2,
          color: COLOR_NA,
          tooltip: `Liquidity Below Price

Total Volume Below Current Price:
${vol(buyVol)}

Represents accumulated volume Below Current Price`
        });
        labels.push({
          time: labelTime,
          price: close + (H - close) / 2,
          text: `SELL LIQ
${vol(sellVol)}
${str.tostring(sellPct * 100, "#.0")}%`,
          style: "label_left",
          textColor: pocCol1,
          color: COLOR_NA,
          tooltip: `Liquidity Above Price

Total Volume Above Current Price:
${vol(sellVol)}

Represents accumulated volume Above Current Price`
        });
        labels.push({
          time: labelTime,
          price: H + step,
          text: `Imbalance: ${vol(imbalance)}`,
          style: "label_left",
          textColor: chartFg,
          color: COLOR_NA,
          tooltip: `Liquidity Imbalance

Difference Between Below and Above Liquidity:
${vol(imbalance)}

Positive \u2192 More liquidity below price
Negative \u2192 More liquidity above price.`
        });
        for (let i = 0; i <= lastIdx; i++) {
          const ll = L + step * i;
          const hh = ll + step;
          const mid = ll + step / 2;
          const baseCol = gt(close, mid) ? pocCol2 : pocCol1;
          const dist = Math.abs(i - splitIdx);
          const maxDist = Math.max(splitIdx, lastIdx - splitIdx);
          const fade = maxDist > 0 ? dist / maxDist : 0;
          const alpha = Math.trunc(10 + fade * 85);
          const isMax = eq(volBins[i], binMax);
          if (Number.isNaN(hh) || Number.isNaN(ll))
            continue;
          boxes.push({
            time1: barTime(bars, barIndex + (isMax ? 10 : 25)),
            price1: hh,
            time2: barTime(bars, barIndex + 35),
            price2: ll,
            bgColor: isMax ? baseCol : String(color.new(baseCol, alpha)),
            borderColor: "transparent",
            textColor: "#FFFFFF",
            ...isMax ? { text: `>${vol(binMax)}<` } : {}
          });
        }
        for (let i = 0; i <= 29; i++) {
          const level1 = levels[i];
          const level2 = levels[i + 1];
          if (Number.isNaN(level1) || Number.isNaN(level2))
            continue;
          const l1 = { time1: time, price1: level1, time2: barTime(bars, barIndex + 10), price2: level1, color: COLOR_NA };
          const l2 = { time1: time, price1: level2, time2: barTime(bars, barIndex + 10), price2: level2, color: COLOR_NA };
          lines.push(l1, l2);
          linefills.push({ line1: l1, line2: l2, color: gradient(lv, b, i) });
        }
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: Object.fromEntries(s.plots.map((p, k) => [`plot${k}`, p.slice()])),
        fills: s.fillColors.map((colors, k) => ({ plot1: `plot${k}`, plot2: `plot${k + 1}`, colors: colors.slice() })),
        lines,
        boxes,
        labels,
        linefills
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var LiquidityThermalMap = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  LiquidityThermalMap,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

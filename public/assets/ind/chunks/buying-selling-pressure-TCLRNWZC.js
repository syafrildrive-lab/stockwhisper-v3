import {
  WindowExtreme,
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/buying-selling-pressure.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  typeMA: "HMA",
  ln: 14,
  bg: true,
  typeCM: "Pressure",
  trsw: false,
  brsw: false,
  awsw: false,
  wksw: false,
  twsw: false
};
var inputConfig = [
  {
    id: "typeMA",
    type: "string",
    title: "Averaging Type",
    defval: "HMA",
    options: ["Gaussian 10 Polar", "Linear Regression", "HMA", "RMA", "EMA", "WMA", "SMA"]
  },
  { id: "ln", type: "int", title: "Period", defval: 14, min: 1 },
  { id: "bg", type: "bool", title: "Color Bars", defval: true },
  { id: "typeCM", type: "string", title: "Range Type", defval: "Pressure", options: ["Pressure", "Net Move"] },
  { id: "trsw", type: "bool", title: "Average True Range", defval: false },
  { id: "brsw", type: "bool", title: "Average Body Range", defval: false },
  { id: "awsw", type: "bool", title: "Average Wick Range", defval: false },
  { id: "wksw", type: "bool", title: "Higher & Lower Wicks Range", defval: false },
  { id: "twsw", type: "bool", title: "Total Wicks Range", defval: false }
];
var BP_GROW = String(color.rgb(0, 206, 0));
var BP_FALL = String(color.rgb(155, 0, 255));
var SP_GROW = String(color.rgb(255, 0, 0));
var SP_FALL = String(color.rgb(245, 127, 33));
var plotConfig = [
  { id: "plot0", title: "ATR", color: "#000000", lineWidth: 2 },
  { id: "plot1", title: "Average Body Range", color: "#000000", lineWidth: 1, style: "stepline" },
  { id: "plot2", title: "Awerage Wick", color: "#000000", lineWidth: 2 },
  { id: "plot3", title: "Higher Wick", color: "#2a2e39", lineWidth: 1, style: "circles" },
  { id: "plot4", title: "Lower Wick", color: "#2a2e39", lineWidth: 1, style: "cross" },
  { id: "plot5", title: "Total Wicks", color: "#787b86", lineWidth: 1, style: "stepline" },
  { id: "plot6", title: "Buying Pressure", color: BP_GROW, lineWidth: 2 },
  { id: "plot7", title: "Selling Pressure", color: SP_GROW, lineWidth: 2 }
];
var metadata = {
  title: "Buying & Selling Pressure [Candle Metrics]",
  shortTitle: "BSP",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var nz = (v) => isNaN(v) ? 0 : v;
var GausStep = class {
  filter = [];
  alpha;
  p;
  constructor(length) {
    const beta = (1 - Math.cos(2 * Math.PI / length)) / (Math.pow(2, 0.1) - 1);
    const alpha = -beta + Math.sqrt(Math.pow(beta, 2) + 2 * beta);
    this.alpha = alpha;
    this.p = Array.from({ length: 11 }, (_v, k) => Math.pow(1 - alpha, k));
  }
  step(i, source) {
    const { alpha, p, filter } = this;
    const f = (k) => nz(i - k >= 0 ? filter[i - k] : NaN);
    const v = Math.pow(alpha, 10) * source + 10 * (1 - alpha) * f(1) - 45 * p[2] * f(2) + 120 * p[3] * f(3) - 210 * p[4] * f(4) + 252 * p[5] * f(5) - 210 * p[6] * f(6) + 120 * p[7] * f(7) - 45 * p[8] * f(8) + 10 * p[9] * f(9) - p[10] * f(10);
    filter[i] = v;
    return (v + f(1)) / 2;
  }
  commit() {
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { typeMA, ln, typeCM } = cfg;
  const ma = (length) => {
    switch (typeMA) {
      case "Gaussian 10 Polar":
        return new GausStep(length);
      case "Linear Regression": {
        const m = taStep.linreg(length, 0);
        return { step: (_i, v) => m.step(v), commit: () => m.commit() };
      }
      case "SMA": {
        const m = new WindowSma(length);
        return { step: (_i, v) => m.step(v), commit: () => m.commit() };
      }
      case "EMA": {
        const m = taStep.ema(length);
        return { step: (_i, v) => m.step(v), commit: () => m.commit() };
      }
      case "HMA": {
        const m = taStep.hma(length);
        return { step: (_i, v) => m.step(v), commit: () => m.commit() };
      }
      case "RMA": {
        const m = taStep.rma(length);
        return { step: (_i, v) => m.step(v), commit: () => m.commit() };
      }
      case "WMA": {
        const m = taStep.wma();
        return { step: (_i, v) => m.step(v, length), commit: () => m.commit() };
      }
      default:
        return { step: () => NaN, commit: () => {
        } };
    }
  };
  const shown = [cfg.trsw, cfg.brsw, true, true, cfg.awsw, cfg.wksw, cfg.wksw, cfg.twsw];
  const src = new Array(8).fill(NaN);
  const out = new Array(8).fill(NaN);
  return {
    init() {
      const s = {
        tr: taStep.tr(false),
        mas: shown.map((on) => on ? ma(ln) : null),
        bsmax: new WindowExtreme(false, ln * 3),
        bpma: [],
        spma: [],
        avg: [],
        bsmaxArr: [],
        plots: Array.from({ length: 8 }, () => []),
        barColors: [],
        vars: {},
        steps: [],
        lists: [],
        series: []
      };
      s.steps = [s.tr, ...s.mas.filter((m) => m !== null), s.bsmax];
      s.lists = [s.barColors];
      s.series = [s.bpma, s.spma, s.avg, s.bsmaxArr, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const tr = s.tr.step(b.high, b.low, b.close) ?? NaN;
      const br = Math.abs(b.close - b.open);
      const hw = b.high - Math.max(b.open, b.close);
      const lw = Math.min(b.open, b.close) - b.low;
      const tw = b.high - b.low - br;
      const aw = (hw + lw) / 2;
      const bp = b.close - Math.min(b.low, prevClose) - (typeCM === "Pressure" ? 0 : lw);
      const sp = Math.max(b.high, prevClose) - b.close - (typeCM === "Pressure" ? 0 : hw);
      src[0] = tr;
      src[1] = br;
      src[2] = bp;
      src[3] = sp;
      src[4] = aw;
      src[5] = lw;
      src[6] = hw;
      src[7] = tw;
      for (let k = 0; k < 8; k++) {
        const m = s.mas[k];
        out[k] = m ? m.step(i, src[k]) ?? NaN : NaN;
      }
      const bpma = out[2];
      const spma = out[3];
      s.bpma[i] = bpma;
      s.spma[i] = spma;
      s.bsmaxArr[i] = s.bsmax.step(Math.max(bpma, spma));
      s.avg[i] = (bpma + spma) / 2;
      const bpPrev = i > 0 ? s.bpma[i - 1] : NaN;
      const spPrev = i > 0 ? s.spma[i - 1] : NaN;
      s.plots[0][i] = { time: t, value: out[0] };
      s.plots[1][i] = { time: t, value: out[1] };
      s.plots[2][i] = { time: t, value: out[4] };
      s.plots[3][i] = { time: t, value: out[6] };
      s.plots[4][i] = { time: t, value: out[5] };
      s.plots[5][i] = { time: t, value: out[7] };
      s.plots[6][i] = { time: t, value: bpma, color: gt(bpma, bpPrev) ? BP_GROW : BP_FALL };
      s.plots[7][i] = { time: t, value: spma, color: gt(spma, spPrev) ? SP_GROW : SP_FALL };
      if (cfg.bg) {
        let c = null;
        if (gt(bpPrev, bpma) && gt(b.close, prevClose))
          c = BP_FALL;
        if (gt(spPrev, spma) && gt(prevClose, b.close))
          c = SP_FALL;
        if (c !== null)
          s.barColors.push({ time: t, color: c });
      }
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plots[0].slice(),
          plot1: s.plots[1].slice(),
          plot2: s.plots[2].slice(),
          plot3: s.plots[3].slice(),
          plot4: s.plots[4].slice(),
          plot5: s.plots[5].slice(),
          plot6: s.plots[6].slice(),
          plot7: s.plots[7].slice()
        },
        fills: [
          // fill(trp, awmap, color.new(#ffffff, 90), 'ATR AWR ZONE')
          { plot1: "plot0", plot2: "plot2", options: { title: "ATR AWR ZONE", color: String(color.new("#ffffff", 90)) } },
          // fill(lwp, hwp, color.new(#2a2e39, 40), 'LH Wicks ZONE')
          { plot1: "plot4", plot2: "plot3", options: { title: "LH Wicks ZONE", color: String(color.new("#2a2e39", 40)) } },
          // fill(bpp, spp, math.avg(bpma, spma), bsmax, na, color.rgb(0, 0, 0, 25), 'High Shades')
          { plot1: "plot6", plot2: "plot7", options: { title: "High Shades" }, gradient: {
            topValue: s.avg.slice(),
            bottomValue: s.bsmaxArr.slice(),
            topColor: new Array(n).fill(null),
            bottomColor: new Array(n).fill(String(color.rgb(0, 0, 0, 25)))
          } }
        ],
        markers: [],
        barColors: s.barColors.slice()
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
var BuyingSellingPressure = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  BuyingSellingPressure,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  WindowSum,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adaptive-macd.ts
import { taCore, taStep } from "oakscriptjs";
var defaultInputs = {
  r2Period: 20,
  fast: 10,
  slow: 20,
  signal: 9
};
var inputConfig = [
  { id: "r2Period", type: "int", title: "R\xB2 Period", defval: 20, min: 2 },
  { id: "fast", type: "int", title: "Fast Length", defval: 10, min: 2 },
  { id: "slow", type: "int", title: "Slow Length", defval: 20, min: 2 },
  { id: "signal", type: "int", title: "Signal Length", defval: 9, min: 2 }
];
var plotConfig = [
  { id: "plot0", title: "Histogram", color: "#5b9cf6", lineWidth: 4, style: "histogram" },
  { id: "plot1", title: "MACD", color: "#787B86", lineWidth: 2 },
  { id: "plot2", title: "Signal", color: "#ff5d00", lineWidth: 1 }
];
var metadata = {
  title: "Adaptive MACD",
  shortTitle: "AdpMACD",
  overlay: false
};
var BarIndexCorrelationStep = class {
  sumXY;
  sumX;
  sqX;
  sumI = null;
  sqI = null;
  len;
  constructor(length) {
    taCore.correlation([], [], length);
    this.len = Math.floor(length);
    this.sumXY = new WindowSum(length);
    this.sumX = new WindowSum(length);
    this.sqX = new WindowSum(length);
  }
  /** The window sums of the indexes and of their squares on bar i (na before the window is full) */
  indexSums(i) {
    const len = this.len;
    if (i + 1 < len)
      return [NaN, NaN];
    const first = i - len + 1;
    if (!this.sqI && i * i * len < 2 ** 53) {
      let sum = 0;
      let sq = 0;
      if (len > 64 && 2 * (i + 1) ** 3 < 2 ** 53) {
        const tri = (m) => m * (m + 1) / 2;
        const squares = (m) => m * (m + 1) * (2 * m + 1) / 6;
        sum = tri(i) - tri(first - 1);
        sq = squares(i) - squares(first - 1);
      } else {
        for (let k = first; k <= i; k++) {
          sum += k;
          sq += k * k;
        }
      }
      return [sum, sq];
    }
    if (!this.sqI) {
      this.sumI = new WindowSum(len);
      this.sqI = new WindowSum(len);
      for (let k = first; k < i; k++) {
        this.sumI.step(k);
        this.sqI.step(k * k);
        this.sumI.commit();
        this.sqI.commit();
      }
    }
    return [this.sumI.step(i), this.sqI.step(i * i)];
  }
  step(a, i) {
    const len = this.len;
    const product = a === null || a === void 0 ? NaN : a * i;
    const mxy = this.sumXY.step(product) / len;
    const mx = this.sumX.step(a) / len;
    const [sumI, sqI] = this.indexSums(i);
    const my = sumI / len;
    const cov = mxy - mx * my;
    const vx = this.sqX.step(Number.isFinite(a) ? a * a : NaN) / len - mx * mx;
    const vy = sqI / len - my * my;
    if (Number.isNaN(cov))
      return NaN;
    if (Math.abs(cov) <= 1e-10)
      return 0;
    const denominator = Math.sqrt(vx * vy);
    return denominator === 0 ? NaN : cov / denominator;
  }
  commit() {
    this.sumXY.commit();
    this.sumX.commit();
    this.sqX.commit();
    this.sumI?.commit();
    this.sqI?.commit();
  }
};
function study(inputs) {
  const { r2Period, fast, slow, signal } = { ...defaultInputs, ...inputs };
  const a1 = 2 / (fast + 1);
  const a2 = 2 / (slow + 1);
  const warmup = r2Period;
  return {
    init() {
      const corr = new BarIndexCorrelationStep(r2Period);
      const sig = taStep.ema(signal);
      const s = {
        corr,
        sig,
        macd: [],
        plot0: [],
        plot1: [],
        plot2: [],
        steps: [corr, sig],
        vars: { prevHist: NaN },
        lists: [],
        series: []
      };
      s.series = [s.macd, s.plot0, s.plot1, s.plot2];
      return s;
    },
    bar(s, i, bars) {
      const corr = s.corr.step(bars[i].close, i);
      const macdArr = s.macd;
      let m = 0;
      if (i >= 1) {
        const r2 = corr != null && !isNaN(corr) ? 0.5 * corr * corr + 0.5 : 0.5;
        const K = r2 * ((1 - a1) * (1 - a2)) + (1 - r2) * ((1 - a1) / (1 - a2));
        const prevMacd1 = isNaN(macdArr[i - 1]) ? 0 : macdArr[i - 1];
        const prevMacd2 = i >= 2 && !isNaN(macdArr[i - 2]) ? macdArr[i - 2] : 0;
        m = (bars[i].close - bars[i - 1].close) * (a1 - a2) + (-a2 - a1 + 2) * prevMacd1 - K * prevMacd2;
      }
      macdArr[i] = m;
      const sv = s.sig.step(m);
      const t = bars[i].time;
      if (i < warmup) {
        s.plot0[i] = { time: t, value: NaN };
        s.plot1[i] = { time: t, value: NaN };
        s.plot2[i] = { time: t, value: NaN };
      } else {
        const v = s.vars;
        const prevHist = v.prevHist;
        const sVal = sv != null && !isNaN(sv) ? sv : NaN;
        const hist = !isNaN(m) && !isNaN(sVal) ? m - sVal : NaN;
        let color;
        if (!isNaN(hist)) {
          if (hist > 0 && hist > prevHist)
            color = "#26A69A";
          else if (hist > 0 && hist <= prevHist)
            color = "#B2DFDB";
          else if (hist < 0 && hist < prevHist)
            color = "#FF5252";
          else
            color = "#FFCDD2";
        } else {
          color = "#787B86";
        }
        s.plot0[i] = { time: t, value: hist, color };
        s.plot1[i] = { time: t, value: isNaN(m) ? NaN : m };
        s.plot2[i] = { time: t, value: sVal };
        v.prevHist = hist;
      }
    },
    result(s) {
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { "plot0": s.plot0.slice(), "plot1": s.plot1.slice(), "plot2": s.plot2.slice() },
        hlines: [
          { value: 0, options: { color: "#787B86", linestyle: "dashed", title: "Zero" } }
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
var AdaptiveMACD = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  AdaptiveMACD,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

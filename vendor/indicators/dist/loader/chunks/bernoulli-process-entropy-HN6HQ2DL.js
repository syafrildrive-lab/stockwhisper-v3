import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/bernoulli-process-entropy.ts
import { taStep, color, compare } from "oakscriptjs";
var TYPES = [
  "Value",
  "SMA",
  "Change",
  "%-Change",
  "Momentum",
  "Acceleration",
  "Contribution",
  "Volatility",
  "Elher_smoother"
];
var defaultInputs = {
  len: 22,
  trange: 0.67,
  avg: 88,
  type: "Contribution",
  diLen: 11,
  vPR: 5,
  bc: true,
  vc: false,
  pb: false,
  pobv: false,
  xc: true,
  xn: false,
  smo: 3
};
var inputConfig = [
  { id: "len", type: "int", title: "Entropy Length", defval: 22 },
  { id: "trange", type: "float", title: "Trade Band - confirmation", defval: 0.67 },
  { id: "avg", type: "int", title: "Averaging Length", defval: 88 },
  { id: "type", type: "string", title: "Measurement Type", defval: "Contribution", options: [...TYPES] },
  { id: "diLen", type: "int", title: "ADX-DI Length", defval: 11 },
  { id: "vPR", type: "int", title: "Percent Rank Limit", defval: 5 },
  { id: "bc", type: "bool", title: "Include Source", defval: true },
  { id: "vc", type: "bool", title: "Include Volume", defval: false },
  { id: "pb", type: "bool", title: "Print Bands", defval: false },
  { id: "pobv", type: "bool", title: "Print OBV-ADX", defval: false },
  { id: "xc", type: "bool", title: "Extra Highlighting", defval: true },
  { id: "xn", type: "bool", title: "Bernoulli Purest", defval: false },
  { id: "smo", type: "int", title: "Probability Smoother", defval: 3, min: 1 }
];
var plotConfig = [
  { id: "plot0", title: "DI Difference", color: "#2962FF", lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Bernoulli", color: "#787B86", lineWidth: 1, style: "columns" },
  { id: "plot2", title: "price", color: "#2962FF", lineWidth: 1 },
  { id: "plot3", title: "volume", color: "#FF9800", lineWidth: 1 }
];
var metadata = {
  title: "Bernoulli - V3",
  shortTitle: "Bernoulli",
  overlay: false
};
function percentrankAt(src, i, length) {
  if (i < length)
    return NaN;
  const cur = src[i];
  let count = 0;
  for (let j = 1; j <= length; j++)
    if (compare.le(src[i - j], cur))
      count++;
  return count * 100 / length;
}
function study(inputs) {
  const { len, trange, avg, type, diLen, vPR, bc, vc, pb, pobv, xc, xn, smo } = { ...defaultInputs, ...inputs };
  const back = (a, i, k) => i - k >= 0 ? a[i - k] : NaN;
  const nz = (v, r = 0) => isNaN(v) ? r : v;
  const red50 = String(color.new(color.red, 50));
  const green50 = String(color.new(color.green, 50));
  const bands = pb && bc && vc && !xn;
  const measure = (steps, series, lbl) => {
    const src = [];
    series.push(src);
    const add = (m) => {
      steps.push(m);
      return m;
    };
    const keep = (f) => (v, i) => {
      src[i] = v;
      return f(v, i);
    };
    switch (type) {
      case "Value":
        return (v) => v;
      case "SMA": {
        const sma = add(taStep.sma());
        return (v) => sma.step(v, lbl);
      }
      case "Change": {
        const ch = add(taStep.change(1));
        const sma = add(taStep.sma());
        return (v) => sma.step(ch.step(v), lbl);
      }
      case "Momentum": {
        const ch = add(taStep.change(lbl));
        const sma = add(taStep.sma());
        return (v) => sma.step(ch.step(v), lbl);
      }
      case "Acceleration": {
        const ch = add(taStep.change(lbl));
        const ch2 = add(taStep.change(lbl));
        const sma = add(taStep.sma());
        return (v) => sma.step(ch2.step(ch.step(v)), lbl);
      }
      case "Contribution": {
        const sum = add(taStep.sum());
        return (v) => v / sum.step(v, lbl);
      }
      case "%-Change": {
        const ch = add(taStep.change(1));
        const sma = add(taStep.sma());
        return keep((v, i) => sma.step(ch.step(v) / nz(back(src, i, lbl), v), lbl));
      }
      case "Volatility": {
        const sma = add(taStep.sma());
        const sum = add(taStep.sum());
        return keep((v, i) => {
          const vaa = Math.log(v / nz(back(src, i, 1), v));
          const vam = sma.step(vaa, lbl);
          return Math.sqrt(sum.step(Math.pow(vaa - vam, 2), lbl) / lbl);
        });
      }
      case "Elher_smoother": {
        const period = lbl;
        const a1 = Math.exp(-1.414 * Math.PI / period);
        const c2 = 2 * a1 * Math.cos(1.414 * Math.PI / period);
        const c3 = -a1 * a1;
        const c1 = (1 + c2 - c3) / 4;
        const us = [];
        series.push(us);
        return keep((v, i) => {
          us[i] = v;
          if (i >= 4) {
            us[i] = (1 - c1) * v + (2 * c1 - c2) * src[i - 1] - (c1 + c3) * src[i - 2] + c2 * nz(us[i - 1]) + c3 * nz(us[i - 2]);
          }
          return us[i];
        });
      }
      default:
        return () => 0;
    }
  };
  const nCdf = (steps, l, sm) => {
    const xBarStep = taStep.sma();
    const sum = taStep.sum();
    const smooth = taStep.sma();
    steps.push(xBarStep, sum, smooth);
    return (v) => {
      const xBar = xBarStep.step(v, l);
      const sd = Math.sqrt(sum.step(Math.pow(v - xBar, 2), l) / (l - 1));
      const z = Math.max(Math.min((v - xBar) / sd, 5.55), -5.55);
      return smooth.step(1 / (1 + Math.pow(1 - z / 5.555, 1 / 0.1186)), sm);
    };
  };
  const bern = (steps, series) => {
    const sum = taStep.sum();
    const src = [];
    steps.push(sum);
    series.push(src);
    return (v, i) => {
      src[i] = v;
      const r2 = Math.min(Math.max(percentrankAt(src, i, avg) / 100, 1e-3), 0.999);
      return sum.step((xn ? -1 : 1) * r2 * Math.log(r2) / Math.log(2) - (1 - r2) * Math.log(1 - r2) / Math.log(2), len);
    };
  };
  const chain = (steps, series) => {
    const m = measure(steps, series, len);
    const cdf = xn ? nCdf(steps, len, smo) : null;
    const b = bern(steps, series);
    return (v, i) => {
      const x = m(v, i);
      return b(cdf ? cdf(x) : x, i);
    };
  };
  return {
    init() {
      const steps = [];
      const series = [];
      const cr = bc ? chain(steps, series) : null;
      const vr = vc ? chain(steps, series) : null;
      const s = {
        cr,
        vr,
        info2: [],
        obv: taStep.obv(),
        obvChange: taStep.change(1),
        obvDev: taStep.stdev(),
        trur: taStep.rma(diLen),
        emaP: taStep.ema(diLen),
        emaM: taStep.ema(diLen),
        hvp: [],
        plots: [[], [], [], []],
        markers: [],
        flags: [[], []],
        times: [[], []],
        steps,
        vars: { plus: NaN, minus: NaN },
        lists: [],
        series
      };
      steps.push(s.obv, s.obvChange, s.obvDev, s.trur, s.emaP, s.emaM);
      s.lists = [s.markers, ...s.times];
      series.push(s.info2, s.hvp, ...s.plots, ...s.flags);
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const vars = s.vars;
      const infoc = s.cr ? s.cr(b.close, i) : 0;
      const infov = s.vr ? s.vr(Math.log(b.volume ?? NaN), i) : 0;
      const v = bc && vc ? infoc - infov : xn ? (infoc + infov) / (-len + 1) : infoc + infov;
      s.info2[i] = v;
      const h = percentrankAt(s.info2, i, avg);
      s.hvp[i] = h;
      const obv = s.obv.step(b.close, b.volume ?? NaN);
      const up = s.obvChange.step(obv);
      const down = -up;
      const plusDM = isNaN(up) ? NaN : up > down && up > 0 ? up : 0;
      const minusDM = isNaN(down) ? NaN : down > up && down > 0 ? down : 0;
      const trur = s.trur.step(s.obvDev.step(obv, diLen));
      const plusRaw = 100 * s.emaP.step(plusDM) / trur;
      const minusRaw = 100 * s.emaM.step(minusDM) / trur;
      if (!Number.isNaN(plusRaw))
        vars.plus = plusRaw;
      if (!Number.isNaN(minusRaw))
        vars.minus = minusRaw;
      const diDiff = vars.plus - vars.minus;
      const diDiff2 = Math.sign(v) === Math.sign(diDiff) ? 0 : diDiff;
      const col1 = v > trange ? color.green : v < -trange ? color.red : color.gray;
      const col2 = v > trange && h > 100 - vPR && diDiff2 !== 0 ? color.maroon : v < -trange && h < vPR && diDiff2 !== 0 ? color.lime : col1;
      const p = s.plots;
      p[0][i] = { time: t, value: pobv ? diDiff2 / 10 : NaN };
      p[1][i] = { time: t, value: v, color: xc ? col2 : col1 };
      p[2][i] = { time: t, value: bands ? infoc : NaN };
      p[3][i] = { time: t, value: bands ? -infov : NaN };
      const bigMove = Math.abs(v) > Math.abs(trange);
      if (h > 100 - vPR && bigMove && v >= trange) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: v, shape: "triangleDown", color: red50, size: "tiny" });
      }
      if (h < vPR && bigMove && v <= trange) {
        s.markers.push({ time: t, position: "atPriceMiddle", price: v, shape: "triangleUp", color: green50, size: "tiny" });
      }
      const prev = i > 0 ? s.hvp[i - 1] : NaN;
      const down2 = prev < 100 - vPR && h > 100 - vPR;
      const up2 = prev > vPR && h < vPR;
      s.flags[0][i] = down2;
      s.flags[1][i] = up2;
      if (down2)
        s.times[0].push(t);
      if (up2)
        s.times[1].push(t);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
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
  { id: "alert0", title: "Alert on Down Triangle", message: "Bernoulli Down Triangle!" },
  { id: "alert1", title: "Alert on Up Triangle", message: "Bernoulli Up Triangle!" }
];
var BernoulliProcessEntropy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  BernoulliProcessEntropy,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

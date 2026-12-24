import {
  WindowSum,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/long-short-dom.ts
import { taStep, math, color } from "oakscriptjs";
var defaultInputs = {
  period: 14,
  showHistogram: true,
  showBackground: true,
  showBelowZero: false
};
var inputConfig = [
  { id: "period", type: "int", title: "Length", defval: 14, min: 2 },
  { id: "showHistogram", type: "bool", title: "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0433\u0438\u0441\u0442\u043E\u0433\u0440\u0430\u043C\u043C\u0443 \u0440\u0430\u0437\u043D\u0438\u0446\u044B VI+ - VI-", defval: true },
  { id: "showBackground", type: "bool", title: "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0444\u043E\u043D\u043E\u0432\u0443\u044E \u0437\u043E\u043D\u0443 \u0442\u0440\u0435\u043D\u0434\u0430", defval: true },
  { id: "showBelowZero", type: "bool", title: "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F \u043D\u0438\u0436\u0435 \u043D\u0443\u043B\u044F?", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "VI +", color: color.green, lineWidth: 2 },
  { id: "plot1", title: "VI -", color: color.red, lineWidth: 2 },
  { id: "plot2", title: "VI+ - VI-", color: color.lime, lineWidth: 1, style: "columns" },
  { id: "plot3", title: "Highest Line", color: color.teal, lineWidth: 1 },
  { id: "plot4", title: "Lowest Line", color: color.orange, lineWidth: 1 }
];
var metadata = {
  title: "Long Short dom",
  shortTitle: "VI+",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var fin = (v) => Number.isFinite(v) ? v : NaN;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.period;
  const bull = String(color.new(color.green, 85));
  const bear = String(color.new(color.red, 85));
  return {
    init() {
      math.sum([], len);
      const vmp = new WindowSum(len);
      const vmm = new WindowSum(len);
      const atr = taStep.atr(1);
      const str = new WindowSum(len);
      const s = {
        vmp,
        vmm,
        atr,
        str,
        vipArr: [],
        vimArr: [],
        plots: Array.from({ length: 5 }, () => []),
        bgColors: [],
        flags: [[], []],
        times: [[], []],
        steps: [vmp, vmm, atr, str],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.vipArr, s.vimArr, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const vmp = s.vmp.step(i > 0 ? Math.abs(b.high - bars[i - 1].low) : NaN);
      const vmm = s.vmm.step(i > 0 ? Math.abs(b.low - bars[i - 1].high) : NaN);
      const str = s.str.step(s.atr.step(b.high, b.low, b.close));
      const vip = vmp / str;
      const vim = vmm / str;
      s.vipArr[i] = vip;
      s.vimArr[i] = vim;
      const finalVip = cfg.showBelowZero ? vip : gt(vip, 0) ? vip : NaN;
      const finalVim = cfg.showBelowZero ? vim : gt(vim, 0) ? vim : NaN;
      const p = s.plots;
      p[0][i] = { time, value: fin(finalVip), color: color.green };
      p[1][i] = { time, value: fin(finalVim), color: color.red };
      if (cfg.showBackground)
        s.bgColors.push({ time, color: gt(vip, vim) ? bull : bear });
      const delta = vip - vim;
      p[2][i] = { time, value: cfg.showHistogram ? fin(delta) : NaN, color: ge(delta, 0) ? color.lime : color.maroon };
      p[3][i] = { time, value: fin(max(finalVip, finalVim)), color: color.teal };
      p[4][i] = { time, value: fin(min(finalVip, finalVim)), color: color.orange };
      const pv = i > 0 ? s.vipArr[i - 1] : NaN;
      const pw = i > 0 ? s.vimArr[i - 1] : NaN;
      const up = vip > vim && pv <= pw;
      const down = vip < vim && pv >= pw;
      s.flags[0][i] = up;
      s.flags[1][i] = down;
      if (up)
        s.times[0].push(time);
      if (down)
        s.times[1].push(time);
    },
    result(s, bars) {
      const n = bars.length;
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: color.gray, linestyle: "dashed", linewidth: 1 } }],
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
  { id: "alert0", title: "VI+ \u043F\u0435\u0440\u0435\u0441\u0435\u043A\u0430\u0435\u0442 VI- \u0432\u0432\u0435\u0440\u0445", message: "VI+ \u043F\u0435\u0440\u0435\u0441\u0435\u043A VI- \u0432\u0432\u0435\u0440\u0445 (\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B\u0439 \u043B\u043E\u043D\u0433)" },
  { id: "alert1", title: "VI+ \u043F\u0435\u0440\u0435\u0441\u0435\u043A\u0430\u0435\u0442 VI- \u0432\u043D\u0438\u0437", message: "VI+ \u043F\u0435\u0440\u0435\u0441\u0435\u043A VI- \u0432\u043D\u0438\u0437 (\u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B\u0439 \u0448\u043E\u0440\u0442)" }
];
var LongShortDom = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  LongShortDom,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/supertrend-ladder.ts
import { taStep, array, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  matype: "hma",
  malength: 7,
  multiplier: 4,
  waitForClose: false,
  delayed: false
};
var inputConfig = [
  {
    id: "matype",
    type: "string",
    title: "Moving Average  ",
    defval: "hma",
    options: ["sma", "ema", "rma", "wma", "hma"],
    group: "Supertrend",
    inline: "ma"
  },
  { id: "malength", type: "int", title: "", defval: 7, group: "Supertrend", inline: "ma" },
  { id: "multiplier", type: "int", title: "ATR Multiplier", defval: 4, step: 1, group: "Supertrend" },
  { id: "waitForClose", type: "bool", title: "Wait For Close", defval: false, group: "Supertrend" },
  { id: "delayed", type: "bool", title: "Delayed/Sticky", defval: false, group: "Supertrend" }
];
var UP_COLOR = color.rgb(83, 195, 189);
var DOWN_COLOR = color.fuchsia;
var plotConfig = [
  { id: "plot0", title: "Supertrend Stop", color: color.blue, lineWidth: 1 },
  // plot(dir, 'Direction', display = display.data_window)
  { id: "plot1", title: "Direction", color: color.blue, lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "Supertrend - Ladder ATR - 1909Capital [Trendoscope\xAE]",
  shortTitle: "SLA [Trendoscope\xAE]",
  overlay: true
};
var alertConditions = [
  { id: "alert0", title: "Supertrend Bullish Alert", message: "Alert Fired!" },
  { id: "alert1", title: "Supertrend Bearish Alert", message: "Alert Fired!" }
];
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var nz = (v, d = 0) => isNaN(v) ? d : v;
var min = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.min(a, b);
var max = (a, b) => isNaN(a) || isNaN(b) ? NaN : Math.max(a, b);
var idiv = (a, b) => b === 0 ? NaN : Math.trunc(a / b);
function pushMax(arr, val, maxItems) {
  arr.push(val);
  if (arr.length > maxItems)
    arr.splice(0, 1);
}
function libWma(source, length) {
  if (length <= 0)
    return NaN;
  let masum = 0;
  for (let i = 0; i <= length - 1; i++)
    masum = masum + (source[i] ?? NaN) * (length - i);
  const lenSum = idiv(length * (length + 1), 2);
  return masum / lenSum;
}
var LibMa = class _LibMa {
  constructor(matype, length) {
    this.matype = matype;
    this.length = length;
  }
  /** var float ma = ta.tr (na on the first bar) */
  ma = NaN;
  /** var ma = close of ema() / rma(): set on the first call */
  emaMa = null;
  rmaMa = null;
  /** var hmaRange of hma() */
  hmaRange = [];
  /** A copy of the call site state (live runs) */
  clone() {
    const c = new _LibMa(this.matype, this.length);
    c.ma = this.ma;
    c.emaMa = this.emaMa;
    c.rmaMa = this.rmaMa;
    c.hmaRange = this.hmaRange.slice();
    return c;
  }
  next(source, close) {
    const length = this.length;
    if (source.length === length) {
      if (this.matype === "sma")
        this.ma = array.avg(source);
      if (this.matype === "ema") {
        if (this.emaMa === null)
          this.emaMa = close;
        const last = nz(source[0]);
        const k = idiv(2, length + 1);
        this.emaMa = last * k + (1 - k) * this.emaMa;
        this.ma = this.emaMa;
      }
      if (this.matype === "rma") {
        if (this.rmaMa === null)
          this.rmaMa = close;
        const last = nz(source[0]);
        this.rmaMa = (this.rmaMa * (length - 1) + last) / length;
        this.ma = this.rmaMa;
      }
      if (this.matype === "wma")
        this.ma = libWma(source, length);
      if (this.matype === "hma") {
        const wma1 = libWma(source, idiv(length, 2));
        const wma2 = libWma(source, length);
        pushMax(this.hmaRange, 2 * wma1 - wma2, length);
        let hma = NaN;
        if (this.hmaRange.length === length)
          hma = libWma(this.hmaRange, Math.round(Math.sqrt(length)));
        this.ma = hma;
      }
    }
    return this.ma;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { malength, multiplier, waitForClose, delayed } = cfg;
  return {
    init() {
      const s = {
        // ta.tr (handle_na false: na on the first bar)
        tr: taStep.tr(false),
        dirArr: [],
        plot0: [],
        plot1: [],
        flags: [[], []],
        times: [[], []],
        alertCalls: [],
        steps: [],
        vars: {
          positiveTrArray: [],
          negativeTrArray: [],
          posMa: new LibMa(cfg.matype, malength),
          negMa: new LibMa(cfg.matype, malength),
          dir: 1,
          // var dir = 1
          buyStop: NaN,
          // var buyStop / sellStop (set on the first bar)
          sellStop: NaN,
          buyStopDiffPrev: NaN,
          // buyStopDiff[1] / sellStopDiff[1]
          sellStopDiffPrev: NaN,
          highConfPrev: NaN,
          // highConfirmation[1] / lowConfirmation[1]
          lowConfPrev: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.tr];
      s.lists = [...s.times, s.alertCalls];
      s.series = [s.dirArr, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const tr = s.tr.step(b.high, b.low, b.close);
      if (lt(b.open, b.close))
        pushMax(v.positiveTrArray, tr, malength);
      else
        pushMax(v.negativeTrArray, tr, malength);
      const positiveAtr = v.posMa.next(v.positiveTrArray, b.close);
      const negativeAtr = v.negMa.next(v.negativeTrArray, b.close);
      const dirPrev = v.dir;
      let buyStopDiff = negativeAtr * multiplier;
      let sellStopDiff = positiveAtr * multiplier;
      buyStopDiff = v.dir === 1 ? min(buyStopDiff, isNaN(v.buyStopDiffPrev) ? buyStopDiff : v.buyStopDiffPrev) : buyStopDiff;
      sellStopDiff = v.dir === -1 ? min(sellStopDiff, isNaN(v.sellStopDiffPrev) ? sellStopDiff : v.sellStopDiffPrev) : sellStopDiff;
      if (i === 0) {
        v.buyStop = b.low - buyStopDiff;
        v.sellStop = b.high + sellStopDiff;
      }
      const buyStopCurrent = b.low - buyStopDiff;
      const sellStopCurrent = b.high + sellStopDiff;
      const buyStopInverse = b.low - buyStopDiff / 2;
      const sellStopInverse = b.high + sellStopDiff / 2;
      const highConfirmation = waitForClose ? b.close : b.high;
      const lowConfirmation = waitForClose ? b.close : b.low;
      const buyStop1 = i > 0 ? v.buyStop : NaN;
      const sellStop1 = i > 0 ? v.sellStop : NaN;
      const dir = v.dir === 1 && lt(v.lowConfPrev, buyStop1) ? -1 : v.dir === -1 && gt(v.highConfPrev, sellStop1) ? 1 : v.dir;
      v.dir = dir;
      const targetReached = dir === 1 && ge(nz(v.highConfPrev), nz(sellStop1)) || dir === -1 && le(nz(v.lowConfPrev), nz(buyStop1)) || !delayed;
      v.buyStop = dir === 1 ? targetReached ? max(nz(v.buyStop, buyStopCurrent), buyStopCurrent) : v.buyStop : targetReached ? buyStopCurrent : max(nz(v.buyStop, buyStopInverse), buyStopInverse);
      v.sellStop = dir === -1 ? targetReached ? min(nz(v.sellStop, sellStopCurrent), sellStopCurrent) : v.sellStop : targetReached ? sellStopCurrent : min(nz(v.sellStop, sellStopInverse), sellStopInverse);
      s.dirArr[i] = dir;
      const st = dir > 0 ? v.buyStop : v.sellStop;
      v.buyStopDiffPrev = buyStopDiff;
      v.sellStopDiffPrev = sellStopDiff;
      v.highConfPrev = highConfirmation;
      v.lowConfPrev = lowConfirmation;
      s.plot0[i] = { time: b.time, value: st, color: dir > 0 ? UP_COLOR : DOWN_COLOR };
      s.plot1[i] = { time: b.time, value: dir };
      const change = i > 0 ? dir - dirPrev : NaN;
      const bull = change > 0;
      const bear = change < 0;
      s.flags[0][i] = bull;
      s.flags[1][i] = bear;
      if (bull)
        s.times[0].push(b.time);
      if (bear)
        s.times[1].push(b.time);
      if (i > 0 && change !== 0) {
        s.alertCalls.push({ time: b.time, message: change > 0 ? "Supertrend Bullish" : "Supertrend Bearish", freq: "once_per_bar_close" });
      }
    },
    copyVars: (v) => ({
      ...v,
      positiveTrArray: v.positiveTrArray.slice(),
      negativeTrArray: v.negativeTrArray.slice(),
      posMa: v.posMa.clone(),
      negMa: v.negMa.clone()
    }),
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        // alertcondition(ta.change(dir) > 0, ...) / alertcondition(ta.change(dir) < 0, ...)
        alerts: liveAlertStates(alertConditions, s.times, s.flags.map((f) => n > 0 && f[n - 1])),
        alertCalls: s.alertCalls.slice()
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
var SupertrendLadder = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions,
  hasAlertFunction
};
export {
  SupertrendLadder,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

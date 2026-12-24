import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/gorgo-s-hybrid-oscillator-strategy.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  overboughtLevel: 69,
  oversoldLevel: 35,
  adxThreshold: 24,
  showAdx: true,
  volumeLength: 9,
  volumeExcess: 2.7,
  showVsa: false
};
var inputConfig = [
  { id: "overboughtLevel", type: "float", title: "overbought_level", defval: 69 },
  { id: "oversoldLevel", type: "float", title: "oversold_level", defval: 35 },
  { id: "adxThreshold", type: "float", title: "adx_threshold", defval: 24 },
  { id: "showAdx", type: "bool", title: "Mostra ADX", defval: true },
  { id: "volumeLength", type: "int", title: "media_volume", defval: 9 },
  { id: "volumeExcess", type: "float", title: "eccesso_volumetrico", defval: 2.7, step: 0.1 },
  { id: "showVsa", type: "bool", title: "Mostra i Volumi", defval: false }
];
var OSC_COLOR = String(color.new("#00d0ff", 25));
var OB_COLOR = String(color.new("#ff0000", 50));
var OS_COLOR = String(color.new("#00ff00", 50));
var STOCH_COLOR = "#7878787a";
var HIGHEST_COLOR = String(color.rgb(255, 255, 255, 90));
var AZZURRO = "rgb(0, 149, 255)";
var ROSSO = "rgb(255, 0, 0)";
var BIANCO = "rgb(255, 225, 255)";
var GRIGIO = "rgb(68, 68, 68)";
var LEVEL_COLOR = String(color.new(color.white, 50));
var plotConfig = [
  { id: "plot0", title: "ZLMA", color: "#ac0b00", lineWidth: 1 },
  { id: "plot1", title: "Oscillator", color: OSC_COLOR, lineWidth: 2 },
  { id: "plot2", title: "Overbought", color: OB_COLOR, lineWidth: 3, style: "circles" },
  { id: "plot3", title: "Oversold", color: OS_COLOR, lineWidth: 3, style: "circles" },
  { id: "plot4", title: "Stochastic CCI", color: STOCH_COLOR, lineWidth: 1 },
  { id: "plot5", title: "ADX", color: String(color.new("#4a4a4a", 75)), lineWidth: 1, style: "columns" },
  { id: "plot6", title: "Highest Volume (lookback)", color: HIGHEST_COLOR, lineWidth: 2, style: "columns" },
  { id: "plot7", title: "media_volume", color: String(color.new(AZZURRO, 0)), lineWidth: 1 },
  { id: "plot8", title: "eccesso_volumetrico", color: String(color.new(ROSSO, 0)), lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_ob", price: 69, title: "Overbought line", color: LEVEL_COLOR, linestyle: "dotted" },
  { id: "hline_os", price: 35, title: "Overbought line", color: LEVEL_COLOR, linestyle: "dotted" },
  { id: "hline_adx", price: 24, title: "ADX threshold", color: LEVEL_COLOR, linestyle: "dashed" }
];
var metadata = {
  title: "Gorgo's Hybrid Oscillator STrategy",
  shortTitle: "GHOST",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
var fin = (v) => Number.isFinite(v) ? v : NaN;
var WindowSum = class {
  constructor(len) {
    this.len = len;
  }
  values = [];
  p = new Partials();
  next = new Partials();
  last = NaN;
  pendingValue = NaN;
  pendingResult = NaN;
  stepped = false;
  step(v) {
    this.stepped = true;
    if (v === void 0 || v === null || !Number.isFinite(v)) {
      this.pendingValue = NaN;
      return this.last;
    }
    const q = this.next;
    q.copy(this.p);
    const count = this.values.length;
    if (count >= this.len)
      q.add(-this.values[count - this.len]);
    q.add(v);
    this.pendingValue = v;
    this.pendingResult = count + 1 >= this.len ? q.round() : NaN;
    return this.pendingResult;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    if (Number.isNaN(this.pendingValue))
      return;
    this.values.push(this.pendingValue);
    const t = this.p;
    this.p = this.next;
    this.next = t;
    this.last = this.pendingResult;
  }
};
var Partials = class {
  p = new Float64Array(16);
  n = 0;
  copy(o) {
    if (this.p.length < o.p.length)
      this.p = new Float64Array(o.p.length);
    this.p.set(o.p.subarray(0, o.n));
    this.n = o.n;
  }
  /** Adds `x` exactly */
  add(x) {
    const p = this.p;
    const n = this.n;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = p[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        p[i++] = lo;
      x = hi;
    }
    if (i === p.length) {
      const grown = new Float64Array(p.length * 2);
      grown.set(p);
      this.p = grown;
    }
    this.p[i] = x;
    this.n = i + 1;
  }
  /** The exact sum rounded once to a double (round half to even) */
  round() {
    const p = this.p;
    let n = this.n;
    if (n === 0)
      return 0;
    let hi = p[--n];
    while (n > 0) {
      const x = hi;
      const y = p[--n];
      hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0) {
        if (n > 0 && (lo < 0 && p[n - 1] < 0 || lo > 0 && p[n - 1] > 0)) {
          const y2 = lo * 2;
          const x2 = hi + y2;
          if (y2 === x2 - hi)
            hi = x2;
        }
        break;
      }
    }
    return hi;
  }
};
var buyBg = String(color.new("#ff0000", 75));
var sellBg = String(color.new("#ffffff", 75));
var wick = String(color.new(color.black, 100));
var AZZURRO_0 = String(color.new(AZZURRO, 0));
var ROSSO_0 = String(color.new(ROSSO, 0));
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const ob = cfg.overboughtLevel;
  const os = cfg.oversoldLevel;
  const thr = cfg.adxThreshold;
  const midline = (ob + os) / 2;
  const length = 50;
  const lag = 1.4;
  const half = Math.trunc(length / 2);
  return {
    init() {
      const s = {
        up: taStep.rma(24),
        down: taStep.rma(24),
        bpSums: [new WindowSum(7), new WindowSum(14), new WindowSum(28)],
        trSums: [new WindowSum(7), new WindowSum(14), new WindowSum(28)],
        cciMean: new WindowSum(28),
        hlc3: [],
        cciLast: [],
        stoch: taStep.stoch(28),
        kSma: new WindowSum(3),
        dSma: new WindowSum(3),
        tr: taStep.tr(),
        trRma: taStep.rma(14),
        plusRma: taStep.rma(14),
        minusRma: taStep.rma(14),
        adxRma: taStep.rma(14),
        volSma: taStep.sma(),
        highestVol: taStep.highest(),
        osc: [],
        adx: [],
        za: [],
        zb: [],
        mediaVolume: [],
        eccesso: [],
        highest: [],
        plots: Array.from({ length: 9 }, () => []),
        bgColors: [],
        candles: [],
        flags: [[], []],
        times: [[], []],
        steps: [],
        vars: { lastPlus: NaN, lastMinus: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.up,
        s.down,
        ...s.bpSums,
        ...s.trSums,
        s.cciMean,
        s.stoch,
        s.kSma,
        s.dSma,
        s.tr,
        s.trRma,
        s.plusRma,
        s.minusRma,
        s.adxRma,
        s.volSma,
        ...cfg.showVsa ? [s.highestVol] : []
      ];
      s.lists = [s.bgColors, s.candles, ...s.times];
      s.series = [s.hlc3, s.cciLast, s.osc, s.adx, s.za, s.zb, s.mediaVolume, s.eccesso, s.highest, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const pb = i > 0 ? bars[i - 1] : null;
      const prev = (a) => i > 0 ? a[i - 1] : NaN;
      const volume = b.volume ?? NaN;
      const hlc3 = (b.high + b.low + b.close) / 3;
      const change = pb ? hlc3 - (pb.high + pb.low + pb.close) / 3 : NaN;
      const up = s.up.step(isNaN(change) ? NaN : Math.max(change, 0));
      const down = s.down.step(isNaN(change) ? NaN : -Math.min(change, 0));
      const rsi = eq(down, 0) ? 100 : eq(up, 0) ? 0 : 100 - 100 / (1 + up / down);
      const prevClose = pb ? pb.close : NaN;
      const highU = Math.max(b.high, prevClose);
      const lowU = Math.min(b.low, prevClose);
      const bp = b.close - lowU;
      const trU = highU - lowU;
      const avg7 = s.bpSums[0].step(bp) / s.trSums[0].step(trU);
      const avg14 = s.bpSums[1].step(bp) / s.trSums[1].step(trU);
      const avg28 = s.bpSums[2].step(bp) / s.trSums[2].step(trU);
      const out = 100 * (4 * avg7 + 2 * avg14 + avg28) / 7;
      s.hlc3[i] = hlc3;
      const mean = s.cciMean.step(hlc3) / 28;
      let cci = i > 0 ? s.cciLast[i - 1] : 0;
      if (i < 27 || Number.isNaN(mean))
        cci = NaN;
      else {
        let sum2 = 0;
        for (let k = 0; k < 28; k++)
          sum2 += Math.abs(s.hlc3[i - k] - mean);
        const dev = sum2 / 28;
        if (Number.isNaN(dev))
          cci = NaN;
        else if (!eq(dev, 0))
          cci = (hlc3 - mean) / (0.015 * dev);
      }
      s.cciLast[i] = Number.isNaN(cci) ? i > 0 ? s.cciLast[i - 1] : 0 : cci;
      const stochK = s.kSma.step(s.stoch.step(cci, cci, cci)) / 3;
      const sd = s.dSma.step(stochK) / 3;
      const osc = (out + rsi) / 2;
      s.osc[i] = osc;
      const u = pb ? b.high - pb.high : NaN;
      const d = pb ? -(b.low - pb.low) : NaN;
      const plusDM = isNaN(u) ? NaN : gt(u, d) && gt(u, 0) ? u : 0;
      const minusDM = isNaN(d) ? NaN : gt(d, u) && gt(d, 0) ? d : 0;
      const truerange = s.trRma.step(s.tr.step(b.high, b.low, b.close));
      const v = s.vars;
      const plusRaw = 100 * s.plusRma.step(plusDM) / truerange;
      const minusRaw = 100 * s.minusRma.step(minusDM) / truerange;
      const plus = isNaN(plusRaw) ? v.lastPlus : v.lastPlus = plusRaw;
      const minus = isNaN(minusRaw) ? v.lastMinus : v.lastMinus = minusRaw;
      const sum = plus + minus;
      const adx = 100 * s.adxRma.step(Math.abs(plus - minus) / (eq(sum, 0) ? 1 : sum));
      s.adx[i] = adx;
      const bLag = i - half >= 0 ? s.zb[i - half] : NaN;
      const aPrev = i > 0 ? s.za[i - 1] : NaN;
      const x = lag * osc + (1 - lag) * bLag + aPrev;
      s.za[i] = isNaN(x) ? osc : x;
      const zb = (i - length >= 0 ? s.za[i] - s.za[i - length] : NaN) / length;
      s.zb[i] = zb;
      const mediaVolume = s.volSma.step(volume, cfg.volumeLength);
      s.mediaVolume[i] = mediaVolume;
      s.eccesso[i] = mediaVolume * cfg.volumeExcess;
      const oscPrev = prev(s.osc);
      const mvPrev = prev(s.mediaVolume);
      let buy = le(b.close, b.open) && (lt(sd, 20) ? gt(adx, 15) : ge(adx, thr)) && lt(osc, oscPrev) && lt(osc, os) && lt(sd, midline) && ge(volume, mvPrev);
      buy = buy || ge(volume, prev(s.eccesso)) && le(osc, oscPrev) && le(osc, 40);
      let sell = ge(b.close, b.open) && gt(adx, prev(s.adx)) && (gt(sd, 90) ? gt(adx, 15) : ge(adx, thr)) && ge(osc, oscPrev) && ge(osc, ob) && ge(sd, midline) && ge(volume, mvPrev);
      sell = sell || ge(volume, mvPrev * 2) && ge(osc, oscPrev) && ge(osc, 60);
      s.flags[0][i] = buy;
      s.flags[1][i] = sell;
      if (buy)
        s.times[0].push(time);
      if (sell)
        s.times[1].push(time);
      const bg = sell ? sellBg : buy ? buyBg : null;
      if (bg)
        s.bgColors.push({ time, color: bg });
      s.highest[i] = cfg.showVsa ? s.highestVol.step(volume, 30) : NaN;
      if (cfg.showVsa) {
        const col = gt(volume, prev(s.eccesso)) ? String(color.new(ROSSO, 0)) : gt(volume, prev(s.highest)) ? String(color.new(BIANCO, 0)) : ge(volume, prev(s.mediaVolume)) ? String(color.new(AZZURRO, 30)) : String(color.new(GRIGIO, 30));
        if (!isNaN(volume)) {
          s.candles.push({ time, open: 0, high: volume, low: 0, close: volume, color: col, wickColor: wick, borderColor: wick });
        }
      }
      const t = gt(adx, prev(s.adx)) ? 25 : 75;
      const adxColor = String(ge(adx, thr) ? ge(plus, minus) ? color.new("#ff0000", t) : color.new("#00ff00", t) : color.new("#4a4a4a", t));
      const p = s.plots;
      p[0][i] = { time, value: fin(zb), color: "#ac0b00" };
      p[1][i] = { time, value: fin(osc), color: OSC_COLOR };
      p[2][i] = { time, value: fin(ge(sd, ob) ? ob : NaN), color: OB_COLOR };
      p[3][i] = { time, value: fin(lt(sd, os) ? os : NaN), color: OS_COLOR };
      p[4][i] = { time, value: fin(sd), color: STOCH_COLOR };
      p[5][i] = { time, value: fin(cfg.showAdx ? adx : NaN), color: adxColor };
      p[6][i] = { time, value: fin(cfg.showVsa ? prev(s.highest) : NaN), color: HIGHEST_COLOR };
      p[7][i] = { time, value: fin(cfg.showVsa ? mvPrev : NaN), color: AZZURRO_0 };
      p[8][i] = { time, value: fin(cfg.showVsa ? prev(s.eccesso) : NaN), color: ROSSO_0 };
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay, precision: 2 },
        plots,
        hlines: [
          { value: ob, options: { title: "Overbought line", color: LEVEL_COLOR, linestyle: "dotted" } },
          { value: os, options: { title: "Overbought line", color: LEVEL_COLOR, linestyle: "dotted" } },
          // hline(show_adx ? adx_threshold : na): no line when the ADX is hidden
          ...cfg.showAdx ? [{ value: thr, options: { title: "ADX threshold", color: LEVEL_COLOR, linestyle: "dashed" } }] : []
        ],
        bgColors: s.bgColors.slice(),
        plotCandles: { volume: s.candles.slice() },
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
  { id: "alert0", title: "BUY", message: "00_buy signal @ {{close}}" },
  { id: "alert1", title: "SELL", message: "00_sell signal @ {{close}}" }
];
var GorgosHybridOscillatorStrategy = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  alertConditions
};
export {
  GorgosHybridOscillatorStrategy,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

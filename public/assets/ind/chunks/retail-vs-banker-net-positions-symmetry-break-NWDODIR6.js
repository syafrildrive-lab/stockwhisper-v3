import {
  PivotStep,
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/retail-vs-banker-net-positions-symmetry-break.ts
import {
  taStep,
  color
} from "oakscriptjs";
var defaultInputs = {
  lenTrend: 50,
  lenNet: 200,
  rngLen: 50,
  zBigBar: 0.5,
  zSmallBar: -0.5,
  useZAdapt: true,
  smooth: 5,
  thrShow: 50,
  lenSpike: 80,
  zInstCut: 3,
  zGapCut: 1,
  retQuietK: 0.8,
  minInstROC: 3,
  coolOff: 40,
  shadeBG: true,
  showMarks: true,
  showRetFlips: true,
  extLen: 8,
  usePivots: true,
  dedupeBars: 6,
  showExtBG: false,
  requireSym: false
};
var inputConfig = [
  { id: "lenTrend", type: "int", title: "Trend EMA", defval: 50, min: 5 },
  { id: "lenNet", type: "int", title: "Net Position Lookback (bars)", defval: 200, min: 20 },
  { id: "rngLen", type: "int", title: "Range Z-Score Lookback", defval: 50, min: 20 },
  { id: "zBigBar", type: "float", title: "Big-Bar z >= (Institutional)", defval: 0.5, step: 0.1 },
  { id: "zSmallBar", type: "float", title: "Small-Bar z <= (Retail)", defval: -0.5, step: 0.1 },
  { id: "useZAdapt", type: "bool", title: "Use adaptive (z-score) bar-size split", defval: true },
  { id: "smooth", type: "int", title: "Smoothing (EMA)", defval: 5, min: 1 },
  { id: "thrShow", type: "float", title: "Show \xB1Threshold Lines", defval: 50, min: 0, max: 100 },
  { id: "lenSpike", type: "int", title: "Inst ROC z-score lookback", defval: 80, min: 30 },
  { id: "zInstCut", type: "float", title: "Min |z(Inst ROC)| to trigger", defval: 3, step: 0.1 },
  { id: "zGapCut", type: "float", title: "Min z-gap: |zInst|-|zRet|", defval: 1, step: 0.1 },
  { id: "retQuietK", type: "float", title: "Retail quiet \u2264 k\xB7stdev(ROC_ret)", defval: 0.8, step: 0.1 },
  { id: "minInstROC", type: "float", title: "Min |Inst ROC| (absolute)", defval: 3, step: 0.5 },
  { id: "coolOff", type: "int", title: "Cooldown bars between signals", defval: 40, min: 0 },
  { id: "shadeBG", type: "bool", title: "Shade background on symmetry break", defval: true },
  { id: "showMarks", type: "bool", title: "Show pink circle markers", defval: true },
  { id: "showRetFlips", type: "bool", title: "Show Retail color-flip symbols on line", defval: true },
  { id: "extLen", type: "int", title: "Extreme: pivot left/right bars (also window size if not using pivots)", defval: 8, min: 2 },
  { id: "usePivots", type: "bool", title: "Extreme mode: confirmed swing pivots (non-repaint)", defval: true },
  { id: "dedupeBars", type: "int", title: "Extreme: min bars between same-side marks", defval: 6, min: 0 },
  { id: "showExtBG", type: "bool", title: "Extreme: shade background when marked", defval: false },
  { id: "requireSym", type: "bool", title: "Extreme must coincide with a Symmetry Break", defval: false }
];
var plotConfig = [
  { id: "plot0", title: "Institutional (proxy)", color: color.aqua, lineWidth: 2 },
  { id: "plot1", title: "Retail (proxy)", color: color.lime, lineWidth: 2 }
];
var ZERO_COLOR = String(color.new(color.gray, 70));
var THR_COLOR = String(color.new(color.gray, 80));
var THR_FILL = String(color.new(color.gray, 92));
var hlineConfig = [
  { id: "hline_zero", price: 0, title: "Zero", color: ZERO_COLOR, linestyle: "dashed" },
  { id: "hline_plus", price: 50, title: " +Thr", color: THR_COLOR, linestyle: "dashed" },
  { id: "hline_minus", price: -50, title: " -Thr", color: THR_COLOR, linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_thr", plot1: "hline_plus", plot2: "hline_minus", color: THR_FILL }
];
var metadata = {
  title: "Retail vs Banker Net Positions \u2013 Symmetry Break (Institution Focus)",
  shortTitle: "Retail vs Banker Net Positions \u2013 Symmetry Break (Institution Focus)",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var WindowSum = class {
  values = [];
  p = new Float64Array(16);
  n = 0;
  q = new Float64Array(16);
  qn = 0;
  last = NaN;
  next = NaN;
  pending = NaN;
  stepped = false;
  len;
  constructor(length) {
    this.len = Math.floor(length);
  }
  /** Adds `x` to the partials of `q` exactly (Shewchuk) */
  add(x) {
    let q = this.q;
    const n = this.qn;
    let i = 0;
    for (let j = 0; j < n; j++) {
      let y = q[j];
      if (Math.abs(x) < Math.abs(y)) {
        const t = x;
        x = y;
        y = t;
      }
      const hi = x + y;
      const lo = y - (hi - x);
      if (lo !== 0)
        q[i++] = lo;
      x = hi;
    }
    if (i === q.length) {
      const grown = new Float64Array(q.length * 2);
      grown.set(q);
      this.q = q = grown;
    }
    q[i] = x;
    this.qn = i + 1;
  }
  /** The exact sum of the partials of `q` rounded once (round half to even) */
  round() {
    const p = this.q;
    let n = this.qn;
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
  step(value) {
    this.stepped = true;
    if (!(this.len >= 1)) {
      this.pending = NaN;
      this.next = NaN;
      return NaN;
    }
    if (value === void 0 || value === null || !Number.isFinite(value)) {
      this.pending = NaN;
      this.next = this.last;
      return this.last;
    }
    if (this.q.length < this.p.length)
      this.q = new Float64Array(this.p.length);
    this.q.set(this.p.subarray(0, this.n));
    this.qn = this.n;
    const count = this.values.length;
    if (count >= this.len)
      this.add(-this.values[count - this.len]);
    this.add(value);
    this.pending = value;
    this.next = count + 1 >= this.len ? this.round() : NaN;
    return this.next;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    if (Number.isNaN(this.pending))
      return;
    const p = this.p;
    this.p = this.q;
    this.n = this.qn;
    this.q = p;
    this.values.push(this.pending);
    if (this.values.length > this.len * 2 + 1024)
      this.values = this.values.slice(-this.len);
  }
};
var WindowSma = class extends WindowSum {
  div;
  constructor(length) {
    super(length);
    this.div = Math.floor(length);
  }
  step(value) {
    return super.step(value) / this.div;
  }
};
var WindowStdev = class {
  sums;
  squares;
  len;
  constructor(length) {
    this.len = Math.floor(length);
    this.sums = new WindowSum(length);
    this.squares = new WindowSum(length);
  }
  /** The biased variance */
  variance(value) {
    const sum = this.sums.step(value);
    const sq = this.squares.step(value === void 0 || value === null || !Number.isFinite(value) ? NaN : value * value);
    if (this.len <= 0)
      return NaN;
    const mean = sum / this.len;
    return sq / this.len - mean * mean;
  }
  step(value) {
    const v = this.variance(value);
    return Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const L = cfg.extLen;
  const nz = (v) => isNaN(v) ? 0 : v;
  const instColor = (v) => ge(v, 0) ? color.aqua : color.orange;
  const retColor = (v) => ge(v, 0) ? color.lime : color.red;
  const extTopBg = String(color.new(color.aqua, 90));
  const extBotBg = String(color.new(color.orange, 90));
  const symBg = String(color.new(color.fuchsia, 88));
  const net = (u, d) => {
    const tot = u + d;
    return eq(tot, 0) ? 0 : 100 * (u - d) / tot;
  };
  return {
    init() {
      const s = {
        rngMu: new WindowSma(cfg.rngLen),
        rngSd: new WindowStdev(cfg.rngLen),
        ema: taStep.ema(cfg.lenTrend),
        sums: [0, 1, 2, 3].map(() => new WindowSma(cfg.lenNet)),
        instEma: taStep.ema(cfg.smooth),
        retEma: taStep.ema(cfg.smooth),
        sdInst: new WindowStdev(cfg.lenSpike),
        sdRet: new WindowStdev(cfg.lenSpike),
        hi: taStep.highest(),
        lo: taStep.lowest(),
        ph: new PivotStep(L, L, true),
        pl: new PivotStep(L, L, false),
        instNet: [],
        retNet: [],
        plot0: [],
        plot1: [],
        markers: [],
        bgColors: [],
        flags: [0, 1, 2, 3, 4, 5].map(() => []),
        times: [0, 1, 2, 3, 4, 5].map(() => []),
        steps: [],
        vars: { lastIdx: NaN, lastTopIdx: NaN, lastBotIdx: NaN, prevRet: NaN },
        lists: [],
        series: []
      };
      s.steps = [
        s.rngMu,
        s.rngSd,
        s.ema,
        ...s.sums,
        s.instEma,
        s.retEma,
        s.sdInst,
        s.sdRet,
        ...cfg.usePivots ? [s.ph, s.pl] : [s.hi, s.lo]
      ];
      s.lists = [s.markers, s.bgColors, ...s.times];
      s.series = [s.instNet, s.retNet, s.plot0, s.plot1, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const vars = s.vars;
      const bar = bars[i];
      const t = bar.time;
      const { open, close } = bar;
      const volume = bar.volume ?? NaN;
      const rng = i === 0 ? bar.high - bar.low : Math.max(bar.high - bar.low, Math.abs(bar.high - bars[i - 1].close), Math.abs(bar.low - bars[i - 1].close));
      const rngMu = s.rngMu.step(rng);
      const rngSd = s.rngSd.step(rng);
      const ema = s.ema.step(close);
      const zRng = eq(rngSd, 0) ? 0 : (rng - rngMu) / rngSd;
      const upBar = gt(close, open);
      const dnBar = lt(close, open);
      const withTrend = ge(close, ema) && upBar || lt(close, ema) && dnBar;
      const against = ge(close, ema) && dnBar || lt(close, ema) && upBar;
      const isBig = cfg.useZAdapt ? ge(zRng, cfg.zBigBar) : ge(zRng, 0.5);
      const isSmall = cfg.useZAdapt ? le(zRng, cfg.zSmallBar) : le(zRng, -0.5);
      const sumInstUp = s.sums[0].step(withTrend && isBig && upBar ? volume : 0) * cfg.lenNet;
      const sumInstDn = s.sums[1].step(withTrend && isBig && dnBar ? volume : 0) * cfg.lenNet;
      const sumRetUp = s.sums[2].step((against || isSmall) && upBar ? volume : 0) * cfg.lenNet;
      const sumRetDn = s.sums[3].step((against || isSmall) && dnBar ? volume : 0) * cfg.lenNet;
      const v = s.instEma.step(net(sumInstUp, sumInstDn));
      const r = s.retEma.step(net(sumRetUp, sumRetDn));
      s.instNet[i] = v;
      s.retNet[i] = r;
      const prevInst = i > 0 ? s.instNet[i - 1] : NaN;
      const instROC = v - nz(prevInst);
      const retROC = r - nz(i > 0 ? s.retNet[i - 1] : NaN);
      const sdInstROC = s.sdInst.step(instROC);
      const sdRetROC = s.sdRet.step(retROC);
      const hi = cfg.usePivots ? NaN : s.hi.step(prevInst, cfg.extLen - 1);
      const lo = cfg.usePivots ? NaN : s.lo.step(prevInst, cfg.extLen - 1);
      const ph = cfg.usePivots ? s.ph.step(i, v) : NaN;
      const pl = cfg.usePivots ? s.pl.step(i, v) : NaN;
      const zInst = eq(sdInstROC, 0) ? 0 : instROC / sdInstROC;
      const zRet = eq(sdRetROC, 0) ? 0 : retROC / sdRetROC;
      const retQuiet = le(Math.abs(retROC), cfg.retQuietK * sdRetROC);
      const sI = Math.sign(instROC);
      const sR = Math.sign(retROC);
      const opposite = !isNaN(sI) && !isNaN(sR) && sI !== sR;
      const zGapOK = ge(Math.abs(zInst) - Math.abs(zRet), cfg.zGapCut);
      const instBig = ge(Math.abs(instROC), cfg.minInstROC);
      const symBreakRaw = ge(Math.abs(zInst), cfg.zInstCut) && zGapOK && instBig && (retQuiet || opposite);
      const canFire = isNaN(vars.lastIdx) || i - vars.lastIdx > cfg.coolOff;
      const symBreak = symBreakRaw && canFire;
      if (symBreak)
        vars.lastIdx = i;
      const prevRet = vars.prevRet;
      const retFlipUp = !isNaN(r) && !isNaN(prevRet) && r > 0 && prevRet <= 0;
      const retFlipDown = !isNaN(r) && !isNaN(prevRet) && r < 0 && prevRet >= 0;
      if (!isNaN(r))
        vars.prevRet = r;
      const markers = s.markers;
      if (cfg.showRetFlips && retFlipUp) {
        markers.push({
          id: "char0",
          time: t,
          position: "atPriceMiddle",
          price: r,
          shape: "circle",
          color: "transparent",
          text: "\u25B2",
          textColor: color.lime,
          size: "tiny"
        });
      }
      if (cfg.showRetFlips && retFlipDown) {
        markers.push({
          id: "char1",
          time: t,
          position: "atPriceMiddle",
          price: r,
          shape: "circle",
          color: "transparent",
          text: "\u25BC",
          textColor: color.red,
          size: "tiny"
        });
      }
      const newHighNow = !cfg.usePivots && gt(v, hi);
      const newLowNow = !cfg.usePivots && lt(v, lo);
      const pivotTopNow = cfg.usePivots && !isNaN(ph);
      const pivotBotNow = cfg.usePivots && !isNaN(pl);
      const topNowRaw = newHighNow || pivotTopNow;
      const botNowRaw = newLowNow || pivotBotNow;
      const topNow = cfg.requireSym ? topNowRaw && symBreak : topNowRaw;
      const botNow = cfg.requireSym ? botNowRaw && symBreak : botNowRaw;
      const canTop = isNaN(vars.lastTopIdx) || i - vars.lastTopIdx > cfg.dedupeBars;
      const canBot = isNaN(vars.lastBotIdx) || i - vars.lastBotIdx > cfg.dedupeBars;
      const topFire = topNow && canTop;
      const botFire = botNow && canBot;
      if (topFire)
        vars.lastTopIdx = i;
      if (botFire)
        vars.lastBotIdx = i;
      const f = s.flags;
      f[0][i] = retFlipUp;
      f[1][i] = retFlipDown;
      f[2][i] = retFlipUp || retFlipDown;
      f[3][i] = topFire;
      f[4][i] = botFire;
      f[5][i] = symBreak;
      for (let k = 0; k < 6; k++)
        if (f[k][i])
          s.times[k].push(t);
      if (topFire && !isNaN(v)) {
        markers.push({
          id: "char2",
          time: t,
          position: "atPriceMiddle",
          price: v,
          shape: "circle",
          color: "transparent",
          text: "\u25CF",
          textColor: color.aqua,
          size: "tiny"
        });
      }
      if (botFire && !isNaN(v)) {
        markers.push({
          id: "char3",
          time: t,
          position: "atPriceMiddle",
          price: v,
          shape: "circle",
          color: "transparent",
          text: "\u25CF",
          textColor: color.orange,
          size: "tiny"
        });
      }
      if (cfg.showExtBG && topFire)
        s.bgColors.push({ time: t, color: extTopBg });
      if (cfg.showExtBG && botFire)
        s.bgColors.push({ time: t, color: extBotBg });
      if (cfg.shadeBG && symBreak)
        s.bgColors.push({ time: t, color: symBg });
      if (cfg.showMarks && symBreak) {
        markers.push({
          id: "shape4",
          time: t,
          position: "top",
          shape: "circle",
          color: color.fuchsia,
          text: "Break",
          textColor: color.blue,
          size: "tiny"
        });
      }
      s.plot0[i] = { time: t, value: v, color: instColor(v) };
      s.plot1[i] = { time: t, value: r, color: retColor(r) };
    },
    result(s, bars) {
      const n = bars.length;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        hlines: [
          { value: 0, options: { title: "Zero", color: ZERO_COLOR, linestyle: "dashed" } },
          { value: cfg.thrShow, options: { title: " +Thr", color: THR_COLOR, linestyle: "dashed" } },
          { value: -cfg.thrShow, options: { title: " -Thr", color: THR_COLOR, linestyle: "dashed" } }
        ],
        fills: [
          { plot1: "hline_plus", plot2: "hline_minus", colors: new Array(n).fill(THR_FILL) }
        ],
        markers: s.markers.slice(),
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
  { id: "alert0", title: "Retail Flip: Red \u2192 Green", message: "Retail (proxy) crossed above zero \u2014 color changed from red to green." },
  { id: "alert1", title: "Retail Flip: Green \u2192 Red", message: "Retail (proxy) crossed below zero \u2014 color changed from green to red." },
  { id: "alert2", title: "Retail Flip: Either Direction", message: "Retail (proxy) changed color (crossed the zero line)." },
  { id: "alert3", title: "Institutional Extreme HIGH", message: "Institutional proxy reached an extreme HIGH (pivot/window)." },
  { id: "alert4", title: "Institutional Extreme LOW", message: "Institutional proxy reached an extreme LOW (pivot/window)." },
  {
    id: "alert5",
    title: "Symmetry Break (Institution)",
    message: "Institution line made a sudden, outsized move while Retail was quiet or opposite (symmetry broken)."
  }
];
var RetailVsBankerNetPositionsSymmetryBreak = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig,
  alertConditions
};
export {
  RetailVsBankerNetPositionsSymmetryBreak,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

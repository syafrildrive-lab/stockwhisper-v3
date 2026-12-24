import {
  PivotStep,
  createBarRun,
  fullResult,
  isBarSource,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/divergence-for-many-indicators-v4.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  pivotPeriod: 5,
  source: "Close",
  divergenceType: "Regular",
  showNames: "Full",
  showLimit: 1,
  maxPivotPoints: 10,
  maxBars: 100,
  showNumber: true,
  showLast: false,
  dontConfirm: false,
  showLines: true,
  showPivot: false,
  calcMacd: true,
  calcMacdHist: true,
  calcRsi: true,
  calcStoch: true,
  calcCci: true,
  calcMom: true,
  calcObv: true,
  calcVwmacd: true,
  calcCmf: true,
  calcMfi: true,
  calcExternal: false,
  externalSource: "close",
  posRegColor: "#FFEB3B",
  negRegColor: "#311B92",
  posHidColor: "#00E676",
  negHidColor: "#FF5252",
  posTextColor: "#363A45",
  negTextColor: "#FFFFFF",
  regLineStyle: "Solid",
  hidLineStyle: "Dashed",
  regLineWidth: 2,
  hidLineWidth: 1,
  showMas: false,
  ma1Color: "#00E676",
  ma2Color: "#FF5252"
};
var STYLES = ["Solid", "Dashed", "Dotted"];
var inputConfig = [
  { id: "pivotPeriod", type: "int", title: "Pivot Period", defval: 5, min: 1, max: 50 },
  { id: "source", type: "string", title: "Source for Pivot Points", defval: "Close", options: ["Close", "High/Low"] },
  { id: "divergenceType", type: "string", title: "Divergence Type", defval: "Regular", options: ["Regular", "Hidden", "Regular/Hidden"] },
  { id: "showNames", type: "string", title: "Show Indicator Names", defval: "Full", options: ["Full", "First Letter", "Don't Show"] },
  { id: "showLimit", type: "int", title: "Minimum Number of Divergence", defval: 1, min: 1, max: 11 },
  { id: "maxPivotPoints", type: "int", title: "Maximum Pivot Points to Check", defval: 10, min: 1, max: 20 },
  { id: "maxBars", type: "int", title: "Maximum Bars to Check", defval: 100, min: 30, max: 200 },
  { id: "showNumber", type: "bool", title: "Show Divergence Number", defval: true },
  { id: "showLast", type: "bool", title: "Show Only Last Divergence", defval: false },
  { id: "dontConfirm", type: "bool", title: "Don't Wait for Confirmation", defval: false },
  { id: "showLines", type: "bool", title: "Show Divergence Lines", defval: true },
  { id: "showPivot", type: "bool", title: "Show Pivot Points", defval: false },
  { id: "calcMacd", type: "bool", title: "MACD", defval: true },
  { id: "calcMacdHist", type: "bool", title: "MACD Histogram", defval: true },
  { id: "calcRsi", type: "bool", title: "RSI", defval: true },
  { id: "calcStoch", type: "bool", title: "Stochastic", defval: true },
  { id: "calcCci", type: "bool", title: "CCI", defval: true },
  { id: "calcMom", type: "bool", title: "Momentum", defval: true },
  { id: "calcObv", type: "bool", title: "OBV", defval: true },
  { id: "calcVwmacd", type: "bool", title: "VWmacd", defval: true },
  { id: "calcCmf", type: "bool", title: "Chaikin Money Flow", defval: true },
  { id: "calcMfi", type: "bool", title: "Money Flow Index", defval: true },
  { id: "calcExternal", type: "bool", title: "Check External Indicator", defval: false },
  { id: "externalSource", type: "source", title: "External Indicator", defval: "close" },
  { id: "posRegColor", type: "color", title: "Positive Regular Divergence", defval: "#FFEB3B" },
  { id: "negRegColor", type: "color", title: "Negative Regular Divergence", defval: "#311B92" },
  { id: "posHidColor", type: "color", title: "Positive Hidden Divergence", defval: "#00E676" },
  { id: "negHidColor", type: "color", title: "Negative Hidden Divergence", defval: "#FF5252" },
  { id: "posTextColor", type: "color", title: "Positive Divergence Text Color", defval: "#363A45" },
  { id: "negTextColor", type: "color", title: "Negative Divergence Text Color", defval: "#FFFFFF" },
  { id: "regLineStyle", type: "string", title: "Regular Divergence Line Style", defval: "Solid", options: STYLES },
  { id: "hidLineStyle", type: "string", title: "Hdden Divergence Line Style", defval: "Dashed", options: STYLES },
  { id: "regLineWidth", type: "int", title: "Regular Divergence Line Width", defval: 2, min: 1, max: 5 },
  { id: "hidLineWidth", type: "int", title: "Hidden Divergence Line Width", defval: 1, min: 1, max: 5 },
  { id: "showMas", type: "bool", title: "Show MAs 50 & 200", defval: false, inline: "ma12" },
  { id: "ma1Color", type: "color", title: "", defval: "#00E676", inline: "ma12" },
  { id: "ma2Color", type: "color", title: "", defval: "#FF5252", inline: "ma12" }
];
var plotConfig = [
  { id: "plot0", title: "MA 50", color: "#00E676", lineWidth: 1 },
  { id: "plot1", title: "MA 200", color: "#FF5252", lineWidth: 1 }
];
var metadata = {
  title: "Divergence for Many Indicators v4",
  shortTitle: "Divergence for Many Indicators v4",
  overlay: true
};
var MAX_LINES = 400;
var MAX_LABELS = 400;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var nz = (x) => Number.isFinite(x) ? x : 0;
var FULL_NAMES = ["MACD", "Hist", "RSI", "Stoch", "CCI", "MOM", "OBV", "VWMACD", "CMF", "MFI", "Extrn"];
var SHORT_NAMES = ["M", "H", "E", "S", "C", "M", "O", "V", "C", "M", "X"];
var LINE_STYLE = { Solid: "solid", Dashed: "dashed", Dotted: "dotted" };
var Registry = class {
  constructor(max) {
    this.max = max;
  }
  live = [];
  create(data) {
    const obj = { data, deleted: false };
    this.live.push(obj);
    if (this.live.length > this.max + 5) {
      for (const old of this.live.splice(0, this.live.length - this.max))
        old.deleted = true;
    }
    return obj;
  }
  delete(obj) {
    if (!obj || obj.deleted)
      return;
    obj.deleted = true;
    this.live.splice(this.live.indexOf(obj), 1);
  }
};
function addExact(p, n, x) {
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
  p[i] = x;
  return i + 1;
}
function roundExact(p, count) {
  let n = count;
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
var Partials = class {
  p = new Float64Array(64);
  n = 0;
  q = new Float64Array(64);
  m = 0;
  /** The partials with `out` removed (unless NaN) and `x` added, from the committed state, rounded */
  step(out, x) {
    if (this.q.length < this.n + 3)
      this.q = new Float64Array(this.q.length * 2);
    this.q.set(this.p.subarray(0, this.n));
    let m = this.n;
    if (!Number.isNaN(out))
      m = addExact(this.q, m, -out);
    m = addExact(this.q, m, x);
    this.m = m;
    return roundExact(this.q, m);
  }
  commit() {
    const t = this.p;
    this.p = this.q;
    this.q = t;
    this.n = this.m;
  }
};
var WindowSum = class {
  constructor(len) {
    this.len = len;
  }
  values = [];
  sums = new Partials();
  last = NaN;
  next = NaN;
  pending = NaN;
  stepped = false;
  step(x) {
    this.stepped = true;
    this.pending = x;
    if (!Number.isFinite(x))
      return this.next = this.last;
    const count = this.values.length;
    const sum = this.sums.step(count >= this.len ? this.values[count - this.len] : NaN, x);
    return this.next = count + 1 >= this.len ? sum : NaN;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.last = this.next;
    if (!Number.isFinite(this.pending))
      return;
    this.values.push(this.pending);
    this.sums.commit();
  }
};
var WindowSma = class {
  constructor(len) {
    this.len = len;
    this.sum = new WindowSum(len);
  }
  sum;
  step(x) {
    return this.sum.step(x) / this.len;
  }
  commit() {
    this.sum.commit();
  }
};
var WindowVwma = class {
  constructor(len) {
    this.len = len;
    this.num = new WindowSum(len);
    this.den = new WindowSum(len);
  }
  num;
  den;
  step(value, volume) {
    const num = this.num.step(value * volume) / this.len;
    const den = this.den.step(volume) / this.len;
    return den === 0 || Number.isNaN(den) ? NaN : num / den;
  }
  commit() {
    this.num.commit();
    this.den.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const prd = cfg.pivotPeriod;
  const maxpp = cfg.maxPivotPoints;
  const maxbars = cfg.maxBars;
  const useClose = cfg.source === "Close";
  const external = (b) => {
    switch (cfg.externalSource) {
      case "open":
        return b.open;
      case "high":
        return b.high;
      case "low":
        return b.low;
      case "hl2":
        return (b.high + b.low) / 2;
      case "hlc3":
        return (b.high + b.low + b.close) / 3;
      case "ohlc4":
        return (b.open + b.high + b.low + b.close) / 4;
      case "hlcc4":
        return (b.high + b.low + b.close + b.close) / 4;
      case "volume":
        return b.volume ?? NaN;
      default:
        return b.close;
    }
  };
  const enabled = [
    cfg.calcMacd,
    cfg.calcMacdHist,
    cfg.calcRsi,
    cfg.calcStoch,
    cfg.calcCci,
    cfg.calcMom,
    cfg.calcObv,
    cfg.calcVwmacd,
    cfg.calcCmf,
    cfg.calcMfi,
    cfg.calcExternal
  ];
  const names = cfg.showNames === "Full" ? FULL_NAMES : SHORT_NAMES;
  const divColors = [cfg.posRegColor, cfg.negRegColor, cfg.posHidColor, cfg.negHidColor];
  const regStyle = LINE_STYLE[cfg.regLineStyle] ?? "dotted";
  const hidStyle = LINE_STYLE[cfg.hidLineStyle] ?? "dotted";
  const searchRegular = cfg.divergenceType === "Regular" || cfg.divergenceType === "Regular/Hidden";
  const searchHidden = cfg.divergenceType === "Hidden" || cfg.divergenceType === "Regular/Hidden";
  const isPivot = (v) => !isNaN(v) && v !== 0;
  const maxArraySize = 20;
  const startpoint = cfg.dontConfirm ? 0 : 1;
  const namesShown = cfg.showNames !== "Don't Show";
  const allDivergences = new Array(44).fill(NaN);
  const positiveDivergence = (s, src, cond, i) => {
    const { close } = s;
    const { plPositions, plVals } = s.vars;
    const prsc = useClose ? close : s.low;
    if (!(cfg.dontConfirm || gt(src[i], i - 1 >= 0 ? src[i - 1] : NaN) || gt(close[i], i - 1 >= 0 ? close[i - 1] : NaN)))
      return 0;
    for (let x = 0; x <= maxpp - 1; x++) {
      const len = i - plPositions[x] + prd;
      if (plPositions[x] === 0 || len > maxbars)
        break;
      const s0 = i - startpoint >= 0 ? src[i - startpoint] : NaN;
      const sLen = i - len >= 0 ? src[i - len] : NaN;
      const p0 = i - startpoint >= 0 ? prsc[i - startpoint] : NaN;
      if (len > 5 && (cond === 1 && gt(s0, sLen) && lt(p0, nz(plVals[x])) || cond === 2 && lt(s0, sLen) && gt(p0, nz(plVals[x])))) {
        const slope1 = (s0 - sLen) / (len - startpoint);
        let virtualLine1 = s0 - slope1;
        const slope2 = ((i - startpoint >= 0 ? close[i - startpoint] : NaN) - (i - len >= 0 ? close[i - len] : NaN)) / (len - startpoint);
        let virtualLine2 = (i - startpoint >= 0 ? close[i - startpoint] : NaN) - slope2;
        let arrived = true;
        for (let y = 1 + startpoint; y <= len - 1; y++) {
          if (lt(i - y >= 0 ? src[i - y] : NaN, virtualLine1) || lt(nz(i - y >= 0 ? close[i - y] : NaN), virtualLine2)) {
            arrived = false;
            break;
          }
          virtualLine1 -= slope1;
          virtualLine2 -= slope2;
        }
        if (arrived)
          return len;
      }
    }
    return 0;
  };
  const negativeDivergence = (s, src, cond, i) => {
    const { close } = s;
    const { phPositions, phVals } = s.vars;
    const prsc = useClose ? close : s.high;
    if (!(cfg.dontConfirm || lt(src[i], i - 1 >= 0 ? src[i - 1] : NaN) || lt(close[i], i - 1 >= 0 ? close[i - 1] : NaN)))
      return 0;
    for (let x = 0; x <= maxpp - 1; x++) {
      const len = i - phPositions[x] + prd;
      if (phPositions[x] === 0 || len > maxbars)
        break;
      const s0 = i - startpoint >= 0 ? src[i - startpoint] : NaN;
      const sLen = i - len >= 0 ? src[i - len] : NaN;
      const p0 = i - startpoint >= 0 ? prsc[i - startpoint] : NaN;
      if (len > 5 && (cond === 1 && lt(s0, sLen) && gt(p0, nz(phVals[x])) || cond === 2 && gt(s0, sLen) && lt(p0, nz(phVals[x])))) {
        const slope1 = (s0 - sLen) / (len - startpoint);
        let virtualLine1 = s0 - slope1;
        const slope2 = ((i - startpoint >= 0 ? close[i - startpoint] : NaN) - nz(i - len >= 0 ? close[i - len] : NaN)) / (len - startpoint);
        let virtualLine2 = (i - startpoint >= 0 ? close[i - startpoint] : NaN) - slope2;
        let arrived = true;
        for (let y = 1 + startpoint; y <= len - 1; y++) {
          if (gt(i - y >= 0 ? src[i - y] : NaN, virtualLine1) || gt(nz(i - y >= 0 ? close[i - y] : NaN), virtualLine2)) {
            arrived = false;
            break;
          }
          virtualLine1 -= slope1;
          virtualLine2 -= slope2;
        }
        if (arrived)
          return len;
      }
    }
    return 0;
  };
  return {
    fullRunReason: () => !cfg.calcExternal || isBarSource(cfg.externalSource) ? null : "source of another study",
    init() {
      const s = {
        rsiStep: taStep.rsi(14),
        macdStep: taStep.macd(12, 26, 9),
        momStep: taStep.mom(10),
        cciStep: taStep.cci(10),
        obvStep: taStep.obv(),
        stochStep: taStep.stoch(14),
        stkStep: new WindowSma(3),
        fastStep: new WindowVwma(12),
        slowStep: new WindowVwma(26),
        cmfNumStep: new WindowSma(21),
        cmfDenStep: new WindowSma(21),
        mfiStep: taStep.mfi(14),
        ma1Step: cfg.showMas ? new WindowSma(50) : null,
        ma2Step: cfg.showMas ? new WindowSma(200) : null,
        phStep: new PivotStep(prd, prd, true),
        plStep: new PivotStep(prd, prd, false),
        close: [],
        high: [],
        low: [],
        ind: Array.from({ length: 11 }, () => []),
        plot0: [],
        plot1: [],
        markers: [],
        detected: [[], [], [], []],
        times: Array.from({ length: 6 }, () => []),
        steps: [],
        vars: {
          phPositions: new Array(maxArraySize).fill(0),
          plPositions: new Array(maxArraySize).fill(0),
          phVals: new Array(maxArraySize).fill(0),
          plVals: new Array(maxArraySize).fill(0),
          lineRegistry: new Registry(MAX_LINES),
          labelRegistry: new Registry(MAX_LABELS),
          posDivLines: [],
          negDivLines: [],
          posDivLabels: [],
          negDivLabels: [],
          lastPosDivLines: 0,
          lastNegDivLines: 0,
          removeLastPosDivs: false,
          removeLastNegDivs: false
        },
        lists: [],
        series: []
      };
      s.steps = [
        s.rsiStep,
        s.macdStep,
        s.momStep,
        s.cciStep,
        s.obvStep,
        s.stochStep,
        s.stkStep,
        s.fastStep,
        s.slowStep,
        s.cmfNumStep,
        s.cmfDenStep,
        s.mfiStep,
        ...s.ma1Step ? [s.ma1Step] : [],
        ...s.ma2Step ? [s.ma2Step] : [],
        s.phStep,
        s.plStep
      ];
      s.lists = [s.markers, ...s.times];
      s.series = [s.close, s.high, s.low, ...s.ind, s.plot0, s.plot1, ...s.detected];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const close = b.close;
      const high = b.high;
      const low = b.low;
      const volume = b.volume ?? NaN;
      s.close[i] = close;
      s.high[i] = high;
      s.low[i] = low;
      const ind = s.ind;
      const [macd, , hist] = s.macdStep.step(close);
      ind[0][i] = macd ?? NaN;
      ind[1][i] = hist ?? NaN;
      ind[2][i] = s.rsiStep.step(close) ?? NaN;
      ind[3][i] = s.stkStep.step(s.stochStep.step(close, high, low) ?? NaN);
      ind[4][i] = s.cciStep.step(close) ?? NaN;
      ind[5][i] = s.momStep.step(close) ?? NaN;
      ind[6][i] = s.obvStep.step(close, volume) ?? NaN;
      const maFast = s.fastStep.step(close, volume) ?? NaN;
      const maSlow = s.slowStep.step(close, volume) ?? NaN;
      ind[7][i] = maFast - maSlow;
      const cmfv = (close - low - (high - close)) / (high - low) * volume;
      const cmfNum = s.cmfNumStep.step(cmfv);
      const cmfDen = s.cmfDenStep.step(volume);
      ind[8][i] = cmfNum / cmfDen;
      ind[9][i] = s.mfiStep.step(close, volume) ?? NaN;
      ind[10][i] = external(b);
      const ph = s.phStep.step(i, useClose ? close : high);
      const pl = s.plStep.step(i, useClose ? close : low);
      const isPh = isPivot(ph);
      const isPl = isPivot(pl);
      const v = s.vars;
      if (cfg.showPivot && i - prd >= 0) {
        if (isPh) {
          s.markers.push({ time: bars[i - prd].time, position: "aboveBar", shape: "labelDown", color: "rgba(255, 255, 255, 0)", text: "H", textColor: "#FF5252" });
        }
        if (isPl) {
          s.markers.push({ time: bars[i - prd].time, position: "belowBar", shape: "labelUp", color: "rgba(255, 255, 255, 0)", text: "L", textColor: "#00E676" });
        }
      }
      if (isPh) {
        v.phPositions.unshift(i);
        v.phVals.unshift(ph);
        if (v.phPositions.length > maxArraySize) {
          v.phPositions.pop();
          v.phVals.pop();
        }
      }
      if (isPl) {
        v.plPositions.unshift(i);
        v.plVals.unshift(pl);
        if (v.plPositions.length > maxArraySize) {
          v.plPositions.pop();
          v.plVals.pop();
        }
      }
      for (let k = 0; k < 11; k++) {
        const on = enabled[k];
        const src = ind[k];
        allDivergences[k * 4] = on && searchRegular ? positiveDivergence(s, src, 1, i) : 0;
        allDivergences[k * 4 + 1] = on && searchRegular ? negativeDivergence(s, src, 1, i) : 0;
        allDivergences[k * 4 + 2] = on && searchHidden ? positiveDivergence(s, src, 2, i) : 0;
        allDivergences[k * 4 + 3] = on && searchHidden ? negativeDivergence(s, src, 2, i) : 0;
      }
      let totalDiv = 0;
      for (const d of allDivergences)
        totalDiv += Math.round(Math.sign(d));
      if (totalDiv < cfg.showLimit)
        allDivergences.fill(0);
      if (isPl) {
        v.removeLastPosDivs = false;
        v.lastPosDivLines = 0;
      }
      if (isPh) {
        v.removeLastNegDivs = false;
        v.lastNegDivLines = 0;
      }
      const { lineRegistry, labelRegistry, posDivLines, negDivLines, posDivLabels, negDivLabels } = v;
      const deleteOld = (lines) => {
        for (const l of lines)
          lineRegistry.delete(l);
        lines.length = 0;
      };
      const deleteOldLabels = (labels) => {
        for (const l of labels)
          labelRegistry.delete(l);
        labels.length = 0;
      };
      const deleteLast = (count, lines, labels) => {
        if (count > 0 && lines.length >= count) {
          for (let j = 1; j <= count; j++)
            lineRegistry.delete(lines.pop() ?? null);
          if (labels.length > 0)
            labelRegistry.delete(labels.pop() ?? null);
        }
      };
      let textTop = "";
      let textBottom = "";
      const distances = [];
      let numTop = 0;
      let numBottom = 0;
      let topLabelColor = "#FFFFFF";
      let bottomLabelColor = "#FFFFFF";
      let oldPosDivsCanBeRemoved = true;
      let oldNegDivsCanBeRemoved = true;
      const detected = s.detected;
      for (let y = 0; y <= 3; y++)
        detected[y][i] = false;
      for (let x = 0; x <= 10; x++) {
        let divType = -1;
        for (let y = 0; y <= 3; y++) {
          const d = allDivergences[x * 4 + y];
          if (!(d > 0))
            continue;
          divType = y;
          detected[y][i] = true;
          const bottomSide = y % 2 === 0;
          if (bottomSide) {
            numBottom++;
            bottomLabelColor = divColors[y];
          } else {
            numTop++;
            topLabelColor = divColors[y];
          }
          if (distances.includes(d))
            continue;
          distances.push(d);
          const price = useClose ? s.close : bottomSide ? s.low : s.high;
          const newLine = cfg.showLines ? lineRegistry.create({
            time1: bars[i - d].time,
            price1: price[i - d],
            time2: bars[i - startpoint].time,
            price2: price[i - startpoint],
            color: divColors[y],
            style: y < 2 ? regStyle : hidStyle,
            width: y < 2 ? cfg.regLineWidth : cfg.hidLineWidth
          }) : null;
          if (bottomSide) {
            if (oldPosDivsCanBeRemoved) {
              oldPosDivsCanBeRemoved = false;
              if (!cfg.showLast && v.removeLastPosDivs) {
                deleteLast(v.lastPosDivLines, posDivLines, posDivLabels);
                v.lastPosDivLines = 0;
              }
              if (cfg.showLast)
                deleteOld(posDivLines);
            }
            posDivLines.push(newLine);
            v.lastPosDivLines++;
            v.removeLastPosDivs = true;
          } else {
            if (oldNegDivsCanBeRemoved) {
              oldNegDivsCanBeRemoved = false;
              if (!cfg.showLast && v.removeLastNegDivs) {
                deleteLast(v.lastNegDivLines, negDivLines, negDivLabels);
                v.lastNegDivLines = 0;
              }
              if (cfg.showLast)
                deleteOld(negDivLines);
            }
            negDivLines.push(newLine);
            v.lastNegDivLines++;
            v.removeLastNegDivs = true;
          }
        }
        if (divType >= 0 && namesShown) {
          if (divType % 2 === 1)
            textTop += names[x] + "\n";
          else
            textBottom += names[x] + "\n";
        }
      }
      if (namesShown || cfg.showNumber) {
        if (cfg.showNumber && numTop > 0)
          textTop += String(numTop);
        if (cfg.showNumber && numBottom > 0)
          textBottom += String(numBottom);
        if (textTop !== "") {
          if (cfg.showLast)
            deleteOldLabels(negDivLabels);
          negDivLabels.push(labelRegistry.create({
            time: b.time,
            price: i > 0 ? Math.max(high, s.high[i - 1]) : NaN,
            text: textTop,
            color: topLabelColor,
            textColor: cfg.negTextColor,
            style: "label_down"
          }));
        }
        if (textBottom !== "") {
          if (cfg.showLast)
            deleteOldLabels(posDivLabels);
          posDivLabels.push(labelRegistry.create({
            time: b.time,
            price: i > 0 ? Math.min(low, s.low[i - 1]) : NaN,
            text: textBottom,
            color: bottomLabelColor,
            textColor: cfg.posTextColor,
            style: "label_up"
          }));
        }
      }
      const f = [detected[0][i], detected[1][i], detected[2][i], detected[3][i], detected[0][i] || detected[2][i], detected[1][i] || detected[3][i]];
      for (let k = 0; k < 6; k++)
        if (f[k])
          s.times[k].push(b.time);
      s.plot0[i] = s.ma1Step ? { time: b.time, value: s.ma1Step.step(close), color: cfg.ma1Color } : { time: b.time, value: NaN };
      s.plot1[i] = s.ma2Step ? { time: b.time, value: s.ma2Step.step(close), color: cfg.ma2Color } : { time: b.time, value: NaN };
    },
    copyVars(v) {
      const lines = /* @__PURE__ */ new Map();
      const labels = /* @__PURE__ */ new Map();
      const line = (d) => {
        if (!d)
          return null;
        let c = lines.get(d);
        if (!c) {
          c = { data: d.data, deleted: d.deleted };
          lines.set(d, c);
        }
        return c;
      };
      const label = (d) => {
        let c = labels.get(d);
        if (!c) {
          c = { data: d.data, deleted: d.deleted };
          labels.set(d, c);
        }
        return c;
      };
      const lineRegistry = new Registry(MAX_LINES);
      lineRegistry.live = v.lineRegistry.live.map((d) => line(d));
      const labelRegistry = new Registry(MAX_LABELS);
      labelRegistry.live = v.labelRegistry.live.map(label);
      return {
        ...v,
        phPositions: v.phPositions.slice(),
        plPositions: v.plPositions.slice(),
        phVals: v.phVals.slice(),
        plVals: v.plVals.slice(),
        lineRegistry,
        labelRegistry,
        posDivLines: v.posDivLines.map(line),
        negDivLines: v.negDivLines.map(line),
        posDivLabels: v.posDivLabels.map(label),
        negDivLabels: v.negDivLabels.map(label)
      };
    },
    result(s, bars) {
      const n = bars.length;
      const detected = s.detected;
      const last = [0, 1, 2, 3].map((k) => n > 0 && detected[k][n - 1]);
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        lines: s.vars.lineRegistry.live.map((l) => l.data),
        // a label with an na price is not drawn
        labels: s.vars.labelRegistry.live.map((l) => l.data).filter((l) => !isNaN(l.price)),
        alerts: liveAlertStates(alertConditions, s.times, [...last, last[0] || last[2], last[1] || last[3]])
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
  { id: "alert0", title: "Positive Regular Divergence Detected", message: "Positive Regular Divergence Detected" },
  { id: "alert1", title: "Negative Regular Divergence Detected", message: "Negative Regular Divergence Detected" },
  { id: "alert2", title: "Positive Hidden Divergence Detected", message: "Positive Hidden Divergence Detected" },
  { id: "alert3", title: "Negative Hidden Divergence Detected", message: "Negative Hidden Divergence Detected" },
  { id: "alert4", title: "Positive Divergence Detected", message: "Positive Divergence Detected" },
  { id: "alert5", title: "Negative Divergence Detected", message: "Negative Divergence Detected" }
];
var DivergenceForManyIndicatorsV4 = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  DivergenceForManyIndicatorsV4,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

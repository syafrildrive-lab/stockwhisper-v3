import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/big-snapper-alerts.ts
import { taStep } from "oakscriptjs";
var defaultInputs = {
  typeColoured: "HullMA",
  lenColoured: 18,
  typeFast: "EMA",
  lenFast: 21,
  typeMedium: "EMA",
  lenMedium: 55,
  typeSlow: "EMA",
  lenSlow: 89,
  filterOption: "SuperTrend",
  showMALines: true,
  showSuperTrend: false,
  showBollingerBands: false,
  sFactor: 3.618,
  sPd: 5,
  bbLength: 20,
  bbStddev: 2,
  oiLength: 8
};
var inputConfig = [
  { id: "typeColoured", type: "string", title: "Coloured MA Type", defval: "HullMA", options: ["SMA", "EMA", "WMA", "VWMA", "SMMA", "DEMA", "TEMA", "HullMA", "ZEMA", "TMA", "SSMA"] },
  { id: "lenColoured", type: "int", title: "Coloured MA Length", defval: 18, min: 1 },
  { id: "typeFast", type: "string", title: "Fast MA Type", defval: "EMA", options: ["SMA", "EMA", "WMA", "VWMA", "SMMA", "DEMA", "TEMA", "HullMA", "ZEMA", "TMA", "SSMA"] },
  { id: "lenFast", type: "int", title: "Fast MA Length", defval: 21, min: 1 },
  { id: "typeMedium", type: "string", title: "Medium MA Type", defval: "EMA", options: ["SMA", "EMA", "WMA", "VWMA", "SMMA", "DEMA", "TEMA", "HullMA", "ZEMA", "TMA", "SSMA"] },
  { id: "lenMedium", type: "int", title: "Medium MA Length", defval: 55, min: 1 },
  { id: "typeSlow", type: "string", title: "Slow MA Type", defval: "EMA", options: ["SMA", "EMA", "WMA", "VWMA", "SMMA", "DEMA", "TEMA", "HullMA", "ZEMA", "TMA", "SSMA"] },
  { id: "lenSlow", type: "int", title: "Slow MA Length", defval: 89, min: 1 },
  { id: "filterOption", type: "string", title: "Signal Filter", defval: "SuperTrend", options: ["SuperTrend", "3xMATrend", "SuperTrend+3xMA", "MACross", "MACross+ST", "MACross+3xMA", "OutsideIn:MACross", "OutsideIn:MACross+ST", "OutsideIn:MACross+3xMA", "ColouredMA", "No Alerts"] },
  { id: "showMALines", type: "bool", title: "Show MA Lines", defval: true },
  { id: "showSuperTrend", type: "bool", title: "Show SuperTrend", defval: false },
  { id: "showBollingerBands", type: "bool", title: "Show Bollinger Bands", defval: false },
  { id: "sFactor", type: "float", title: "SuperTrend Factor", defval: 3.618, min: 1, step: 0.1 },
  { id: "sPd", type: "int", title: "SuperTrend Length", defval: 5, min: 1 },
  { id: "bbLength", type: "int", title: "Bollinger Length", defval: 20, min: 2 },
  { id: "bbStddev", type: "float", title: "Bollinger StdDevs", defval: 2, min: 0.5, step: 0.1 },
  { id: "oiLength", type: "int", title: "OutsideIn LookBack", defval: 8, min: 1 }
];
var BB_LINE = "rgba(30, 144, 255, 0.8)";
var BB_FILL = "rgba(30, 144, 255, 0.04)";
var ARROW_UP = "rgba(0, 128, 0, 0.8)";
var ARROW_DOWN = "rgba(128, 0, 0, 0.8)";
var plotConfig = [
  { id: "colouredMA", title: "Coloured MA", color: "#1E90FF", lineWidth: 3 },
  { id: "fastMA", title: "Fast MA", color: "#00FF00", lineWidth: 2 },
  { id: "mediumMA", title: "Medium MA", color: "#FF0000", lineWidth: 2 },
  { id: "slowMA", title: "Slow MA", color: "#808080", lineWidth: 2 },
  { id: "superTrend", title: "SuperTrend", color: "#008000", lineWidth: 2 },
  { id: "bbUpper", title: "BB upper", color: BB_LINE, lineWidth: 1 },
  { id: "bbLower", title: "BB lower", color: BB_LINE, lineWidth: 1 }
];
var metadata = {
  title: "Big Snapper Alerts R3.0",
  shortTitle: "SNAPPER",
  overlay: true
};
var SmmaStep = class {
  constructor(len) {
    this.len = len;
  }
  sma = taStep.sma();
  prev = NaN;
  next = NaN;
  step(v) {
    const sma = this.sma.step(v, this.len);
    this.next = isNaN(this.prev) ? sma : (this.prev * (this.len - 1) + v) / this.len;
    return this.next;
  }
  commit() {
    this.sma.commit();
    this.prev = this.next;
  }
};
var SsmaStep = class {
  c1;
  c2;
  c3;
  /** bars stepped, the source and the two results before */
  count = 0;
  src1 = NaN;
  r1 = NaN;
  r2 = NaN;
  nextSrc = NaN;
  next = NaN;
  constructor(len) {
    const pi = Math.PI;
    const a1 = Math.exp(-1.414 * pi / len);
    const b1 = 2 * a1 * Math.cos(1.414 * pi / len);
    this.c2 = b1;
    this.c3 = -(a1 * a1);
    this.c1 = 1 - this.c2 - this.c3;
  }
  step(v) {
    this.nextSrc = v;
    if (isNaN(v))
      this.next = NaN;
    else if (this.count < 2 || isNaN(this.r1) || isNaN(this.r2))
      this.next = v;
    else
      this.next = this.c1 * (v + this.src1) / 2 + this.c2 * this.r1 + this.c3 * this.r2;
    return this.next;
  }
  commit() {
    this.count++;
    this.src1 = this.nextSrc;
    this.r2 = this.r1;
    this.r1 = this.next;
  }
};
function variant(len, type) {
  const sma = (l) => {
    const m = taStep.sma();
    return { step: (v) => m.step(v, l), commit: () => m.commit() };
  };
  const wma = (l) => {
    const m = taStep.wma();
    return { step: (v) => m.step(v, l), commit: () => m.commit() };
  };
  switch (type) {
    case "SMA":
      return sma(len);
    case "EMA":
      return taStep.ema(len);
    case "WMA":
      return wma(len);
    case "VWMA": {
      const m = taStep.vwma(len);
      return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
    }
    case "SMMA":
      return new SmmaStep(len);
    case "DEMA": {
      const e1 = taStep.ema(len);
      const e2 = taStep.ema(len);
      return {
        step: (v) => {
          const a = e1.step(v);
          return 2 * a - e2.step(a);
        },
        commit: () => {
          e1.commit();
          e2.commit();
        }
      };
    }
    case "TEMA": {
      const e1 = taStep.ema(len);
      const e2 = taStep.ema(len);
      const e3 = taStep.ema(len);
      return {
        step: (v) => {
          const a = e1.step(v);
          const b = e2.step(a);
          return 3 * (a - b) + e3.step(b);
        },
        commit: () => {
          e1.commit();
          e2.commit();
          e3.commit();
        }
      };
    }
    case "HullMA": {
      const halfLen = Math.max(1, Math.floor(len / 2));
      const sqrtLen = Math.max(1, Math.round(Math.sqrt(len)));
      const w1 = wma(halfLen);
      const w2 = wma(len);
      const w3 = wma(sqrtLen);
      return {
        step: (v) => w3.step(2 * w1.step(v, 0) - w2.step(v, 0), 0),
        commit: () => {
          w1.commit();
          w2.commit();
          w3.commit();
        }
      };
    }
    case "ZEMA": {
      const v1 = sma(len);
      const e = taStep.ema(len);
      return {
        step: (v) => {
          const a = v1.step(v, 0);
          return a + (a - e.step(a));
        },
        commit: () => {
          v1.commit();
          e.commit();
        }
      };
    }
    case "TMA": {
      const s1 = sma(len);
      const s2 = sma(len);
      return { step: (v) => s2.step(s1.step(v, 0), 0), commit: () => {
        s1.commit();
        s2.commit();
      } };
    }
    case "SSMA":
      return new SsmaStep(len);
    default:
      return sma(len);
  }
}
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
var WindowBb = class {
  sums;
  squares;
  len;
  basis = NaN;
  dev = NaN;
  constructor(length) {
    this.len = Math.floor(length);
    this.sums = new WindowSum(length);
    this.squares = new WindowSum(length);
  }
  step(value) {
    const sum = this.sums.step(value);
    const sq = this.squares.step(value === void 0 || value === null || !Number.isFinite(value) ? NaN : value * value);
    this.basis = sum / this.len;
    if (this.len <= 0) {
      this.dev = NaN;
      return;
    }
    const mean = sum / this.len;
    const v = sq / this.len - mean * mean;
    this.dev = Number.isNaN(v) ? NaN : v > 0 ? Math.sqrt(v) : 0;
  }
  commit() {
    this.sums.commit();
    this.squares.commit();
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fo = cfg.filterOption;
  const uSuperTrendFilter = fo === "SuperTrend";
  const u3xMATrendFilter = fo === "3xMATrend";
  const uBothTrendFilters = fo === "SuperTrend+3xMA";
  const uMACrossFilter = fo === "MACross";
  const uMACrossSTFilter = fo === "MACross+ST";
  const uMACross3xMAFilter = fo === "MACross+3xMA";
  const uOIMACrossFilter = fo === "OutsideIn:MACross";
  const uOISTFilter = fo === "OutsideIn:MACross+ST";
  const uOI3xMAFilter = fo === "OutsideIn:MACross+3xMA";
  const disableAllFilters = fo === "ColouredMA";
  const noAlerts = fo === "No Alerts";
  const warmup = Math.max(cfg.lenColoured, cfg.lenFast, cfg.lenMedium, cfg.lenSlow, cfg.sPd, cfg.bbLength) + 5;
  const bullCss = "#1E90FF";
  const bearCss = "#F08080";
  return {
    init() {
      const mas = [
        variant(cfg.lenColoured, cfg.typeColoured),
        variant(cfg.lenFast, cfg.typeFast),
        variant(cfg.lenMedium, cfg.typeMedium),
        variant(cfg.lenSlow, cfg.typeSlow)
      ];
      const atr = taStep.atr(cfg.sPd);
      const bb = new WindowBb(cfg.bbLength);
      const s = {
        mas,
        atr,
        bb,
        maColoured: [],
        maFast: [],
        clrDirection: [],
        sTrendUp: [],
        sTrendDown: [],
        sTrend: [],
        bbUpper: [],
        bbLower: [],
        counts: Array.from({ length: 8 }, () => []),
        plots: Array.from({ length: 7 }, () => []),
        markers: [],
        arrows: [],
        steps: [...mas, atr, bb],
        vars: {},
        lists: [],
        series: []
      };
      s.lists = [s.markers, s.arrows];
      s.series = [
        s.maColoured,
        s.maFast,
        s.clrDirection,
        s.sTrendUp,
        s.sTrendDown,
        s.sTrend,
        s.bbUpper,
        s.bbLower,
        ...s.counts,
        ...s.plots
      ];
      return s;
    },
    bar(s, i, bars) {
      const bar = bars[i];
      const time = bar.time;
      const close = bar.close;
      const vol = bar.volume ?? 0;
      const maColoured = s.mas[0].step(close, vol);
      const maFast = s.mas[1].step(close, vol);
      const maMedium = s.mas[2].step(close, vol);
      const maSlow = s.mas[3].step(close, vol);
      s.maColoured[i] = maColoured;
      s.maFast[i] = maFast;
      let clrDirection = 1;
      if (i >= 2) {
        if (maColoured > s.maColoured[i - 2])
          clrDirection = 1;
        else if (maColoured < s.maColoured[i - 2])
          clrDirection = -1;
        else
          clrDirection = s.clrDirection[i - 1];
      }
      s.clrDirection[i] = clrDirection;
      let maDirection = 0;
      if (maFast > maMedium && maMedium > maSlow)
        maDirection = 1;
      else if (maFast < maMedium && maMedium < maSlow)
        maDirection = -1;
      const hl2 = (bar.high + bar.low) / 2;
      const atrVal = s.atr.step(bar.high, bar.low, close) ?? 0;
      const sUp = hl2 - cfg.sFactor * atrVal;
      const sDn = hl2 + cfg.sFactor * atrVal;
      let sTrendUp;
      let sTrendDown;
      let sTrend;
      if (i === 0) {
        sTrendUp = sUp;
        sTrendDown = sDn;
        sTrend = 1;
      } else {
        const prevClose = bars[i - 1].close;
        sTrendUp = prevClose > s.sTrendUp[i - 1] ? Math.max(sUp, s.sTrendUp[i - 1]) : sUp;
        sTrendDown = prevClose < s.sTrendDown[i - 1] ? Math.min(sDn, s.sTrendDown[i - 1]) : sDn;
        if (close > s.sTrendDown[i - 1])
          sTrend = 1;
        else if (close < s.sTrendUp[i - 1])
          sTrend = -1;
        else
          sTrend = s.sTrend[i - 1];
      }
      s.sTrendUp[i] = sTrendUp;
      s.sTrendDown[i] = sTrendDown;
      s.sTrend[i] = sTrend;
      const tsl = sTrend === 1 ? sTrendUp : sTrendDown;
      s.bb.step(close);
      const bbBasis = s.bb.basis;
      const bbDev = (s.bb.dev ?? 0) * cfg.bbStddev;
      const bbUpper = bbBasis + bbDev;
      const bbLower = bbBasis - bbDev;
      s.bbUpper[i] = bbUpper;
      s.bbLower[i] = bbLower;
      const [stBuy, stSell, _3xmaBuy, _3xmaSell, hBuy, hSell, macrossBuy, macrossSell] = s.counts;
      if (i === 0) {
        for (const c of s.counts)
          c[i] = 0;
      } else {
        const crossoverFastColoured = s.maFast[i - 1] <= s.maColoured[i - 1] && maFast > maColoured;
        const crossunderFastColoured = s.maFast[i - 1] >= s.maColoured[i - 1] && maFast < maColoured;
        stBuy[i] = clrDirection === 1 && sTrend === 1 ? stBuy[i - 1] + 1 : 0;
        stSell[i] = clrDirection === -1 && sTrend === -1 ? stSell[i - 1] + 1 : 0;
        _3xmaBuy[i] = clrDirection === 1 && close > maFast && maDirection === 1 ? _3xmaBuy[i - 1] + 1 : clrDirection === 1 && maDirection === 1 && _3xmaBuy[i - 1] > 0 ? _3xmaBuy[i - 1] + 1 : 0;
        _3xmaSell[i] = clrDirection === -1 && close < maFast && maDirection === -1 ? _3xmaSell[i - 1] + 1 : clrDirection === -1 && maDirection === -1 && _3xmaSell[i - 1] > 0 ? _3xmaSell[i - 1] + 1 : 0;
        hBuy[i] = clrDirection === 1 ? hBuy[i - 1] + 1 : 0;
        hSell[i] = clrDirection === -1 ? hSell[i - 1] + 1 : 0;
        macrossBuy[i] = crossoverFastColoured ? macrossBuy[i - 1] + 1 : 0;
        macrossSell[i] = crossunderFastColoured ? macrossSell[i - 1] + 1 : 0;
        if (!(i < warmup || noAlerts)) {
          const st3xmaBuyV = _3xmaBuy[i] > 0 && stBuy[i] > 0;
          const st3xmaSellV = _3xmaSell[i] > 0 && stSell[i] > 0;
          const macrossSTBuyV = crossoverFastColoured && sTrend === 1;
          const macrossSTSellV = crossunderFastColoured && sTrend === -1;
          const macross3xMABuyV = crossoverFastColoured && maDirection === 1;
          const macross3xMASellV = crossunderFastColoured && maDirection === -1;
          let oiMACrossBuyV = false;
          let oiMACrossSellV = false;
          if (uOIMACrossFilter || uOISTFilter || uOI3xMAFilter) {
            let highestVal = -Infinity;
            let highestIdx = 0;
            let lowestVal = Infinity;
            let lowestIdx = 0;
            const lookStart = Math.max(0, i - cfg.oiLength + 1);
            for (let j = lookStart; j <= i; j++) {
              if (bars[j].high > highestVal) {
                highestVal = bars[j].high;
                highestIdx = j;
              }
              if (bars[j].low < lowestVal) {
                lowestVal = bars[j].low;
                lowestIdx = j;
              }
            }
            const noiUpper = i - highestIdx;
            const noiLower = i - lowestIdx;
            if (crossunderFastColoured && noiUpper > 0 && highestVal > s.bbUpper[highestIdx]) {
              oiMACrossSellV = true;
            }
            if (crossoverFastColoured && noiLower > 0 && lowestVal < s.bbLower[lowestIdx]) {
              oiMACrossBuyV = true;
            }
          }
          let longSignal = false;
          let shortSignal = false;
          if (uSuperTrendFilter && stBuy[i] === 1)
            longSignal = true;
          if (u3xMATrendFilter && _3xmaBuy[i] === 1)
            longSignal = true;
          if (uBothTrendFilters && st3xmaBuyV && (stBuy[i] === 1 || _3xmaBuy[i] === 1))
            longSignal = true;
          if (uMACrossSTFilter && macrossSTBuyV)
            longSignal = true;
          if (uMACross3xMAFilter && macross3xMABuyV)
            longSignal = true;
          if (uOIMACrossFilter && oiMACrossBuyV)
            longSignal = true;
          if (uOISTFilter && oiMACrossBuyV && sTrend === 1)
            longSignal = true;
          if (uOI3xMAFilter && oiMACrossBuyV && maDirection === 1)
            longSignal = true;
          if (uSuperTrendFilter && stSell[i] === 1)
            shortSignal = true;
          if (u3xMATrendFilter && _3xmaSell[i] === 1)
            shortSignal = true;
          if (uBothTrendFilters && st3xmaSellV && (stSell[i] === 1 || _3xmaSell[i] === 1))
            shortSignal = true;
          if (uMACrossSTFilter && macrossSTSellV)
            shortSignal = true;
          if (uMACross3xMAFilter && macross3xMASellV)
            shortSignal = true;
          if (uOIMACrossFilter && oiMACrossSellV)
            shortSignal = true;
          if (uOISTFilter && oiMACrossSellV && sTrend === -1)
            shortSignal = true;
          if (uOI3xMAFilter && oiMACrossSellV && maDirection === -1)
            shortSignal = true;
          const along = disableAllFilters && hBuy[i] === 1 || uMACrossFilter && macrossBuy[i] === 1;
          const ashort = disableAllFilters && hSell[i] === 1 || uMACrossFilter && macrossSell[i] === 1;
          if (along)
            s.arrows.push({ time, id: "arrow0", value: 1, color: ARROW_UP });
          else if (ashort)
            s.arrows.push({ time, id: "arrow0", value: -1, color: ARROW_DOWN });
          if (longSignal) {
            s.markers.push({ time, position: "belowBar", shape: "arrowUp", color: "#00FF00", text: "Buy" });
          }
          if (shortSignal) {
            s.markers.push({ time, position: "aboveBar", shape: "arrowDown", color: "#800000", text: "Sell" });
          }
        }
      }
      const p = s.plots;
      p[0][i] = { time, value: i < warmup ? NaN : maColoured, color: clrDirection < 0 ? bearCss : bullCss };
      p[1][i] = { time, value: i < warmup || !cfg.showMALines ? NaN : maFast };
      p[2][i] = { time, value: i < warmup || !cfg.showMALines ? NaN : maMedium };
      p[3][i] = { time, value: i < warmup || !cfg.showMALines ? NaN : maSlow };
      p[4][i] = { time, value: i < warmup || !cfg.showSuperTrend ? NaN : tsl, color: sTrend === 1 ? "#008000" : "#800000" };
      p[5][i] = { time, value: cfg.showBollingerBands ? bbUpper : NaN };
      p[6][i] = { time, value: cfg.showBollingerBands ? bbLower : NaN };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          colouredMA: p[0].slice(),
          fastMA: p[1].slice(),
          mediumMA: p[2].slice(),
          slowMA: p[3].slice(),
          superTrend: p[4].slice(),
          bbUpper: p[5].slice(),
          bbLower: p[6].slice()
        },
        // fill(p1, p2, color = dodgerblue, transp = 96, title = "BB fill")
        fills: [{ plot1: "bbUpper", plot2: "bbLower", options: { title: "BB fill", color: BB_FILL } }],
        markers: s.markers.slice(),
        arrows: s.arrows.slice()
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
var BigSnapperAlerts = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  BigSnapperAlerts,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

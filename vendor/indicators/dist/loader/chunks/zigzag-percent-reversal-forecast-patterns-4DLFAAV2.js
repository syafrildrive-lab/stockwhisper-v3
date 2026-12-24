import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/zigzag-percent-reversal-forecast-patterns.ts
import { taStep, str, barTime } from "oakscriptjs";
var defaultInputs = {
  percentMethod: "MANUAL",
  percent: 0.25,
  percentMultiplier: 1,
  showRealPivots: true,
  showZigzagLines: true,
  showPivotPrice: true,
  showTriangleRates: true,
  showAngles: false,
  showPatterns: true,
  showHarmonic: true,
  showTap: true,
  showAbcd: true,
  showBat: true,
  showButterfly: true,
  showGartley: true,
  showCrab: true,
  showShark: true,
  show5o: true,
  showWolfe: true,
  showContria: true,
  showExptria: true,
  showHns: true,
  showProjections: true,
  showProjectionsSquare: true,
  showProjectionsSquareRates: false,
  weightLength: 10,
  err: 5
};
var inputConfig = [
  {
    id: "percentMethod",
    type: "string",
    title: "Method to use for the zigzag reversal range:",
    defval: "MANUAL",
    options: ["MANUAL", "ATR005 * X", "ATR010 * X", "ATR020 * X", "ATR050 * X", "ATR100 * X", "ATR250 * X"]
  },
  { id: "percent", type: "float", title: "Percent of last pivot price for zigzag reversal:", defval: 0.25, min: 0, max: 99 },
  { id: "percentMultiplier", type: "float", title: "Multiplier to apply to ATR if applicable:", defval: 1 },
  { id: "showRealPivots", type: "bool", title: "Show real zigzag pivots:", defval: true },
  { id: "showZigzagLines", type: "bool", title: "Show zigzag lines:", defval: true },
  { id: "showPivotPrice", type: "bool", title: "Show price labels on zigzag:", defval: true },
  { id: "showTriangleRates", type: "bool", title: "Show rate labels on triangles:", defval: true },
  { id: "showAngles", type: "bool", title: "Show Angle Degree information(EXPERIMENTAL):", defval: false },
  { id: "showPatterns", type: "bool", title: "Show Patterns:", defval: true },
  { id: "showHarmonic", type: "bool", title: "Show Harmonic Triangle Pattern:", defval: true },
  { id: "showTap", type: "bool", title: "Show 2/3/4 Tap Patterns:", defval: true },
  { id: "showAbcd", type: "bool", title: "Show AB=CD Pattern:", defval: true },
  { id: "showBat", type: "bool", title: "Show Bat Pattern:", defval: true },
  { id: "showButterfly", type: "bool", title: "Show Butterfly Pattern:", defval: true },
  { id: "showGartley", type: "bool", title: "Show Gartley Pattern:", defval: true },
  { id: "showCrab", type: "bool", title: "Show Crab Pattern:", defval: true },
  { id: "showShark", type: "bool", title: "Show Shark Pattern:", defval: true },
  { id: "show5o", type: "bool", title: "Show 5o Pattern:", defval: true },
  { id: "showWolfe", type: "bool", title: "Show wolfe Pattern:", defval: true },
  { id: "showContria", type: "bool", title: "Show Contracting Triangle Pattern:", defval: true },
  { id: "showExptria", type: "bool", title: "Show Expanding Triangle Pattern:", defval: true },
  { id: "showHns", type: "bool", title: "Show Head and Shoulders Pattern:", defval: true },
  { id: "showProjections", type: "bool", title: "Show projections forecast of zigzag:", defval: true },
  { id: "showProjectionsSquare", type: "bool", title: "Show projections forecast Bounds:", defval: true },
  { id: "showProjectionsSquareRates", type: "bool", title: "Show projections target rates:", defval: false },
  { id: "weightLength", type: "int", title: "", defval: 10 },
  { id: "err", type: "float", title: "", defval: 5 }
];
var TEAL = "#00897B";
var ORANGE = "#FF9800";
var GRAY = "#787B86";
var SILVER = "#B2B5BE";
var SILVER_20 = "rgba(178, 181, 190, 0.8)";
var BLACK = "#363A45";
var BLUE = "#0066ff";
var GRAY_40 = "rgba(120, 123, 134, 0.6)";
var WHITE_40 = "rgba(255, 255, 255, 0.6)";
var plotConfig = [
  { id: "plot0", title: "R", color: GRAY_40, lineWidth: 1, style: "stepline", offset: 1 },
  { id: "plot1", title: "R", color: WHITE_40, lineWidth: 4, style: "circles", offset: 1 }
];
var metadata = {
  title: "[RS]ZigZag Percent Reversal - Forecast - patterns - labels",
  shortTitle: "ZZ",
  overlay: true
};
var MAX_OBJECTS = 50;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > EPS);
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(a - b > EPS);
var nonZero = (x) => !Number.isNaN(x) && Math.abs(x) > EPS;
var Live = class _Live {
  items = [];
  held = /* @__PURE__ */ new Set();
  /** Creates the object for a `var` variable: `slot.ref := new` */
  assign(slot2, o) {
    if (slot2.ref)
      this.held.delete(slot2.ref);
    slot2.ref = o;
    this.held.add(o);
    this.items.push(o);
    if (this.items.length > MAX_OBJECTS + 5) {
      let excess = this.items.length - MAX_OBJECTS;
      this.items = this.items.filter((x) => this.held.has(x) || excess-- <= 0);
    }
  }
  /** line.delete / label.delete of the object of a `var` variable (the variable keeps its reference) */
  delete(slot2) {
    if (!slot2.ref)
      return;
    this.held.delete(slot2.ref);
    const k = this.items.lastIndexOf(slot2.ref);
    if (k >= 0)
      this.items.splice(k, 1);
  }
  /** A copy (the objects themselves are never changed: shared) */
  clone() {
    const c = new _Live();
    c.items = this.items.slice();
    c.held = new Set(this.held);
    return c;
  }
};
var slot = () => ({ ref: null });
var rate = (c, b, a) => (a - b) / (b - c);
var timeRate = (c, b, a) => (0 - (a - b)) / (b - c);
var StatsSite = class _StatsSite {
  constructor(weight) {
    this.weight = weight;
  }
  prevData = NaN;
  prevAvg = NaN;
  prevPos = NaN;
  prevNeg = NaN;
  posDev = 0;
  negDev = 0;
  step(barIndex, data) {
    const weight = this.weight;
    let avg = data;
    if (barIndex >= 1) {
      if (nonZero(data - this.prevData)) {
        avg = weight * data + (1 - weight) * (Number.isNaN(this.prevAvg) ? this.prevData : this.prevAvg);
      } else {
        avg = this.prevAvg;
      }
    }
    const posRange = Math.max(0, data - avg);
    const negRange = Math.min(0, data - avg);
    if (barIndex >= 1) {
      if (nonZero(posRange - this.prevPos))
        this.posDev = weight * posRange + (1 - weight) * this.posDev;
      if (nonZero(negRange - this.prevNeg))
        this.negDev = weight * negRange + (1 - weight) * this.negDev;
    }
    this.prevData = data;
    this.prevAvg = avg;
    this.prevPos = posRange;
    this.prevNeg = negRange;
    return { avg, posDev: this.posDev, negDev: this.negDev };
  }
  clone() {
    return Object.assign(new _StatsSite(this.weight), this);
  }
};
var int = (x) => Number.isFinite(x) ? Math.trunc(x) : NaN;
var nz = (x) => Number.isFinite(x) ? x : 0;
var FIVE_POINT = [
  { name: "Bat", key: "showBat", edc: [-0.5, -0.382], dcb: [-0.886, -0.382], cba: [-2.618, -1.618], eda: [-0.886, -0.886] },
  { name: "Butterfly", key: "showButterfly", edc: [-0.786, -0.786], dcb: [-0.886, -0.382], cba: [-2.618, -1.618], eda: [-1.618, -1.27] },
  { name: "Gartley", key: "showGartley", edc: [-0.618, -0.618], dcb: [-0.886, -0.382], cba: [-2.618, -1.13], eda: [-0.786, -0.786] },
  { name: "Crab", key: "showCrab", edc: [-0.886, -0.886], dcb: [-0.886, -0.382], cba: [-3.618, -2], eda: [-1.618, -1.618] },
  { name: "Shark", key: "showShark", edc: [-0.886, -0.886], dcb: [-1.618, -1.13], cba: [-2.24, -1.27], eda: [-1.13, -0.886] },
  { name: "5o", key: "show5o", edc: [-1.618, -1.13], dcb: [-2.24, -1.618], cba: [-0.5, -0.5], eda: [-0.236, 0.236] },
  { name: "Wolf", key: "showWolfe", edc: [-1.618, -1.27], dcb: [-5, -0], cba: [-1.618, -1.27], eda: [-5, -0] },
  { name: "Contracting Triangle", key: "showContria", edc: [-0.886, -0.236], dcb: [-0.886, -0.236], cba: [-0.886, -0.236], eda: [-0.886, -0.236] },
  { name: "Expanding Triangle", key: "showExptria", edc: [-2.618, -1.125], dcb: [-2.618, -1.125], cba: [-2.618, -1.125], eda: [-2.618, -1.125] }
];
var copySlot = (x) => ({ ref: x.ref });
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const fmt = (v, format) => str.tostring(v, format);
  const atrLength = cfg.percentMethod === "MANUAL" ? 0 : Number(cfg.percentMethod.slice(3, 6));
  const manualPercent = cfg.percent / 100;
  const weight = 2 / (cfg.weightLength + 1);
  const margin = cfg.err / 100;
  const inRange = (v, [low, high]) => le(v, high + margin) && ge(v, low - margin);
  const isHarmonicTriangle = (v) => {
    let found = false;
    for (let k = 1; k <= 12; k++) {
      const level = -Math.pow(1.618, -5 + k);
      if (le(v, level + margin) && ge(v, level - margin))
        found = true;
    }
    return found;
  };
  const TAP = [-1, -1];
  const isAbcd = (cba, dcb) => inRange(cba, [-1.618, -1.27]) && inRange(dcb, [-0.786, -0.618]);
  const angle = (v, format) => `, (sin:${fmt(nz(Math.asin(v) * (180 / 3.1416)), format)}\xBA, cos:${fmt(nz(Math.acos(v) * (180 / 3.1416)), format)}\xBA, tan:${fmt(nz(Math.atan(v) * (180 / 3.1416)), format)}\xBA)`;
  return {
    init() {
      const atr = atrLength > 0 ? taStep.atr(atrLength) : null;
      const s = {
        atr,
        reverse: [],
        steps: atr ? [atr] : [],
        vars: {
          dirUp: null,
          htrack: NaN,
          ltrack: NaN,
          pivot: NaN,
          realPivotTime: NaN,
          htime: NaN,
          ltime: NaN,
          reverseLine: 0,
          timeA: NaN,
          times: [NaN, NaN, NaN, NaN, NaN, NaN],
          prices: [NaN, NaN, NaN, NaN, NaN, NaN],
          lines: new Live(),
          labels: new Live(),
          zigzagLine: slot(),
          midline: slot(),
          priceDevLine: slot(),
          timeDevLine: slot(),
          label0618: slot(),
          label1618: slot(),
          sides: [slot(), slot(), slot(), slot()],
          pivotLabel: slot(),
          rateLines: Array.from({ length: 8 }, () => slot()),
          rateLabels: Array.from({ length: 8 }, () => slot()),
          priceStats: new StatsSite(weight),
          timeStats: new StatsSite(weight)
        },
        lists: [],
        series: []
      };
      s.series = [s.reverse];
      return s;
    },
    copyVars: (v) => ({
      ...v,
      times: v.times.slice(),
      prices: v.prices.slice(),
      lines: v.lines.clone(),
      labels: v.labels.clone(),
      zigzagLine: copySlot(v.zigzagLine),
      midline: copySlot(v.midline),
      priceDevLine: copySlot(v.priceDevLine),
      timeDevLine: copySlot(v.timeDevLine),
      label0618: copySlot(v.label0618),
      label1618: copySlot(v.label1618),
      sides: v.sides.map(copySlot),
      pivotLabel: copySlot(v.pivotLabel),
      rateLines: v.rateLines.map(copySlot),
      rateLabels: v.rateLabels.map(copySlot),
      priceStats: v.priceStats.clone(),
      timeStats: v.timeStats.clone()
    }),
    bar(s, i, bars) {
      const n = bars.length;
      const v = s.vars;
      const { times, prices, lines, labels, zigzagLine, midline, priceDevLine, timeDevLine, label0618, label1618, sides, pivotLabel, rateLines, rateLabels } = v;
      let { dirUp, htrack, ltrack, pivot, realPivotTime, htime, ltime, reverseLine, timeA } = v;
      const bar = bars[i];
      const time = bar.time * 1e3;
      const prevPivot = pivot;
      const atrValue = s.atr ? s.atr.step(bar.high, bar.low, bar.close) ?? NaN : NaN;
      const percent = atrLength > 0 ? atrValue / bar.open * cfg.percentMultiplier : manualPercent;
      if (i >= 1) {
        const prev = bars[i - 1];
        if (dirUp === null)
          dirUp = true;
        const reverseRange = (Number.isNaN(prevPivot) ? 0 : prevPivot) * percent;
        if (dirUp) {
          ltrack = NaN;
          ltime = time;
          if (Number.isNaN(htrack)) {
            if (gt(bar.high, prev.high)) {
              htrack = bar.high;
              htime = time;
            } else {
              htrack = prev.high;
              htime = prev.time * 1e3;
            }
          } else if (gt(bar.high, htrack)) {
            htrack = bar.high;
            htime = time;
          }
          reverseLine = htrack - reverseRange;
          if (le(bar.close, reverseLine)) {
            pivot = htrack;
            realPivotTime = htime;
            dirUp = false;
          }
        }
        if (!dirUp) {
          htrack = NaN;
          htime = NaN;
          if (Number.isNaN(ltrack)) {
            if (lt(bar.low, prev.low)) {
              ltrack = bar.low;
              ltime = time;
            } else {
              ltrack = prev.low;
              ltime = prev.time * 1e3;
            }
          } else if (lt(bar.low, ltrack)) {
            ltrack = bar.low;
            ltime = time;
          }
          reverseLine = ltrack + reverseRange;
          if (ge(bar.close, reverseLine)) {
            pivot = ltrack;
            realPivotTime = ltime;
            dirUp = true;
          }
        }
      }
      s.reverse[i] = reverseLine;
      const priceA = pivot;
      const isUp = dirUp === true;
      const altTime = cfg.showRealPivots ? realPivotTime : time;
      const isNewZig = nonZero(priceA - prevPivot) && nonZero(priceA);
      if (isNewZig) {
        for (let k = 5; k >= 1; k--) {
          times[k] = times[k - 1];
          prices[k] = prices[k - 1];
        }
        times[0] = timeA;
        prices[0] = prevPivot;
        timeA = altTime;
      }
      Object.assign(v, { dirUp, htrack, ltrack, pivot, realPivotTime, htime, ltime, reverseLine, timeA });
      const [timeB, timeC, timeD, timeE, timeF, timeG] = times;
      const [priceB, priceC, priceD, priceE, priceF, priceG] = prices;
      const aAboveB = gt(priceA, priceB);
      if (cfg.showZigzagLines && isNewZig) {
        lines.assign(zigzagLine, { x1: timeA, y1: priceA, x2: timeB, y2: priceB, color: aAboveB ? TEAL : ORANGE, width: 2, style: "solid" });
      }
      const priceStat = v.priceStats.step(i, Math.abs(priceA - priceB));
      const timeStat = v.timeStats.step(i, timeA - timeB);
      const sign = aAboveB ? -1 : 1;
      const targetAvgPrice = aAboveB ? priceA - priceStat.avg : priceA + priceStat.avg;
      const targetPriceUpperDev = aAboveB ? priceA - priceStat.avg - priceStat.negDev : priceA + priceStat.avg + priceStat.negDev;
      const targetPriceLowerDev = aAboveB ? priceA - priceStat.avg - priceStat.posDev : priceA + priceStat.avg + priceStat.posDev;
      const targetPrice0618 = priceA + sign * ((priceStat.avg + priceStat.negDev) * 0.618);
      const targetPrice1618 = priceA + sign * ((priceStat.avg + priceStat.posDev) * 1.618);
      const targetAvgTime = int(timeA + timeStat.avg);
      const targetTimeUpperDev = int(targetAvgTime + timeStat.posDev);
      const targetTimeLowerDev = int(targetAvgTime + timeStat.negDev);
      const targetTime0618 = int(timeA + (timeStat.avg + timeStat.negDev) * 0.618);
      const targetTime1618 = int(timeA + (timeStat.avg + timeStat.posDev) * 1.618);
      const firstRealtimeBar = i === n - 1 && i >= 1;
      if (cfg.showProjections && (isNewZig || firstRealtimeBar)) {
        lines.delete(midline);
        lines.delete(priceDevLine);
        lines.delete(timeDevLine);
        labels.delete(label0618);
        labels.delete(label1618);
        lines.assign(midline, {
          x1: timeA,
          y1: priceA,
          x2: targetAvgTime,
          y2: targetAvgPrice,
          color: ORANGE,
          width: 1,
          style: "dashed",
          extend: "right"
        });
        lines.assign(priceDevLine, {
          x1: targetAvgTime,
          y1: targetPriceLowerDev,
          x2: targetAvgTime,
          y2: targetPriceUpperDev,
          color: BLUE,
          width: 1,
          style: "arrow_both"
        });
        lines.assign(timeDevLine, {
          x1: targetTimeLowerDev,
          y1: targetAvgPrice,
          x2: targetTimeUpperDev,
          y2: targetAvgPrice,
          color: BLUE,
          width: 1,
          style: "arrow_both"
        });
        if (cfg.showProjectionsSquareRates) {
          labels.assign(label0618, {
            x: targetTime1618,
            y: targetPrice1618,
            text: `Target 1.618 @ ${fmt(targetPrice1618, "#.#####")}`,
            style: isUp ? "label_down" : "label_up",
            color: SILVER_20
          });
          labels.assign(label1618, {
            x: targetTime0618,
            y: targetPrice0618,
            text: `Target 0.618 @ ${fmt(targetPrice0618, "#.#####")}`,
            style: isUp ? "label_up" : "label_down",
            color: SILVER_20
          });
        }
      }
      if (cfg.showProjections && cfg.showProjectionsSquare && (isNewZig || firstRealtimeBar)) {
        for (const side2 of sides)
          lines.delete(side2);
        const [x1, y1, x2, y2] = [targetTime0618, targetPrice0618, targetTime1618, targetPrice1618];
        const side = (ax, ay, bx, by) => ({ x1: ax, y1: ay, x2: bx, y2: by, color: GRAY, width: 2, style: "dashed" });
        lines.assign(sides[0], side(x1, y1, x1, y2));
        lines.assign(sides[1], side(x1, y2, x2, y2));
        lines.assign(sides[2], side(x2, y2, x2, y1));
        lines.assign(sides[3], side(x2, y1, x1, y1));
      }
      if ((cfg.showPivotPrice || cfg.showPatterns) && isNewZig) {
        const pGfa = rate(priceG, priceF, priceA);
        const tGfa = timeRate(timeG, timeF, timeA);
        const pGda = rate(priceG, priceD, priceA);
        const tGda = timeRate(timeG, timeD, timeA);
        const pGfe = rate(priceG, priceF, priceE);
        const pGba = rate(priceG, priceB, priceA);
        const tGba = timeRate(timeG, timeB, timeA);
        const pFed = rate(priceF, priceE, priceD);
        const pFeb = rate(priceF, priceE, priceB);
        const tFeb = timeRate(timeF, timeE, timeB);
        const pFcb = rate(priceF, priceC, priceB);
        const pEdc = rate(priceE, priceD, priceC);
        const pEda = rate(priceE, priceD, priceA);
        const tEda = timeRate(timeE, timeD, timeA);
        const pEba = rate(priceE, priceB, priceA);
        const tEba = timeRate(timeE, timeB, timeA);
        const pDcb = rate(priceD, priceC, priceB);
        const tDcb = timeRate(timeD, timeC, timeB);
        const pCba = rate(priceC, priceB, priceA);
        const tCba = timeRate(timeC, timeB, timeA);
        const pivotText = (text) => {
          const shown = cfg.showPivotPrice ? aAboveB ? fmt(priceA, "#.#####") + text : text + fmt(priceA, "#.#####") : text;
          labels.assign(pivotLabel, {
            x: timeA,
            y: priceA,
            text: shown,
            style: aAboveB ? "label_down" : "label_up",
            color: aAboveB ? ORANGE : TEAL
          });
        };
        if (cfg.showPatterns) {
          const validGfa = ge(pFed, -1) && ge(pFeb, -1) && le(pCba, -1) && le(pEda, -1);
          const validGda = le(pFed, -1) && ge(pGfe, -1) && le(pCba, -1) && ge(pDcb, -1);
          const validGba = le(pFeb, -1) && ge(pGfe, -1) && le(pCba, -1) && le(pDcb, -1);
          const validEba = le(pCba, -1) && le(pDcb, -1);
          const validEda = le(pCba, -1) && ge(pDcb, -1);
          const validFcb = ge(pFed, -1) && le(pEdc, -1);
          const validFeb = ge(pEdc, -1) && le(pDcb, -1);
          let list = "\n";
          const add = (on, name) => {
            if (on)
              list += `\u2022 ${name} \u2022
`;
          };
          if (cfg.showHarmonic) {
            add(isHarmonicTriangle(pGfa) && validGfa, "Harmonic Triangle(GFA)");
            add(isHarmonicTriangle(pGda) && validGda, "Harmonic Triangle(GDA)");
            add(isHarmonicTriangle(pGba) && validGba, "Harmonic Triangle(GBA)");
            add(isHarmonicTriangle(pEba) && validEba, "Harmonic Triangle(EBA)");
            add(isHarmonicTriangle(pEda) && validEda, "Harmonic Triangle(EDA)");
            add(isHarmonicTriangle(pCba), "Harmonic Triangle(CBA)");
          }
          if (cfg.showTap) {
            add(inRange(pCba, TAP), "Double Tap(CBA)");
            add(inRange(pEba, TAP) && validEba, "Double Tap(EBA)");
            add(inRange(pEda, TAP) && validEda, "Double Tap(EDA)");
            add(inRange(pEdc, TAP) && inRange(pCba, TAP), "Triple Tap(EDC, CBA)");
            add(inRange(pGfe, TAP) && inRange(pEdc, TAP) && inRange(pCba, TAP), "Quadruple Tap(GFE, EDC, CBA)");
          }
          if (cfg.showAbcd) {
            add(isAbcd(pCba, pDcb), "AB=CD(CBA, DCB)");
            add(isAbcd(pCba, pFcb) && validFcb, "AB=CD(CBA, FCB)");
            add(isAbcd(pEba, pFeb) && validFeb, "AB=CD(EBA, FEB)");
            add(isAbcd(pEda, pFed) && validEda, "AB=CD(EDA, FED)");
          }
          for (const p of FIVE_POINT) {
            if (!cfg[p.key])
              continue;
            const is = (edc, dcb, cba, eda) => inRange(edc, p.edc) && inRange(dcb, p.dcb) && inRange(cba, p.cba) && inRange(eda, p.eda);
            add(is(pEdc, pDcb, pCba, pEda), `${p.name}(EDC, DCB, CBA, EDA)`);
            add(is(pGfe, pFeb, pEba, pGfa) && validEba, `${p.name}(GFE, FEB, EBA, GFA)`);
            add(is(pGfe, pFed, pEda, pGfa) && validEda, `${p.name}(GFE, FED, EDA, GFA)`);
          }
          if (cfg.showHns) {
            add(
              inRange(pFed, [-0.618, -0.09]) && inRange(pFeb, [-0.886, -0.09]) && inRange(pEdc, [-9.999, -1]) && inRange(pEda, [-1.618, -0.09]) && inRange(pDcb, [-1.25, -0.75]) && inRange(pCba, [-0.886, -0.09]),
              "Head and Shoulders(FED, FEB, DCB, EDC, EDA, CBA)"
            );
          }
          pivotText(list);
        } else if (cfg.showPivotPrice) {
          pivotText("");
        }
        if (cfg.showTriangleRates) {
          const draw = (site, priceRate, timeRateValue, x1, y1, x2, y2, up) => {
            const text = `Price: ${fmt(priceRate, "#.###")}${cfg.showAngles ? angle(priceRate, "#") : ""}
Time: ${fmt(timeRateValue, "#.###")}${cfg.showAngles ? angle(timeRateValue, "#.###") : ""}`;
            lines.delete(rateLines[site]);
            labels.delete(rateLabels[site]);
            lines.assign(rateLines[site], { x1, y1, x2, y2, color: GRAY, width: 1, style: "dashed" });
            labels.assign(rateLabels[site], {
              x: Math.round((x1 + x2) / 2),
              y: (y1 + y2) / 2,
              text,
              style: up ? "label_up" : "label_down",
              color: SILVER
            });
          };
          if (lt(pCba, pEdc) && lt(pEdc, pGfe)) {
            draw(0, pGfa, tGfa, timeA, priceA, timeG, priceG, lt(priceA, priceF));
            draw(1, pGda, tGda, timeA, priceA, timeG, priceG, lt(priceA, priceD));
            draw(2, pGba, tGba, timeA, priceA, timeG, priceG, lt(priceA, priceB));
          }
          if (lt(pCba, pEdc)) {
            draw(3, pEda, tEda, timeA, priceA, timeE, priceE, lt(priceA, priceD));
            draw(4, pEba, tEba, timeA, priceA, timeE, priceE, lt(priceA, priceB));
          }
          draw(5, pCba, tCba, timeA, priceA, timeC, priceC, lt(priceA, priceB));
          draw(6, pDcb, tDcb, timeB, priceB, timeD, priceD, lt(priceB, priceC));
          if (lt(pDcb, pFed))
            draw(7, pFeb, tFeb, timeB, priceB, timeF, priceF, lt(priceB, priceE));
        }
      }
    },
    result(s, bars) {
      const n = bars.length;
      const reverse = s.reverse;
      const { lines, labels } = s.vars;
      const plot0 = reverse.map((v, i) => ({ time: barTime(bars, i + 1), value: v }));
      const plot1 = n > 0 ? [{ time: barTime(bars, n), value: reverse[n - 1] }] : [];
      const lineOut = lines.items.filter((l) => [l.x1, l.y1, l.x2, l.y2].every(Number.isFinite)).map((l) => ({
        time1: l.x1 / 1e3,
        price1: l.y1,
        time2: l.x2 / 1e3,
        price2: l.y2,
        color: l.color,
        width: l.width,
        style: l.style,
        ...l.extend ? { extend: l.extend } : {}
      }));
      const labelOut = labels.items.filter((l) => Number.isFinite(l.x) && Number.isFinite(l.y)).map((l) => ({ time: l.x / 1e3, price: l.y, text: l.text, color: l.color, textColor: BLACK, style: l.style, size: "small" }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0, plot1 },
        lines: lineOut,
        labels: labelOut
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
var ZigzagPercentReversalForecastPatterns = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  ZigzagPercentReversalForecastPatterns,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

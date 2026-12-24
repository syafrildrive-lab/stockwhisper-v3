import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/average-candle-bodies-range.ts
import { taStep, color } from "oakscriptjs";
var MA_OPTIONS = ["EMA", "HMA", "RMA", "SMA", "VWMA", "WMA"];
var defaultInputs = {
  smoothingType: "HMA",
  smoothingPeriod: 55,
  volPeriodType: "User Selected",
  volPeriod: 55,
  divisor: 3,
  signalType: "HMA",
  signalPeriod: 14,
  signalLineStrongInput: true,
  acbrIsDirectional: true,
  blineBgInput: true,
  blineBarcolorInput: true,
  blineStrongXInput: false,
  blineWeakXInput: false,
  signalBgInput: false,
  signalBarcolorInput: false,
  signalStrongXInput: false,
  signalWeakXInput: false,
  bgSwatchAbove: String(color.new("#448484", 50)),
  bgSwatchBelow: String(color.new("#5a4484", 50)),
  bgSwatchNeutral: String(color.new("#808080", 100)),
  xoverSwatch: String(color.new("#448484", 0)),
  xunderSwatch: String(color.new("#5a4484", 0)),
  barcolorSwatchAbove: String(color.new("#448484", 0)),
  barcolorSwatchBelow: String(color.new("#5a4484", 0)),
  barcolorSwatchNeutral: String(color.new("#808080", 0))
};
var inputConfig = [
  { id: "smoothingType", type: "string", title: "Smoothing Type", defval: "HMA", options: MA_OPTIONS },
  { id: "smoothingPeriod", type: "int", title: "Period", defval: 55 },
  { id: "volPeriodType", type: "string", title: "Baseline Period Type", defval: "User Selected", options: ["RexDog Self-Adjusting", "User Selected"] },
  { id: "volPeriod", type: "int", title: "Period", defval: 55 },
  { id: "divisor", type: "float", title: "Donchian Calculated Height", defval: 3, min: 0.1, step: 0.1 },
  { id: "signalType", type: "string", title: "Signal Type", defval: "HMA", options: MA_OPTIONS },
  { id: "signalPeriod", type: "int", title: "Period", defval: 14 },
  { id: "signalLineStrongInput", type: "bool", title: "Require Increasing Momentum of Signal Line", defval: true },
  { id: "acbrIsDirectional", type: "bool", title: "ACBR is Directional", defval: true },
  { id: "blineBgInput", type: "bool", title: "Color Background", defval: true },
  { id: "blineBarcolorInput", type: "bool", title: "Color Bars", defval: true },
  { id: "blineStrongXInput", type: "bool", title: "Volatility Advancing", defval: false },
  { id: "blineWeakXInput", type: "bool", title: "Volatility Declining", defval: false },
  { id: "signalBgInput", type: "bool", title: "Color Background", defval: false },
  { id: "signalBarcolorInput", type: "bool", title: "Color Bars", defval: false },
  { id: "signalStrongXInput", type: "bool", title: "Volatility Advancing", defval: false },
  { id: "signalWeakXInput", type: "bool", title: "Volatility Declining", defval: false },
  { id: "bgSwatchAbove", type: "color", title: " + ", defval: defaultInputs.bgSwatchAbove },
  { id: "bgSwatchBelow", type: "color", title: " - ", defval: defaultInputs.bgSwatchBelow },
  { id: "bgSwatchNeutral", type: "color", title: " \xB1 ", defval: defaultInputs.bgSwatchNeutral },
  { id: "xoverSwatch", type: "color", title: " + ", defval: defaultInputs.xoverSwatch },
  { id: "xunderSwatch", type: "color", title: " - ", defval: defaultInputs.xunderSwatch },
  { id: "barcolorSwatchAbove", type: "color", title: " + ", defval: defaultInputs.barcolorSwatchAbove },
  { id: "barcolorSwatchBelow", type: "color", title: " - ", defval: defaultInputs.barcolorSwatchBelow },
  { id: "barcolorSwatchNeutral", type: "color", title: " \xB1 ", defval: defaultInputs.barcolorSwatchNeutral }
];
var RISE_COL = String(color.new("#445b84", 0));
var FALL_COL = String(color.new("#844444", 0));
var SIG_UP_COL = String(color.new("#448484", 0));
var SIG_DOWN_COL = String(color.new("#5a4484", 0));
var BASE_COL = String(color.new("#000000", 75));
var plotConfig = [
  { id: "plot0", title: "Average Candle Bodies Range", color: RISE_COL, lineWidth: 1, style: "columns" },
  { id: "plot1", title: "Signal Line", color: SIG_UP_COL, lineWidth: 2 },
  { id: "plot2", title: "Upper Baseline", color: BASE_COL, lineWidth: 1, style: "area" },
  { id: "plot3", title: "Lower Baseline", color: BASE_COL, lineWidth: 1, style: "area" }
];
var metadata = {
  title: "+ Average Candle Bodies Range",
  shortTitle: "+ AVG CBR",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var visible = (c) => c !== null && !/^#[0-9a-f]{6}00$/i.test(c) && !/^rgba\([^)]*,\s*0(\.0*)?\s*\)$/.test(c) && c !== "transparent";
function maStep(type, len) {
  switch (type) {
    case "EMA": {
      const m = taStep.ema(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "HMA": {
      const m = taStep.hma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "SMA": {
      const m = taStep.sma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    case "RMA": {
      const m = taStep.rma(len);
      return { step: (v) => m.step(v), commit: () => m.commit() };
    }
    case "VWMA": {
      const m = taStep.vwma(len);
      return { step: (v, vol) => m.step(v, vol), commit: () => m.commit() };
    }
    case "WMA": {
      const m = taStep.wma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    default:
      throw new Error("No matching MA type found.");
  }
}
var before = (a, b) => a < b || a === 0 && b === 0 && Object.is(a, -0) && Object.is(b, 0);
var ExtremeStep = class {
  constructor(length, lowest) {
    this.length = length;
    this.lowest = lowest;
    if (!(Math.trunc(length) >= 1))
      throw new Error(`${lowest ? "lowest" : "highest"}: length must be at least 1, got ${length}`);
  }
  /** Indexes (in the non-na values) of the candidates, from the best; values kept by index */
  values = [];
  queue = [];
  head = 0;
  bars = 0;
  pending = NaN;
  stepped = false;
  better(a, b) {
    return this.lowest ? before(a, b) : before(b, a);
  }
  step(value) {
    this.stepped = true;
    this.pending = value;
    const len = Math.trunc(this.length);
    const own = Number.isFinite(value);
    const count = this.values.length + (own ? 1 : 0);
    if (this.bars < len - 1 || count === 0)
      return NaN;
    const from = count - len;
    let h = this.head;
    while (h < this.queue.length && this.queue[h] < from)
      h++;
    if (h === this.queue.length)
      return value;
    const best = this.values[this.queue[h]];
    return own && !this.better(best, value) ? value : best;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.bars++;
    const v = this.pending;
    if (!Number.isFinite(v))
      return;
    const k = this.values.length;
    this.values.push(v);
    const q = this.queue;
    while (q.length > this.head && !this.better(this.values[q[q.length - 1]], v))
      q.pop();
    q.push(k);
    const from = k + 1 - Math.trunc(this.length);
    while (this.head < q.length && q[this.head] < from)
      this.head++;
    if (this.head > 1024 && this.head * 2 > q.length) {
      q.splice(0, this.head);
      this.head = 0;
    }
  }
};
var REX = [5, 9, 24, 50, 100, 200];
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const dir = cfg.acbrIsDirectional;
  const rexMode = cfg.volPeriodType === "RexDog Self-Adjusting";
  const {
    signalLineStrongInput: strong,
    blineBgInput,
    blineBarcolorInput,
    blineStrongXInput,
    blineWeakXInput,
    signalBgInput,
    signalBarcolorInput,
    signalStrongXInput,
    signalWeakXInput
  } = cfg;
  return {
    init() {
      const lengths = rexMode ? REX : [cfg.volPeriod];
      const st = {
        acbrMa: maStep(cfg.smoothingType, cfg.smoothingPeriod),
        signalMa: maStep(cfg.signalType, cfg.signalPeriod),
        his: lengths.map((l) => new ExtremeStep(l, false)),
        los: lengths.map((l) => new ExtremeStep(l, true)),
        x: [taStep.crossover(), taStep.crossunder(), taStep.crossover(), taStep.crossunder(), taStep.crossover(), taStep.crossunder()],
        acbr: [],
        signalLine: [],
        acbrColors: [],
        signalColors: [],
        plots: [[], [], [], []],
        markers: [],
        barColors: [],
        bgColors: [],
        flags: Array.from({ length: 10 }, () => []),
        times: Array.from({ length: 10 }, () => []),
        steps: [],
        vars: {},
        lists: [],
        series: []
      };
      st.steps = [st.acbrMa, st.signalMa, ...st.his, ...st.los, ...st.x];
      st.lists = [st.markers, st.barColors, st.bgColors, ...st.times];
      st.series = [st.acbr, st.signalLine, st.acbrColors, st.signalColors, ...st.plots, ...st.flags];
      return st;
    },
    bar(st, i, bars) {
      const b = bars[i];
      const volume = b.volume ?? NaN;
      let cbRange = 0;
      if (!dir && gt(b.close, b.open))
        cbRange = b.close - b.open;
      else if (!dir && lt(b.close, b.open))
        cbRange = b.open - b.close;
      else if (dir)
        cbRange = b.close - b.open;
      const a = st.acbrMa.step(cbRange, volume);
      st.acbr[i] = a;
      const s = st.signalMa.step(a, volume);
      st.signalLine[i] = s;
      let highestBaseline;
      let lowestBaseline;
      if (rexMode) {
        let hs = 0;
        let ls = 0;
        for (let k = 0; k < REX.length; k++)
          hs = hs + st.his[k].step(a);
        for (let k = 0; k < REX.length; k++)
          ls = ls + st.los[k].step(a);
        highestBaseline = hs / 6;
        lowestBaseline = ls / 6;
      } else {
        highestBaseline = st.his[0].step(a);
        lowestBaseline = st.los[0].step(a);
      }
      const up = dir ? highestBaseline / cfg.divisor : (highestBaseline + lowestBaseline) / cfg.divisor;
      const low = dir ? lowestBaseline / cfg.divisor : NaN;
      const a1 = i > 0 ? st.acbr[i - 1] : NaN;
      const s1 = i > 0 ? st.signalLine[i - 1] : NaN;
      const signalRising = strong && gt(s, s1);
      const signalFalling = strong && lt(s, s1);
      const blineUpperXover = st.x[0].step(a, up);
      const blineUpperXunder = st.x[1].step(a, up);
      const blineLowerXover = st.x[2].step(a, low);
      const blineLowerXunder = st.x[3].step(a, low);
      const signalXover = st.x[4].step(a, s);
      const signalXunder = st.x[5].step(a, s);
      const bgAboveBline = blineBgInput && !dir && gt(a, up);
      const bgBelowBline = blineBgInput && !dir && lt(a, up);
      const barcolorAboveBline = blineBarcolorInput && !dir && gt(a, up);
      const barcolorBelowBline = blineBarcolorInput && !dir && lt(a, up);
      const barcolorBlineStrongX = blineStrongXInput && blineUpperXover && !dir;
      const barcolorBlineWeakX = blineWeakXInput && blineUpperXunder && !dir;
      const dirBgAboveBline = blineBgInput && dir && gt(a, up);
      const dirBgBelowBline = blineBgInput && dir && lt(a, low);
      const dirBgNeutralBline = blineBgInput && dir && lt(a, up) && gt(a, low) || blineBgInput && dir && signalFalling && gt(a, up) || blineBgInput && dir && signalRising && lt(a, low);
      const dirBarcolorAboveBline = blineBarcolorInput && dir && gt(a, up);
      const dirBarcolorBelowBline = blineBarcolorInput && dir && lt(a, low);
      const dirBarcolorNeutralBline = blineBarcolorInput && dir && lt(a, up) && gt(a, low) || blineBarcolorInput && dir && signalFalling && gt(a, up) || blineBarcolorInput && dir && signalRising && lt(a, low);
      const dirBarcolorBlineStrongXUp = blineStrongXInput && dir && blineUpperXover;
      const dirBarcolorBlineStrongXDown = blineStrongXInput && dir && blineLowerXunder;
      const dirBarcolorBlineWeakXUp = blineWeakXInput && dir && blineUpperXunder;
      const dirBarcolorBlineWeakXDown = blineWeakXInput && dir && blineLowerXover;
      const bgAboveSignal = signalBgInput && !dir && gt(a, s);
      const bgBelowSignal = signalBgInput && !dir && lt(a, s);
      const barcolorAboveSignal = signalBarcolorInput && !dir && gt(a, s);
      const barcolorBelowSignal = signalBarcolorInput && !dir && lt(a, s);
      const barcolorSignalStrongX = signalStrongXInput && signalXover && !dir;
      const barcolorSignalWeakX = signalWeakXInput && signalXunder && !dir;
      const dirBgAboveSignal = signalBgInput && dir && gt(a, 0) && gt(a, s);
      const dirBgBelowSignal = signalBgInput && dir && lt(a, 0) && lt(a, s);
      const dirBgNeutralSignal = signalBgInput && dir && gt(a, 0) && lt(a, s) || signalBgInput && dir && lt(a, 0) && gt(a, s) || signalBgInput && dir && gt(a, 0) && gt(a, s) && signalFalling || signalBgInput && dir && lt(a, 0) && lt(a, s) && signalRising;
      const dirBarcolorAboveSignal = signalBarcolorInput && dir && gt(a, 0) && gt(a, s);
      const dirBarcolorBelowSignal = signalBarcolorInput && dir && lt(a, 0) && lt(a, s);
      const dirBarcolorNeutralSignal = signalBarcolorInput && dir && gt(a, 0) && lt(a, s) || signalBarcolorInput && dir && lt(a, 0) && gt(a, s) || signalBarcolorInput && dir && gt(a, 0) && gt(a, s) && signalFalling || signalBarcolorInput && dir && lt(a, 0) && lt(a, s) && signalRising;
      const dirBarcolorSignalStrongXUp = signalStrongXInput && dir && gt(a, 0) && signalXover;
      const dirBarcolorSignalStrongXDown = signalStrongXInput && dir && lt(a, 0) && signalXunder;
      const dirBarcolorSignalWeakX = signalWeakXInput && dir && gt(a, 0) && signalXunder || signalWeakXInput && dir && lt(a, 0) && signalXover;
      let acbrColor = null;
      if (!dir && gt(a, a1))
        acbrColor = RISE_COL;
      else if (!dir && lt(a, a1))
        acbrColor = FALL_COL;
      else if (gt(a, 0) && gt(a, a1) && dir)
        acbrColor = RISE_COL;
      else if (gt(a, 0) && lt(a, a1) && dir)
        acbrColor = FALL_COL;
      else if (lt(a, 0) && lt(a, a1) && dir)
        acbrColor = RISE_COL;
      else if (lt(a, 0) && gt(a, a1) && dir)
        acbrColor = FALL_COL;
      st.acbrColors[i] = acbrColor ?? "transparent";
      let signalColor = null;
      if (gt(s, 0) && gt(s, s1) || lt(s, 0) && lt(s, s1))
        signalColor = SIG_UP_COL;
      else if (lt(s, 0) && gt(s, s1) || gt(s, 0) && lt(s, s1))
        signalColor = SIG_DOWN_COL;
      st.signalColors[i] = signalColor ?? "transparent";
      const { bgSwatchAbove, bgSwatchBelow, bgSwatchNeutral, xoverSwatch, xunderSwatch } = cfg;
      const { barcolorSwatchAbove, barcolorSwatchBelow, barcolorSwatchNeutral } = cfg;
      let aboveBaselineStrongSignal = null;
      if (signalRising && bgAboveBline)
        aboveBaselineStrongSignal = bgSwatchAbove;
      else if (signalRising && bgBelowBline || signalFalling && bgAboveBline || signalFalling && bgBelowBline) {
        aboveBaselineStrongSignal = bgSwatchBelow;
      } else if (signalRising && dirBgAboveBline)
        aboveBaselineStrongSignal = bgSwatchAbove;
      else if (signalFalling && dirBgBelowBline)
        aboveBaselineStrongSignal = bgSwatchBelow;
      else if (dirBgNeutralBline)
        aboveBaselineStrongSignal = bgSwatchNeutral;
      let aboveBaseline = null;
      if (!strong && bgAboveBline)
        aboveBaseline = bgSwatchAbove;
      else if (!strong && bgBelowBline)
        aboveBaseline = bgSwatchBelow;
      else if (!strong && dirBgAboveBline)
        aboveBaseline = bgSwatchAbove;
      else if (!strong && dirBgBelowBline)
        aboveBaseline = bgSwatchBelow;
      else if (dirBgNeutralBline)
        aboveBaseline = bgSwatchNeutral;
      let barColorAboveBaselineStrongSignal = null;
      if (signalRising && barcolorAboveBline)
        barColorAboveBaselineStrongSignal = barcolorSwatchAbove;
      else if (signalRising && barcolorBelowBline || signalFalling && barcolorAboveBline || signalFalling && barcolorBelowBline)
        barColorAboveBaselineStrongSignal = barcolorSwatchBelow;
      else if (signalRising && dirBarcolorAboveBline)
        barColorAboveBaselineStrongSignal = barcolorSwatchAbove;
      else if (signalFalling && dirBarcolorBelowBline)
        barColorAboveBaselineStrongSignal = barcolorSwatchBelow;
      else if (dirBarcolorNeutralBline)
        barColorAboveBaselineStrongSignal = barcolorSwatchNeutral;
      let barColorAboveBaseline = null;
      if (!strong && barcolorAboveBline)
        barColorAboveBaseline = barcolorSwatchAbove;
      else if (!strong && barcolorBelowBline)
        barColorAboveBaseline = barcolorSwatchBelow;
      else if (!strong && dirBarcolorAboveBline)
        barColorAboveBaseline = barcolorSwatchAbove;
      else if (!strong && dirBarcolorBelowBline)
        barColorAboveBaseline = barcolorSwatchBelow;
      else if (dirBarcolorNeutralBline)
        barColorAboveBaseline = barcolorSwatchNeutral;
      let barColorBaselineCrossStrongSignal = null;
      if (signalRising && barcolorBlineStrongX)
        barColorBaselineCrossStrongSignal = xoverSwatch;
      else if (barcolorBlineWeakX)
        barColorBaselineCrossStrongSignal = xunderSwatch;
      else if (signalRising && dirBarcolorBlineStrongXUp || signalFalling && dirBarcolorBlineStrongXDown) {
        barColorBaselineCrossStrongSignal = xoverSwatch;
      } else if (dirBarcolorBlineWeakXUp || dirBarcolorBlineWeakXDown)
        barColorBaselineCrossStrongSignal = xunderSwatch;
      let barColorBaselineCross = null;
      if (!strong && barcolorBlineStrongX)
        barColorBaselineCross = xoverSwatch;
      else if (!strong && barcolorBlineWeakX)
        barColorBaselineCross = xunderSwatch;
      else if (!strong && dirBarcolorBlineStrongXUp)
        barColorBaselineCross = xoverSwatch;
      else if (!strong && dirBarcolorBlineStrongXDown)
        barColorBaselineCross = xoverSwatch;
      else if (!strong && dirBarcolorBlineWeakXUp)
        barColorBaselineCross = xunderSwatch;
      else if (!strong && dirBarcolorBlineWeakXDown)
        barColorBaselineCross = xunderSwatch;
      let aboveSignalLineStrongSignal = null;
      if (signalRising && bgAboveSignal)
        aboveSignalLineStrongSignal = bgSwatchAbove;
      else if (signalRising && bgBelowSignal || signalFalling && bgAboveSignal || signalFalling && bgBelowSignal) {
        aboveSignalLineStrongSignal = bgSwatchBelow;
      } else if (signalRising && dirBgAboveSignal)
        aboveSignalLineStrongSignal = bgSwatchAbove;
      else if (signalFalling && dirBgBelowSignal)
        aboveSignalLineStrongSignal = bgSwatchBelow;
      else if (strong && dirBgNeutralSignal)
        aboveSignalLineStrongSignal = bgSwatchNeutral;
      let aboveSignalLine = null;
      if (!strong && bgAboveSignal)
        aboveSignalLine = bgSwatchAbove;
      else if (!strong && bgBelowSignal)
        aboveSignalLine = bgSwatchBelow;
      else if (!strong && dirBgAboveSignal)
        aboveSignalLine = bgSwatchAbove;
      else if (!strong && dirBgBelowSignal)
        aboveSignalLine = bgSwatchBelow;
      else if (!strong && dirBgNeutralSignal)
        aboveSignalLine = bgSwatchNeutral;
      let barColorAboveSignalLineStrongSignal = null;
      if (signalRising && barcolorAboveSignal)
        barColorAboveSignalLineStrongSignal = barcolorSwatchAbove;
      else if (signalRising && barcolorBelowSignal || signalFalling && barcolorAboveSignal || signalFalling && barcolorBelowSignal)
        barColorAboveSignalLineStrongSignal = barcolorSwatchBelow;
      else if (signalRising && dirBarcolorAboveSignal)
        barColorAboveSignalLineStrongSignal = barcolorSwatchAbove;
      else if (signalFalling && dirBarcolorBelowSignal)
        barColorAboveSignalLineStrongSignal = barcolorSwatchBelow;
      else if (strong && dirBarcolorNeutralSignal)
        barColorAboveSignalLineStrongSignal = barcolorSwatchNeutral;
      let barColorAboveSignalLine = null;
      if (!strong && barcolorAboveSignal)
        barColorAboveSignalLine = barcolorSwatchAbove;
      else if (!strong && barcolorBelowSignal)
        barColorAboveSignalLine = barcolorSwatchBelow;
      else if (!strong && dirBarcolorAboveSignal)
        barColorAboveSignalLine = barcolorSwatchAbove;
      else if (!strong && dirBarcolorBelowSignal)
        barColorAboveSignalLine = barcolorSwatchBelow;
      else if (!strong && dirBarcolorNeutralSignal)
        barColorAboveSignalLine = barcolorSwatchNeutral;
      let barColorSignalLineCrossStrongSignal = null;
      if (signalRising && barcolorSignalStrongX)
        barColorSignalLineCrossStrongSignal = xoverSwatch;
      else if (barcolorSignalWeakX)
        barColorSignalLineCrossStrongSignal = xunderSwatch;
      else if (signalRising && dirBarcolorSignalStrongXUp)
        barColorSignalLineCrossStrongSignal = xoverSwatch;
      else if (signalFalling && dirBarcolorSignalStrongXDown)
        barColorSignalLineCrossStrongSignal = xoverSwatch;
      else if (dirBarcolorSignalWeakX)
        barColorSignalLineCrossStrongSignal = xunderSwatch;
      let barColorSignalLineCross = null;
      if (!strong && barcolorSignalStrongX)
        barColorSignalLineCross = xoverSwatch;
      else if (!strong && barcolorSignalWeakX)
        barColorSignalLineCross = xunderSwatch;
      else if (!strong && dirBarcolorSignalStrongXUp)
        barColorSignalLineCross = xoverSwatch;
      else if (!strong && dirBarcolorSignalStrongXDown)
        barColorSignalLineCross = xoverSwatch;
      else if (!strong && dirBarcolorSignalWeakX)
        barColorSignalLineCross = xunderSwatch;
      const t = bars[i].time;
      [aboveBaselineStrongSignal, aboveBaseline, aboveSignalLineStrongSignal, aboveSignalLine].forEach((c, k) => {
        if (visible(c))
          st.bgColors.push({ id: `bgcolor${k}`, time: t, color: c });
      });
      [
        barColorBaselineCrossStrongSignal,
        barColorBaselineCross,
        barColorSignalLineCrossStrongSignal,
        barColorSignalLineCross,
        barColorAboveBaselineStrongSignal,
        barColorAboveBaseline,
        barColorAboveSignalLineStrongSignal,
        barColorAboveSignalLine
      ].forEach((c, k) => {
        if (c !== null)
          st.barColors.push({ id: `barcolor${k}`, time: t, color: c });
      });
      const bullContTrade = dir && gt(a, 0) && lt(a1, s) && signalXover;
      const bearContTrade = dir && lt(a, 0) && gt(a1, s) && signalXunder;
      if (bullContTrade)
        st.markers.push({ id: "shape0", time: t, position: "bottom", shape: "arrowUp", color: "#445b84" });
      if (bearContTrade)
        st.markers.push({ id: "shape1", time: t, position: "top", shape: "arrowDown", color: "#844444" });
      if (blineLowerXover)
        st.markers.push({ id: "shape3", time: t, position: "bottom", shape: "xcross", color: "#445b84" });
      if (blineUpperXunder)
        st.markers.push({ id: "shape5", time: t, position: "top", shape: "xcross", color: "#844444" });
      const exitLongQuickly = gt(s, 0) && signalXunder;
      const exitShortQuickly = lt(s, 0) && signalXover;
      [
        bullContTrade,
        bearContTrade,
        exitLongQuickly,
        blineUpperXunder,
        // exitLongSlowly = ta.crossunder(acbr, upperBaseline)
        exitShortQuickly,
        blineLowerXover,
        // exitShortSlowly = ta.crossover(acbr, lowerBaseline)
        gt(up, 0) && blineUpperXover || gt(low, 0) && blineLowerXover,
        lt(up, 0) && blineUpperXunder || lt(low, 0) && blineLowerXunder,
        gt(a, 0) && signalXover,
        lt(a, 0) && signalXunder
      ].forEach((f, k) => {
        st.flags[k][i] = f;
        if (f)
          st.times[k].push(t);
      });
      st.plots[0][i] = { time: t, value: a, color: st.acbrColors[i] };
      st.plots[1][i] = { time: t, value: s, color: st.signalColors[i] };
      st.plots[2][i] = { time: t, value: up, color: BASE_COL };
      st.plots[3][i] = { time: t, value: dir ? low : NaN, color: BASE_COL };
    },
    result(st, bars) {
      const n = bars.length;
      const p = st.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice() },
        hlines: [{ value: 0, options: { title: "Zero Line", color: "#000000", linestyle: "dotted" } }],
        markers: st.markers.slice(),
        barColors: st.barColors.slice(),
        bgColors: st.bgColors.slice(),
        alerts: liveAlertStates(alertConditions, st.times, st.flags.map((f) => n > 0 && f[n - 1]))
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
  { id: "alert0", title: "Continuation Trade - Bullish", message: "Bullish continuation trade by ACBR." },
  { id: "alert1", title: "Continuation Trade - Bearish", message: "Bearish continuation trade by ACBR." },
  { id: "alert2", title: "Exit Long Quickly", message: "Exit long trade, by ACBR." },
  { id: "alert3", title: "Exit Long Slowly", message: "Exit long trade, by ACBR." },
  { id: "alert4", title: "Exit Short Quickly", message: "Exit short trade, by ACBR." },
  { id: "alert5", title: "Exit Short Slowly", message: "Exit short trade, by ACBR." },
  { id: "alert6", title: "ACBR Crossing Above Upper Baseline", message: "ACBR has crossed above the upper baseline." },
  { id: "alert7", title: "ACBR Crossing Below Lower Baseline", message: "ACBR has crossed below the lower baseline." },
  { id: "alert8", title: "ACBR Crossing Above Signal Line Trade Entry", message: "ACBR has crossed above the signal line. Possible trade entry." },
  { id: "alert9", title: "ACBR Crossing Below Signal Line Trade Entry", message: "ACBR has crossed below the signal line. Possible trade entry." }
];
var AverageCandleBodiesRange = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  AverageCandleBodiesRange,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

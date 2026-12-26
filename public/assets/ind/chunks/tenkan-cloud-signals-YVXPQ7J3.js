import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  WindowExtreme,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/tenkan-cloud-signals.ts
import { color } from "oakscriptjs";
var BULL_FILL = String(color.new(color.green, 85));
var BEAR_FILL = String(color.new(color.red, 85));
var defaultInputs = {
  tenkanLen: 7,
  kijunLen: 22,
  spanBLen: 44,
  displace: 22,
  showTenkan: true,
  showKijun: false,
  showCloud: true,
  tenkanCol: color.teal,
  kijunCol: color.orange,
  spanACol: color.green,
  spanBCol: color.red,
  bullFill: BULL_FILL,
  bearFill: BEAR_FILL,
  showSignals: true,
  confirmBars: 1
};
var inputConfig = [
  { id: "tenkanLen", type: "int", title: "Tenkan Length", defval: 7, min: 1, group: "Ichimoku Parameters" },
  { id: "kijunLen", type: "int", title: "Kijun Length (calculated)", defval: 22, min: 1, group: "Ichimoku Parameters" },
  { id: "spanBLen", type: "int", title: "Senkou Span B Length", defval: 44, min: 1, group: "Ichimoku Parameters" },
  { id: "displace", type: "int", title: "Cloud Forward Displacement", defval: 22, min: 0, group: "Ichimoku Parameters" },
  { id: "showTenkan", type: "bool", title: "Plot Tenkan Line", defval: true, group: "Visuals" },
  { id: "showKijun", type: "bool", title: "Plot Kijun Line (optional)", defval: false, group: "Visuals" },
  { id: "showCloud", type: "bool", title: "Show Cloud Fill", defval: true, group: "Visuals" },
  { id: "tenkanCol", type: "color", title: "Tenkan Color", defval: color.teal, group: "Visuals" },
  { id: "kijunCol", type: "color", title: "Kijun Color", defval: color.orange, group: "Visuals" },
  { id: "spanACol", type: "color", title: "Span A Color", defval: color.green, group: "Visuals" },
  { id: "spanBCol", type: "color", title: "Span B Color", defval: color.red, group: "Visuals" },
  { id: "bullFill", type: "color", title: "Bull Cloud Fill", defval: BULL_FILL, group: "Visuals" },
  { id: "bearFill", type: "color", title: "Bear Cloud Fill", defval: BEAR_FILL, group: "Visuals" },
  { id: "showSignals", type: "bool", title: "Show Buy/Sell Flags", defval: true, group: "Signals" },
  { id: "confirmBars", type: "int", title: "Confirmation Bars (close)", defval: 1, min: 1, max: 10, group: "Signals" }
];
var plotConfig = [
  { id: "plot0", title: "Tenkan", color: color.teal, lineWidth: 2 },
  { id: "plot1", title: "Kijun (calc)", color: color.orange, lineWidth: 2 },
  { id: "plot2", title: "Senkou Span A", color: color.green, lineWidth: 1 },
  { id: "plot3", title: "Senkou Span B", color: color.red, lineWidth: 1 }
];
var metadata = {
  title: "[codapro] Tenkan Cloud Signals",
  shortTitle: "[codapro] Tenkan Cloud Signals",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var PineExtreme = class {
  constructor(len, isLow) {
    this.len = len;
    this.isLow = isLow;
    this.ring = len + 1;
    this.slot = new Array(this.ring).fill(NaN);
  }
  ring;
  slot;
  ext = NaN;
  extBar = -1;
  stepped = false;
  pBar = 0;
  pX = NaN;
  pExt = NaN;
  pExtBar = -1;
  step(bar, x) {
    const { len, isLow, ring, slot } = this;
    this.stepped = true;
    this.pBar = bar;
    this.pX = x;
    let ext = this.ext;
    let extBar = this.extBar;
    if (isNaN(x)) {
      this.pExt = NaN;
      this.pExtBar = extBar;
      return NaN;
    }
    if (isNaN(ext) || bar - extBar >= len) {
      ext = NaN;
      for (let k = 0; k < len && bar - k >= 0; k++) {
        const v = k === 0 ? x : slot[(bar - k) % ring];
        if (!isNaN(v) && (isNaN(ext) || (isLow ? v <= ext : v >= ext))) {
          ext = v;
          extBar = bar - k;
        }
      }
    } else if (isLow ? x < ext : x > ext) {
      ext = x;
      extBar = bar;
    }
    this.pExt = ext;
    this.pExtBar = extBar;
    return bar < len - 1 ? NaN : ext;
  }
  commit() {
    if (!this.stepped)
      return;
    this.stepped = false;
    this.slot[this.pBar % this.ring] = this.pX;
    this.ext = this.pExt;
    this.extBar = this.pExtBar;
  }
};
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const k = cfg.displace;
  const c = cfg.confirmBars;
  return {
    init() {
      const mids = [cfg.tenkanLen, cfg.kijunLen, cfg.spanBLen].map((len) => ({
        hh: new WindowExtreme(false, len),
        ll: new WindowExtreme(true, len)
      }));
      const lowest = new PineExtreme(c, true);
      const highest = new PineExtreme(c, false);
      const s = {
        mids,
        lowest,
        highest,
        spanA: [],
        spanB: [],
        crossUp: [],
        crossDown: [],
        plot0: [],
        plot1: [],
        cloud: [],
        markers: [],
        steps: [...mids.flatMap((m) => [m.hh, m.ll]), lowest, highest],
        vars: { prevK: NaN, prevB: NaN },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.spanA, s.spanB, s.crossUp, s.crossDown, s.plot0, s.plot1, s.cloud];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const v = s.vars;
      const mid = (m) => (m.hh.step(b.high) + m.ll.step(b.low)) / 2;
      const tenkan = mid(s.mids[0]);
      const kj = mid(s.mids[1]);
      const spanB = mid(s.mids[2]);
      const spanA = (tenkan + kj) / 2;
      s.spanA[i] = spanA;
      s.spanB[i] = spanB;
      const sb = k > 0 ? i - k >= 0 ? s.spanB[i - k] : NaN : spanB;
      const both = !isNaN(kj) && !isNaN(sb);
      s.crossUp[i] = both && kj > sb && v.prevK <= v.prevB;
      s.crossDown[i] = both && kj < sb && v.prevK >= v.prevB;
      if (both) {
        v.prevK = kj;
        v.prevB = sb;
      }
      const aboveNow = gt(kj, sb);
      const belowNow = lt(kj, sb);
      const aboveConfirmed = c === 1 ? aboveNow : aboveNow && gt(s.lowest.step(i, kj - sb), 0);
      const belowConfirmed = c === 1 ? belowNow : belowNow && lt(s.highest.step(i, kj - sb), 0);
      const j = i - (c - 1);
      const buySignal = cfg.showSignals && j >= 0 && s.crossUp[j] && aboveConfirmed;
      const sellSignal = cfg.showSignals && j >= 0 && s.crossDown[j] && belowConfirmed;
      const t = b.time;
      if (buySignal) {
        s.markers.push({
          time: t,
          position: "belowBar",
          shape: "flag",
          color: String(color.new(color.lime, 0)),
          text: "BUY",
          textColor: color.black,
          size: "small"
        });
      }
      if (sellSignal) {
        s.markers.push({
          time: t,
          position: "aboveBar",
          shape: "flag",
          color: String(color.new(color.red, 0)),
          text: "SELL",
          textColor: color.white,
          size: "small"
        });
      }
      s.plot0[i] = { time: t, value: cfg.showTenkan ? tenkan : NaN, color: cfg.tenkanCol };
      s.plot1[i] = { time: t, value: cfg.showKijun ? kj : NaN, color: cfg.kijunCol };
      s.cloud[i] = cfg.showCloud ? ge(spanA, spanB) ? cfg.bullFill : cfg.bearFill : "transparent";
    },
    result(s, bars) {
      const interval = barInterval(bars);
      const shifted = (vals, col) => bars.map((_b, i) => ({
        time: barTime(bars, i + k, interval),
        value: vals[i],
        color: col
      }));
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: s.plot0.slice(),
          plot1: s.plot1.slice(),
          plot2: shifted(s.spanA, cfg.spanACol),
          plot3: shifted(s.spanB, cfg.spanBCol)
        },
        fills: [{ plot1: "plot2", plot2: "plot3", options: { title: "Cloud Fill" }, colors: s.cloud.slice() }],
        markers: s.markers.slice()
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
var TenkanCloudSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  TenkanCloudSignals,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

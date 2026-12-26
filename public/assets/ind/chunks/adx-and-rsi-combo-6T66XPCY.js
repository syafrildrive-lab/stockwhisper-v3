import {
  WindowSma,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/adx-and-rsi-combo.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  len1: 2,
  len2: 5,
  rs1: true,
  rs2: true,
  ut: true,
  len: 5
};
var inputConfig = [
  { id: "len1", type: "int", title: "RSI1 Length", defval: 2, min: 1 },
  { id: "len2", type: "int", title: "RSI2 Length", defval: 5, min: 1 },
  { id: "rs1", type: "bool", title: "Simple RSI(2)", defval: true },
  { id: "rs2", type: "bool", title: "Simple RSI(5)", defval: true },
  { id: "ut", type: "bool", title: "Show RSI Triggers", defval: true },
  { id: "len", type: "int", title: "ADX Length", defval: 5 }
];
var PURPLE = String(color.new(color.purple, 0));
var GREEN = String(color.new(color.green, 0));
var RED = String(color.new(color.red, 0));
var BLACK = String(color.new(color.black, 0));
var BAND_FILL = String(color.new(color.purple, 90));
var plotConfig = [
  { id: "plot0", title: "RSI1", color: PURPLE, lineWidth: 4 },
  { id: "plot1", title: "RSI2", color: PURPLE, lineWidth: 1 },
  { id: "plot2", title: "DI+", color: GREEN, lineWidth: 1 },
  { id: "plot3", title: "DI-", color: RED, lineWidth: 1 },
  { id: "plot4", title: "ADX", color: BLACK, lineWidth: 1 }
];
var hlineConfig = [
  { id: "hline_upper", price: 85, title: "Upper Level", color: "#787B86", linestyle: "dashed" },
  { id: "hline_lower", price: 15, title: "Lower Level", color: "#787B86", linestyle: "dashed" }
];
var fillConfig = [
  { id: "fill_bands", plot1: "hline_upper", plot2: "hline_lower", color: BAND_FILL, title: "Band Fill" }
];
var metadata = {
  title: "ADX and RSI Combo",
  shortTitle: "ADX&RSI",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.len;
  const avg = (simple, l) => simple ? new WindowSma(l) : taStep.rma(l);
  const val = (v) => Number.isFinite(v) ? v : NaN;
  const nz = (x) => Number.isFinite(x) ? x : 0;
  const rsiOf = (u, d) => eq(d, 0) ? 100 : eq(u, 0) ? 0 : 100 - 100 / (1 + u / d);
  return {
    init() {
      const up1 = avg(cfg.rs1, cfg.len1);
      const down1 = avg(cfg.rs1, cfg.len1);
      const up2 = avg(cfg.rs2, cfg.len2);
      const down2 = avg(cfg.rs2, cfg.len2);
      const adx = taStep.rma(len);
      const s = {
        up1,
        down1,
        up2,
        down2,
        adx,
        rsi2: [],
        plots: Array.from({ length: 5 }, () => []),
        markers: [],
        steps: [up1, down1, up2, down2, adx],
        vars: { sTr: 0, sPlus: 0, sMinus: 0 },
        lists: [],
        series: []
      };
      s.lists = [s.markers];
      s.series = [s.rsi2, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      const b = bars[i];
      const t = b.time;
      const change = i > 0 ? b.close - bars[i - 1].close : NaN;
      const gain = Math.max(change, 0);
      const loss = -Math.min(change, 0);
      const rsi = rsiOf(s.up1.step(gain), s.down1.step(loss));
      const rsi2 = rsiOf(s.up2.step(gain), s.down2.step(loss));
      s.rsi2[i] = rsi2;
      const pc = i > 0 ? isNaN(bars[i - 1].close) ? 0 : bars[i - 1].close : 0;
      const ph = i > 0 ? isNaN(bars[i - 1].high) ? 0 : bars[i - 1].high : 0;
      const pl = i > 0 ? isNaN(bars[i - 1].low) ? 0 : bars[i - 1].low : 0;
      const tr = Math.max(Math.max(b.high - b.low, Math.abs(b.high - pc)), Math.abs(b.low - pc));
      const dmPlus = gt(b.high - ph, pl - b.low) ? Math.max(b.high - ph, 0) : 0;
      const dmMinus = gt(pl - b.low, b.high - ph) ? Math.max(pl - b.low, 0) : 0;
      v.sTr = nz(v.sTr) - nz(v.sTr) / len + tr;
      v.sPlus = nz(v.sPlus) - nz(v.sPlus) / len + dmPlus;
      v.sMinus = nz(v.sMinus) - nz(v.sMinus) / len + dmMinus;
      const diPlus = v.sPlus / v.sTr * 100;
      const diMinus = v.sMinus / v.sTr * 100;
      const dx = Math.abs(diPlus - diMinus) / (diPlus + diMinus) * 100;
      const adx = s.adx.step(Number.isFinite(dx) ? dx : NaN);
      if (i >= 1) {
        const prev = s.rsi2[i - 1];
        if (cfg.ut && lt(prev, 15) && gt(rsi2, prev)) {
          s.markers.push({ time: t, position: "atPriceMiddle", price: rsi2, shape: "triangleUp", color: GREEN });
        }
        if (cfg.ut && gt(prev, 85) && lt(rsi2, prev)) {
          s.markers.push({ time: t, position: "atPriceMiddle", price: rsi2, shape: "triangleDown", color: RED });
        }
      }
      const p = s.plots;
      p[0][i] = { time: t, value: val(rsi), color: PURPLE };
      p[1][i] = { time: t, value: val(rsi2), color: PURPLE };
      p[2][i] = { time: t, value: val(diPlus), color: GREEN };
      p[3][i] = { time: t, value: val(diMinus), color: RED };
      p[4][i] = { time: t, value: val(adx), color: BLACK };
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: p[0].slice(), plot1: p[1].slice(), plot2: p[2].slice(), plot3: p[3].slice(), plot4: p[4].slice() },
        hlines: hlineConfig.map((h) => ({ value: h.price, options: { title: h.title, color: h.color, linestyle: h.linestyle } })),
        fills: [{ plot1: "hline_upper", plot2: "hline_lower", options: { title: "Band Fill", color: BAND_FILL } }],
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
var AdxAndRsiCombo = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hlineConfig,
  fillConfig
};
export {
  AdxAndRsiCombo,
  calculate,
  createRun,
  defaultInputs,
  fillConfig,
  hlineConfig,
  inputConfig,
  metadata,
  plotConfig
};

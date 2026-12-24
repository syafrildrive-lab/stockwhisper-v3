import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/obv-ad-oscillators-with-dual-smoothing-options.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  colLongOBV: color.blue,
  colLongCDV: color.red,
  colLongAD: color.orange,
  colLongVPT: color.green,
  colRSIOBV: color.lime,
  colRSICDV: color.red,
  colRSIAD: color.purple,
  colRSIVPT: color.yellow,
  colRSIMFI: color.aqua,
  plotLong: false,
  plotShort: true,
  showLongOBV: false,
  showLongCDV: false,
  showLongAD: true,
  showLongVPT: true,
  showRSIOBV: true,
  showRSICDV: true,
  showRSIAD: false,
  showRSIVPT: false,
  showRSIMFI: false,
  showOBVJerkBG: false,
  showCDVJerkBG: false,
  stackBG: false,
  jerkLen: 20,
  jerkFrac: 0.8,
  coolBars: 5,
  maTypeLong: "Ehlers DSMA",
  maLenLong: 377,
  vptScaleLong: 610,
  rsiLen: 14
};
var inputConfig = [
  { id: "colLongOBV", type: "color", title: "Long OBV", defval: color.blue, group: "Line Colours" },
  { id: "colLongCDV", type: "color", title: "Long CDV", defval: color.red, group: "Line Colours" },
  { id: "colLongAD", type: "color", title: "Long AD", defval: color.orange, group: "Line Colours" },
  { id: "colLongVPT", type: "color", title: "Long VPT", defval: color.green, group: "Line Colours" },
  { id: "colRSIOBV", type: "color", title: "RSI OBV", defval: color.lime, group: "Line Colours" },
  { id: "colRSICDV", type: "color", title: "RSI CDV", defval: color.red, group: "Line Colours" },
  { id: "colRSIAD", type: "color", title: "RSI AD", defval: color.purple, group: "Line Colours" },
  { id: "colRSIVPT", type: "color", title: "RSI VPT", defval: color.yellow, group: "Line Colours" },
  { id: "colRSIMFI", type: "color", title: "RSI MFI", defval: color.aqua, group: "Line Colours" },
  { id: "plotLong", type: "bool", title: "Plot Long\u2011Period Oscillators", defval: false, group: "General" },
  { id: "plotShort", type: "bool", title: "Plot RSI Pane (visual only)", defval: true, group: "General" },
  { id: "showLongOBV", type: "bool", title: "Long OBV", defval: false, group: "Long Components" },
  { id: "showLongCDV", type: "bool", title: "Long CDV", defval: false, group: "Long Components" },
  { id: "showLongAD", type: "bool", title: "Long AD", defval: true, group: "Long Components" },
  { id: "showLongVPT", type: "bool", title: "Long VPT", defval: true, group: "Long Components" },
  { id: "showRSIOBV", type: "bool", title: "RSI OBV", defval: true, group: "RSI Components" },
  { id: "showRSICDV", type: "bool", title: "RSI CDV", defval: true, group: "RSI Components" },
  { id: "showRSIAD", type: "bool", title: "RSI AD", defval: false, group: "RSI Components" },
  { id: "showRSIVPT", type: "bool", title: "RSI VPT", defval: false, group: "RSI Components" },
  { id: "showRSIMFI", type: "bool", title: "RSI MFI", defval: false, group: "RSI Components" },
  { id: "showOBVJerkBG", type: "bool", title: "Background on OBV Jerk", defval: false, group: "Jerk BG" },
  { id: "showCDVJerkBG", type: "bool", title: "Background on CDV Jerk", defval: false, group: "Jerk BG" },
  { id: "stackBG", type: "bool", title: "Stacked Jerk Filter", defval: false, group: "Jerk BG" },
  { id: "jerkLen", type: "int", title: "Jerk look\u2011back", defval: 20, min: 1, group: "Jerk BG" },
  { id: "jerkFrac", type: "float", title: "Threshold fraction", defval: 0.8, step: 0.05, group: "Jerk BG" },
  { id: "coolBars", type: "int", title: "Cool\u2011down bars", defval: 5, min: 1, group: "Jerk BG" },
  { id: "maTypeLong", type: "string", title: "Long MA Type", defval: "Ehlers DSMA", options: ["None", "SMA", "Ehlers DSMA"], group: "Long Period" },
  { id: "maLenLong", type: "int", title: "Long MA Length", defval: 377, min: 1, group: "Long Period" },
  { id: "vptScaleLong", type: "float", title: "Long VPT Scale", defval: 610, step: 0.1, group: "Long Period" },
  { id: "rsiLen", type: "int", title: "RSI Length", defval: 14, group: "Volume RSI" }
];
var plotConfig = [
  { id: "plot0", title: "Long OBV", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Long AD", color: color.orange, lineWidth: 1 },
  { id: "plot2", title: "Long CDV", color: color.red, lineWidth: 1 },
  { id: "plot3", title: "Long VPT", color: color.green, lineWidth: 1 },
  { id: "plot4", title: "RSI OBV", color: color.lime, lineWidth: 1 },
  { id: "plot5", title: "RSI CDV", color: color.red, lineWidth: 1 },
  { id: "plot6", title: "RSI AD", color: color.purple, lineWidth: 1 },
  { id: "plot7", title: "RSI VPT", color: color.yellow, lineWidth: 1 },
  { id: "plot8", title: "RSI MFI", color: color.aqua, lineWidth: 1 }
];
var metadata = {
  title: "OBV, AD, VPT & CDV Oscillators  |  Jerk Flow Stack",
  shortTitle: "VolOscSets",
  overlay: false,
  format: "volume"
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => !isNaN(a) && !isNaN(b) && Math.abs(a - b) <= EPS;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const maStep = () => {
    if (cfg.maTypeLong === "SMA") {
      const m = taStep.sma();
      return { step: (v) => m.step(v, cfg.maLenLong) ?? NaN, commit: () => m.commit() };
    }
    if (cfg.maTypeLong === "Ehlers DSMA") {
      const m1 = taStep.sma();
      const m2 = taStep.sma();
      return {
        step: (v) => {
          const s1 = m1.step(v, cfg.maLenLong) ?? NaN;
          const s2 = m2.step(s1, cfg.maLenLong) ?? NaN;
          return 2 * s1 - s2;
        },
        commit: () => {
          m1.commit();
          m2.commit();
        }
      };
    }
    return { step: () => NaN, commit: () => {
    } };
  };
  const opa = (v, thr) => Math.trunc(Math.min(Math.abs(v) / thr, 1) * 20);
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const longColor = String(color.new(color.green, 70));
  const shortColor = String(color.new(color.red, 70));
  const coolOK = (last, i) => isNaN(last) || i - last > cfg.coolBars;
  const L = cfg.plotLong;
  const R = cfg.plotShort;
  const shown = [
    L && cfg.showLongOBV,
    L && cfg.showLongAD,
    L && cfg.showLongCDV,
    L && cfg.showLongVPT,
    R && cfg.showRSIOBV,
    R && cfg.showRSICDV,
    R && cfg.showRSIAD,
    R && cfg.showRSIVPT,
    R && cfg.showRSIMFI
  ];
  const jerkBg = cfg.showOBVJerkBG || cfg.showCDVJerkBG || cfg.stackBG;
  const colors = [
    cfg.colLongOBV,
    cfg.colLongAD,
    cfg.colLongCDV,
    cfg.colLongVPT,
    cfg.colRSIOBV,
    cfg.colRSICDV,
    cfg.colRSIAD,
    cfg.colRSIVPT,
    cfg.colRSIMFI
  ];
  return {
    init() {
      const s = {
        closeChange: taStep.change(),
        obvCum: taStep.cum(),
        adCum: taStep.cum(),
        cdvCum: taStep.cum(),
        vptCum: taStep.cum(),
        maOBV: maStep(),
        maAD: maStep(),
        maCDV: maStep(),
        maVPT: maStep(),
        rsiOBVStep: taStep.rsi(cfg.rsiLen),
        rsiCDVStep: taStep.rsi(cfg.rsiLen),
        rsiADStep: taStep.rsi(cfg.rsiLen),
        rsiVPTStep: taStep.rsi(cfg.rsiLen),
        mfiStep: taStep.mfi(cfg.rsiLen),
        jerkOBV1: taStep.change(),
        jerkOBV2: taStep.change(),
        jerkCDV1: taStep.change(),
        jerkCDV2: taStep.change(),
        thrOBVStep: taStep.highest(),
        thrCDVStep: taStep.highest(),
        medianStep: taStep.median(20),
        atrStep: taStep.atr(14),
        atr: [],
        plotData: Array.from({ length: 9 }, () => []),
        bgColors: [],
        steps: [],
        vars: { lastLong: NaN, lastShort: NaN },
        lists: [],
        series: []
      };
      const used = [
        [s.closeChange, true],
        [s.obvCum, true],
        [s.adCum, true],
        [s.cdvCum, true],
        [s.vptCum, true],
        [s.maOBV, shown[0]],
        [s.maAD, shown[1]],
        [s.maCDV, shown[2]],
        [s.maVPT, shown[3]],
        [s.rsiOBVStep, shown[4]],
        [s.rsiCDVStep, shown[5]],
        [s.rsiADStep, shown[6]],
        [s.rsiVPTStep, shown[7]],
        [s.mfiStep, shown[8]],
        [s.jerkOBV1, jerkBg],
        [s.jerkOBV2, jerkBg],
        [s.jerkCDV1, jerkBg],
        [s.jerkCDV2, jerkBg],
        [s.thrOBVStep, jerkBg],
        [s.thrCDVStep, jerkBg],
        [s.medianStep, cfg.stackBG],
        [s.atrStep, cfg.stackBG]
      ];
      s.steps = used.filter(([, on]) => on).map(([m]) => m);
      s.lists = [s.bgColors];
      s.series = [...s.plotData, s.atr];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const t = b.time;
      const vol = b.volume ?? NaN;
      const close = b.close;
      const prevClose = i > 0 ? bars[i - 1].close : NaN;
      const closeChange = s.closeChange.step(close) ?? NaN;
      const obv = s.obvCum.step(Math.sign(closeChange) * vol) ?? NaN;
      const ad = s.adCum.step(eq(b.close, b.high) && eq(b.close, b.low) || eq(b.high, b.low) ? 0 : (2 * b.close - b.low - b.high) / (b.high - b.low) * vol) ?? NaN;
      const cdv = s.cdvCum.step(Math.sign(b.close - b.open) * vol) ?? NaN;
      const vpt = s.vptCum.step(i === 0 ? NaN : (close - prevClose) / prevClose * vol) ?? NaN;
      const oscOBVLong = shown[0] ? obv - s.maOBV.step(obv) : NaN;
      const oscADLong = shown[1] ? ad - s.maAD.step(ad) : NaN;
      const oscCDVLong = shown[2] ? cdv - s.maCDV.step(cdv) : NaN;
      const oscVPTLong = shown[3] ? (vpt - s.maVPT.step(vpt)) * cfg.vptScaleLong : NaN;
      const rsiOBV = shown[4] ? s.rsiOBVStep.step(obv) ?? NaN : NaN;
      const rsiCDV = shown[5] ? s.rsiCDVStep.step(cdv) ?? NaN : NaN;
      const rsiAD = shown[6] ? s.rsiADStep.step(ad) ?? NaN : NaN;
      const rsiVPT = shown[7] ? s.rsiVPTStep.step(vpt) ?? NaN : NaN;
      const hlc3 = (b.high + b.low + b.close) / 3;
      const mfi = shown[8] ? s.mfiStep.step(hlc3, vol) ?? NaN : NaN;
      const jo = jerkBg ? s.jerkOBV2.step(s.jerkOBV1.step(obv) ?? NaN) ?? NaN : NaN;
      const jc = jerkBg ? s.jerkCDV2.step(s.jerkCDV1.step(cdv) ?? NaN) ?? NaN : NaN;
      const thrOBV = jerkBg ? cfg.jerkFrac * (s.thrOBVStep.step(Math.abs(jo), cfg.jerkLen) ?? NaN) : NaN;
      const thrCDV = jerkBg ? cfg.jerkFrac * (s.thrCDVStep.step(Math.abs(jc), cfg.jerkLen) ?? NaN) : NaN;
      const median = cfg.stackBG ? s.medianStep.step(vol) ?? NaN : NaN;
      let atrRank = NaN;
      if (cfg.stackBG) {
        const atr = s.atr;
        const a = s.atrStep.step(b.high, b.low, close) ?? NaN;
        atr[i] = a;
        if (i >= 200) {
          let count = 0;
          for (let j = 1; j <= 200; j++) {
            const x = atr[i - j];
            if (!isNaN(x) && !isNaN(a) && x - a <= EPS)
              count++;
          }
          atrRank = count * 100 / 200;
        }
      }
      const v = s.vars;
      const bgColors = s.bgColors;
      if (cfg.showOBVJerkBG && gt(Math.abs(jo), thrOBV)) {
        bgColors.push({ time: t, color: String(color.new(gt(jo, 0) ? color.green : color.red, 100 - opa(jo, thrOBV))), id: "bgcolor0" });
      }
      if (cfg.showCDVJerkBG && gt(Math.abs(jc), thrCDV)) {
        bgColors.push({ time: t, color: String(color.new(gt(jc, 0) ? color.green : color.red, 100 - opa(jc, thrCDV))), id: "bgcolor1" });
      }
      const relVol = vol / median;
      const tapeOK = gt(relVol, 1.3) && gt(atrRank, 0.25);
      const sameDir = gt(jo, 0) && gt(jc, 0) || lt(jo, 0) && lt(jc, 0);
      const newLong = gt(jo, thrOBV) || gt(jc, thrCDV);
      const newShort = lt(jo, -thrOBV) || lt(jc, -thrCDV);
      const longPriceOK = i > 0 && gt(close, bars[i - 1].high);
      const shortPriceOK = i > 0 && lt(close, bars[i - 1].low);
      const jerkLongOK = cfg.stackBG && tapeOK && sameDir && newLong && longPriceOK && coolOK(v.lastLong, i);
      const jerkShortOK = cfg.stackBG && tapeOK && sameDir && newShort && shortPriceOK && coolOK(v.lastShort, i);
      if (jerkLongOK)
        v.lastLong = i;
      if (jerkShortOK)
        v.lastShort = i;
      if (jerkLongOK)
        bgColors.push({ time: t, color: longColor, id: "bgcolor2" });
      if (jerkShortOK)
        bgColors.push({ time: t, color: shortColor, id: "bgcolor3" });
      const values = [oscOBVLong, oscADLong, oscCDVLong, oscVPTLong, rsiOBV, rsiCDV, rsiAD, rsiVPT, mfi];
      for (let k = 0; k < 9; k++) {
        s.plotData[k][i] = { time: t, value: shown[k] ? fin(values[k]) : NaN, color: colors[k] };
      }
    },
    copyVars: (v) => ({ ...v }),
    result(s) {
      const p = s.plotData;
      const plots = {
        plot0: p[0].slice(),
        plot1: p[1].slice(),
        plot2: p[2].slice(),
        plot3: p[3].slice(),
        plot4: p[4].slice(),
        plot5: p[5].slice(),
        plot6: p[6].slice(),
        plot7: p[7].slice(),
        plot8: p[8].slice()
      };
      const hlines = R ? [80, 70, 50, 30, 20].map((v) => ({ value: v, options: { title: `RSI ${v}`, color: color.gray, linestyle: "dashed" } })) : [];
      return {
        metadata: {
          title: metadata.title,
          shorttitle: metadata.shortTitle,
          overlay: metadata.overlay,
          format: metadata.format
        },
        plots,
        hlines,
        bgColors: s.bgColors.slice()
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
var ObvAdOscillatorsWithDualSmoothingOptions = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  ObvAdOscillatorsWithDualSmoothingOptions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

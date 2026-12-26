import {
  createBarRun,
  fullResult,
  liveAlertStates
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/volume-weighted-money-flow.ts
import { taStep, color } from "oakscriptjs";
var defaultInputs = {
  wObv: 20,
  wPvt: 20,
  wAccDist: 20,
  wCmf: 20,
  wMfi: 20,
  mfiLength: 14,
  maType: "EMA",
  volumeFlowMaLength: 20,
  bgColorLogic: "Weighted Value",
  bullishColor: "#88b8e3",
  bearishColor: "#ae9d9d",
  oscillatorColor: color.blue
};
var inputConfig = [
  { id: "wObv", type: "float", title: "Weight - OBV (%)", defval: 20, min: 0, max: 100 },
  { id: "wPvt", type: "float", title: "Weight - PVT (%)", defval: 20, min: 0, max: 100 },
  { id: "wAccDist", type: "float", title: "Weight - A/D (%)", defval: 20, min: 0, max: 100 },
  { id: "wCmf", type: "float", title: "Weight - CMF (%)", defval: 20, min: 0, max: 100 },
  { id: "wMfi", type: "float", title: "Weight - MFI (%)", defval: 20, min: 0, max: 100 },
  { id: "mfiLength", type: "int", title: "MFI Length", defval: 14, min: 1, max: 100 },
  { id: "maType", type: "string", title: "Moving Average Type", defval: "EMA", options: ["EMA", "SMA"] },
  { id: "volumeFlowMaLength", type: "int", title: "Volume Flow MA Length", defval: 20, min: 10, max: 50 },
  { id: "bgColorLogic", type: "string", title: "Background Color Logic", defval: "Weighted Value", options: ["Weighted Value", "Strength"] },
  { id: "bullishColor", type: "color", title: "Bullish Consensus Color", defval: "#88b8e3" },
  { id: "bearishColor", type: "color", title: "Bearish Consensus Color", defval: "#ae9d9d" },
  { id: "oscillatorColor", type: "color", title: "VWMF Color", defval: color.blue }
];
var plotConfig = [
  { id: "plot0", title: "VWMF", color: color.blue, lineWidth: 1 },
  { id: "plot1", title: "Bullish Strength %", color: color.blue, lineWidth: 1, display: "status_line" },
  { id: "plot2", title: "Bearish Strength %", color: color.blue, lineWidth: 1, display: "status_line" },
  { id: "plot3", title: "Normalized OBV", color: "#88b8e3", lineWidth: 1, display: "data_window" },
  { id: "plot4", title: "Normalized PVT", color: "#88b8e3", lineWidth: 1, display: "data_window" },
  { id: "plot5", title: "Normalized A/D", color: "#88b8e3", lineWidth: 1, display: "data_window" },
  { id: "plot6", title: "Normalized CMF", color: "#88b8e3", lineWidth: 1, display: "data_window" },
  { id: "plot7", title: "Normalized MFI", color: "#88b8e3", lineWidth: 1, display: "data_window" }
];
var metadata = {
  title: "Volume-Weighted Money Flow [sgbpulse]",
  shortTitle: "VWMF [sgbpulse]",
  overlay: false
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var CENTER = 50;
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const len = cfg.volumeFlowMaLength;
  const fin = (v) => Number.isFinite(v) ? v : NaN;
  const totalWeight = cfg.wObv + cfg.wPvt + cfg.wAccDist + cfg.wMfi + cfg.wCmf;
  const sideColor = (v) => gt(v, CENTER) ? cfg.bullishColor : cfg.bearishColor;
  const maStep = () => {
    if (cfg.maType === "SMA") {
      const m = taStep.sma();
      return { step: (v) => m.step(v, len), commit: () => m.commit() };
    }
    return taStep.ema(len);
  };
  return {
    init() {
      const s = {
        mfi: taStep.mfi(cfg.mfiLength),
        obv: taStep.obv(),
        pvt: taStep.cum(),
        sumMfv: taStep.sum(),
        sumVol: taStep.sum(),
        mas: [maStep(), maStep(), maStep()],
        his: [taStep.highest(), taStep.highest(), taStep.highest()],
        los: [taStep.lowest(), taStep.lowest(), taStep.lowest()],
        combined: [],
        plots: Array.from({ length: 8 }, () => []),
        bgColors: [],
        flags: Array.from({ length: 6 }, () => []),
        times: Array.from({ length: 6 }, () => []),
        steps: [],
        vars: { ad: 0 },
        lists: [],
        series: []
      };
      s.steps = [s.mfi, s.obv, s.pvt, s.sumMfv, s.sumVol, ...s.mas, ...s.his, ...s.los];
      s.lists = [s.bgColors, ...s.times];
      s.series = [s.combined, ...s.plots, ...s.flags];
      return s;
    },
    bar(s, i, bars) {
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      const h = b.high;
      const l = b.low;
      const hlc3 = (b.high + b.low + b.close) / 3;
      const vol = b.volume ?? NaN;
      const stdMfi = s.mfi.step(hlc3, vol);
      const stdObv = s.obv.step(c, vol);
      const pc = i > 0 ? bars[i - 1].close : NaN;
      const stdPvt = s.pvt.step(i === 0 ? NaN : (c - pc) / pc * vol);
      const adMfv = (c - l - (h - c)) / (h - l) * vol;
      if (Number.isFinite(adMfv))
        s.vars.ad += adMfv;
      const stdAccumDist = s.vars.ad;
      const mfv = eq(c, h) && eq(c, l) || eq(h, l) ? 0 : (2 * c - l - h) / (h - l) * vol;
      const stdCmf = s.sumMfv.step(mfv, len) / s.sumVol.step(vol, len);
      const normalizeCentered = (k, src) => {
        const v = src - s.mas[k].step(src);
        const maxAbs = Math.max(Math.abs(s.his[k].step(v, len)), Math.abs(s.los[k].step(v, len)));
        return ne(maxAbs, 0) ? v / maxAbs * CENTER + CENTER : CENTER;
      };
      const normalizedMfi = stdMfi;
      const normalizedObv = normalizeCentered(0, stdObv);
      const normalizedPvt = normalizeCentered(1, stdPvt);
      const normalizedAccDist = normalizeCentered(2, stdAccumDist);
      const normalizedCmf = (stdCmf + 1) * CENTER;
      let cv = normalizedMfi * cfg.wMfi + normalizedObv * cfg.wObv + normalizedPvt * cfg.wPvt + normalizedAccDist * cfg.wAccDist + normalizedCmf * cfg.wCmf;
      if (ne(totalWeight, 0))
        cv = cv / totalWeight;
      s.combined[i] = cv;
      let bullishCount = 0;
      let bearishCount = 0;
      for (const v of [normalizedMfi, normalizedObv, normalizedPvt, normalizedAccDist, normalizedCmf]) {
        if (gt(v, CENTER))
          bullishCount++;
        if (lt(v, CENTER))
          bearishCount++;
      }
      const bullStrength = bullishCount / 5 * 100;
      const bearStrength = 100 - bullStrength;
      const active = cfg.bgColorLogic === "Weighted Value" ? cv : bullStrength;
      if (gt(active, CENTER)) {
        s.bgColors.push({ time, color: String(color.new(cfg.bullishColor, 100 - bullishCount * 15)) });
      } else if (lt(active, CENTER)) {
        s.bgColors.push({ time, color: String(color.new(cfg.bearishColor, 100 - bearishCount * 15)) });
      }
      const prev = i > 0 ? s.combined[i - 1] : NaN;
      const flags = [
        gt(cv, CENTER) && le(prev, CENTER),
        lt(cv, CENTER) && ge(prev, CENTER),
        ge(bullStrength, 60) && lt(bullStrength, 100),
        ge(bullStrength, 100),
        ge(bearStrength, 60) && lt(bearStrength, 100),
        ge(bearStrength, 100)
      ];
      flags.forEach((f, k) => {
        s.flags[k][i] = f;
        if (f)
          s.times[k].push(time);
      });
      const comp = (v) => ({ time, value: fin(v), color: sideColor(v) });
      s.plots[0][i] = { time, value: fin(cv), color: cfg.oscillatorColor };
      s.plots[1][i] = { time, value: bullStrength };
      s.plots[2][i] = { time, value: bearStrength };
      s.plots[3][i] = comp(normalizedObv);
      s.plots[4][i] = comp(normalizedPvt);
      s.plots[5][i] = comp(normalizedAccDist);
      s.plots[6][i] = comp(normalizedCmf);
      s.plots[7][i] = comp(normalizedMfi);
    },
    result(s, bars) {
      const n = bars.length;
      const plots = {};
      s.plots.forEach((p, k) => {
        plots[`plot${k}`] = p.slice();
      });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots,
        hlines: [{ value: CENTER, options: { title: "Center Line", color: color.gray, linestyle: "dashed" } }],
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
  { id: "alert0", title: "VWMF Cross Above 50", message: "{{ticker}}: Volume-Weighted Money Flow crossed above 50. Possible bullish momentum shift." },
  { id: "alert1", title: "VWMF Cross Below 50", message: "{{ticker}}: Volume-Weighted Money Flow crossed below 50. Possible bearish momentum shift." },
  { id: "alert2", title: "Bullish Strength: High But Not Absolute Consensus", message: "{{ticker}}: Bullish strength is high (between 60% and 80% consensus)." },
  { id: "alert3", title: "Bullish Strength: Absolute Consensus (100%)", message: "{{ticker}}: All 5 indicators show bullish strength." },
  { id: "alert4", title: "Bearish Strength: High But Not Absolute Consensus", message: "{{ticker}}: Bearish strength is high (between 60% and 80% consensus)." },
  { id: "alert5", title: "Bearish Strength: Absolute Consensus (100%)", message: "{{ticker}}: All 5 indicators show bearish strength." }
];
var VolumeWeightedMoneyFlow = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  alertConditions
};
export {
  VolumeWeightedMoneyFlow,
  alertConditions,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

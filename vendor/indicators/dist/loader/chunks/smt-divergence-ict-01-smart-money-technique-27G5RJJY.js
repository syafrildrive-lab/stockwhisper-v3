import {
  otherSymbolChart,
  securityOther
} from "./chunk-CQA4RIRQ.js";
import {
  symbolBarsOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";

// src/community/smt-divergence-ict-01-smart-money-technique.ts
import {
  ta,
  Series,
  label,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  sym: "XAUUSD",
  n: 2,
  bullLine: true,
  bullLabel: true,
  bearLine: true,
  bearLabel: true
};
var inputConfig = [
  { id: "sym", type: "symbol", title: "Second Symbol", defval: "XAUUSD" },
  { id: "n", type: "int", title: "Divergence Fractal Periods", defval: 2, min: 1, group: "Logic Setting" },
  { id: "bullLine", type: "bool", title: "Show SMT Divergence Line from the Bottom.", defval: true },
  { id: "bullLabel", type: "bool", title: "Show SMT Divergence Label from the Bottom.", defval: true },
  { id: "bearLine", type: "bool", title: "Show SMT Divergence Line from the Top.", defval: true },
  { id: "bearLabel", type: "bool", title: "Show SMT Divergence Label from the Top.", defval: true }
];
var plotConfig = [];
var plotCandleConfig = [{ id: "candle0", title: "PlotCandle" }];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "SMT Divergence ICT 01 [TradingFinder] Smart Money Technique",
  shortTitle: "TFlab SMT",
  overlay: false
};
var TEAL = "#089981";
var RED_CANDLE = "#f23645";
var BLACK = "#363A45";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var WHITE = "#FFFFFF";
var MAX_OBJECTS = 500;
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !(b - a > 1e-10);
function requiredSymbols(inputs = {}, chart) {
  const { sym } = { ...defaultInputs, ...inputs };
  return [{ symbol: sym, timeframe: chartTimeframe([], chart) }];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const { n } = cfg;
  const len = bars.length;
  const ms = chart?.timeUnit === "ms" || len > 0 && bars[0].time >= 1e12;
  const A = (s) => s.toArray().map((v) => v === null || v === void 0 ? NaN : v);
  const S = (a) => Series.fromArray(bars, a);
  const [other] = symbolBarsOf([{ symbol: cfg.sym, timeframe: chartTimeframe(bars, chart) }], chart);
  const idx = securityOther(bars, other, "", otherSymbolChart(bars, chart), { other: chart?.symbolInfo?.(cfg.sym) });
  const pick = (f) => idx.map((k) => k >= 0 ? f(other[k]) : NaN);
  const oOpen = pick((b) => b.open);
  const oHigh = pick((b) => b.high);
  const oLow = pick((b) => b.low);
  const oClose = pick((b) => b.close);
  const ph = A(ta.pivothigh(S(bars.map((b) => b.high)), n, n));
  const pl = A(ta.pivotlow(S(bars.map((b) => b.low)), n, n));
  const up = ph.map((v) => !Number.isNaN(v) && v !== 0 ? 1 : 0);
  const down = pl.map((v) => !Number.isNaN(v) && v !== 0 ? 1 : 0);
  const back = (a) => a.map((_v, i) => i - n >= 0 ? a[i - n] : NaN);
  const barIdx = back(bars.map((_b, i) => i));
  const vw = (cond, src, occ) => A(ta.valuewhen(S(cond), S(src), occ));
  const highLastPrice = vw(up, back(bars.map((b) => b.high)), 0);
  const highPerPrice = vw(up, back(bars.map((b) => b.high)), 1);
  const highLastHist = vw(up, back(oHigh), 0);
  const highPerHist = vw(up, back(oHigh), 1);
  const highLastBar = vw(up, barIdx, 0);
  const highPerBar = vw(up, barIdx, 1);
  const lowLastPrice = vw(down, back(bars.map((b) => b.low)), 0);
  const lowPerPrice = vw(down, back(bars.map((b) => b.low)), 1);
  const lowLastHist = vw(down, back(oLow), 0);
  const lowPerHist = vw(down, back(oLow), 1);
  const lowLastBar = vw(down, barIdx, 0);
  const lowPerBar = vw(down, barIdx, 1);
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const beLine = varDrawing();
  const buLine = varDrawing();
  const beLabel = varDrawing();
  const buLabel = varDrawing();
  const beLineOnChart = varDrawing();
  const buLineOnChart = varDrawing();
  const beLabelOnChart = varDrawing();
  const buLabelOnChart = varDrawing();
  const candles = [];
  for (let i = 0; i < len; i++) {
    setDrawingBar(i, i === len - 1);
    const hlb = highLastBar[i];
    const hpb = highPerBar[i];
    const timeConditionBear = hlb + 30 > i;
    let lastBearish = false;
    if (gt(highLastHist[i], 0) && gt(highPerHist[i], 0) && timeConditionBear && hlb - hpb < 30) {
      lastBearish = gt(highLastPrice[i], highPerPrice[i]) && lt(highLastHist[i], highPerHist[i]) || lt(highLastPrice[i], highPerPrice[i]) && gt(highLastHist[i], highPerHist[i]);
    }
    const llb = lowLastBar[i];
    const lpb = lowPerBar[i];
    const timeConditionBull = llb + 30 > i;
    let lastBullish = false;
    if (gt(lowLastHist[i], 0) && gt(lowPerHist[i], 0) && timeConditionBull && llb - lpb < 30) {
      lastBullish = lt(lowLastPrice[i], lowPerPrice[i]) && gt(lowLastHist[i], lowPerHist[i]) || gt(lowLastPrice[i], lowPerPrice[i]) && lt(lowLastHist[i], lowPerHist[i]);
    }
    if (lastBullish) {
      if (cfg.bullLine) {
        buLine.value = line.new(lpb, lowPerHist[i], llb, lowLastHist[i], "bar_index", "none", BLACK, "dashed", 1);
        buLineOnChart.value = line.new(lpb, bars[lpb].low, llb, bars[llb].low, "bar_index", "none", BLACK, "dashed", 1, true);
      }
      if (cfg.bullLabel) {
        buLabel.value = label.new(llb, lowLastHist[i], "+SMT", "bar_index", "price", GREEN, "label_up", WHITE, "tiny");
        buLabelOnChart.value = label.new(
          llb,
          bars[llb].low,
          "+SMT",
          "bar_index",
          "price",
          GREEN,
          "label_up",
          WHITE,
          "tiny",
          void 0,
          void 0,
          void 0,
          true
        );
      }
    }
    if (lastBearish) {
      if (cfg.bearLine) {
        beLine.value = line.new(hpb, highPerHist[i], hlb, highLastHist[i], "bar_index", "none", BLACK, "dashed", 1);
        beLineOnChart.value = line.new(hpb, bars[hpb].high, hlb, bars[hlb].high, "bar_index", "none", BLACK, "dashed", 1, true);
      }
      if (cfg.bearLabel) {
        beLabel.value = label.new(hlb, highLastHist[i], "-SMT", "bar_index", "price", RED, "label_down", WHITE, "tiny");
        beLabelOnChart.value = label.new(
          hlb,
          bars[hlb].high,
          "-SMT",
          "bar_index",
          "price",
          RED,
          "label_down",
          WHITE,
          "tiny",
          void 0,
          void 0,
          void 0,
          true
        );
      }
    }
    const c = ge(oClose[i], oOpen[i]) ? TEAL : RED_CANDLE;
    candles.push({
      time: bars[i].time,
      open: oOpen[i],
      high: oHigh[i],
      low: oLow[i],
      close: oClose[i],
      color: c,
      wickColor: c,
      borderColor: c
    });
  }
  setDrawingBar(null);
  const drawn = drawingOutputs(bars, ms ? "ms" : "s");
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    plotCandles: { candle0: candles },
    ...drawn
  };
}
var SmtDivergenceIct01SmartMoneyTechnique = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  plotCandleConfig,
  drawingKinds,
  requiredSymbols
};
export {
  SmtDivergenceIct01SmartMoneyTechnique,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotCandleConfig,
  plotConfig,
  requiredSymbols
};

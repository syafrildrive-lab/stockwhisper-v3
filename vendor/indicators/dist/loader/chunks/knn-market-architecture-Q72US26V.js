// src/community/knn-market-architecture.ts
import {
  ta,
  str,
  color,
  Series,
  line,
  label,
  box,
  table,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  sensitivityInput: 5,
  autoSensitivity: true,
  knnKInput: 5,
  minConfidence: 0.4,
  showST: true,
  showMT: true,
  showLT: true,
  colorCandlesInput: true,
  biasSourceInput: "Auto",
  infoLabelSize: "Small",
  showDeltaTankInput: true,
  stLabelsInput: true,
  stLabelInput: "\u2022",
  stSizeInput: "Tiny",
  stBOSInput: "Tiny",
  mtLabelsInput: false,
  mtLabelInput: "\u2022",
  mtSizeInput: "Small",
  mtBOSInput: "None",
  ltLabelsInput: true,
  ltLabelInput: "\u25CF",
  ltSizeInput: "Normal",
  ltBOSInput: "Normal",
  offsetMultiplier: 0.8,
  showVP: true,
  vpRows: 30,
  vpWidth: 50,
  vpOffset: 50,
  showDashboard: true
};
var SIZES = ["Tiny", "Small", "Normal", "Large"];
var BOS_SIZES = ["None", "Tiny", "Small", "Normal", "Large"];
var VH = "Visual Hierarchy";
var inputConfig = [
  { id: "sensitivityInput", type: "int", title: "Structure Sensitivity", defval: 5, min: 1, max: 10, group: "Dynamic Engine" },
  { id: "autoSensitivity", type: "bool", title: "Auto-Adjust Sensitivity", defval: true, group: "Dynamic Engine" },
  { id: "knnKInput", type: "int", title: "k-Nearest Neighbors", defval: 5, min: 1, max: 20, group: "kNN Classifier" },
  { id: "minConfidence", type: "float", title: "Confidence Threshold", defval: 0.4, min: 0, max: 1, step: 0.1, group: "kNN Classifier" },
  { id: "showST", type: "bool", title: "Short-Term Lines (ST)", defval: true, group: VH },
  { id: "showMT", type: "bool", title: "Medium-Term Lines (MT)", defval: true, group: VH },
  { id: "showLT", type: "bool", title: "Long-Term Lines (LT)", defval: true, group: VH },
  { id: "colorCandlesInput", type: "bool", title: "Color Candles by Bias", defval: true, group: VH },
  { id: "biasSourceInput", type: "string", title: "Bias Source", defval: "Auto", options: ["Auto", "LT", "MT", "ST", "None"], group: VH },
  { id: "infoLabelSize", type: "string", title: "Info Label Size", defval: "Small", options: SIZES, group: VH },
  { id: "showDeltaTankInput", type: "bool", title: "Show Delta Tank", defval: true, group: VH },
  { id: "stLabelsInput", type: "bool", title: "Show ST Icons", defval: true, inline: "ST", group: VH },
  { id: "stLabelInput", type: "string", title: "Icon", defval: "\u2022", inline: "ST", group: VH },
  { id: "stSizeInput", type: "string", title: "Size", defval: "Tiny", options: SIZES, inline: "ST", group: VH },
  { id: "stBOSInput", type: "string", title: "ST BOS Size", defval: "Tiny", options: BOS_SIZES, group: VH },
  { id: "mtLabelsInput", type: "bool", title: "Show MT Icons", defval: false, inline: "MT", group: VH },
  { id: "mtLabelInput", type: "string", title: "Icon", defval: "\u2022", inline: "MT", group: VH },
  { id: "mtSizeInput", type: "string", title: "Size", defval: "Small", options: SIZES, inline: "MT", group: VH },
  { id: "mtBOSInput", type: "string", title: "MT BOS Size", defval: "None", options: BOS_SIZES, group: VH },
  { id: "ltLabelsInput", type: "bool", title: "Show LT Icons", defval: true, inline: "LT", group: VH },
  { id: "ltLabelInput", type: "string", title: "Icon", defval: "\u25CF", inline: "LT", group: VH },
  { id: "ltSizeInput", type: "string", title: "Size", defval: "Normal", options: SIZES, inline: "LT", group: VH },
  { id: "ltBOSInput", type: "string", title: "LT BOS Size", defval: "Normal", options: BOS_SIZES, group: VH },
  { id: "offsetMultiplier", type: "float", title: "Label Offset Multiplier", defval: 0.8, min: 0, max: 5, step: 0.1, group: VH },
  { id: "showVP", type: "bool", title: "Show Volume Profile", defval: true, group: "Volume Profile" },
  { id: "vpRows", type: "int", title: "Profile Rows", defval: 30, min: 10, max: 100, group: "Volume Profile" },
  { id: "vpWidth", type: "int", title: "Profile Width (%)", defval: 50, min: 10, max: 100, group: "Volume Profile" },
  { id: "vpOffset", type: "int", title: "Profile Offset", defval: 50, min: 0, max: 500, group: "Volume Profile" },
  { id: "showDashboard", type: "bool", title: "Dashboard", defval: true, group: "Dashboard" }
];
var plotConfig = [];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var drawingKinds = ["label", "line", "box", "table"];
var metadata = {
  title: "kNN Market Architecture [LuxAlgo]",
  shortTitle: "LuxAlgo - kNN Market Architecture",
  overlay: true
};
var MAX_OBJECTS = 500;
var BULL_COLOR = "#089981";
var BEAR_COLOR = "#f23645";
var NEUTRAL_COLOR = "#787b86";
var WHITE = "#FFFFFF";
var DATA = "#DBDBDB";
var HEADERS = "#808080";
var BACKGROUND = "#161616";
var BORDERS = "#2E2E2E";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var nz = (x, y = 0) => Number.isNaN(x) ? y : x;
var size = (s) => ({ Tiny: "tiny", Small: "small", Normal: "normal", Large: "large" })[s] ?? "small";
function knnScore(current, history, k) {
  if (!(history.length > k))
    return 0.5;
  const distances = history.map((p) => Math.abs(current.feat1 - p.feat1) + Math.abs(current.feat2 - p.feat2));
  const ranks = history.map((_, i) => i);
  for (let i = 0; i <= k - 1; i++) {
    for (let j = i + 1; j <= history.length - 1; j++) {
      if (lt(distances[ranks[j]], distances[ranks[i]])) {
        const temp = ranks[i];
        ranks[i] = ranks[j];
        ranks[j] = temp;
      }
    }
  }
  let sumScore = 0;
  for (let i = 0; i <= k - 1; i++)
    sumScore += history[ranks[i]].score;
  return sumScore / k;
}
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const close = bars.map((b) => b.close);
  const volume = bars.map((b) => b.volume ?? NaN);
  const atr = ta.atr(bars, 200).toArray().map((v) => v ?? NaN);
  const avgAtr = ta.sma(Series.fromArray(bars, atr), 200).toArray().map((v) => v ?? NaN);
  const volRatio = atr.map((a, i) => a / nz(avgAtr[i], a));
  const smoothedRatio = ta.ema(Series.fromArray(bars, volRatio), 50).toArray().map((v) => v ?? NaN);
  const baseLen = smoothedRatio.map((s) => {
    const dynamicMultiplier = cfg.autoSensitivity ? Math.pow(nz(s, 1), 1.5) : 1;
    return Math.max(3, Math.round((11 - cfg.sensitivityInput) * dynamicMultiplier));
  });
  const mtLen = baseLen.map((l) => l * 3);
  const ltLen = mtLen.map((l) => l * 3);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const pivots = (len) => {
    const L = Series.fromArray(bars, len);
    return [
      ta.pivothigh(highS, L, L).toArray().map((v) => v ?? NaN),
      ta.pivotlow(lowS, L, L).toArray().map((v) => v ?? NaN)
    ];
  };
  const smaVol = ta.sma(Series.fromArray(bars, volume), 100).toArray().map((v) => v ?? NaN);
  const relVol = volume.map((v, i) => v / smaVol[i]);
  const atr14 = ta.atr(bars, 14).toArray().map((v) => v ?? NaN);
  const smaAtr14 = ta.sma(Series.fromArray(bars, atr14), 100).toArray().map((v) => v ?? NaN);
  const relATR = atr14.map((a, i) => a / smaAtr14[i]);
  const activeTerm = cfg.biasSourceInput === "None" ? "" : cfg.biasSourceInput !== "Auto" ? cfg.biasSourceInput : cfg.showLT ? "LT" : cfg.showMT ? "MT" : cfg.showST ? "ST" : "";
  const parsedLabelSize = size(cfg.infoLabelSize);
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  const terms = [["ST", baseLen], ["MT", mtLen], ["LT", ltLen]].map(([term, len]) => {
    const [ph, pl] = pivots(len);
    return {
      term,
      len,
      ph,
      pl,
      hHigh: [],
      hLow: [],
      activeH: varDrawing(),
      activeL: varDrawing(),
      lastHigh: NaN,
      lastLow: NaN,
      showLines: term === "LT" ? cfg.showLT : term === "MT" ? cfg.showMT : cfg.showST,
      showLabels: term === "LT" ? cfg.ltLabelsInput : term === "MT" ? cfg.mtLabelsInput : cfg.stLabelsInput,
      iconSize: size(term === "LT" ? cfg.ltSizeInput : term === "MT" ? cfg.mtSizeInput : cfg.stSizeInput),
      icon: term === "LT" ? cfg.ltLabelInput : term === "MT" ? cfg.mtLabelInput : cfg.stLabelInput,
      lStyle: term === "LT" ? "solid" : term === "MT" ? "dashed" : "dotted",
      bos: term === "LT" ? cfg.ltBOSInput : term === "MT" ? cfg.mtBOSInput : cfg.stBOSInput
    };
  });
  let activeMetaHigh = null;
  let activeMetaLow = null;
  const barColors = [];
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const visualOffset = atr14[i] * cfg.offsetMultiplier;
    for (const t of terms) {
      const len = t.len[i];
      const ph = t.ph[i];
      const pl = t.pl[i];
      let phTriggered = false;
      let plTriggered = false;
      const point = () => ({
        feat1: i - len >= 0 ? relATR[i - len] : NaN,
        feat2: i - len >= 0 ? relVol[i - len] : NaN,
        score: 1
      });
      if (!Number.isNaN(ph)) {
        const current = point();
        if (ge(knnScore(current, t.hHigh, cfg.knnKInput), cfg.minConfidence)) {
          if (t.showLabels) {
            label.new(i - len, ph + visualOffset, t.icon, "bar_index", "price", void 0, "none", BULL_COLOR, t.iconSize);
          }
          if (t.showLines) {
            if (t.activeH.value)
              line.delete(t.activeH.value);
            t.activeH.value = line.new(i - len, ph, i, ph, "bar_index", void 0, BULL_COLOR, t.lStyle);
            phTriggered = true;
          }
        }
        t.hHigh.push(current);
        if (t.hHigh.length > 100)
          t.hHigh.shift();
      }
      if (!Number.isNaN(pl)) {
        const current = point();
        if (ge(knnScore(current, t.hLow, cfg.knnKInput), cfg.minConfidence)) {
          if (t.showLabels) {
            label.new(i - len, pl - visualOffset, t.icon, "bar_index", "price", void 0, "none", BEAR_COLOR, t.iconSize);
          }
          if (t.showLines) {
            if (t.activeL.value)
              line.delete(t.activeL.value);
            t.activeL.value = line.new(i - len, pl, i, pl, "bar_index", void 0, BEAR_COLOR, t.lStyle);
            plTriggered = true;
          }
        }
        t.hLow.push(current);
        if (t.hLow.length > 100)
          t.hLow.shift();
      }
      if (phTriggered && activeTerm === t.term && cfg.showDeltaTankInput) {
        if (activeMetaHigh)
          label.delete(activeMetaHigh.infoLabel);
        activeMetaHigh = {
          startBar: i - len,
          cumVol: 0,
          cumDelta: 0,
          infoLabel: label.new(i, ph, "", "bar_index", "price", String(color.new(BULL_COLOR, 30)), "label_left", WHITE, parsedLabelSize)
        };
      }
      if (plTriggered && activeTerm === t.term && cfg.showDeltaTankInput) {
        if (activeMetaLow)
          label.delete(activeMetaLow.infoLabel);
        activeMetaLow = {
          startBar: i - len,
          cumVol: 0,
          cumDelta: 0,
          infoLabel: label.new(i, pl, "", "bar_index", "price", String(color.new(BEAR_COLOR, 30)), "label_left", WHITE, parsedLabelSize)
        };
      }
      if (!Number.isNaN(ph))
        t.lastHigh = ph;
      if (!Number.isNaN(pl))
        t.lastLow = pl;
    }
    for (const m of [activeMetaHigh, activeMetaLow]) {
      if (!m)
        continue;
      m.cumVol += volume[i];
      m.cumDelta += gt(b.close, b.open) ? volume[i] : -volume[i];
      const fillRatio = Math.max(0, Math.min(1, Math.abs(m.cumDelta) / Math.max(1, m.cumVol)));
      const fillBlocks = Math.round(fillRatio * 10);
      let barStr = "";
      for (let k = 1; k <= 10; k++)
        barStr += k <= fillBlocks ? "\u2588" : "\u2591";
      const up = ge(m.cumDelta, 0);
      const txt = ` [ DELTA TANK ] 
       ${up ? "\u25B2" : "\u25BC"}       
 ${barStr} 
       ${str.tostring(fillRatio * 100, "#")}%       `;
      label.set_text(m.infoLabel, txt);
      label.set_color(m.infoLabel, String(color.new(up ? BULL_COLOR : BEAR_COLOR, 30)));
      label.set_textcolor(m.infoLabel, WHITE);
      label.set_x(m.infoLabel, i);
    }
    const terminate = (v, isHigh, term, meta, bosSize) => {
      const l = v.value;
      if (!l)
        return;
      const y1 = line.get_y1(l);
      const broken = isHigh ? gt(b.close, y1) : lt(b.close, y1);
      line.set_x2(l, i);
      if (broken) {
        const midX = Math.round((line.get_x1(l) + i) / 2);
        if (bosSize !== "None") {
          label.new(
            midX,
            y1,
            `${term} BOS`,
            "bar_index",
            "price",
            "#00000000",
            isHigh ? "label_down" : "label_up",
            isHigh ? BULL_COLOR : BEAR_COLOR,
            size(bosSize)
          );
        }
        if (meta)
          label.delete(meta.infoLabel);
        v.value = void 0;
      }
    };
    for (const t of terms) {
      terminate(t.activeH, true, t.term, activeTerm === t.term ? activeMetaHigh : null, t.bos);
      terminate(t.activeL, false, t.term, activeTerm === t.term ? activeMetaLow : null, t.bos);
    }
    const sel = terms.find((t) => t.term === activeTerm);
    const selectedHigh = sel ? sel.lastHigh : NaN;
    const selectedLow = sel ? sel.lastLow : NaN;
    let candleColor = null;
    if (!Number.isNaN(selectedHigh) && !Number.isNaN(selectedLow)) {
      const factor = (b.close - selectedLow) / Math.max(1e-6, selectedHigh - selectedLow);
      candleColor = gt(factor, 0.5) ? String(color.from_gradient(factor, 0.5, 1, NEUTRAL_COLOR, BULL_COLOR)) : String(color.from_gradient(factor, 0, 0.5, BEAR_COLOR, NEUTRAL_COLOR));
      if (gt(b.close, selectedHigh))
        candleColor = BULL_COLOR;
      if (lt(b.close, selectedLow))
        candleColor = BEAR_COLOR;
    }
    if (cfg.colorCandlesInput && candleColor !== null)
      barColors.push({ id: "barcolor0", time: b.time, color: candleColor });
    if (i !== n - 1)
      continue;
    if (cfg.showVP && !Number.isNaN(selectedHigh) && !Number.isNaN(selectedLow)) {
      let firstBar = Math.max(0, i - 499);
      if (activeMetaHigh && activeMetaLow) {
        firstBar = Math.max(firstBar, Math.min(activeMetaHigh.startBar, activeMetaLow.startBar));
      }
      const lookback = i - firstBar;
      const rows = cfg.vpRows;
      const binStep = (selectedHigh - selectedLow) / rows;
      const binVolumes = new Array(rows).fill(0);
      for (let k = 0; k <= lookback; k++) {
        const p = close[i - k];
        const v = volume[i - k];
        if (ge(p, selectedLow) && le(p, selectedHigh)) {
          let binIdx = Math.min(rows - 1, Math.floor((p - selectedLow) / binStep));
          if (binIdx < 0)
            binIdx += rows;
          binVolumes[binIdx] += v;
        }
      }
      let maxVol = NaN;
      for (const v of binVolumes)
        if (!Number.isNaN(v) && !(v <= maxVol))
          maxVol = v;
      const pocIdx = binVolumes.findIndex((v) => Math.abs(v - maxVol) <= EPS);
      for (let r = 0; r <= rows - 1; r++) {
        const vol = binVolumes[r];
        if (!gt(vol, 0))
          continue;
        const binBottom = selectedLow + r * binStep;
        const binTop = binBottom + binStep;
        const binWidth = Math.round(vol / maxVol * cfg.vpWidth);
        const baseColor = r === pocIdx ? NEUTRAL_COLOR : r > pocIdx ? BULL_COLOR : BEAR_COLOR;
        const rightEdge = i + cfg.vpOffset;
        const leftEdge = rightEdge - binWidth;
        box.new(
          leftEdge,
          binTop,
          rightEdge,
          binBottom,
          "transparent",
          void 0,
          void 0,
          void 0,
          void 0,
          String(color.new(baseColor, 75))
        );
        const highlightHeight = binStep * 0.15;
        box.new(
          leftEdge,
          binTop,
          rightEdge,
          binTop - highlightHeight,
          "transparent",
          void 0,
          void 0,
          void 0,
          void 0,
          String(color.new(baseColor, 40))
        );
        box.new(
          leftEdge,
          binTop,
          leftEdge + 1,
          binBottom,
          "transparent",
          void 0,
          void 0,
          void 0,
          void 0,
          String(color.new(baseColor, 20))
        );
      }
    }
    if (cfg.showDashboard) {
      const t = table.new("top_right", 3, 5, BACKGROUND, BORDERS, 1);
      table.merge_cells(t, 0, 0, 2, 0);
      table.cell(t, 0, 0, "Multi-Term kNN [LuxAlgo]", void 0, void 0, DATA, void 0, void 0, "small");
      table.cell(t, 0, 2, "Active Term", void 0, void 0, HEADERS, "left", void 0, "small");
      table.cell(t, 1, 2, activeTerm === "" ? "None" : activeTerm, void 0, void 0, DATA, void 0, void 0, "small");
      table.cell(t, 0, 4, "Bias", void 0, void 0, HEADERS, "left", void 0, "small");
      const biasStr = gt(b.close, selectedHigh) ? "Bullish" : lt(b.close, selectedLow) ? "Bearish" : "Neutral";
      table.cell(
        t,
        1,
        4,
        biasStr,
        void 0,
        void 0,
        biasStr === "Bullish" ? BULL_COLOR : biasStr === "Bearish" ? BEAR_COLOR : NEUTRAL_COLOR,
        void 0,
        void 0,
        "small"
      );
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    barColors,
    ...drawingOutputs(bars)
  };
}
var KnnMarketArchitecture = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig,
  drawingKinds
};
export {
  KnnMarketArchitecture,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};

import {
  lowerTimeframe,
  upDownVolumeOfChartBars
} from "./chunk-A7RLO2VJ.js";
import {
  mintickOf
} from "./chunk-H55OUSQC.js";
import "./chunk-CWB3MYXU.js";

// src/community/smart-trader-episode-03-by-ata-sabanci.ts
import {
  ta,
  str,
  math,
  color,
  line,
  label,
  box,
  table,
  resetDrawings,
  setDrawingBar,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  window: 100,
  groups: 20,
  calcBasis: "Closed (bar[1])",
  showGroupNums: true,
  showGroupBoxes: true,
  boxColor: "#787B86",
  boxTransp: 85,
  textSize: 12,
  showCompositeCandle: false,
  compositeCandleTransp: 50,
  dimOriginalCandles: true,
  originalCandleDimLevel: 95,
  narrativeEnable: true,
  narrativeLang: "English",
  narrativeShowDisclaimer: true,
  calcMethod: "Geometry (Approx)",
  useCustomLTF: true,
  customLTF: "15S",
  globalPeriodBoxes: 5,
  showDash: true,
  dashPos: "Top Right",
  trendEnable: true,
  rangeAngleThreshold: 10,
  trendMinBlocks: 2,
  showRangeSegments: true,
  trendUpColor: "#22C55E",
  trendDnColor: "#EF4444",
  trendRangeColor: "#94A3B8",
  trendLineWidth: 2,
  trendLineStyle: "solid",
  trendProject: true,
  coreEnable: true,
  coreDrawLines: true,
  coreProjectFwd: true,
  coreNearestOnly: true,
  coreShowMax: true,
  coreShowMin: true,
  pocEnable: true,
  pocShowNearest: true,
  pocBinProfile: true,
  pocBinCount: 25,
  coreLineWidth: 1
};
var G_MAIN = "\u2550\u2550\u2550 Main Settings \u2550\u2550\u2550";
var G_ANALYTICS = "\u2550\u2550\u2550 Block Analytics \u2550\u2550\u2550";
var G_NARRATIVE = "\u2550\u2550\u2550 Market Narrative \u2550\u2550\u2550";
var G_VOL = "\u2550\u2550\u2550 Volume Engine \u2550\u2550\u2550";
var G_DASH = "\u2550\u2550\u2550 Smart Dashboard \u2550\u2550\u2550";
var G_TREND = "\u2550\u2550\u2550 Multi-Segment Trend \u2550\u2550\u2550";
var G_CORE = "\u2550\u2550\u2550 Core Calculation \u2550\u2550\u2550";
var inputConfig = [
  {
    id: "window",
    type: "int",
    title: "Window Bars",
    defval: 100,
    min: 1,
    group: G_MAIN,
    tooltip: "Total number of recent bars to analyze. This window is divided into equal groups for block-based analysis. Larger values cover more history but increase computation."
  },
  {
    id: "groups",
    type: "int",
    title: "Group Count",
    defval: 20,
    min: 1,
    group: G_MAIN,
    tooltip: "Number of equal-sized blocks the window is divided into. Each block aggregates OHLC, volume, and analytics data. More groups = finer resolution but smaller blocks."
  },
  {
    id: "calcBasis",
    type: "string",
    title: "Calculation Basis",
    defval: "Closed (bar[1])",
    options: ["Closed (bar[1])", "Current (bar[0])"],
    group: G_MAIN,
    tooltip: "Closed (bar[1]): Uses the last fully confirmed bar as reference \u2014 stable, no repainting. Current (bar[0]): Uses the live forming bar \u2014 updates in real-time but may repaint until the bar closes."
  },
  {
    id: "showGroupNums",
    type: "bool",
    title: "Show Group Numbers",
    defval: true,
    group: G_MAIN,
    tooltip: "Displays a numeric label (1, 2, 3, \u2026) above the last bar of each block, serving as a visual ruler for block boundaries on the chart."
  },
  {
    id: "showGroupBoxes",
    type: "bool",
    title: "Show Group Boxes",
    defval: true,
    group: G_MAIN,
    tooltip: "Draws a semi-transparent rectangular box around each block, visually separating groups on the chart. Also required for composite candle rendering and block analytics."
  },
  {
    id: "boxColor",
    type: "color",
    title: "Box Color",
    defval: "#787B86",
    group: G_MAIN,
    tooltip: "Base color for the group box rectangles. Combined with the Box Transparency setting to determine final appearance on the chart."
  },
  {
    id: "boxTransp",
    type: "int",
    title: "Box Transparency",
    defval: 85,
    min: 0,
    max: 100,
    group: G_MAIN,
    tooltip: "Transparency level for group boxes. 0 = fully opaque, 100 = fully invisible. Higher values let the underlying chart show through more clearly."
  },
  {
    id: "textSize",
    type: "int",
    title: "Global Text Size (pt)",
    defval: 12,
    min: 6,
    max: 50,
    group: G_MAIN,
    tooltip: "Font size in typographic points (Pine Script v6). Applies to ALL text elements on chart: labels, dashboard, trend lines, etc. Default: 12pt."
  },
  {
    id: "showCompositeCandle",
    type: "bool",
    title: "Show Composite Candle",
    defval: false,
    group: G_ANALYTICS,
    tooltip: "Displays a ghost-like composite candle at the center of each block representing aggregated OHLC."
  },
  {
    id: "compositeCandleTransp",
    type: "int",
    title: "Composite Candle Transparency",
    defval: 50,
    min: 50,
    max: 95,
    group: G_ANALYTICS,
    tooltip: "Transparency level for the ghost-like composite candle (higher = more transparent)."
  },
  {
    id: "dimOriginalCandles",
    type: "bool",
    title: "Dim Original Candles",
    defval: true,
    group: G_ANALYTICS,
    tooltip: "When composite candles are shown, dims the original chart candles to make composites stand out."
  },
  {
    id: "originalCandleDimLevel",
    type: "int",
    title: "Original Candle Dim Level",
    defval: 95,
    min: 50,
    max: 95,
    group: G_ANALYTICS,
    tooltip: "Transparency level for dimmed original candles (higher = more transparent/faded)."
  },
  {
    id: "narrativeEnable",
    type: "bool",
    title: "Enable Market Narrative",
    defval: true,
    group: G_NARRATIVE,
    tooltip: "Displays -generated market analysis based on calculated data. Educational purposes only."
  },
  {
    id: "narrativeLang",
    type: "string",
    title: "Narrative Language",
    defval: "English",
    options: ["English", "T\xFCrk\xE7e", "\u0939\u093F\u0928\u094D\u0926\u0940", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629"],
    group: G_NARRATIVE,
    tooltip: "Select language for market narrative output."
  },
  {
    id: "narrativeShowDisclaimer",
    type: "bool",
    title: "Show Educational Disclaimer",
    defval: true,
    group: G_NARRATIVE,
    tooltip: "Display legal disclaimer: Not investment advice, educational purposes only."
  },
  {
    id: "calcMethod",
    type: "string",
    title: "Calculation Method",
    defval: "Geometry (Approx)",
    options: ["Geometry (Approx)", "Intrabar (Precise)"],
    group: G_VOL,
    tooltip: "Geometry: Approximates buy/sell volume using candle body position relative to range \u2014 works on all plans, no LTF data needed. Intrabar: Requests precise lower-timeframe tick data for accurate buy/sell split \u2014 more accurate but requires sufficient LTF history."
  },
  {
    id: "useCustomLTF",
    type: "bool",
    title: "Use custom lower timeframe",
    defval: true,
    group: G_VOL,
    tooltip: "When enabled, uses your specified LTF for intrabar volume calculations. When disabled, the script automatically selects an appropriate LTF based on the chart's current timeframe."
  },
  {
    id: "customLTF",
    type: "timeframe",
    title: "Lower timeframe (LTF)",
    defval: "15S",
    group: G_VOL,
    tooltip: "The lower timeframe used for intrabar volume decomposition. Must be strictly lower than the chart timeframe. Smaller LTF = more precise volume split but heavier data load. Example: 15S for a 1-minute chart, 1 for a 5-minute chart."
  },
  {
    id: "globalPeriodBoxes",
    type: "int",
    title: "Global Period (Boxes)",
    defval: 5,
    min: 1,
    max: 200,
    group: G_VOL,
    tooltip: "Number of most recent blocks used for dashboard volume aggregation. Controls how many blocks contribute to the displayed trend volumetrics and pressure analysis."
  },
  {
    id: "showDash",
    type: "bool",
    title: "Show Dashboard",
    defval: true,
    group: G_DASH,
    tooltip: "Displays the Smart Dashboard table on the chart, showing volume engine data, trend volumetrics, pressure & momentum, channel boundaries, trend intelligence, and market narrative."
  },
  {
    id: "dashPos",
    type: "string",
    title: "Position",
    defval: "Top Right",
    options: ["Top Right", "Bottom Right", "Bottom Left"],
    group: G_DASH,
    tooltip: "Select the dashboard display position on the chart."
  },
  {
    id: "trendEnable",
    type: "bool",
    title: "Enable Trend Detection",
    defval: true,
    group: G_TREND,
    tooltip: "Multi-segment trend system using ghost candle HH/HL/LH/LL pattern detection."
  },
  {
    id: "rangeAngleThreshold",
    type: "float",
    title: "Range Angle Threshold (\xB0)",
    defval: 10,
    min: 1,
    max: 45,
    step: 1,
    group: G_TREND,
    tooltip: "Lines with angle \u2264 this value are classified as RANGE."
  },
  {
    id: "trendMinBlocks",
    type: "int",
    title: "Minimum Blocks per Segment",
    defval: 2,
    min: 2,
    max: 10,
    group: G_TREND,
    tooltip: "Minimum blocks required to draw a segment line."
  },
  {
    id: "showRangeSegments",
    type: "bool",
    title: "Show Range Segments",
    defval: true,
    group: G_TREND,
    tooltip: "Draw lines for range/sideways segments."
  },
  {
    id: "trendUpColor",
    type: "color",
    title: "Uptrend Line Color",
    defval: "#22C55E",
    group: G_TREND,
    tooltip: "Color for uptrend support lines (green)."
  },
  {
    id: "trendDnColor",
    type: "color",
    title: "Downtrend Line Color",
    defval: "#EF4444",
    group: G_TREND,
    tooltip: "Color for downtrend resistance lines (red)."
  },
  {
    id: "trendRangeColor",
    type: "color",
    title: "Range Line Color",
    defval: "#94A3B8",
    group: G_TREND,
    tooltip: "Color for range/sideways lines (gray)."
  },
  {
    id: "trendLineWidth",
    type: "int",
    title: "Trend Line Width",
    defval: 2,
    min: 1,
    max: 5,
    group: G_TREND,
    tooltip: "Pixel width of the upper and lower trend channel lines drawn on the chart. Thicker lines are more visible but may obscure nearby price action."
  },
  {
    id: "trendLineStyle",
    type: "string",
    title: "Trend Line Style",
    defval: "solid",
    options: ["solid", "dashed", "dotted"],
    group: G_TREND,
    tooltip: "Visual style for trend channel lines. Solid: continuous line. Dashed: segmented line. Dotted: small dots. Choose based on visual preference and chart clarity."
  },
  {
    id: "trendProject",
    type: "bool",
    title: "Project to Future",
    defval: true,
    group: G_TREND,
    tooltip: "Extend trend lines into the future by one block width."
  },
  {
    id: "coreEnable",
    type: "bool",
    title: "Enable Core Calculation",
    defval: true,
    group: G_CORE,
    tooltip: "Master switch for the core volume analysis engine. When enabled, calculates MAX/MIN buy/sell levels and POC for each block. Disabling turns off all core lines and related dashboard data."
  },
  {
    id: "coreDrawLines",
    type: "bool",
    title: "Draw Core Lines",
    defval: true,
    group: G_CORE,
    tooltip: "Draws horizontal lines on the chart for the nearest core levels (MAX/MIN buy/sell) above and below the current price. Lines include labels showing level type, block number, and price."
  },
  {
    id: "coreProjectFwd",
    type: "bool",
    title: "Offset / Projection (to Future)",
    defval: true,
    group: G_CORE,
    tooltip: "Extends core level lines and their labels into future bars (right side of chart) by one block width. Helps visualize where key levels will be relative to upcoming price action."
  },
  {
    id: "coreNearestOnly",
    type: "bool",
    title: "Nearest Only (1 Up / 1 Down)",
    defval: true,
    group: G_CORE,
    tooltip: "When enabled, displays only the single nearest core level above and below the current price. This keeps the chart clean by avoiding multiple overlapping lines. When disabled, all qualifying levels are shown."
  },
  {
    id: "coreShowMax",
    type: "bool",
    title: "Include MAX Buy/Sell Levels",
    defval: true,
    group: G_CORE,
    tooltip: "Includes the highest buying volume bar (MAX BUY) and highest selling volume bar (MAX SELL) from each block as candidate core levels. These represent bars where the most aggressive activity occurred."
  },
  {
    id: "coreShowMin",
    type: "bool",
    title: "Include MIN Buy/Sell Levels",
    defval: true,
    group: G_CORE,
    tooltip: "Includes the lowest buying volume bar (MIN BUY) and lowest selling volume bar (MIN SELL) from each block as candidate core levels. These represent bars with minimal activity \u2014 potential exhaustion or vacuum zones."
  },
  {
    id: "pocEnable",
    type: "bool",
    title: "Enable POC",
    defval: true,
    group: G_CORE,
    tooltip: "Enables the Point of Control (POC) calculation \u2014 the price level with the highest accumulated volume in each block. POC acts as a volume-based magnet where price tends to gravitate."
  },
  {
    id: "pocShowNearest",
    type: "bool",
    title: "Show POC Nearest Up/Down",
    defval: true,
    group: G_CORE,
    tooltip: "Displays dashed horizontal lines for the nearest POC level above and below the current price. These high-volume zones often act as support/resistance where price may react."
  },
  {
    id: "pocBinProfile",
    type: "bool",
    title: "POC: Volume Profile Bins (All Plans)",
    defval: true,
    group: G_CORE,
    tooltip: "True Volume Profile POC \u2014 available on all plans.\n\nHow it works: Divides each block's price range into equal bins, distributes each bar's volume proportionally across the bins its range overlaps, and selects the bin with the highest accumulated volume as the Point of Control.\n\nThis is significantly more accurate than the default single-bar method (which simply uses the average price of the highest-volume bar). When ON, POC reflects the actual high-volume price zone across all bars in the block.\n\nWhen OFF, the original single-bar method is used as fallback."
  },
  {
    id: "pocBinCount",
    type: "int",
    title: "POC Bin Resolution",
    defval: 25,
    min: 10,
    max: 100,
    group: G_CORE,
    tooltip: "Number of equal price bins used to build the Volume Profile within each block.\n\nHigher values = finer price resolution = more precise POC, but heavier computation.\nLower values = coarser resolution = faster, but POC may be less precise.\n\nRecommended ranges:\n\u2022 10\u201315: Fast, suitable for high-timeframe or low-volatility instruments.\n\u2022 20\u201330: Good balance for most instruments and timeframes (default: 25).\n\u2022 50\u2013100: High precision for scalping or tick-level analysis on lower timeframes.\n\nThis setting has no effect when 'POC: Volume Profile Bins' is OFF."
  },
  {
    id: "coreLineWidth",
    type: "int",
    title: "Line Width",
    defval: 1,
    min: 1,
    max: 4,
    group: G_CORE,
    tooltip: "Pixel width for core level lines and POC lines drawn on the chart. Applies to all horizontal lines generated by the Core Calculation engine."
  }
];
var plotConfig = [];
var barColorConfig = [{ id: "barcolor0", kind: "barcolor", title: "Bar Color" }];
var drawingKinds = ["line", "label", "box", "table"];
var metadata = {
  title: "Smart Trader, Episode 03, by Ata Sabanc\u0131 | Candles and Tradelines",
  shortTitle: "ST-EP03",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !gt(a, b);
var na = (x) => !Number.isFinite(x);
var DIR_UP = 1;
var DIR_DOWN = -1;
var DIR_RANGE = 0;
var T_MAX_BUY = 0;
var T_MAX_SELL = 1;
var T_MIN_BUY = 2;
var T_MIN_SELL = 3;
var T_POC = 10;
var analyticsEmpty = () => ({
  valid: false,
  totalBuy: NaN,
  totalSell: NaN,
  delta: NaN,
  avgUpperPin: NaN,
  avgLowerPin: NaN,
  avgBody: NaN,
  newOpen: NaN,
  newHigh: NaN,
  newLow: NaN,
  newClose: NaN,
  centerIdx: NaN,
  trendType: 0,
  trendLocked: false
});
var coreEmpty = () => ({
  valid: false,
  pocPrice: NaN,
  pocOff: NaN,
  maxBuyOff: NaN,
  maxBuyHigh: NaN,
  maxSellOff: NaN,
  maxSellLow: NaN,
  minBuyOff: NaN,
  minBuyHigh: NaN,
  minSellOff: NaN,
  minSellLow: NaN
});
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const lang = cfg.narrativeLang;
  const TS = cfg.textSize;
  const isIntrabar = cfg.calcMethod === "Intrabar (Precise)";
  const O = bars.map((b) => b.open);
  const H = bars.map((b) => b.high);
  const Lo = bars.map((b) => b.low);
  const C = bars.map((b) => b.close);
  const V = bars.map((b) => b.volume ?? NaN);
  const baseOff = cfg.calcBasis === "Current (bar[0])" ? 0 : 1;
  const groups = cfg.groups;
  const groupSize = Math.max(1, Math.trunc(Math.round(cfg.window / groups)));
  const effWindow = groupSize * groups;
  const barColors = [];
  if (cfg.showCompositeCandle && cfg.dimOriginalCandles) {
    const dimBull = String(color.new(color.rgb(34, 197, 94), cfg.originalCandleDimLevel));
    const dimBear = String(color.new(color.rgb(239, 68, 68), cfg.originalCandleDimLevel));
    const dimNeutral = String(color.new(color.rgb(120, 120, 120), cfg.originalCandleDimLevel));
    for (let i = 0; i < n; i++) {
      barColors.push({
        id: "barcolor0",
        time: bars[i].time,
        color: gt(C[i], O[i]) ? dimBull : lt(C[i], O[i]) ? dimBear : dimNeutral
      });
    }
  }
  const tl = (en, tr, hi, ar) => lang === "T\xFCrk\xE7e" ? tr : lang === "\u0939\u093F\u0928\u094D\u0926\u0940" ? hi : lang === "\u0627\u0644\u0639\u0631\u0628\u064A\u0629" ? ar : en;
  const ltf = isIntrabar ? lowerTimeframe(bars, cfg.useCustomLTF, cfg.customLTF, chart).timeframe : "";
  let vBuy;
  let vSell;
  if (isIntrabar) {
    const ud = upDownVolumeOfChartBars(bars);
    vBuy = ud.up.map((u) => Math.abs(u));
    vSell = ud.down.map((d) => Math.abs(d));
  } else {
    vBuy = [];
    vSell = [];
    for (let i = 0; i < n; i++) {
      const r = H[i] - Lo[i];
      const vol = V[i];
      if (na(vol)) {
        vBuy.push(NaN);
        vSell.push(NaN);
      } else if (eq(r, 0)) {
        vBuy.push(vol * 0.5);
        vSell.push(vol * 0.5);
      } else {
        vBuy.push(vol * ((C[i] - Lo[i]) / r));
        vSell.push(vol * ((H[i] - C[i]) / r));
      }
    }
  }
  resetDrawings({ line: 500, label: 500, box: 500 });
  const empty = {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    barColors
  };
  if (n === 0)
    return empty;
  const atrArr = ta.atr(bars, 20).toArray().map((v) => v ?? NaN);
  const L = n - 1;
  setDrawingBar(L, true, L);
  const get = (arr, off) => {
    const j = L - off;
    return j >= 0 && j < n ? arr[j] : NaN;
  };
  const hlc3 = (off) => (get(H, off) + get(Lo, off) + get(C, off)) / 3;
  const yz = (() => {
    let sumOvSq = 0, sumOv = 0, sumClSq = 0, sumCl = 0, sumRS = 0;
    const p = 20;
    for (let i = 0; i <= p - 1; i++) {
      const ov = math.log(get(O, i) / get(C, i + 1));
      sumOv += ov;
      sumOvSq += ov * ov;
      const cl = math.log(get(C, i) / get(O, i));
      sumCl += cl;
      sumClSq += cl * cl;
      const logHO = math.log(get(H, i) / get(O, i));
      const logHC = math.log(get(H, i) / get(C, i));
      const logLO = math.log(get(Lo, i) / get(O, i));
      const logLC = math.log(get(Lo, i) / get(C, i));
      sumRS += logHO * logHC + logLO * logLC;
    }
    const nm1 = p - 1;
    const varOv = sumOvSq / nm1 - sumOv * sumOv / (p * nm1);
    const varCl = sumClSq / nm1 - sumCl * sumCl / (p * nm1);
    const varRS = sumRS / p;
    const k = 0.34 / (1.34 + (p + 1) / (p - 1));
    const varYZ = varOv + k * varCl + (1 - k) * varRS;
    const sigma = Math.sqrt(Number.isNaN(varYZ) ? NaN : Math.max(0, varYZ));
    return sigma * get(C, 0);
  })();
  const globalAvgRange = atrArr[L];
  const histBarsDash = Math.min(Math.max(0, L - baseOff + 1), 5e3);
  let scannableBars = 0;
  if (isIntrabar) {
    const probe = Math.min(histBarsDash, effWindow);
    for (let off = baseOff; off <= baseOff + probe - 1; off++) {
      if (!na(get(vBuy, off)) && !na(get(vSell, off)))
        scannableBars += 1;
      else
        break;
    }
  } else {
    scannableBars = Math.min(histBarsDash, effWindow);
  }
  const lblNums = [];
  const grpBoxes = [];
  let analyticsData = [];
  const enoughHistory = L >= baseOff + effWindow - 1;
  const black70 = String(color.new(color.black, 70));
  const black85 = String(color.new(color.black, 85));
  const black100 = String(color.new(color.black, 100));
  const gray100 = String(color.new(color.gray, 100));
  if (enoughHistory) {
    if (cfg.showGroupNums) {
      for (let gi = 0; gi < groups; gi++) {
        lblNums.push(label.new(L, H[L], "", "bar_index", "price", black70, "label_down", color.white, TS));
      }
      for (let gi = 0; gi < groups; gi++) {
        const endOff = baseOff + (gi + 1) * groupSize - 1;
        const lb = lblNums[gi];
        label.set_xy(lb, L - endOff, get(H, endOff));
        label.set_text(lb, str.tostring(gi + 1));
      }
    }
    if (cfg.showGroupBoxes) {
      const boxBg = String(color.new(cfg.boxColor, cfg.boxTransp));
      for (let gi = 0; gi < groups; gi++) {
        grpBoxes.push(box.new(L, H[L], L, Lo[L], black100, 0, void 0, void 0, void 0, boxBg));
      }
      analyticsData = Array.from({ length: groups }, analyticsEmpty);
      const bodies = [];
      const upperWicks = [];
      const lowerWicks = [];
      if (cfg.showCompositeCandle) {
        for (let gi = 0; gi < groups; gi++) {
          bodies.push(box.new(
            L,
            H[L],
            L,
            Lo[L],
            String(color.new(color.gray, 60)),
            1,
            void 0,
            void 0,
            void 0,
            String(color.new(color.gray, 75))
          ));
        }
        for (let gi = 0; gi < groups; gi++) {
          upperWicks.push(line.new(L, H[L], L, H[L], "bar_index", "none", String(color.new(color.gray, 70)), void 0, 1));
        }
        for (let gi = 0; gi < groups; gi++) {
          lowerWicks.push(line.new(L, Lo[L], L, Lo[L], "bar_index", "none", String(color.new(color.gray, 70)), void 0, 1));
        }
      }
      const bullishCol = color.rgb(34, 197, 94);
      const bearishCol = color.rgb(239, 68, 68);
      const neutralCol = color.rgb(156, 163, 175);
      for (let gi = 0; gi < groups; gi++) {
        const startOff = baseOff + gi * groupSize;
        const endOff = baseOff + (gi + 1) * groupSize - 1;
        let top = NaN, bot = NaN;
        let sumBuyBlock = 0, sumSellBlock = 0;
        let sumUpperPin = 0, sumLowerPin = 0, sumBody = 0;
        let compOpen = NaN, compHigh = NaN, compLow = NaN, compClose = NaN;
        for (let k = startOff; k <= endOff; k++) {
          const h = get(H, k), l = get(Lo, k), o = get(O, k), c = get(C, k);
          if (na(top) || gt(h, top))
            top = h;
          if (na(bot) || lt(l, bot))
            bot = l;
          const bVol = get(vBuy, k), sVol = get(vSell, k);
          if (!na(bVol) && !na(sVol)) {
            sumBuyBlock += bVol;
            sumSellBlock += sVol;
          }
          sumUpperPin += h - Math.max(o, c);
          sumLowerPin += Math.min(o, c) - l;
          sumBody += Math.abs(c - o);
          if (k === endOff)
            compOpen = o;
          if (k === startOff)
            compClose = c;
          if (na(compHigh) || gt(h, compHigh))
            compHigh = h;
          if (na(compLow) || lt(l, compLow))
            compLow = l;
        }
        const xRight = L - startOff;
        const xLeft = L - endOff;
        const xCenter = Math.trunc(Math.round((xLeft + xRight) / 2));
        const bx = grpBoxes[gi];
        box.set_lefttop(bx, xLeft, top);
        box.set_rightbottom(bx, xRight, bot);
        box.set_bgcolor(bx, boxBg);
        box.set_border_color(bx, black100);
        box.set_border_width(bx, 0);
        const blockDelta = sumBuyBlock - sumSellBlock;
        analyticsData[gi] = {
          valid: true,
          totalBuy: sumBuyBlock,
          totalSell: sumSellBlock,
          delta: blockDelta,
          avgUpperPin: sumUpperPin / groupSize,
          avgLowerPin: sumLowerPin / groupSize,
          avgBody: sumBody / groupSize,
          newOpen: compOpen,
          newHigh: compHigh,
          newLow: compLow,
          newClose: compClose,
          centerIdx: xCenter,
          trendType: NaN,
          trendLocked: false
        };
        if (cfg.showCompositeCandle && !na(compOpen) && !na(compHigh) && !na(compLow) && !na(compClose)) {
          const candleCol = gt(blockDelta, 0) ? bullishCol : lt(blockDelta, 0) ? bearishCol : neutralCol;
          const wickCol = String(color.new(candleCol, cfg.compositeCandleTransp - 15));
          const bodyCol = String(color.new(candleCol, cfg.compositeCandleTransp));
          const borderCol = String(color.new(candleCol, cfg.compositeCandleTransp - 25));
          const bodyTop = Math.max(compOpen, compClose);
          const bodyBot = Math.min(compOpen, compClose);
          const bodyBox = bodies[gi];
          box.set_lefttop(bodyBox, xCenter - 1, bodyTop);
          box.set_rightbottom(bodyBox, xCenter + 1, bodyBot);
          box.set_bgcolor(bodyBox, bodyCol);
          box.set_border_color(bodyBox, borderCol);
          box.set_border_width(bodyBox, 1);
          const uw = upperWicks[gi];
          line.set_xy1(uw, xCenter, bodyTop);
          line.set_xy2(uw, xCenter, compHigh);
          line.set_color(uw, wickCol);
          line.set_width(uw, 1);
          const lw = lowerWicks[gi];
          line.set_xy1(lw, xCenter, bodyBot);
          line.set_xy2(lw, xCenter, compLow);
          line.set_color(lw, wickCol);
          line.set_width(lw, 1);
        }
      }
    }
  }
  const binPocPrice = [];
  const binPocOff = [];
  const nb = cfg.pocBinCount;
  for (let gi = 0; gi < groups; gi++) {
    const sOff = baseOff + gi * groupSize;
    const eOff = baseOff + (gi + 1) * groupSize - 1;
    let blockHigh = NaN, blockLow = NaN;
    for (let k = sOff; k <= eOff; k++) {
      const h = get(H, k), l = get(Lo, k);
      if (na(blockHigh) || gt(h, blockHigh))
        blockHigh = h;
      if (na(blockLow) || lt(l, blockLow))
        blockLow = l;
    }
    let bp = NaN, bo = NaN;
    if (!na(blockHigh) && !na(blockLow) && gt(blockHigh, blockLow)) {
      const binSize = (blockHigh - blockLow) / nb;
      const binVol = new Array(nb).fill(0);
      for (let k = sOff; k <= eOff; k++) {
        const barH = get(H, k), barL = get(Lo, k);
        const bv = get(vBuy, k), sv = get(vSell, k);
        const total = (na(bv) ? 0 : bv) + (na(sv) ? 0 : sv);
        if (gt(total, 0) && gt(barH, barL)) {
          const firstBin = Math.max(0, Math.trunc(Math.floor((barL - blockLow) / binSize)));
          let lastBin = Math.min(nb - 1, Math.trunc(Math.floor((barH - blockLow - mintick * 0.01) / binSize)));
          lastBin = Math.max(firstBin, lastBin);
          const barRange = barH - barL;
          for (let b = firstBin; b <= lastBin; b++) {
            const bLow = blockLow + b * binSize;
            const bHigh = bLow + binSize;
            const overlap = Math.min(barH, bHigh) - Math.max(barL, bLow);
            const proportion = gt(barRange, 0) ? Math.max(0, overlap / barRange) : 0;
            binVol[b] = binVol[b] + total * proportion;
          }
        }
      }
      let maxVol = 0, maxBin = 0;
      for (let b = 0; b < nb; b++) {
        if (gt(binVol[b], maxVol)) {
          maxVol = binVol[b];
          maxBin = b;
        }
      }
      bp = blockLow + (maxBin + 0.5) * binSize;
      let minDist = NaN;
      for (let k = sOff; k <= eOff; k++) {
        const dist = Math.abs(hlc3(k) - bp);
        if (na(minDist) || lt(dist, minDist)) {
          minDist = dist;
          bo = k;
        }
      }
    }
    binPocPrice.push(bp);
    binPocOff.push(na(bo) ? 0 : bo);
  }
  const levels = {
    hasPOCUp: false,
    pocUp: NaN,
    hasPOCDn: false,
    pocDn: NaN,
    hasCoreUp: false,
    coreUp: NaN,
    coreUpType: NaN,
    coreUpBox: NaN,
    hasCoreDn: false,
    coreDn: NaN,
    coreDnType: NaN,
    coreDnBox: NaN
  };
  {
    const coreBuyCol = color.rgb(59, 130, 246);
    const coreSellCol = color.rgb(244, 63, 94);
    const pocCol = color.rgb(234, 179, 8);
    const pocColDim = String(color.new(pocCol, 25));
    const refX = L - baseOff;
    const projLen = cfg.coreProjectFwd ? groupSize : 0;
    const x2 = refX + projLen;
    const refPrice = get(C, baseOff);
    const hiBasis = get(H, baseOff), loBasis = get(Lo, baseOff);
    const consSrc = [];
    const consType = [];
    const consPrice = [];
    const isConsumed = (src, typ, prc) => {
      const tol = mintick * 0.5;
      let hit = false;
      for (let i = 0; i < consSrc.length; i++) {
        if (consSrc[i] === src && consType[i] === typ && le(Math.abs(consPrice[i] - prc), tol))
          hit = true;
      }
      return hit;
    };
    const markConsumed = (src, typ, prc) => {
      consSrc.push(src);
      consType.push(typ);
      consPrice.push(prc);
      while (consSrc.length > 260) {
        consSrc.shift();
        consType.shift();
        consPrice.shift();
      }
    };
    const newLine = (col, st) => line.new(L, C[L], L, C[L], "bar_index", "none", col, st, cfg.coreLineWidth);
    const lnCoreUp = newLine(coreBuyCol, "solid");
    const lnCoreDn = newLine(coreSellCol, "solid");
    const lnPOCUp = newLine(pocCol, "dashed");
    const lnPOCDn = newLine(pocColDim, "dashed");
    const hideLine = (l, x, y) => {
      line.set_xy1(l, x, y);
      line.set_xy2(l, x, y);
      line.set_color(l, gray100);
    };
    const setHLine = (l, xa, xb, y, col) => {
      line.set_xy1(l, xa, y);
      line.set_xy2(l, xb, y);
      line.set_color(l, col);
      line.set_width(l, cfg.coreLineWidth);
    };
    const newLabel = (col) => label.new(L, C[L], "", "bar_index", "price", black85, "label_left", col, TS);
    const hideLabel = (lb) => {
      label.set_text(lb, "");
      label.set_xy(lb, L, C[L]);
      label.set_textcolor(lb, gray100);
    };
    const setLineLabel = (lb, x, y, txt, col) => {
      label.set_xy(lb, x, y);
      label.set_text(lb, txt);
      label.set_textcolor(lb, col);
      label.set_style(lb, "label_left");
      label.set_size(lb, TS);
    };
    const typeName2 = (typ) => typ === T_MAX_BUY ? "MAX BUY" : typ === T_MAX_SELL ? "MAX SELL" : typ === T_MIN_BUY ? "MIN BUY" : typ === T_MIN_SELL ? "MIN SELL" : "LEVEL";
    const fmtMintick2 = (x) => str.tostring(x, "mintick", mintick);
    if (!(L >= baseOff + effWindow - 1)) {
      hideLine(lnCoreUp, refX, refPrice);
      hideLine(lnCoreDn, refX, refPrice);
      hideLine(lnPOCUp, refX, refPrice);
      hideLine(lnPOCDn, refX, refPrice);
    } else {
      const coreBoxes = [];
      const validBarsCore = isIntrabar ? scannableBars : Math.min(histBarsDash, effWindow);
      const validGroupsCore = Math.min(Math.trunc(Math.floor(validBarsCore / groupSize)), groups);
      for (let gi = 0; gi < groups; gi++) {
        if (!cfg.coreEnable || !(gi < validGroupsCore)) {
          coreBoxes.push(coreEmpty());
          continue;
        }
        const startOff = baseOff + gi * groupSize;
        const endOff = baseOff + (gi + 1) * groupSize - 1;
        let gValid = true;
        let maxB = -1, maxBOff = NaN, minB = NaN, minBOff = NaN;
        let maxS = -1, maxSOff = NaN, minS = NaN, minSOff = NaN;
        let pocV = -1, pocOff = NaN;
        for (let k = startOff; k <= endOff; k++) {
          const b = get(vBuy, k), s = get(vSell, k);
          if (na(b) || na(s)) {
            gValid = false;
          } else {
            if (gt(b, maxB)) {
              maxB = b;
              maxBOff = k;
            }
            if (na(minB) || lt(b, minB)) {
              minB = b;
              minBOff = k;
            }
            if (gt(s, maxS)) {
              maxS = s;
              maxSOff = k;
            }
            if (na(minS) || lt(s, minS)) {
              minS = s;
              minSOff = k;
            }
            const totalVol = b + s;
            if (gt(totalVol, pocV)) {
              pocV = totalVol;
              pocOff = k;
            }
          }
        }
        if (!gValid || na(maxBOff) || na(maxSOff) || na(minBOff) || na(minSOff) || na(pocOff)) {
          coreBoxes.push(coreEmpty());
        } else {
          let finalPocPrice = hlc3(pocOff);
          let finalPocOff = pocOff;
          if (cfg.pocBinProfile && !na(binPocPrice[gi])) {
            finalPocPrice = binPocPrice[gi];
            finalPocOff = binPocOff[gi];
          }
          coreBoxes.push({
            valid: true,
            pocPrice: finalPocPrice,
            pocOff: finalPocOff,
            maxBuyOff: maxBOff,
            maxBuyHigh: get(H, maxBOff),
            maxSellOff: maxSOff,
            maxSellLow: get(Lo, maxSOff),
            minBuyOff: minBOff,
            minBuyHigh: get(H, minBOff),
            minSellOff: minSOff,
            minSellLow: get(Lo, minSOff)
          });
        }
      }
      const pickNearestExt = (refP) => {
        const r = { upP: NaN, upSrc: NaN, upTyp: NaN, upBox: NaN, dnP: NaN, dnSrc: NaN, dnTyp: NaN, dnBox: NaN };
        let upDist = NaN, dnDist = NaN;
        const consider = (p, s, typ, gi) => {
          if (!na(p) && !isConsumed(s, typ, p)) {
            if (gt(p, refP)) {
              const d = p - refP;
              if (na(upDist) || lt(d, upDist)) {
                upDist = d;
                r.upP = p;
                r.upSrc = s;
                r.upTyp = typ;
                r.upBox = gi + 1;
              }
            }
            if (lt(p, refP)) {
              const d = refP - p;
              if (na(dnDist) || lt(d, dnDist)) {
                dnDist = d;
                r.dnP = p;
                r.dnSrc = s;
                r.dnTyp = typ;
                r.dnBox = gi + 1;
              }
            }
          }
        };
        for (let gi = 0; gi < groups; gi++) {
          const bc = coreBoxes[gi];
          if (!bc.valid)
            continue;
          if (cfg.coreShowMax) {
            consider(bc.maxBuyHigh, L - bc.maxBuyOff, T_MAX_BUY, gi);
            consider(bc.maxSellLow, L - bc.maxSellOff, T_MAX_SELL, gi);
          }
          if (cfg.coreShowMin) {
            consider(bc.minBuyHigh, L - bc.minBuyOff, T_MIN_BUY, gi);
            consider(bc.minSellLow, L - bc.minSellOff, T_MIN_SELL, gi);
          }
        }
        return r;
      };
      const pickNearestPOC = (refP) => {
        const r = { upP: NaN, upSrc: NaN, upTyp: T_POC, upBox: NaN, dnP: NaN, dnSrc: NaN, dnTyp: T_POC, dnBox: NaN };
        let upDist = NaN, dnDist = NaN;
        for (let gi = 0; gi < groups; gi++) {
          const bc = coreBoxes[gi];
          if (!bc.valid)
            continue;
          const p = bc.pocPrice;
          const src = L - bc.pocOff;
          if (!na(p) && !isConsumed(src, T_POC, p)) {
            if (gt(p, refP)) {
              const d = p - refP;
              if (na(upDist) || lt(d, upDist)) {
                upDist = d;
                r.upP = p;
                r.upSrc = src;
                r.upBox = gi + 1;
              }
            }
            if (lt(p, refP)) {
              const d = refP - p;
              if (na(dnDist) || lt(d, dnDist)) {
                dnDist = d;
                r.dnP = p;
                r.dnSrc = src;
                r.dnBox = gi + 1;
              }
            }
          }
        }
        return r;
      };
      const noPick = () => ({ upP: NaN, upSrc: NaN, upTyp: NaN, upBox: NaN, dnP: NaN, dnSrc: NaN, dnTyp: NaN, dnBox: NaN });
      const showCoreNearest = cfg.coreDrawLines && cfg.coreNearestOnly && (cfg.coreShowMax || cfg.coreShowMin);
      let ext = showCoreNearest && cfg.coreEnable ? pickNearestExt(refPrice) : noPick();
      const showPOCNearest = cfg.pocEnable && cfg.pocShowNearest && cfg.coreEnable;
      let poc = showPOCNearest ? pickNearestPOC(refPrice) : noPick();
      const inBasis = (p) => le(loBasis, p) && le(p, hiBasis);
      for (let pass = 0; pass <= 1; pass++) {
        let changed = false;
        if (showCoreNearest && !na(ext.upP) && inBasis(ext.upP)) {
          markConsumed(ext.upSrc, ext.upTyp, ext.upP);
          changed = true;
        }
        if (showCoreNearest && !na(ext.dnP) && inBasis(ext.dnP)) {
          markConsumed(ext.dnSrc, ext.dnTyp, ext.dnP);
          changed = true;
        }
        if (showPOCNearest && !na(poc.upP) && inBasis(poc.upP)) {
          markConsumed(poc.upSrc, T_POC, poc.upP);
          changed = true;
        }
        if (showPOCNearest && !na(poc.dnP) && inBasis(poc.dnP)) {
          markConsumed(poc.dnSrc, T_POC, poc.dnP);
          changed = true;
        }
        if (changed) {
          if (showCoreNearest)
            ext = pickNearestExt(refPrice);
          if (showPOCNearest)
            poc = pickNearestPOC(refPrice);
        }
      }
      if (!na(poc.upP)) {
        levels.hasPOCUp = true;
        levels.pocUp = poc.upP;
      }
      if (!na(poc.dnP)) {
        levels.hasPOCDn = true;
        levels.pocDn = poc.dnP;
      }
      if (!na(ext.upP)) {
        levels.hasCoreUp = true;
        levels.coreUp = ext.upP;
        levels.coreUpType = ext.upTyp;
        levels.coreUpBox = ext.upBox;
      }
      if (!na(ext.dnP)) {
        levels.hasCoreDn = true;
        levels.coreDn = ext.dnP;
        levels.coreDnType = ext.dnTyp;
        levels.coreDnBox = ext.dnBox;
      }
      const lblCoreUp = newLabel(coreBuyCol);
      const lblCoreDn = newLabel(coreSellCol);
      const lblPOCUp = newLabel(pocCol);
      const lblPOCDn = newLabel(pocColDim);
      if (showCoreNearest && !na(ext.upP)) {
        setHLine(lnCoreUp, ext.upSrc, x2, ext.upP, coreBuyCol);
        setLineLabel(lblCoreUp, x2, ext.upP, `${typeName2(ext.upTyp)} | Box ${str.tostring(ext.upBox)} | ${fmtMintick2(ext.upP)}`, coreBuyCol);
      } else {
        hideLine(lnCoreUp, refX, refPrice);
        hideLabel(lblCoreUp);
      }
      if (showCoreNearest && !na(ext.dnP)) {
        setHLine(lnCoreDn, ext.dnSrc, x2, ext.dnP, coreSellCol);
        setLineLabel(lblCoreDn, x2, ext.dnP, `${typeName2(ext.dnTyp)} | Box ${str.tostring(ext.dnBox)} | ${fmtMintick2(ext.dnP)}`, coreSellCol);
      } else {
        hideLine(lnCoreDn, refX, refPrice);
        hideLabel(lblCoreDn);
      }
      if (showPOCNearest && !na(poc.upP)) {
        setHLine(lnPOCUp, poc.upSrc, x2, poc.upP, pocCol);
        setLineLabel(lblPOCUp, x2, poc.upP, `POC | Box ${str.tostring(poc.upBox)} | ${fmtMintick2(poc.upP)}`, pocCol);
      } else {
        hideLine(lnPOCUp, refX, refPrice);
        hideLabel(lblPOCUp);
      }
      if (showPOCNearest && !na(poc.dnP)) {
        setHLine(lnPOCDn, poc.dnSrc, x2, poc.dnP, pocColDim);
        setLineLabel(lblPOCDn, x2, poc.dnP, `POC | Box ${str.tostring(poc.dnBox)} | ${fmtMintick2(poc.dnP)}`, pocColDim);
      } else {
        hideLine(lnPOCDn, refX, refPrice);
        hideLabel(lblPOCDn);
      }
    }
  }
  const trendChannels = [];
  const fmtMintick = (x) => str.tostring(x, "mintick", mintick);
  if (cfg.trendEnable && analyticsData.length >= cfg.trendMinBlocks) {
    const lockBlockTrend = (blockIdx, trendType) => {
      if (blockIdx < analyticsData.length) {
        const blk = analyticsData[blockIdx];
        if (!blk.trendLocked) {
          blk.trendType = trendType;
          blk.trendLocked = true;
        }
      }
    };
    const isHigherPosition = (a, b) => {
      if (!a.valid || !b.valid)
        return DIR_RANGE;
      const midA = (a.newHigh + a.newLow) / 2;
      const midB = (b.newHigh + b.newLow) / 2;
      return gt(midA, midB) ? DIR_UP : lt(midA, midB) ? DIR_DOWN : DIR_RANGE;
    };
    const calcChannelAngle = (priceChange, barSpan, yzVolPrice) => {
      if (barSpan === 0 || le(yzVolPrice, 0))
        return 0;
      const expectedMove = yzVolPrice * Math.sqrt(barSpan);
      const normalizedChange = gt(expectedMove, 0) ? priceChange / expectedMove : 0;
      return math.todegrees(math.atan(normalizedChange));
    };
    const numBlocks = analyticsData.length;
    if (numBlocks >= 2) {
      let i = 0;
      while (i < numBlocks - 1) {
        const newerBlk = analyticsData[i];
        const olderBlk = analyticsData[i + 1];
        const dir = newerBlk.trendLocked ? newerBlk.trendType : isHigherPosition(newerBlk, olderBlk);
        if (dir === DIR_RANGE) {
          lockBlockTrend(i, DIR_RANGE);
          i += 1;
          continue;
        }
        const segStart = i;
        let segEnd = i + 1;
        lockBlockTrend(segStart, dir);
        while (segEnd < numBlocks - 1) {
          const blkNewer = analyticsData[segEnd];
          const blkOlder = analyticsData[segEnd + 1];
          const nextDir = blkNewer.trendLocked ? blkNewer.trendType : isHigherPosition(blkNewer, blkOlder);
          if (nextDir === dir || blkOlder.trendLocked && blkOlder.trendType === dir) {
            lockBlockTrend(segEnd, dir);
            segEnd += 1;
          } else {
            lockBlockTrend(segEnd, nextDir);
            break;
          }
        }
        lockBlockTrend(segEnd, dir);
        let highestHigh = NaN, lowestHigh = NaN, highestLow = NaN, lowestLow = NaN;
        let hhIdx = NaN, lhIdx = NaN, hlIdx = NaN, llIdx = NaN;
        for (let j = segStart; j <= segEnd; j++) {
          if (j < analyticsData.length) {
            const blk = analyticsData[j];
            if (blk.valid) {
              if (na(highestHigh) || gt(blk.newHigh, highestHigh)) {
                highestHigh = blk.newHigh;
                hhIdx = blk.centerIdx;
              }
              if (na(lowestHigh) || lt(blk.newHigh, lowestHigh)) {
                lowestHigh = blk.newHigh;
                lhIdx = blk.centerIdx;
              }
              if (na(highestLow) || gt(blk.newLow, highestLow)) {
                highestLow = blk.newLow;
                hlIdx = blk.centerIdx;
              }
              if (na(lowestLow) || lt(blk.newLow, lowestLow)) {
                lowestLow = blk.newLow;
                llIdx = blk.centerIdx;
              }
            }
          }
        }
        if (!na(highestHigh) && !na(lowestHigh) && !na(highestLow) && !na(lowestLow)) {
          const blkOldest = analyticsData[segEnd];
          const blkNewest = analyticsData[segStart];
          const segmentX1 = blkOldest.centerIdx;
          const segmentX2 = blkNewest.centerIdx;
          let upperY1, upperY2, lowerY1, lowerY2;
          if (dir === DIR_DOWN) {
            const upperSpan = lhIdx - hhIdx;
            const lowerSpan = llIdx - hlIdx;
            const upperSlope = upperSpan !== 0 ? (lowestHigh - highestHigh) / upperSpan : 0;
            const lowerSlope = lowerSpan !== 0 ? (lowestLow - highestLow) / lowerSpan : 0;
            upperY1 = highestHigh + upperSlope * (segmentX1 - hhIdx);
            upperY2 = highestHigh + upperSlope * (segmentX2 - hhIdx);
            lowerY1 = highestLow + lowerSlope * (segmentX1 - hlIdx);
            lowerY2 = highestLow + lowerSlope * (segmentX2 - hlIdx);
          } else if (dir === DIR_UP) {
            const upperSpan = hhIdx - lhIdx;
            const lowerSpan = hlIdx - llIdx;
            const upperSlope = upperSpan !== 0 ? (highestHigh - lowestHigh) / upperSpan : 0;
            const lowerSlope = lowerSpan !== 0 ? (highestLow - lowestLow) / lowerSpan : 0;
            upperY1 = lowestHigh + upperSlope * (segmentX1 - lhIdx);
            upperY2 = lowestHigh + upperSlope * (segmentX2 - lhIdx);
            lowerY1 = lowestLow + lowerSlope * (segmentX1 - llIdx);
            lowerY2 = lowestLow + lowerSlope * (segmentX2 - llIdx);
          } else {
            upperY1 = blkOldest.newHigh;
            upperY2 = blkNewest.newHigh;
            lowerY1 = blkOldest.newLow;
            lowerY2 = blkNewest.newLow;
          }
          const midY1 = (upperY1 + lowerY1) / 2;
          const midY2 = (upperY2 + lowerY2) / 2;
          const angleDeg = calcChannelAngle(midY2 - midY1, Math.abs(segmentX2 - segmentX1), yz);
          const finalType = le(Math.abs(angleDeg), cfg.rangeAngleThreshold) ? 0 : dir;
          trendChannels.push({
            channelType: finalType,
            startBlock: segStart + 1,
            endBlock: segEnd + 1,
            angleDeg,
            upperX1: segmentX1,
            upperX2: segmentX2,
            lowerX1: segmentX1,
            lowerX2: segmentX2,
            upperY1,
            upperY2,
            lowerY1,
            lowerY2
          });
        }
        i = segEnd + 1;
      }
    }
    const projLen = cfg.trendProject ? groupSize + 2 : 0;
    const lstyle = cfg.trendLineStyle;
    for (let ci = 0; ci < trendChannels.length; ci++) {
      const ch = trendChannels[ci];
      if (ch.channelType === DIR_RANGE && !cfg.showRangeSegments)
        continue;
      const chCol = ch.channelType === DIR_UP ? cfg.trendUpColor : ch.channelType === DIR_DOWN ? cfg.trendDnColor : cfg.trendRangeColor;
      const curProj = ci === 0 ? projLen : 0;
      const upperBarSpan = ch.upperX2 - ch.upperX1;
      const lowerBarSpan = ch.lowerX2 - ch.lowerX1;
      const upperSlope = upperBarSpan > 0 ? (ch.upperY2 - ch.upperY1) / upperBarSpan : 0;
      const lowerSlope = lowerBarSpan > 0 ? (ch.lowerY2 - ch.lowerY1) / lowerBarSpan : 0;
      line.new(
        ch.upperX1,
        ch.upperY1,
        ch.upperX2 + curProj,
        ch.upperY2 + upperSlope * curProj,
        "bar_index",
        "none",
        chCol,
        lstyle,
        cfg.trendLineWidth
      );
      line.new(
        ch.lowerX1,
        ch.lowerY1,
        ch.lowerX2 + curProj,
        ch.lowerY2 + lowerSlope * curProj,
        "bar_index",
        "none",
        chCol,
        lstyle,
        cfg.trendLineWidth
      );
    }
    if (trendChannels.length > 0) {
      const ch = trendChannels[0];
      const upperBarSpan = ch.upperX2 - ch.upperX1;
      const lowerBarSpan = ch.lowerX2 - ch.lowerX1;
      const upperSlope = upperBarSpan > 0 ? (ch.upperY2 - ch.upperY1) / upperBarSpan : 0;
      const lowerSlope = lowerBarSpan > 0 ? (ch.lowerY2 - ch.lowerY1) / lowerBarSpan : 0;
      const upperX2Proj = ch.upperX2 + projLen;
      const lowerX2Proj = ch.lowerX2 + projLen;
      const upperY2Proj = ch.upperY2 + upperSlope * projLen;
      const lowerY2Proj = ch.lowerY2 + lowerSlope * projLen;
      const upperAngleDeg = upperBarSpan > 0 && gt(yz, 0) ? math.todegrees(math.atan(upperSlope * Math.sqrt(upperBarSpan) / yz)) : 0;
      const lowerAngleDeg = lowerBarSpan > 0 && gt(yz, 0) ? math.todegrees(math.atan(lowerSlope * Math.sqrt(lowerBarSpan) / yz)) : 0;
      const currentPrice = get(C, baseOff);
      const resistDiff = upperY2Proj - currentPrice;
      const supportDiff = currentPrice - lowerY2Proj;
      const resistPct = !eq(currentPrice, 0) ? resistDiff / currentPrice * 100 : 0;
      const supportPct = !eq(currentPrice, 0) ? supportDiff / currentPrice * 100 : 0;
      const chCol = ch.channelType === DIR_UP ? cfg.trendUpColor : ch.channelType === DIR_DOWN ? cfg.trendDnColor : cfg.trendRangeColor;
      const blockRange = `Blk ${str.tostring(ch.startBlock)}-${str.tostring(ch.endBlock)}`;
      const upperText = `\u25B2 Upper | ${blockRange} | ${fmtMintick(upperY2Proj)} (+${str.tostring(resistDiff, "#.##")} | +${str.tostring(resistPct, "#.##")}%) | ${str.tostring(upperAngleDeg, "#.#")}\xB0`;
      const lowerText = `\u25BC Lower | ${blockRange} | ${fmtMintick(lowerY2Proj)} (-${str.tostring(supportDiff, "#.##")} | -${str.tostring(supportPct, "#.##")}%) | ${str.tostring(lowerAngleDeg, "#.#")}\xB0`;
      label.new(
        upperX2Proj,
        upperY2Proj,
        upperText,
        "bar_index",
        "price",
        black85,
        "label_left",
        chCol,
        TS,
        void 0,
        "Upper channel line: Block range | Price | Distance | Angle"
      );
      label.new(
        lowerX2Proj,
        lowerY2Proj,
        lowerText,
        "bar_index",
        "price",
        black85,
        "label_left",
        chCol,
        TS,
        void 0,
        "Lower channel line: Block range | Price | Distance | Angle"
      );
    }
  }
  if (cfg.showDash) {
    const pos = cfg.dashPos === "Bottom Right" ? "bottom_right" : cfg.dashPos === "Bottom Left" ? "bottom_left" : "top_right";
    const dashT = table.new(
      pos,
      4,
      50,
      void 0,
      String(color.new(color.white, 85)),
      1,
      String(color.new(color.white, 92)),
      1
    );
    buildDashboard(dashT);
  }
  function buildDashboard(dashT) {
    const latestTrend = trendChannels.length > 0 ? trendChannels[0] : void 0;
    const trendValid = latestTrend !== void 0 && cfg.trendEnable;
    let trendBuy = 0, trendSell = 0;
    let sumUpperPin = 0, sumLowerPin = 0, sumBody = 0;
    let firstBlockUpperPin = NaN, lastBlockUpperPin = NaN;
    let firstBlockLowerPin = NaN, lastBlockLowerPin = NaN;
    let firstBlockBody = NaN, lastBlockBody = NaN;
    let firstBlockVol = NaN, lastBlockVol = NaN;
    let trendBlocks = 0;
    if (trendValid) {
      const trendStart = latestTrend.startBlock - 1;
      const trendEnd = latestTrend.endBlock - 1;
      trendBlocks = trendEnd - trendStart + 1;
      for (let i = trendStart; i <= trendEnd; i++) {
        if (i < analyticsData.length) {
          const ba = analyticsData[i];
          if (ba.valid) {
            trendBuy += ba.totalBuy;
            trendSell += ba.totalSell;
            sumUpperPin += ba.avgUpperPin;
            sumLowerPin += ba.avgLowerPin;
            sumBody += ba.avgBody;
            if (i === trendEnd) {
              firstBlockUpperPin = ba.avgUpperPin;
              firstBlockLowerPin = ba.avgLowerPin;
              firstBlockBody = ba.avgBody;
              firstBlockVol = ba.totalBuy + ba.totalSell;
            }
            if (i === trendStart) {
              lastBlockUpperPin = ba.avgUpperPin;
              lastBlockLowerPin = ba.avgLowerPin;
              lastBlockBody = ba.avgBody;
              lastBlockVol = ba.totalBuy + ba.totalSell;
            }
          }
        }
      }
    }
    const trendDelta = trendBuy - trendSell;
    const trendDeltaPct = gt(trendBuy + trendSell, 0) ? trendDelta / (trendBuy + trendSell) * 100 : 0;
    const avgUpperPin = trendBlocks > 0 ? sumUpperPin / trendBlocks : NaN;
    const avgLowerPin = trendBlocks > 0 ? sumLowerPin / trendBlocks : NaN;
    const avgBody = trendBlocks > 0 ? sumBody / trendBlocks : NaN;
    const upperPinChg = !na(firstBlockUpperPin) && !na(lastBlockUpperPin) && !eq(firstBlockUpperPin, 0) ? (lastBlockUpperPin - firstBlockUpperPin) / firstBlockUpperPin * 100 : 0;
    const lowerPinChg = !na(firstBlockLowerPin) && !na(lastBlockLowerPin) && !eq(firstBlockLowerPin, 0) ? (lastBlockLowerPin - firstBlockLowerPin) / firstBlockLowerPin * 100 : 0;
    const bodyStatus = !na(firstBlockBody) && !na(lastBlockBody) ? gt(lastBlockBody, firstBlockBody) ? "EXPANDING" : lt(lastBlockBody, firstBlockBody) ? "CONTRACTING" : "STABLE" : "-";
    const volMom = !na(firstBlockVol) && !na(lastBlockVol) ? gt(lastBlockVol, firstBlockVol) ? "INCREASING \u25B2" : "DECREASING \u25BC" : "-";
    const currentPrice = get(C, baseOff);
    const projLenCh = trendValid && cfg.trendProject ? groupSize + 2 : 0;
    let resistPrice = NaN, supportPrice = NaN;
    if (trendValid) {
      const upperSpanCh = latestTrend.upperX2 - latestTrend.upperX1;
      const lowerSpanCh = latestTrend.lowerX2 - latestTrend.lowerX1;
      const upperSlopeCh = upperSpanCh !== 0 ? (latestTrend.upperY2 - latestTrend.upperY1) / upperSpanCh : 0;
      const lowerSlopeCh = lowerSpanCh !== 0 ? (latestTrend.lowerY2 - latestTrend.lowerY1) / lowerSpanCh : 0;
      resistPrice = latestTrend.upperY2 + upperSlopeCh * projLenCh;
      supportPrice = latestTrend.lowerY2 + lowerSlopeCh * projLenCh;
    }
    const resistDiff = !na(resistPrice) ? resistPrice - currentPrice : NaN;
    const supportDiff = !na(supportPrice) ? currentPrice - supportPrice : NaN;
    const resistPct = !na(resistDiff) && !eq(currentPrice, 0) ? resistDiff / currentPrice * 100 : NaN;
    const supportPct = !na(supportDiff) && !eq(currentPrice, 0) ? supportDiff / currentPrice * 100 : NaN;
    const channelWidth = !na(resistPrice) && !na(supportPrice) ? resistPrice - supportPrice : NaN;
    const rrRatio = !na(resistDiff) && !na(supportDiff) && !eq(supportDiff, 0) ? resistDiff / supportDiff : NaN;
    const channelPos = !na(channelWidth) && !eq(channelWidth, 0) ? (currentPrice - supportPrice) / channelWidth * 100 : NaN;
    const posStatus = !na(channelPos) ? gt(channelPos, 70) ? "OVERBOUGHT" : lt(channelPos, 30) ? "OVERSOLD" : "NEUTRAL" : "-";
    let quality = 50;
    let contradictions = 0;
    if (trendValid) {
      const absAngle = Math.abs(latestTrend.angleDeg);
      const angleRange = 45 - cfg.rangeAngleThreshold;
      quality += gt(angleRange, 0) ? 15 * Math.max(0, Math.min(1, (absAngle - cfg.rangeAngleThreshold) / angleRange)) : 0;
      let totalPairs = 0, consistentPairs = 0;
      for (let i = latestTrend.startBlock - 1; i <= latestTrend.endBlock - 1; i++) {
        if (i < analyticsData.length && i + 1 < analyticsData.length) {
          const d1 = analyticsData[i].delta;
          const d2 = analyticsData[i + 1].delta;
          if (!na(d1) && !na(d2)) {
            totalPairs += 1;
            if (math.sign(d1) === math.sign(d2))
              consistentPairs += 1;
          }
        }
      }
      const deltaConsistent = totalPairs > 0 && consistentPairs === totalPairs;
      quality += 10 * (totalPairs > 0 ? consistentPairs / totalPairs : 0);
      if (!na(firstBlockVol) && !na(lastBlockVol) && gt(firstBlockVol, 0)) {
        const volGrowth = (lastBlockVol - firstBlockVol) / firstBlockVol;
        quality += 10 * Math.max(0, Math.min(1, volGrowth / 0.5));
      }
      if (!na(firstBlockBody) && !na(lastBlockBody) && gt(firstBlockBody, 0)) {
        const bodyGrowth = (lastBlockBody - firstBlockBody) / firstBlockBody;
        quality += 10 * Math.max(0, Math.min(1, bodyGrowth / 0.5));
      }
      const up0 = na(avgUpperPin) ? 0 : avgUpperPin;
      const lo0 = na(avgLowerPin) ? 0 : avgLowerPin;
      const pinTotal = up0 + lo0;
      let pinScore = 0;
      if (gt(pinTotal, 0)) {
        if (latestTrend.channelType === DIR_UP)
          pinScore = 8 * Math.max(0, Math.min(1, (lo0 / pinTotal - 0.5) / 0.3));
        else if (latestTrend.channelType === DIR_DOWN)
          pinScore = 8 * Math.max(0, Math.min(1, (up0 / pinTotal - 0.5) / 0.3));
      }
      const pinAligned = gt(pinScore, 4);
      quality += pinScore;
      if (latestTrend.channelType === DIR_UP && lt(trendDelta, 0) || latestTrend.channelType === DIR_DOWN && gt(trendDelta, 0)) {
        contradictions += 1;
      }
      if (latestTrend.channelType === DIR_UP && !na(firstBlockVol) && !na(lastBlockVol) && lt(lastBlockVol, firstBlockVol)) {
        contradictions += 1;
      }
      quality -= contradictions * 5;
      if (deltaConsistent && pinAligned && contradictions === 0)
        quality += 5;
    }
    quality = Math.max(0, Math.min(100, quality));
    const confidenceLevel = !lt(quality, 80) ? "HIGH" : !lt(quality, 60) ? "MEDIUM" : "LOW";
    const absAng = trendValid ? Math.abs(latestTrend.angleDeg) : NaN;
    const strengthRating = trendValid ? gt(absAng, 45) ? "VERY STRONG" : gt(absAng, 30) ? "STRONG" : gt(absAng, 15) ? "MODERATE" : "WEAK" : "-";
    const trendPrimaryCol = trendValid ? latestTrend.channelType === DIR_UP ? color.rgb(16, 185, 129) : latestTrend.channelType === DIR_DOWN ? color.rgb(239, 68, 68) : color.rgb(100, 116, 139) : color.rgb(100, 116, 139);
    const trendAccentCol = trendValid ? latestTrend.channelType === DIR_UP ? color.rgb(52, 211, 153) : latestTrend.channelType === DIR_DOWN ? color.rgb(248, 113, 113) : color.rgb(148, 163, 184) : color.rgb(148, 163, 184);
    const qualityCol = !lt(quality, 80) ? color.rgb(34, 197, 94) : !lt(quality, 60) ? color.rgb(234, 179, 8) : color.rgb(239, 68, 68);
    const hdrBg = String(color.new(color.rgb(30, 41, 59), 5));
    const rowBg1 = String(color.new(color.rgb(51, 65, 85), 15));
    const rowBg2 = String(color.new(color.rgb(71, 85, 105), 20));
    const txtHdr = color.rgb(248, 250, 252);
    const txtLbl = color.rgb(148, 163, 184);
    const txtVal = color.rgb(226, 232, 240);
    const posCol = color.rgb(34, 197, 94);
    const negCol = color.rgb(239, 68, 68);
    const accentCol = color.rgb(59, 130, 246);
    const cBuy = get(vBuy, baseOff);
    const cSell = get(vSell, baseOff);
    const cTot = cBuy + cSell;
    const cDel = cBuy - cSell;
    const delCol = na(cDel) ? txtVal : !lt(cDel, 0) ? posCol : negCol;
    const alignL = lang === "\u0627\u0644\u0639\u0631\u0628\u064A\u0629" ? "right" : "left";
    const fmtVol = (v) => na(v) ? "-" : str.tostring(v, "volume");
    const fmtPrice = (v) => na(v) ? "-" : fmtMintick(v);
    const f2 = (v) => str.tostring(v, "#.##");
    const cell = (c, r, text, textColor, bg, align, tooltip) => table.cell(dashT, c, r, text, 0, 0, textColor, align, void 0, TS, bg, tooltip);
    const merge = (c0, r0, c1, r1) => table.merge_cells(dashT, c0, r0, c1, r1);
    const dashBuy = tl("\u25B2 Buy", "\u25B2 Al\u0131m", "\u25B2 \u0916\u0930\u0940\u0926", "\u25B2 \u0634\u0631\u0627\u0621");
    const dashSell = tl("\u25BC Sell", "\u25BC Sat\u0131\u015F", "\u25BC \u092C\u093F\u0915\u094D\u0930\u0940", "\u25BC \u0628\u064A\u0639");
    const dashDelta = tl("Delta", "Delta", "\u0921\u0947\u0932\u094D\u091F\u093E", "\u0627\u0644\u062F\u0644\u062A\u0627");
    const engTxt = isIntrabar ? `${tl("(Intrabar \u2022 LTF:", "(Intrabar \u2022 LTF:", "(\u0907\u0902\u091F\u094D\u0930\u093E\u092C\u093E\u0930 \u2022 LTF:", "(\u062F\u0627\u062E\u0644 \u0627\u0644\u0634\u0645\u0639\u0629 \u2022 LTF:")} ${ltf})` : tl("(Geometric)", "(Geometrik)", "(\u091C\u094D\u092F\u093E\u092E\u093F\u0924\u0940\u092F)", "(\u0647\u0646\u062F\u0633\u064A)");
    merge(0, 0, 3, 0);
    cell(
      0,
      0,
      tl("VOLUME ENGINE", "HAC\u0130M MOTORU", "\u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0907\u0902\u091C\u0928", "\u0645\u062D\u0631\u0643 \u0627\u0644\u062D\u062C\u0645"),
      txtHdr,
      hdrBg,
      "center",
      tl("Real-time volume calculation engine", "Ger\xE7ek zamanl\u0131 hacim hesaplama motoru", "\u0935\u093E\u0938\u094D\u0924\u0935\u093F\u0915 \u0938\u092E\u092F \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0917\u0923\u0928\u093E \u0907\u0902\u091C\u0928", "\u0645\u062D\u0631\u0643 \u062D\u0633\u0627\u0628 \u0627\u0644\u062D\u062C\u0645 \u0641\u064A \u0627\u0644\u0648\u0642\u062A \u0627\u0644\u0641\u0639\u0644\u064A")
    );
    cell(
      0,
      1,
      tl("Engine:", "Motor:", "\u0907\u0902\u091C\u0928:", "\u0627\u0644\u0645\u062D\u0631\u0643:"),
      txtLbl,
      rowBg1,
      "right",
      tl("Volume calculation method", "Hacim hesaplama y\xF6ntemi", "\u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0917\u0923\u0928\u093E \u0935\u093F\u0927\u093F", "\u0637\u0631\u064A\u0642\u0629 \u062D\u0633\u0627\u0628 \u0627\u0644\u062D\u062C\u0645")
    );
    cell(
      1,
      1,
      engTxt,
      accentCol,
      rowBg1,
      alignL,
      tl("Intrabar: precise LTF data | Geometric: approximation", "Intrabar: kesin LTF verisi | Geometrik: yakla\u015F\u0131k", "\u0907\u0902\u091F\u094D\u0930\u093E\u092C\u093E\u0930: \u0938\u091F\u0940\u0915 LTF \u0921\u0947\u091F\u093E | \u091C\u094D\u092F\u093E\u092E\u093F\u0924\u0940\u092F: \u0905\u0928\u0941\u092E\u093E\u0928", "\u062F\u0627\u062E\u0644 \u0627\u0644\u0634\u0645\u0639\u0629: \u0628\u064A\u0627\u0646\u0627\u062A LTF \u062F\u0642\u064A\u0642\u0629 | \u0647\u0646\u062F\u0633\u064A: \u062A\u0642\u0631\u064A\u0628\u064A")
    );
    cell(
      2,
      1,
      tl("Data:", "Veri:", "\u0921\u0947\u091F\u093E:", "\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A:"),
      txtLbl,
      rowBg1,
      "right",
      tl("Available historical bars", "Mevcut ge\xE7mi\u015F barlar", "\u0909\u092A\u0932\u092C\u094D\u0927 \u0910\u0924\u093F\u0939\u093E\u0938\u093F\u0915 \u092C\u093E\u0930", "\u0627\u0644\u0634\u0645\u0648\u0639 \u0627\u0644\u062A\u0627\u0631\u064A\u062E\u064A\u0629 \u0627\u0644\u0645\u062A\u0627\u062D\u0629")
    );
    cell(
      3,
      1,
      `${str.tostring(scannableBars)} ${tl("bar", "bar", "\u092C\u093E\u0930", "\u0634\u0645\u0639\u0629")}`,
      txtVal,
      rowBg1,
      alignL,
      tl("Total scannable bars with valid volume data", "Ge\xE7erli hacim verisi olan toplam taranabilir barlar", "\u092E\u093E\u0928\u094D\u092F \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0921\u0947\u091F\u093E \u0935\u093E\u0932\u0947 \u0915\u0941\u0932 \u0938\u094D\u0915\u0948\u0928 \u0915\u0930\u0928\u0947 \u092F\u094B\u0917\u094D\u092F \u092C\u093E\u0930", "\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0634\u0645\u0648\u0639 \u0627\u0644\u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0645\u0633\u062D \u0628\u0628\u064A\u0627\u0646\u0627\u062A \u062D\u062C\u0645 \u0635\u0627\u0644\u062D\u0629")
    );
    merge(0, 2, 3, 2);
    const candleHeader = baseOff === 0 ? tl("CURRENT CANDLE \u2022 VOLUMETRIC", "MEVCUT MUM \u2022 HAC\u0130MSEL", "\u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u0915\u0948\u0902\u0921\u0932 \u2022 \u0935\u0949\u0932\u094D\u092F\u0942\u092E\u0947\u091F\u094D\u0930\u093F\u0915", "\u0627\u0644\u0634\u0645\u0639\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u2022 \u062D\u062C\u0645\u064A") : tl("CLOSED CANDLE \u2022 VOLUMETRIC", "KAPALI MUM \u2022 HAC\u0130MSEL", "\u092C\u0902\u0926 \u0915\u0948\u0902\u0921\u0932 \u2022 \u0935\u0949\u0932\u094D\u092F\u0942\u092E\u0947\u091F\u094D\u0930\u093F\u0915", "\u0627\u0644\u0634\u0645\u0639\u0629 \u0627\u0644\u0645\u063A\u0644\u0642\u0629 \u2022 \u062D\u062C\u0645\u064A");
    const candleTooltip = tl("Most recent ", "En son ", "\u0938\u092C\u0938\u0947 \u0939\u093E\u0932 \u0915\u093E ", "\u0623\u062D\u062F\u062B ") + (baseOff === 0 ? tl("live", "canl\u0131", "\u0932\u093E\u0907\u0935", "\u0645\u0628\u0627\u0634\u0631\u0629") : tl("closed", "kapal\u0131", "\u092C\u0902\u0926", "\u0645\u063A\u0644\u0642\u0629")) + tl(" candle analysis", " mum analizi", " \u0915\u0948\u0902\u0921\u0932 \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u0923", " \u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0634\u0645\u0639\u0629");
    cell(0, 2, candleHeader, txtHdr, hdrBg, "center", candleTooltip);
    cell(
      0,
      3,
      dashBuy,
      posCol,
      rowBg1,
      "right",
      tl("Buying volume (aggressive buyers)", "Al\u0131m hacmi (agresif al\u0131c\u0131lar)", "\u0916\u0930\u0940\u0926 \u0935\u0949\u0932\u094D\u092F\u0942\u092E (\u0906\u0915\u094D\u0930\u093E\u092E\u0915 \u0916\u0930\u0940\u0926\u093E\u0930)", "\u062D\u062C\u0645 \u0627\u0644\u0634\u0631\u0627\u0621 (\u0645\u0634\u062A\u0631\u0648\u0646 \u0639\u062F\u0648\u0627\u0646\u064A\u0648\u0646)")
    );
    cell(1, 3, fmtVol(cBuy), posCol, rowBg1, alignL);
    cell(
      2,
      3,
      dashSell,
      negCol,
      rowBg1,
      "right",
      tl("Selling volume (aggressive sellers)", "Sat\u0131\u015F hacmi (agresif sat\u0131c\u0131lar)", "\u092C\u093F\u0915\u094D\u0930\u0940 \u0935\u0949\u0932\u094D\u092F\u0942\u092E (\u0906\u0915\u094D\u0930\u093E\u092E\u0915 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E)", "\u062D\u062C\u0645 \u0627\u0644\u0628\u064A\u0639 (\u0628\u0627\u0626\u0639\u0648\u0646 \u0639\u062F\u0648\u0627\u0646\u064A\u0648\u0646)")
    );
    cell(3, 3, fmtVol(cSell), negCol, rowBg1, alignL);
    cell(
      0,
      4,
      tl("\u25C6 Total", "\u25C6 Toplam", "\u25C6 \u0915\u0941\u0932", "\u25C6 \u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A"),
      txtLbl,
      rowBg2,
      "right",
      tl("Total volume (buy + sell)", "Toplam hacim (al\u0131m + sat\u0131\u015F)", "\u0915\u0941\u0932 \u0935\u0949\u0932\u094D\u092F\u0942\u092E (\u0916\u0930\u0940\u0926 + \u092C\u093F\u0915\u094D\u0930\u0940)", "\u0627\u0644\u062D\u062C\u0645 \u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A (\u0634\u0631\u0627\u0621 + \u0628\u064A\u0639)")
    );
    cell(1, 4, fmtVol(cTot), txtVal, rowBg2, alignL);
    const deltaIcon = na(cDel) ? "\u25CF" : !lt(cDel, 0) ? "\u25B2" : "\u25BC";
    const deltaSign = na(cDel) ? "" : gt(cDel, 0) ? "+" : "";
    cell(
      2,
      4,
      `${deltaIcon} ${dashDelta}`,
      delCol,
      rowBg2,
      "right",
      tl("Net delta (buy - sell)", "Net delta (al\u0131m - sat\u0131\u015F)", "\u0936\u0941\u0926\u094D\u0927 \u0921\u0947\u0932\u094D\u091F\u093E (\u0916\u0930\u0940\u0926 - \u092C\u093F\u0915\u094D\u0930\u0940)", "\u0635\u0627\u0641\u064A \u0627\u0644\u062F\u0644\u062A\u0627 (\u0634\u0631\u0627\u0621 - \u0628\u064A\u0639)")
    );
    cell(3, 4, deltaSign + fmtVol(cDel), delCol, rowBg2, alignL);
    merge(0, 5, 3, 5);
    const trendVolumetrics = tl("TREND VOLUMETRICS", "TREND HAC\u0130MSEL", "\u0930\u0941\u091D\u093E\u0928 \u0935\u0949\u0932\u094D\u092F\u0942\u092E\u0947\u091F\u094D\u0930\u093F\u0915", "\u062D\u062C\u0645 \u0627\u0644\u0627\u062A\u062C\u0627\u0647");
    const trendTitle = trendValid ? `${trendVolumetrics} \u2022 ${tl("Blk", "Blk", "\u092C\u094D\u0932\u0949\u0915", "\u0643\u062A\u0644\u0629")} ${str.tostring(latestTrend.startBlock)}-${str.tostring(latestTrend.endBlock)}` : `${trendVolumetrics} \u2022 N/A`;
    cell(
      0,
      5,
      trendTitle,
      txtHdr,
      hdrBg,
      "center",
      tl("Aggregated volume data across latest active trend", "En son aktif trend boyunca toplanan hacim verisi", "\u0928\u0935\u0940\u0928\u0924\u092E \u0938\u0915\u094D\u0930\u093F\u092F \u0930\u0941\u091D\u093E\u0928 \u092E\u0947\u0902 \u090F\u0915\u0924\u094D\u0930\u093F\u0924 \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0921\u0947\u091F\u093E", "\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u062D\u062C\u0645 \u0627\u0644\u0645\u062C\u0645\u0651\u0639\u0629 \u0639\u0628\u0631 \u0623\u062D\u062F\u062B \u0627\u062A\u062C\u0627\u0647 \u0646\u0634\u0637")
    );
    const trendDeltaCol = !lt(trendDelta, 0) ? posCol : negCol;
    cell(
      0,
      6,
      dashBuy,
      posCol,
      rowBg1,
      "center",
      tl("Total buy volume across trend blocks", "Trend bloklar\u0131 boyunca toplam al\u0131m hacmi", "\u0930\u0941\u091D\u093E\u0928 \u092C\u094D\u0932\u0949\u0915\u094B\u0902 \u092E\u0947\u0902 \u0915\u0941\u0932 \u0916\u0930\u0940\u0926 \u0935\u0949\u0932\u094D\u092F\u0942\u092E", "\u0625\u062C\u0645\u0627\u0644\u064A \u062D\u062C\u0645 \u0627\u0644\u0634\u0631\u0627\u0621 \u0639\u0628\u0631 \u0643\u062A\u0644 \u0627\u0644\u0627\u062A\u062C\u0627\u0647")
    );
    cell(
      1,
      6,
      dashSell,
      negCol,
      rowBg1,
      "center",
      tl("Total sell volume across trend blocks", "Trend bloklar\u0131 boyunca toplam sat\u0131\u015F hacmi", "\u0930\u0941\u091D\u093E\u0928 \u092C\u094D\u0932\u0949\u0915\u094B\u0902 \u092E\u0947\u0902 \u0915\u0941\u0932 \u092C\u093F\u0915\u094D\u0930\u0940 \u0935\u0949\u0932\u094D\u092F\u0942\u092E", "\u0625\u062C\u0645\u0627\u0644\u064A \u062D\u062C\u0645 \u0627\u0644\u0628\u064A\u0639 \u0639\u0628\u0631 \u0643\u062A\u0644 \u0627\u0644\u0627\u062A\u062C\u0627\u0647")
    );
    cell(
      2,
      6,
      `\u25C6 ${dashDelta}`,
      trendDeltaCol,
      rowBg1,
      "center",
      tl("Net delta with percentage", "Y\xFCzde ile net delta", "\u092A\u094D\u0930\u0924\u093F\u0936\u0924 \u0915\u0947 \u0938\u093E\u0925 \u0936\u0941\u0926\u094D\u0927 \u0921\u0947\u0932\u094D\u091F\u093E", "\u0635\u0627\u0641\u064A \u0627\u0644\u062F\u0644\u062A\u0627 \u0645\u0639 \u0627\u0644\u0646\u0633\u0628\u0629 \u0627\u0644\u0645\u0626\u0648\u064A\u0629")
    );
    cell(
      3,
      6,
      tl("Type", "T\xFCr", "\u092A\u094D\u0930\u0915\u093E\u0930", "\u0627\u0644\u0646\u0648\u0639"),
      txtLbl,
      rowBg1,
      "center",
      tl("Trend direction classification", "Trend y\xF6n\xFC s\u0131n\u0131fland\u0131rmas\u0131", "\u0930\u0941\u091D\u093E\u0928 \u0926\u093F\u0936\u093E \u0935\u0930\u094D\u0917\u0940\u0915\u0930\u0923", "\u062A\u0635\u0646\u064A\u0641 \u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u062A\u0631\u0646\u062F")
    );
    cell(0, 7, fmtVol(trendBuy), posCol, rowBg2, "center");
    cell(1, 7, fmtVol(trendSell), negCol, rowBg2, "center");
    cell(2, 7, `${gt(trendDelta, 0) ? "+" : ""}${fmtVol(trendDelta)} (${f2(trendDeltaPct)}%)`, trendDeltaCol, rowBg2, "center");
    const trendTypeName = trendValid ? latestTrend.channelType === DIR_UP ? tl("UPTREND", "Y\xDCKSEL\u0130\u015E", "\u0924\u0947\u091C\u0940", "\u0635\u0627\u0639\u062F") : latestTrend.channelType === DIR_DOWN ? tl("DOWNTREND", "D\xDC\u015E\xDC\u015E", "\u092E\u0902\u0926\u0940", "\u0647\u0627\u0628\u0637") : tl("RANGE", "YATAY", "\u0926\u093E\u092F\u0930\u093E", "\u0639\u0631\u0636\u064A") : "-";
    cell(3, 7, trendTypeName, trendPrimaryCol, rowBg2, "center");
    merge(0, 8, 3, 8);
    cell(
      0,
      8,
      tl("PRESSURE & MOMENTUM", "BASKI & MOMENTUM", "\u0926\u092C\u093E\u0935 \u0914\u0930 \u0917\u0924\u093F", "\u0627\u0644\u0636\u063A\u0637 \u0648\u0627\u0644\u0632\u062E\u0645"),
      txtHdr,
      hdrBg,
      "center",
      tl("Pin rejection pressure and volume momentum analysis", "Pin reddetme bask\u0131s\u0131 ve hacim momentum analizi", "\u092A\u093F\u0928 \u0905\u0938\u094D\u0935\u0940\u0915\u0943\u0924\u093F \u0926\u092C\u093E\u0935 \u0914\u0930 \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0917\u0924\u093F \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u0923", "\u062A\u062D\u0644\u064A\u0644 \u0636\u063A\u0637 \u0631\u0641\u0636 \u0627\u0644\u0641\u062A\u064A\u0644 \u0648\u0632\u062E\u0645 \u0627\u0644\u062D\u062C\u0645")
    );
    cell(
      0,
      9,
      tl("\u25B2 Sellers", "\u25B2 Sat\u0131c\u0131lar", "\u25B2 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E", "\u25B2 \u0627\u0644\u0628\u0627\u0626\u0639\u0648\u0646"),
      negCol,
      rowBg1,
      "center",
      tl("Average upper pin (seller rejection)", "Ortalama \xFCst pin (sat\u0131c\u0131 reddi)", "\u0914\u0938\u0924 \u090A\u092A\u0930\u0940 \u092A\u093F\u0928 (\u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E \u0905\u0938\u094D\u0935\u0940\u0915\u0943\u0924\u093F)", "\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0641\u062A\u064A\u0644 \u0627\u0644\u0639\u0644\u0648\u064A (\u0631\u0641\u0636 \u0627\u0644\u0628\u0627\u0626\u0639\u064A\u0646)")
    );
    cell(
      1,
      9,
      tl("\u25BC Buyers", "\u25BC Al\u0131c\u0131lar", "\u25BC \u0916\u0930\u0940\u0926\u093E\u0930", "\u25BC \u0627\u0644\u0645\u0634\u062A\u0631\u0648\u0646"),
      posCol,
      rowBg1,
      "center",
      tl("Average lower pin (buyer rejection)", "Ortalama alt pin (al\u0131c\u0131 reddi)", "\u0914\u0938\u0924 \u0928\u093F\u091A\u0932\u0940 \u092A\u093F\u0928 (\u0916\u0930\u0940\u0926\u093E\u0930 \u0905\u0938\u094D\u0935\u0940\u0915\u0943\u0924\u093F)", "\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0641\u062A\u064A\u0644 \u0627\u0644\u0633\u0641\u0644\u064A (\u0631\u0641\u0636 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0646)")
    );
    cell(
      2,
      9,
      tl("Body AVG", "G\xF6vde ORT", "\u092C\u0949\u0921\u0940 \u0914\u0938\u0924", "\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u062C\u0633\u0645"),
      txtLbl,
      rowBg1,
      "center",
      tl("Average candle body size", "Ortalama mum g\xF6vdesi boyutu", "\u0914\u0938\u0924 \u0915\u0948\u0902\u0921\u0932 \u092C\u0949\u0921\u0940 \u0906\u0915\u093E\u0930", "\u0645\u062A\u0648\u0633\u0637 \u062D\u062C\u0645 \u062C\u0633\u0645 \u0627\u0644\u0634\u0645\u0639\u0629")
    );
    cell(
      3,
      9,
      tl("Trend", "Trend", "\u0930\u0941\u091D\u093E\u0928", "\u0627\u0644\u0627\u062A\u062C\u0627\u0647"),
      txtLbl,
      rowBg1,
      "center",
      tl("Body expansion status", "G\xF6vde geni\u015Fleme durumu", "\u092C\u0949\u0921\u0940 \u0935\u093F\u0938\u094D\u0924\u093E\u0930 \u0938\u094D\u0925\u093F\u0924\u093F", "\u062D\u0627\u0644\u0629 \u062A\u0648\u0633\u0651\u0639 \u0627\u0644\u062C\u0633\u0645")
    );
    cell(0, 10, `${fmtPrice(avgUpperPin)} (${f2(upperPinChg)}%)`, negCol, rowBg2, "center");
    cell(1, 10, `${fmtPrice(avgLowerPin)} (${f2(lowerPinChg)}%)`, posCol, rowBg2, "center");
    cell(2, 10, fmtPrice(avgBody), txtVal, rowBg2, "center");
    const bodyStatusLoc = bodyStatus === "EXPANDING" ? tl("EXPANDING", "GEN\u0130\u015ELEYEN", "\u0935\u093F\u0938\u094D\u0924\u093E\u0930\u093F\u0924", "\u0645\u062A\u0648\u0633\u0639") : bodyStatus === "CONTRACTING" ? tl("CONTRACTING", "DARALAN", "\u0938\u0902\u0915\u0941\u091A\u093F\u0924", "\u0645\u062A\u0642\u0644\u0635") : tl("STABLE", "STABLE", "\u0938\u094D\u0925\u093F\u0930", "\u0645\u0633\u062A\u0642\u0631");
    const bodyStatusCol = bodyStatus === "EXPANDING" ? posCol : bodyStatus === "CONTRACTING" ? negCol : txtLbl;
    cell(3, 10, bodyStatusLoc, bodyStatusCol, rowBg2, "center");
    merge(0, 11, 3, 11);
    cell(
      0,
      11,
      tl("TREND CHANNEL BOUNDARIES", "TREND KANAL SINIRLARI", "\u0930\u0941\u091D\u093E\u0928 \u091A\u0948\u0928\u0932 \u0938\u0940\u092E\u093E\u090F\u0902", "\u062D\u062F\u0648\u062F \u0642\u0646\u0627\u0629 \u0627\u0644\u0627\u062A\u062C\u0627\u0647"),
      txtHdr,
      hdrBg,
      "center",
      tl("Upper/Lower trend-channel boundaries (display-aligned)", "\xDCst/Alt trend-kanal s\u0131n\u0131rlar\u0131 (g\xF6r\xFCnt\xFCye hizal\u0131)", "\u090A\u092A\u0930\u0940/\u0928\u093F\u091A\u0932\u0940 \u0930\u0941\u091D\u093E\u0928-\u091A\u0948\u0928\u0932 \u0938\u0940\u092E\u093E\u090F\u0902 (\u092A\u094D\u0930\u0926\u0930\u094D\u0936\u0928-\u0938\u0902\u0930\u0947\u0916\u093F\u0924)", "\u0627\u0644\u062D\u062F\u0648\u062F \u0627\u0644\u0639\u0644\u064A\u0627/\u0627\u0644\u0633\u0641\u0644\u0649 \u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0627\u062A\u062C\u0627\u0647 (\u0645\u062D\u0627\u0630\u0627\u0629 \u0627\u0644\u0639\u0631\u0636)")
    );
    const upDiffSign = !na(resistDiff) && gt(resistDiff, 0) ? "+" : "";
    const upPctSign = !na(resistPct) && gt(resistPct, 0) ? "+" : "";
    const upperStr = trendValid ? `${tl("\u25B2 Upper Channel @", "\u25B2 \xDCst Kanal @", "\u25B2 \u090A\u092A\u0930\u0940 \u091A\u0948\u0928\u0932 @", "\u25B2 \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0639\u0644\u064A\u0627 @")} ${fmtPrice(resistPrice)} (\u0394 ${upDiffSign}${f2(resistDiff)} | ${upPctSign}${f2(resistPct)}%)` : "-";
    const lowerStr = trendValid ? `${tl("\u25BC Lower Channel @", "\u25BC Alt Kanal @", "\u25BC \u0928\u093F\u091A\u0932\u093E \u091A\u0948\u0928\u0932 @", "\u25BC \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0633\u0641\u0644\u0649 @")} ${fmtPrice(supportPrice)} (\u0394 -${f2(supportDiff)} | -${f2(supportPct)}%)` : "-";
    merge(0, 12, 1, 12);
    cell(
      0,
      12,
      upperStr,
      txtVal,
      rowBg1,
      "center",
      tl("Upper channel boundary | \u0394 vs current price", "\xDCst kanal s\u0131n\u0131r\u0131 | Mevcut fiyat kar\u015F\u0131s\u0131nda \u0394", "\u090A\u092A\u0930\u0940 \u091A\u0948\u0928\u0932 \u0938\u0940\u092E\u093E | \u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u092E\u0942\u0932\u094D\u092F \u092C\u0928\u093E\u092E \u0394", "\u062D\u062F \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0639\u0644\u064A\u0627 | \u0394 \u0645\u0642\u0627\u0628\u0644 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u062D\u0627\u0644\u064A")
    );
    merge(2, 12, 3, 12);
    cell(
      2,
      12,
      lowerStr,
      txtVal,
      rowBg1,
      "center",
      tl("Lower channel boundary | \u0394 vs current price", "Alt kanal s\u0131n\u0131r\u0131 | Mevcut fiyat kar\u015F\u0131s\u0131nda \u0394", "\u0928\u093F\u091A\u0932\u0940 \u091A\u0948\u0928\u0932 \u0938\u0940\u092E\u093E | \u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u092E\u0942\u0932\u094D\u092F \u092C\u0928\u093E\u092E \u0394", "\u062D\u062F \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0633\u0641\u0644\u0649 | \u0394 \u0645\u0642\u0627\u0628\u0644 \u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u062D\u0627\u0644\u064A")
    );
    const posStatusLoc = posStatus === "OVERBOUGHT" ? tl("OVERBOUGHT", "A\u015EIRI ALIM", "\u0905\u0927\u093F\u0915 \u0916\u0930\u0940\u0926", "\u062A\u0634\u0628\u0651\u0639 \u0634\u0631\u0627\u0626\u064A") : posStatus === "OVERSOLD" ? tl("OVERSOLD", "A\u015EIRI SATIM", "\u0905\u0927\u093F\u0915 \u092C\u093F\u0915\u094D\u0930\u0940", "\u062A\u0634\u0628\u0651\u0639 \u0628\u064A\u0639\u064A") : tl("NEUTRAL", "N\xD6TR", "\u0924\u091F\u0938\u094D\u0925", "\u0645\u062D\u0627\u064A\u062F");
    const statusCol = posStatus === "OVERBOUGHT" ? negCol : posStatus === "OVERSOLD" ? posCol : txtLbl;
    cell(
      0,
      13,
      trendValid ? fmtPrice(channelWidth) : "-",
      accentCol,
      rowBg2,
      "center",
      tl("Channel width (upper - lower)", "Kanal geni\u015Fli\u011Fi (\xFCst - alt)", "\u091A\u0948\u0928\u0932 \u091A\u094C\u0921\u093C\u093E\u0908 (\u090A\u092A\u0930\u0940 - \u0928\u093F\u091A\u0932\u0940)", "\u0639\u0631\u0636 \u0627\u0644\u0642\u0646\u0627\u0629 (\u0627\u0644\u0639\u0644\u064A\u0627 - \u0627\u0644\u0633\u0641\u0644\u0649)")
    );
    cell(
      1,
      13,
      !na(channelPos) ? `${f2(channelPos)}%` : "-",
      txtVal,
      rowBg2,
      "center",
      tl("Price position within channel (0%=lower, 100%=upper)", "Kanal i\xE7inde fiyat pozisyonu (0%=alt, 100%=\xFCst)", "\u091A\u0948\u0928\u0932 \u0915\u0947 \u092D\u0940\u0924\u0930 \u092E\u0942\u0932\u094D\u092F \u0938\u094D\u0925\u093F\u0924\u093F (0%=\u0928\u093F\u091A\u0932\u093E, 100%=\u090A\u092A\u0930\u0940)", "\u0645\u0648\u0642\u0639 \u0627\u0644\u0633\u0639\u0631 \u062F\u0627\u062E\u0644 \u0627\u0644\u0642\u0646\u0627\u0629 (0%=\u0627\u0644\u0633\u0641\u0644\u0649\u060C 100%=\u0627\u0644\u0639\u0644\u064A\u0627)")
    );
    cell(
      2,
      13,
      !na(rrRatio) ? `1:${f2(rrRatio)}` : "-",
      txtVal,
      rowBg2,
      "center",
      tl("Risk/Reward ratio (distance to upper : distance to lower)", "Risk/\xD6d\xFCl oran\u0131 (\xFCste mesafe : alta mesafe)", "\u091C\u094B\u0916\u093F\u092E/\u0907\u0928\u093E\u092E \u0905\u0928\u0941\u092A\u093E\u0924 (\u090A\u092A\u0930 \u0915\u0940 \u0926\u0942\u0930\u0940 : \u0928\u0940\u091A\u0947 \u0915\u0940 \u0926\u0942\u0930\u0940)", "\u0646\u0633\u0628\u0629 \u0627\u0644\u0645\u062E\u0627\u0637\u0631\u0629/\u0627\u0644\u0639\u0627\u0626\u062F (\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0644\u0644\u0639\u0644\u064A\u0627 : \u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0644\u0644\u0633\u0641\u0644\u0649)")
    );
    cell(
      3,
      13,
      posStatusLoc,
      statusCol,
      rowBg2,
      "center",
      tl("Position status within channel", "Kanal i\xE7inde pozisyon durumu", "\u091A\u0948\u0928\u0932 \u0915\u0947 \u092D\u0940\u0924\u0930 \u0938\u094D\u0925\u093F\u0924\u093F \u0938\u094D\u0925\u093F\u0924\u093F", "\u062D\u0627\u0644\u0629 \u0627\u0644\u0645\u0648\u0642\u0639 \u062F\u0627\u062E\u0644 \u0627\u0644\u0642\u0646\u0627\u0629")
    );
    const q0 = str.tostring(quality, "#");
    const qc = str.tostring(contradictions);
    const qualityTooltip = tl(
      `Trend quality: Score: ${q0}/100 | Angle(15) + Delta(10) + Volume(10) + Body(10) + Pins(8) - Conflicts(${qc})`,
      `Trend kalitesi: Puan: ${q0}/100 | A\xE7\u0131(15) + Delta(10) + Hacim(10) + G\xF6vde(10) + Pinler(8) - \xC7at\u0131\u015Fmalar(${qc})`,
      `\u0930\u0941\u091D\u093E\u0928 \u0917\u0941\u0923\u0935\u0924\u094D\u0924\u093E: \u0938\u094D\u0915\u094B\u0930: ${q0}/100 | \u0915\u094B\u0923(15) + \u0921\u0947\u0932\u094D\u091F\u093E(10) + \u0935\u0949\u0932\u094D\u092F\u0942\u092E(10) + \u092C\u0949\u0921\u0940(10) + \u092A\u093F\u0928(8) - \u0938\u0902\u0918\u0930\u094D\u0937(${qc})`,
      `\u062C\u0648\u062F\u0629 \u0627\u0644\u0627\u062A\u062C\u0627\u0647: \u0627\u0644\u0646\u0642\u0627\u0637: ${q0}/100 | \u0627\u0644\u0632\u0627\u0648\u064A\u0629(15) + \u0627\u0644\u062F\u0644\u062A\u0627(10) + \u0627\u0644\u062D\u062C\u0645(10) + \u0627\u0644\u062C\u0633\u0645(10) + \u0627\u0644\u0641\u062A\u064A\u0644(8) - \u0627\u0644\u062A\u0646\u0627\u0642\u0636\u0627\u062A(${qc})`
    );
    merge(0, 14, 3, 14);
    cell(0, 14, tl("TREND INTELLIGENCE", "TREND ZEKASI", "\u0930\u0941\u091D\u093E\u0928 \u092C\u0941\u0926\u094D\u0927\u093F", "\u0630\u0643\u0627\u0621 \u0627\u0644\u0627\u062A\u062C\u0627\u0647"), txtHdr, hdrBg, "center", qualityTooltip);
    const confidenceLoc = confidenceLevel === "HIGH" ? tl("HIGH", "Y\xDCKSEK", "\u0909\u091A\u094D\u091A", "\u0645\u0631\u062A\u0641\u0639") : confidenceLevel === "MEDIUM" ? tl("MEDIUM", "ORTA", "\u092E\u0927\u094D\u092F\u092E", "\u0645\u062A\u0648\u0633\u0637") : tl("LOW", "D\xDC\u015E\xDCK", "\u0928\u093F\u092E\u094D\u0928", "\u0645\u0646\u062E\u0641\u0636");
    const strengthLoc = strengthRating === "VERY STRONG" ? tl("VERY STRONG", "\xC7OK G\xDC\xC7L\xDC", "\u092C\u0939\u0941\u0924 \u092E\u091C\u092C\u0942\u0924", "\u0642\u0648\u064A \u062C\u062F\u0627\u064B") : strengthRating === "STRONG" ? tl("STRONG", "G\xDC\xC7L\xDC", "\u092E\u091C\u092C\u0942\u0924", "\u0642\u0648\u064A") : strengthRating === "MODERATE" ? tl("MODERATE", "ORTA", "\u092E\u0927\u094D\u092F\u092E", "\u0645\u062A\u0648\u0633\u0637") : strengthRating === "WEAK" ? tl("WEAK", "ZAYIF", "\u0915\u092E\u091C\u094B\u0930", "\u0636\u0639\u064A\u0641") : "-";
    const volInc = volMom.includes("INCREASING");
    cell(0, 15, `${q0}/100`, qualityCol, rowBg1, "center", qualityTooltip);
    cell(
      1,
      15,
      confidenceLoc,
      qualityCol,
      rowBg1,
      "center",
      tl("Confidence level based on quality score", "Kalite puan\u0131na dayal\u0131 g\xFCven seviyesi", "\u0917\u0941\u0923\u0935\u0924\u094D\u0924\u093E \u0938\u094D\u0915\u094B\u0930 \u0915\u0947 \u0906\u0927\u093E\u0930 \u092A\u0930 \u0935\u093F\u0936\u094D\u0935\u093E\u0938 \u0938\u094D\u0924\u0930", "\u0645\u0633\u062A\u0648\u0649 \u0627\u0644\u062B\u0642\u0629 \u0628\u0646\u0627\u0621\u064B \u0639\u0644\u0649 \u0646\u0642\u0627\u0637 \u0627\u0644\u062C\u0648\u062F\u0629")
    );
    cell(
      2,
      15,
      strengthLoc,
      trendAccentCol,
      rowBg1,
      "center",
      tl("Trend strength based on angle steepness", "A\xE7\u0131 dikli\u011Fine dayal\u0131 trend g\xFCc\xFC", "\u0915\u094B\u0923 \u0924\u0940\u0935\u094D\u0930\u0924\u093E \u0915\u0947 \u0906\u0927\u093E\u0930 \u092A\u0930 \u0930\u0941\u091D\u093E\u0928 \u0936\u0915\u094D\u0924\u093F", "\u0642\u0648\u0629 \u0627\u0644\u0627\u062A\u062C\u0627\u0647 \u0628\u0646\u0627\u0621\u064B \u0639\u0644\u0649 \u062D\u062F\u0651\u0629 \u0627\u0644\u0632\u0627\u0648\u064A\u0629")
    );
    cell(
      3,
      15,
      volInc ? tl("INCREASING \u25B2", "ARTIYOR \u25B2", "\u092C\u0922\u093C \u0930\u0939\u093E \u0939\u0948 \u25B2", "\u0645\u062A\u0632\u0627\u064A\u062F \u25B2") : tl("DECREASING \u25BC", "AZALIYOR \u25BC", "\u0918\u091F \u0930\u0939\u093E \u0939\u0948 \u25BC", "\u0645\u062A\u0646\u0627\u0642\u0635 \u25BC"),
      volInc ? posCol : negCol,
      rowBg1,
      "center",
      tl("Volume momentum direction across blocks", "Bloklar boyunca hacim momentum y\xF6n\xFC", "\u092C\u094D\u0932\u0949\u0915\u094B\u0902 \u092E\u0947\u0902 \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0917\u0924\u093F \u0926\u093F\u0936\u093E", "\u0627\u062A\u062C\u0627\u0647 \u0632\u062E\u0645 \u0627\u0644\u062D\u062C\u0645 \u0639\u0628\u0631 \u0627\u0644\u0643\u062A\u0644")
    );
    if (!(cfg.narrativeEnable && trendValid))
      return;
    const cBar = analyzeCurrentBar(cBuy, cSell);
    const comp = analyzeComposite(
      analyticsData.length > 0 ? analyticsData[0] : analyticsEmpty(),
      analyticsData.length > 1 ? analyticsData[1] : analyticsEmpty()
    );
    const ctx = { currentType: latestTrend.channelType, qualityScore: quality };
    const hasDivergence = latestTrend.channelType === DIR_UP && lt(trendDelta, 0) || latestTrend.channelType === DIR_DOWN && gt(trendDelta, 0);
    const parts = buildNarrativeParts(
      cBar,
      comp,
      ctx,
      latestTrend,
      trendDelta,
      trendDeltaPct,
      bodyStatus,
      upperPinChg,
      lowerPinChg,
      volMom,
      channelPos,
      posStatus,
      resistPrice,
      supportPrice,
      contradictions,
      hasDivergence
    );
    const narrHdrBg = String(color.new(color.rgb(15, 23, 42), 5));
    const narrRowBg = String(color.new(color.rgb(30, 41, 59), 10));
    const narrTxtHdr = color.rgb(234, 179, 8);
    const narrTxtMain = color.rgb(248, 250, 252);
    const narrTxtSub = color.rgb(148, 163, 184);
    merge(0, 16, 3, 16);
    cell(0, 16, tl("Market Analysis", "Piyasa Analizi", "\u092C\u093E\u091C\u093E\u0930 \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u0923", "\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0633\u0648\u0642"), narrTxtHdr, narrHdrBg, "center");
    const firstNarrRow = 17;
    const narrLines = [];
    for (const p of parts)
      narrLines.push(...wrapNarrative(p, 18, 90));
    const totalLines = narrLines.length;
    const rowsNeeded = Math.min(totalLines, 50 - firstNarrRow - (cfg.narrativeShowDisclaimer ? 3 : 0));
    for (let r = 0; r < rowsNeeded; r++) {
      const row = firstNarrRow + r;
      merge(0, row, 3, row);
      let txt = narrLines[r];
      if (r === rowsNeeded - 1 && totalLines > rowsNeeded)
        txt += " \u2026";
      cell(0, row, txt, narrTxtMain, narrRowBg, alignL);
    }
    if (cfg.narrativeShowDisclaimer) {
      const start = firstNarrRow + Math.max(rowsNeeded, 0);
      const lines = [
        tl(
          "\u26A0\uFE0F IMPORTANT: This analysis is for educational purposes only",
          "\u26A0\uFE0F \xD6NEML\u0130: Bu analiz sadece e\u011Fitim ama\xE7l\u0131d\u0131r",
          "\u26A0\uFE0F \u092E\u0939\u0924\u094D\u0935\u092A\u0942\u0930\u094D\u0923: \u092F\u0939 \u0935\u093F\u0936\u094D\u0932\u0947\u0937\u0923 \u0915\u0947\u0935\u0932 \u0936\u0948\u0915\u094D\u0937\u093F\u0915 \u0909\u0926\u094D\u0926\u0947\u0936\u094D\u092F\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u0939\u0948",
          "\u26A0\uFE0F \u0647\u0627\u0645: \u0647\u0630\u0627 \u0627\u0644\u062A\u062D\u0644\u064A\u0644 \u0644\u0623\u063A\u0631\u0627\u0636 \u062A\u0639\u0644\u064A\u0645\u064A\u0629 \u0641\u0642\u0637"
        ),
        tl(
          "and does not constitute investment advice. Always conduct your own research",
          "ve yat\u0131r\u0131m tavsiyesi te\u015Fkil etmez. Her zaman kendi ara\u015Ft\u0131rman\u0131z\u0131 yap\u0131n",
          "\u0914\u0930 \u0928\u093F\u0935\u0947\u0936 \u0938\u0932\u093E\u0939 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964 \u0939\u092E\u0947\u0936\u093E \u0905\u092A\u0928\u093E \u0936\u094B\u0927 \u0915\u0930\u0947\u0902",
          "\u0648\u0644\u0627 \u064A\u064F\u0634\u0643\u0651\u0644 \u0646\u0635\u064A\u062D\u0629 \u0627\u0633\u062A\u062B\u0645\u0627\u0631\u064A\u0629. \u0642\u0645 \u062F\u0627\u0626\u0645\u0627\u064B \u0628\u0625\u062C\u0631\u0627\u0621 \u0628\u062D\u062B\u0643 \u0627\u0644\u062E\u0627\u0635"
        ),
        tl(
          "and consult with a qualified financial advisor before making investment decisions.",
          "ve yat\u0131r\u0131m kararlar\u0131 vermeden \xF6nce kalifiye bir finansal dan\u0131\u015Fmana dan\u0131\u015F\u0131n.",
          "\u0914\u0930 \u0928\u093F\u0935\u0947\u0936 \u0928\u093F\u0930\u094D\u0923\u092F \u0932\u0947\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u092F\u094B\u0917\u094D\u092F \u0935\u093F\u0924\u094D\u0924\u0940\u092F \u0938\u0932\u093E\u0939\u0915\u093E\u0930 \u0938\u0947 \u092A\u0930\u093E\u092E\u0930\u094D\u0936 \u0915\u0930\u0947\u0902\u0964",
          "\u0648\u0627\u0633\u062A\u0634\u0631 \u0645\u0633\u062A\u0634\u0627\u0631\u0627\u064B \u0645\u0627\u0644\u064A\u0627\u064B \u0645\u0624\u0647\u0644\u0627\u064B \u0642\u0628\u0644 \u0627\u062A\u062E\u0627\u0630 \u0642\u0631\u0627\u0631\u0627\u062A \u0627\u0644\u0627\u0633\u062A\u062B\u0645\u0627\u0631."
        )
      ];
      const discBg = String(color.new(color.rgb(30, 30, 30), 10));
      for (let k = 0; k <= 2; k++) {
        merge(0, start + k, 3, start + k);
        cell(0, start + k, lines[k], narrTxtSub, discBg, "center");
      }
    }
  }
  function classifyCandlePattern(bodyR, upperR, lowerR) {
    if (lt(bodyR, 10)) {
      if (gt(lowerR, 65) && lt(upperR, 15))
        return "DRAGONFLY";
      if (gt(upperR, 65) && lt(lowerR, 15))
        return "GRAVESTONE";
      return "DOJI";
    }
    if (lt(bodyR, 35) && lt(Math.abs(upperR - lowerR), 20))
      return "SPINNING_TOP";
    if (gt(bodyR, 80))
      return "MARUBOZU";
    if (lt(bodyR, 40)) {
      if (gt(lowerR, 55) && lt(upperR, 20))
        return "HAMMER";
      if (gt(upperR, 55) && lt(lowerR, 20))
        return "INV_HAMMER";
      if (gt(upperR, 45))
        return "LONG_UPPER";
      if (gt(lowerR, 45))
        return "LONG_LOWER";
      return "STANDARD";
    }
    return "STANDARD";
  }
  function analyzeCurrentBar(buyV, sellV) {
    const off = baseOff;
    const h = get(H, off), l = get(Lo, off), o = get(O, off), c = get(C, off);
    const barRange = h - l;
    const bodySize = Math.abs(c - o);
    const upperWick = h - Math.max(o, c);
    const lowerWick = Math.min(o, c) - l;
    const bodyR = gt(barRange, 0) ? bodySize / barRange * 100 : 0;
    const upperR = gt(barRange, 0) ? upperWick / barRange * 100 : 0;
    const lowerR = gt(barRange, 0) ? lowerWick / barRange * 100 : 0;
    const pattern = classifyCandlePattern(bodyR, upperR, lowerR);
    const ratio = gt(globalAvgRange, 0) ? barRange / globalAvgRange : 1;
    const rangeStatus = gt(ratio, 1.5) ? "WIDE" : lt(ratio, 0.6) ? "NARROW" : "NORMAL";
    const total = buyV + sellV;
    let pressureStatus;
    if (eq(total, 0)) {
      pressureStatus = "BALANCED";
    } else {
      const buyPct = buyV / total * 100;
      pressureStatus = gt(buyPct, 55) ? "BUYING" : lt(buyPct, 45) ? "SELLING" : "BALANCED";
    }
    return { pattern, rangeStatus, delta: buyV - sellV, pressureStatus };
  }
  function analyzeComposite(blk1, blk2) {
    const result = { blockRelation: "" };
    if (blk1.valid) {
      if (blk2.valid) {
        const b1High = blk1.newHigh, b1Low = blk1.newLow;
        const b2High = blk2.newHigh, b2Low = blk2.newLow;
        const b1Body = Math.abs(blk1.newClose - blk1.newOpen);
        const b2Body = Math.abs(blk2.newClose - blk2.newOpen);
        if (le(b1High, b2High) && le(b2Low, b1Low))
          result.blockRelation = "INSIDE";
        else if (gt(b1High, b2High) && lt(b1Low, b2Low))
          result.blockRelation = "OUTSIDE";
        else if (gt(b1Body, b2Body * 1.3))
          result.blockRelation = "ENGULFING";
        else
          result.blockRelation = "NORMAL";
      } else {
        result.blockRelation = "NORMAL";
      }
    }
    return result;
  }
  function wrapNarrative(txt, maxWords, maxChars) {
    const lines = [];
    const words = str.split(txt, " ");
    let ln = "";
    let wcnt = 0;
    for (const w of words) {
      if (w.length === 0)
        continue;
      const cand = wcnt === 0 ? w : `${ln} ${w}`;
      const overflow = wcnt >= maxWords || cand.length > maxChars;
      if (overflow && wcnt > 0) {
        lines.push(ln);
        ln = w;
        wcnt = 1;
      } else {
        ln = cand;
        wcnt += 1;
      }
    }
    if (wcnt > 0)
      lines.push(ln);
    return lines;
  }
  function connect(key) {
    switch (key) {
      case "CURRENT_CANDLE":
        return tl("The current candle presents", "Mevcut mum", "\u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u0915\u0948\u0902\u0921\u0932", "\u0627\u0644\u0634\u0645\u0639\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u062A\u064F\u0638\u0647\u0631");
      case "WITH_RANGE":
        return tl("with", "ile", "\u0915\u0947 \u0938\u093E\u0925", "\u0645\u0639");
      case "SHOWING":
        return tl("showing", "g\xF6steriyor", "\u0926\u093F\u0916\u093E \u0930\u0939\u093E \u0939\u0948", "\u062A\u064F\u0638\u0647\u0631");
      case "BROADER_CONTEXT":
        return tl("In the broader timeframe, the market is in", "Daha geni\u015F zaman diliminde piyasa", "\u0935\u094D\u092F\u093E\u092A\u0915 \u0938\u092E\u092F \u0938\u0940\u092E\u093E \u092E\u0947\u0902 \u092C\u093E\u091C\u093E\u0930", "\u0641\u064A \u0627\u0644\u0625\u0637\u0627\u0631 \u0627\u0644\u0632\u0645\u0646\u064A \u0627\u0644\u0623\u0648\u0633\u0639\u060C \u0627\u0644\u0633\u0648\u0642 \u0641\u064A");
      case "WITH_STRENGTH":
        return tl("with", "ile", "\u0915\u0947 \u0938\u093E\u0925", "\u0628\u0642\u0648\u0629");
      case "AND_QUALITY":
        return tl("and quality", "ve kalite", "\u0914\u0930 \u0917\u0941\u0923\u0935\u0924\u094D\u0924\u093E", "\u0648\u062C\u0648\u062F\u0629");
      case "STRUCTURE_SHOWS":
        return tl("The price structure shows", "Fiyat yap\u0131s\u0131 g\xF6steriyor", "\u092E\u0942\u0932\u094D\u092F \u0938\u0902\u0930\u091A\u0928\u093E \u0926\u093F\u0916\u093E\u0924\u0940 \u0939\u0948", "\u0647\u064A\u0643\u0644 \u0627\u0644\u0633\u0639\u0631 \u064A\u064F\u0638\u0647\u0631");
      case "CURRENT_BLOCK":
        return tl("The current block", "Mevcut blok", "\u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u092C\u094D\u0932\u0949\u0915", "\u0627\u0644\u0643\u062A\u0644\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629");
      case "HOWEVER":
        return tl("However", "Ancak", "\u0939\u093E\u0932\u093E\u0902\u0915\u093F", "\u0648\u0645\u0639 \u0630\u0644\u0643");
      case "IMPORTANT_CONTRADICTION":
        return tl("an important contradiction exists", "\xF6nemli bir \xE7eli\u015Fki var", "\u090F\u0915 \u092E\u0939\u0924\u094D\u0935\u092A\u0942\u0930\u094D\u0923 \u0935\u093F\u0930\u094B\u0927\u093E\u092D\u093E\u0938 \u0939\u0948", "\u064A\u0648\u062C\u062F \u062A\u0646\u0627\u0642\u0636 \u0645\u0647\u0645");
      case "WHILE_PRICE":
        return tl("while price moves", "fiyat hareket ederken", "\u091C\u092C\u0915\u093F \u092E\u0942\u0932\u094D\u092F \u091A\u0932\u0924\u093E \u0939\u0948", "\u0628\u064A\u0646\u0645\u0627 \u064A\u062A\u062D\u0631\u0643 \u0627\u0644\u0633\u0639\u0631");
      case "VOLUME_SHOWS":
        return tl("volume shows", "hacim g\xF6steriyor", "\u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0926\u093F\u0916\u093E\u0924\u093E \u0939\u0948", "\u0627\u0644\u062D\u062C\u0645 \u064A\u064F\u0638\u0647\u0631");
      case "DOMINANCE_WITH":
        return tl("dominance with", "hakimiyet ile", "\u0915\u0947 \u0938\u093E\u0925 \u092A\u094D\u0930\u092D\u0941\u0924\u094D\u0935", "\u0647\u064A\u0645\u0646\u0629 \u0628\u0646\u0633\u0628\u0629");
      case "THIS_DIVERGENCE":
        return tl(
          "This divergence between price direction and volume flow indicates",
          "Fiyat y\xF6n\xFC ile hacim ak\u0131\u015F\u0131 aras\u0131ndaki bu uyumsuzluk g\xF6sterir",
          "\u092E\u0942\u0932\u094D\u092F \u0926\u093F\u0936\u093E \u0914\u0930 \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u092A\u094D\u0930\u0935\u093E\u0939 \u0915\u0947 \u092C\u0940\u091A \u092F\u0939 \u0935\u093F\u091A\u0932\u0928 \u0938\u0902\u0915\u0947\u0924 \u0926\u0947\u0924\u093E \u0939\u0948",
          "\u0647\u0630\u0627 \u0627\u0644\u062A\u0628\u0627\u064A\u0646 \u0628\u064A\u0646 \u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u0633\u0639\u0631 \u0648\u062A\u062F\u0641\u0642 \u0627\u0644\u062D\u062C\u0645 \u064A\u064F\u0634\u064A\u0631 \u0625\u0644\u0649"
        );
      case "CONFIRMS_TREND":
        return tl("Volume also confirms this trend", "Hacim de bu trendi do\u011Fruluyor", "\u0935\u0949\u0932\u094D\u092F\u0942\u092E \u092D\u0940 \u0907\u0938 \u0930\u0941\u091D\u093E\u0928 \u0915\u0940 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0924\u093E \u0939\u0948", "\u0627\u0644\u062D\u062C\u0645 \u064A\u0624\u0643\u062F \u0647\u0630\u0627 \u0627\u0644\u0627\u062A\u062C\u0627\u0647 \u0623\u064A\u0636\u0627\u064B");
      case "VOLUME_MOMENTUM":
        return tl("Volume momentum is", "Hacim momentumu", "\u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0917\u0924\u093F", "\u0632\u062E\u0645 \u0627\u0644\u062D\u062C\u0645");
      case "INDICATING":
        return tl("indicating", "g\xF6steriyor", "\u0938\u0902\u0915\u0947\u0924 \u0926\u0947 \u0930\u0939\u093E \u0939\u0948", "\u0645\u0645\u0627 \u064A\u064F\u0634\u064A\u0631 \u0625\u0644\u0649");
      case "CANDLE_BODIES":
        return tl("Candle bodies are", "Mum g\xF6vdeleri", "\u0915\u0948\u0902\u0921\u0932 \u092C\u0949\u0921\u0940", "\u0623\u062C\u0633\u0627\u0645 \u0627\u0644\u0634\u0645\u0648\u0639");
      case "UPPER_WICKS":
        return tl("Upper wicks have", "\xDCst fitiller", "\u090A\u092A\u0930\u0940 \u092C\u0924\u094D\u0924\u093F\u092F\u093E\u0902", "\u0627\u0644\u0641\u062A\u0627\u0626\u0644 \u0627\u0644\u0639\u0644\u0648\u064A\u0629");
      case "BY_PERCENT":
        return tl("by", "ile", "\u0926\u094D\u0935\u093E\u0930\u093E", "\u0628\u0646\u0633\u0628\u0629");
      case "INDICATING_PRESSURE":
        return tl("indicating", "g\xF6stererek", "\u0938\u0902\u0915\u0947\u0924 \u0915\u0930\u0924\u0947 \u0939\u0941\u090F", "\u0645\u0645\u0627 \u064A\u062F\u0644 \u0639\u0644\u0649");
      case "SELL_PRESSURE_ABOVE":
        return tl("selling pressure at higher levels", "\xFCst seviyelerde sat\u0131\u015F bask\u0131s\u0131", "\u0909\u091A\u094D\u091A \u0938\u094D\u0924\u0930 \u092A\u0930 \u092C\u093F\u0915\u094D\u0930\u0940 \u0926\u092C\u093E\u0935", "\u0636\u063A\u0637 \u0628\u064A\u0639\u064A \u0639\u0646\u062F \u0627\u0644\u0645\u0633\u062A\u0648\u064A\u0627\u062A \u0627\u0644\u0639\u0644\u064A\u0627");
      case "LOWER_WICKS":
        return tl("Lower wicks have", "Alt fitiller", "\u0928\u093F\u091A\u0932\u0940 \u092C\u0924\u094D\u0924\u093F\u092F\u093E\u0902", "\u0627\u0644\u0641\u062A\u0627\u0626\u0644 \u0627\u0644\u0633\u0641\u0644\u064A\u0629");
      case "BUY_SUPPORT":
        return tl("buying support strengthening", "al\u0131m deste\u011Fi g\xFC\xE7leniyor", "\u0916\u0930\u0940\u0926 \u0938\u092E\u0930\u094D\u0925\u0928 \u092E\u091C\u092C\u0942\u0924 \u0939\u094B \u0930\u0939\u093E", "\u062A\u0639\u0632\u0651\u0632 \u062F\u0639\u0645 \u0627\u0644\u0634\u0631\u0627\u0621");
      case "PRICE_POSITION":
        return tl("Price is positioned in", "Fiyat konumlanm\u0131\u015F", "\u092E\u0942\u0932\u094D\u092F \u0938\u094D\u0925\u093F\u0924 \u0939\u0948", "\u0627\u0644\u0633\u0639\u0631 \u064A\u062A\u0645\u0648\u0636\u0639 \u0641\u064A");
      case "OF_CHANNEL":
        return tl("of the channel", "kanal\u0131n", "\u091A\u0948\u0928\u0932 \u0915\u093E", "\u0645\u0646 \u0627\u0644\u0642\u0646\u0627\u0629");
      case "KEY_NOTE":
        return tl("Important note", "\xD6nemli not", "\u092E\u0939\u0924\u094D\u0935\u092A\u0942\u0930\u094D\u0923 \u0928\u094B\u091F", "\u0645\u0644\u0627\u062D\u0638\u0629 \u0645\u0647\u0645\u0629");
      case "NEAR_RESISTANCE":
        return tl("Price has approached the upper channel at", "Fiyat \xFCst kanal s\u0131n\u0131r\u0131na yakla\u015Ft\u0131", "\u092E\u0942\u0932\u094D\u092F \u090A\u092A\u0930\u0940 \u091A\u0948\u0928\u0932 \u0938\u0940\u092E\u093E \u0915\u0947 \u0915\u0930\u0940\u092C \u092A\u0939\u0941\u0902\u091A \u0917\u092F\u093E \u0939\u0948", "\u0627\u0644\u0633\u0639\u0631 \u0627\u0642\u062A\u0631\u0628 \u0645\u0646 \u062D\u062F \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0639\u0644\u064A\u0627 \u0639\u0646\u062F");
      case "NEAR_SUPPORT":
        return tl("Price has approached the lower channel at", "Fiyat alt kanal s\u0131n\u0131r\u0131na yakla\u015Ft\u0131", "\u092E\u0942\u0932\u094D\u092F \u0928\u093F\u091A\u0932\u0940 \u091A\u0948\u0928\u0932 \u0938\u0940\u092E\u093E \u0915\u0947 \u0915\u0930\u0940\u092C \u092A\u0939\u0941\u0902\u091A \u0917\u092F\u093E \u0939\u0948", "\u0627\u0644\u0633\u0639\u0631 \u0627\u0642\u062A\u0631\u0628 \u0645\u0646 \u062D\u062F \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0633\u0641\u0644\u0649 \u0639\u0646\u062F");
      case "DISTANCE":
        return tl("distance", "mesafe", "\u0926\u0942\u0930\u0940", "\u0627\u0644\u0645\u0633\u0627\u0641\u0629");
      case "POC_LEVEL":
        return tl("Price is near POC level at", "Fiyat POC seviyesine yak\u0131n", "\u092E\u0942\u0932\u094D\u092F POC \u0938\u094D\u0924\u0930 \u0915\u0947 \u092A\u093E\u0938 \u0939\u0948", "\u0627\u0644\u0633\u0639\u0631 \u0642\u0631\u064A\u0628 \u0645\u0646 \u0645\u0633\u062A\u0648\u0649 POC \u0639\u0646\u062F");
      case "HIGH_VOLUME_AREA":
        return tl("which typically has high trading volume", "ki genellikle y\xFCksek i\u015Flem hacmi vard\u0131r", "\u091C\u093F\u0938\u092E\u0947\u0902 \u0906\u092E\u0924\u094C\u0930 \u092A\u0930 \u0909\u091A\u094D\u091A \u091F\u094D\u0930\u0947\u0921\u093F\u0902\u0917 \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0939\u094B\u0924\u093E \u0939\u0948", "\u0648\u0627\u0644\u062A\u064A \u0639\u0627\u062F\u0629\u064B \u062A\u0634\u0647\u062F \u062D\u062C\u0645 \u062A\u062F\u0627\u0648\u0644 \u0645\u0631\u062A\u0641\u0639");
      case "DISTANCE_TO_LEVELS":
        return tl("Distance to upper channel", "\xDCst kanala mesafe", "\u090A\u092A\u0930\u0940 \u091A\u0948\u0928\u0932 \u0915\u0940 \u0926\u0942\u0930\u0940", "\u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0625\u0644\u0649 \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0639\u0644\u064A\u0627");
      case "TO_SUPPORT":
        return tl("to lower channel", "alt kanala", "\u0928\u093F\u091A\u0932\u0947 \u091A\u0948\u0928\u0932 \u0924\u0915", "\u0625\u0644\u0649 \u0627\u0644\u0642\u0646\u0627\u0629 \u0627\u0644\u0633\u0641\u0644\u0649");
      case "OVERALL":
        return tl("Overall", "Genel olarak", "\u0915\u0941\u0932 \u092E\u093F\u0932\u093E\u0915\u0930", "\u0628\u0634\u0643\u0644 \u0639\u0627\u0645");
      case "DESPITE":
        return tl("despite", "ra\u011Fmen", "\u0915\u0947 \u092C\u093E\u0935\u091C\u0942\u0926", "\u0639\u0644\u0649 \u0627\u0644\u0631\u063A\u0645 \u0645\u0646");
      case "CONTRADICTIONS":
        return tl("technical contradictions", "teknik \xE7eli\u015Fkiler", "\u0924\u0915\u0928\u0940\u0915\u0940 \u0935\u093F\u0930\u094B\u0927\u093E\u092D\u093E\u0938", "\u062A\u0646\u0627\u0642\u0636\u0627\u062A \u0641\u0646\u064A\u0629");
      case "PATTERN_MAINTAINS":
        return tl("the overall pattern maintains", "genel yap\u0131 koruyor", "\u0938\u092E\u0917\u094D\u0930 \u092A\u0948\u091F\u0930\u094D\u0928 \u092C\u0928\u093E\u090F \u0930\u0916\u0924\u093E \u0939\u0948", "\u0627\u0644\u0646\u0645\u0637 \u0627\u0644\u0639\u0627\u0645 \u064A\u062D\u0627\u0641\u0638 \u0639\u0644\u0649");
      case "UPTREND_CHAR":
        return tl("uptrend characteristics", "y\xFCkseli\u015F \xF6zelliklerini", "\u0924\u0947\u091C\u0940 \u0915\u0940 \u0935\u093F\u0936\u0947\u0937\u0924\u093E\u090F\u0902", "\u062E\u0635\u0627\u0626\u0635 \u0627\u0644\u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u0635\u0627\u0639\u062F");
      case "DOWNTREND_CHAR":
        return tl("downtrend characteristics", "d\xFC\u015F\xFC\u015F \xF6zelliklerini", "\u092E\u0902\u0926\u0940 \u0915\u0940 \u0935\u093F\u0936\u0947\u0937\u0924\u093E\u090F\u0902", "\u062E\u0635\u0627\u0626\u0635 \u0627\u0644\u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u0647\u0627\u0628\u0637");
      case "CONSOLIDATION":
        return tl("a consolidation phase", "konsolidasyon faz\u0131nda", "\u090F\u0915 \u0938\u092E\u0947\u0915\u0928 \u091A\u0930\u0923 \u092E\u0947\u0902", "\u0645\u0631\u062D\u0644\u0629 \u062A\u062C\u0645\u064A\u0639");
      case "THESE_CONTRADICTIONS":
        return tl(
          "but these contradictions suggest potential change in market behavior",
          "ancak bu \xE7eli\u015Fkiler piyasa davran\u0131\u015F\u0131nda potansiyel de\u011Fi\u015Fim g\xF6steriyor",
          "\u0932\u0947\u0915\u093F\u0928 \u092F\u0947 \u0935\u093F\u0930\u094B\u0927\u093E\u092D\u093E\u0938 \u092C\u093E\u091C\u093E\u0930 \u0935\u094D\u092F\u0935\u0939\u093E\u0930 \u092E\u0947\u0902 \u0938\u0902\u092D\u093E\u0935\u093F\u0924 \u092A\u0930\u093F\u0935\u0930\u094D\u0924\u0928 \u0915\u093E \u0938\u0941\u091D\u093E\u0935 \u0926\u0947\u0924\u0947 \u0939\u0948\u0902",
          "\u0644\u0643\u0646 \u0647\u0630\u0647 \u0627\u0644\u062A\u0646\u0627\u0642\u0636\u0627\u062A \u062A\u064F\u0634\u064A\u0631 \u0625\u0644\u0649 \u062A\u063A\u064A\u0651\u0631 \u0645\u062D\u062A\u0645\u0644 \u0641\u064A \u0633\u0644\u0648\u0643 \u0627\u0644\u0633\u0648\u0642"
        );
      case "ALL_ALIGNED":
        return tl(
          "all technical and volume indicators are aligned confirming",
          "t\xFCm teknik ve hacim g\xF6stergeleri uyumlu ve do\u011Fruluyor",
          "\u0938\u092D\u0940 \u0924\u0915\u0928\u0940\u0915\u0940 \u0914\u0930 \u0935\u0949\u0932\u094D\u092F\u0942\u092E \u0938\u0902\u0915\u0947\u0924\u0915 \u0938\u0902\u0930\u0947\u0916\u093F\u0924 \u0939\u0948\u0902 \u0914\u0930 \u092A\u0941\u0937\u094D\u091F\u093F \u0915\u0930\u0924\u0947 \u0939\u0948\u0902",
          "\u062C\u0645\u064A\u0639 \u0627\u0644\u0645\u0624\u0634\u0631\u0627\u062A \u0627\u0644\u0641\u0646\u064A\u0629 \u0648\u0627\u0644\u062D\u062C\u0645\u064A\u0629 \u0645\u062A\u0648\u0627\u0641\u0642\u0629 \u0648\u062A\u0624\u0643\u062F"
        );
      case "NO_CLEAR_DIR":
        return tl(
          "and has not yet selected a clear direction",
          "ve hen\xFCz net bir y\xF6n se\xE7medi",
          "\u0914\u0930 \u0905\u092D\u0940 \u0924\u0915 \u0938\u094D\u092A\u0937\u094D\u091F \u0926\u093F\u0936\u093E \u0928\u0939\u0940\u0902 \u091A\u0941\u0928\u0940 \u0939\u0948",
          "\u0648\u0644\u0645 \u064A\u062E\u062A\u0631 \u0627\u062A\u062C\u0627\u0647\u0627\u064B \u0648\u0627\u0636\u062D\u0627\u064B \u0628\u0639\u062F"
        );
      default:
        return "";
    }
  }
  function patternDesc(pattern) {
    switch (pattern) {
      case "DOJI":
        return tl(
          "a doji indicating market indecision and uncertainty",
          "belirsizlik ve karars\u0131zl\u0131\u011F\u0131 g\xF6steren bir doji",
          "\u090F\u0915 \u0921\u094B\u091C\u0940 \u091C\u094B \u092C\u093E\u091C\u093E\u0930 \u092E\u0947\u0902 \u0905\u0928\u093F\u0936\u094D\u091A\u093F\u0924\u0924\u093E \u0926\u0930\u094D\u0936\u093E\u0924\u093E \u0939\u0948",
          "\u062F\u0648\u062C\u064A \u064A\u064F\u0634\u064A\u0631 \u0625\u0644\u0649 \u062A\u0631\u062F\u062F \u0627\u0644\u0633\u0648\u0642 \u0648\u0639\u062F\u0645 \u0627\u0644\u064A\u0642\u064A\u0646"
        );
      case "HAMMER":
        return tl(
          "a hammer suggesting rejection at lower levels and potential bullish reversal",
          "alt seviyelerde reddedilme ve potansiyel y\xFCkseli\u015F d\xF6n\xFC\u015F\xFCn\xFC g\xF6steren bir \xE7eki\xE7",
          "\u090F\u0915 \u0939\u0948\u092E\u0930 \u091C\u094B \u0928\u093F\u091A\u0932\u0947 \u0938\u094D\u0924\u0930 \u092A\u0930 \u0905\u0938\u094D\u0935\u0940\u0915\u0943\u0924\u093F \u0914\u0930 \u0938\u0902\u092D\u093E\u0935\u093F\u0924 \u0924\u0947\u091C\u0940 \u0909\u0932\u091F\u092B\u0947\u0930 \u0915\u093E \u0938\u0941\u091D\u093E\u0935 \u0926\u0947\u0924\u093E \u0939\u0948",
          "\u0645\u0637\u0631\u0642\u0629 \u062A\u064F\u0634\u064A\u0631 \u0625\u0644\u0649 \u0631\u0641\u0636 \u0639\u0646\u062F \u0627\u0644\u0645\u0633\u062A\u0648\u064A\u0627\u062A \u0627\u0644\u062F\u0646\u064A\u0627 \u0648\u0627\u062D\u062A\u0645\u0627\u0644 \u0627\u0646\u0639\u0643\u0627\u0633 \u0635\u0639\u0648\u062F\u064A"
        );
      case "INV_HAMMER":
        return tl("an inverted hammer", "ters \xE7eki\xE7", "\u090F\u0915 \u0909\u0932\u094D\u091F\u093E \u0939\u0948\u092E\u0930", "\u0645\u0637\u0631\u0642\u0629 \u0645\u0642\u0644\u0648\u0628\u0629");
      case "DRAGONFLY":
        return tl(
          "a dragonfly doji showing strong rejection at lows and buying pressure",
          "g\xFC\xE7l\xFC al\u0131\u015F bask\u0131s\u0131 ve dipte reddedilme g\xF6steren yusuf\xE7uk doji",
          "\u090F\u0915 \u0921\u094D\u0930\u0948\u0917\u0928\u092B\u094D\u0932\u093E\u0908 \u0921\u094B\u091C\u0940 \u091C\u094B \u0928\u093F\u092E\u094D\u0928 \u0938\u094D\u0924\u0930 \u092A\u0930 \u092E\u091C\u092C\u0942\u0924 \u0905\u0938\u094D\u0935\u0940\u0915\u0943\u0924\u093F \u0926\u093F\u0916\u093E\u0924\u093E \u0939\u0948",
          "\u062F\u0648\u062C\u064A \u0627\u0644\u064A\u0639\u0633\u0648\u0628 \u064A\u064F\u0638\u0647\u0631 \u0631\u0641\u0636\u0627\u064B \u0642\u0648\u064A\u0627\u064B \u0639\u0646\u062F \u0627\u0644\u0642\u064A\u0639\u0627\u0646 \u0648\u0636\u063A\u0637\u0627\u064B \u0634\u0631\u0627\u0626\u064A\u0627\u064B"
        );
      case "GRAVESTONE":
        return tl(
          "a gravestone doji showing strong rejection at highs and selling pressure",
          "g\xFC\xE7l\xFC sat\u0131\u015F bask\u0131s\u0131 ve tepede reddedilme g\xF6steren mezar ta\u015F\u0131 doji",
          "\u090F\u0915 \u0917\u094D\u0930\u0947\u0935\u0938\u094D\u091F\u094B\u0928 \u0921\u094B\u091C\u0940 \u091C\u094B \u0909\u091A\u094D\u091A \u0938\u094D\u0924\u0930 \u092A\u0930 \u092E\u091C\u092C\u0942\u0924 \u0905\u0938\u094D\u0935\u0940\u0915\u0943\u0924\u093F \u0926\u093F\u0916\u093E\u0924\u093E \u0939\u0948",
          "\u062F\u0648\u062C\u064A \u0634\u0627\u0647\u062F \u0627\u0644\u0642\u0628\u0631 \u064A\u064F\u0638\u0647\u0631 \u0631\u0641\u0636\u0627\u064B \u0642\u0648\u064A\u0627\u064B \u0639\u0646\u062F \u0627\u0644\u0642\u0645\u0645 \u0648\u0636\u063A\u0637\u0627\u064B \u0628\u064A\u0639\u064A\u0627\u064B"
        );
      case "MARUBOZU":
        return tl(
          "a marubozu with large body and small wicks indicating one-sided market power",
          "tek tarafl\u0131 piyasa g\xFCc\xFCn\xFC g\xF6steren b\xFCy\xFCk g\xF6vdeli ve k\xFC\xE7\xFCk fitilli marubozu",
          "\u090F\u0915 \u092E\u093E\u0930\u0942\u092C\u094B\u091C\u093C\u0942 \u091C\u094B \u090F\u0915\u0924\u0930\u092B\u093E \u092C\u093E\u091C\u093E\u0930 \u0936\u0915\u094D\u0924\u093F \u0926\u0930\u094D\u0936\u093E\u0924\u093E \u0939\u0948",
          "\u0645\u0627\u0631\u0648\u0628\u0648\u0632\u0648 \u0628\u062C\u0633\u0645 \u0643\u0628\u064A\u0631 \u0648\u0641\u062A\u0627\u0626\u0644 \u0635\u063A\u064A\u0631\u0629 \u064A\u062F\u0644 \u0639\u0644\u0649 \u0642\u0648\u0629 \u0633\u0648\u0642\u064A\u0629 \u0623\u062D\u0627\u062F\u064A\u0629 \u0627\u0644\u0627\u062A\u062C\u0627\u0647"
        );
      case "LONG_UPPER":
        return tl(
          "a candle with long upper wick indicating selling pressure and rejection at higher levels",
          "sat\u0131\u015F bask\u0131s\u0131 ve \xFCst seviyelerde reddedilmeyi g\xF6steren uzun \xFCst fitilli mum",
          "\u090F\u0915 \u0915\u0948\u0902\u0921\u0932 \u091C\u094B \u092C\u093F\u0915\u094D\u0930\u0940 \u0926\u092C\u093E\u0935 \u0926\u093F\u0916\u093E\u0924\u0940 \u0939\u0948",
          "\u0634\u0645\u0639\u0629 \u0628\u0641\u062A\u064A\u0644 \u0639\u0644\u0648\u064A \u0637\u0648\u064A\u0644 \u062A\u062F\u0644 \u0639\u0644\u0649 \u0636\u063A\u0637 \u0628\u064A\u0639\u064A \u0648\u0631\u0641\u0636 \u0639\u0646\u062F \u0627\u0644\u0645\u0633\u062A\u0648\u064A\u0627\u062A \u0627\u0644\u0639\u0644\u064A\u0627"
        );
      case "LONG_LOWER":
        return tl(
          "a candle with long lower wick indicating buying pressure and rejection at lower levels",
          "al\u0131m bask\u0131s\u0131 ve alt seviyelerde reddedilmeyi g\xF6steren uzun alt fitilli mum",
          "\u090F\u0915 \u0915\u0948\u0902\u0921\u0932 \u091C\u094B \u0916\u0930\u0940\u0926 \u0926\u092C\u093E\u0935 \u0926\u093F\u0916\u093E\u0924\u0940 \u0939\u0948",
          "\u0634\u0645\u0639\u0629 \u0628\u0641\u062A\u064A\u0644 \u0633\u0641\u0644\u064A \u0637\u0648\u064A\u0644 \u062A\u062F\u0644 \u0639\u0644\u0649 \u0636\u063A\u0637 \u0634\u0631\u0627\u0626\u064A \u0648\u0631\u0641\u0636 \u0639\u0646\u062F \u0627\u0644\u0645\u0633\u062A\u0648\u064A\u0627\u062A \u0627\u0644\u062F\u0646\u064A\u0627"
        );
      case "SPINNING_TOP":
        return tl(
          "a spinning top with small body and long wicks indicating imbalance between buyers and sellers",
          "al\u0131c\u0131 ve sat\u0131c\u0131lar aras\u0131ndaki dengesizli\u011Fi g\xF6steren k\xFC\xE7\xFCk g\xF6vdeli topa\xE7",
          "\u090F\u0915 \u0938\u094D\u092A\u093F\u0928\u093F\u0902\u0917 \u091F\u0949\u092A \u091C\u094B \u0916\u0930\u0940\u0926\u093E\u0930\u094B\u0902 \u0914\u0930 \u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E\u0913\u0902 \u0915\u0947 \u092C\u0940\u091A \u0905\u0938\u0902\u0924\u0941\u0932\u0928 \u0926\u093F\u0916\u093E\u0924\u093E \u0939\u0948",
          "\u0642\u0645\u0629 \u062F\u0648\u0651\u0627\u0631\u0629 \u0628\u062C\u0633\u0645 \u0635\u063A\u064A\u0631 \u0648\u0641\u062A\u0627\u0626\u0644 \u0637\u0648\u064A\u0644\u0629 \u062A\u062F\u0644 \u0639\u0644\u0649 \u0627\u062E\u062A\u0644\u0627\u0644 \u0627\u0644\u062A\u0648\u0627\u0632\u0646 \u0628\u064A\u0646 \u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0646 \u0648\u0627\u0644\u0628\u0627\u0626\u0639\u064A\u0646"
        );
      default:
        return tl("a standard candle", "standart bir mum", "\u090F\u0915 \u092E\u093E\u0928\u0915 \u0915\u0948\u0902\u0921\u0932", "\u0634\u0645\u0639\u0629 \u0642\u064A\u0627\u0633\u064A\u0629");
    }
  }
  function blockRelDesc(relation) {
    switch (relation) {
      case "ENGULFING":
        return tl(
          "completely encompasses the previous block, indicating increased power in current direction",
          "\xF6nceki blo\u011Fu tamamen kapsar ve mevcut y\xF6ndeki g\xFCc\xFCn artt\u0131\u011F\u0131n\u0131 g\xF6sterir",
          "\u092A\u093F\u091B\u0932\u0947 \u092C\u094D\u0932\u0949\u0915 \u0915\u094B \u092A\u0942\u0930\u0940 \u0924\u0930\u0939 \u0918\u0947\u0930\u0924\u093E \u0939\u0948, \u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u0926\u093F\u0936\u093E \u092E\u0947\u0902 \u092C\u0922\u093C\u0940 \u0936\u0915\u094D\u0924\u093F \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0926\u0947\u0924\u093E \u0939\u0948",
          "\u062A\u0628\u062A\u0644\u0639 \u0627\u0644\u0643\u062A\u0644\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629 \u0628\u0627\u0644\u0643\u0627\u0645\u0644\u060C \u0645\u0645\u0627 \u064A\u062F\u0644 \u0639\u0644\u0649 \u062A\u0632\u0627\u064A\u062F \u0627\u0644\u0642\u0648\u0629 \u0641\u064A \u0627\u0644\u0627\u062A\u062C\u0627\u0647 \u0627\u0644\u062D\u0627\u0644\u064A"
        );
      case "INSIDE":
        return tl(
          "is completely within the previous block range, indicating reduced volatility and potential accumulation",
          "tamamen \xF6nceki blok aral\u0131\u011F\u0131nda ve azalan oynakl\u0131k g\xF6sterir",
          "\u092A\u093F\u091B\u0932\u0947 \u092C\u094D\u0932\u0949\u0915 \u0915\u0947 \u0926\u093E\u092F\u0930\u0947 \u092E\u0947\u0902 \u0939\u0948, \u0915\u092E \u0905\u0938\u094D\u0925\u093F\u0930\u0924\u093E \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0926\u0947\u0924\u093E \u0939\u0948",
          "\u062A\u0642\u0639 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0636\u0645\u0646 \u0646\u0637\u0627\u0642 \u0627\u0644\u0643\u062A\u0644\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629\u060C \u0645\u0645\u0627 \u064A\u062F\u0644 \u0639\u0644\u0649 \u0627\u0646\u062E\u0641\u0627\u0636 \u0627\u0644\u062A\u0630\u0628\u0630\u0628 \u0648\u0627\u062D\u062A\u0645\u0627\u0644 \u0627\u0644\u062A\u062C\u0645\u064A\u0639"
        );
      case "OUTSIDE":
        return tl(
          "exceeds the previous block range, indicating increased volatility and market strength",
          "\xF6nceki blok aral\u0131\u011F\u0131n\u0131 a\u015Far ve artan oynakl\u0131k g\xF6sterir",
          "\u092A\u093F\u091B\u0932\u0947 \u092C\u094D\u0932\u0949\u0915 \u0915\u0940 \u0938\u0940\u092E\u093E \u0938\u0947 \u0905\u0927\u093F\u0915 \u0939\u0948, \u092C\u0922\u093C\u0940 \u0905\u0938\u094D\u0925\u093F\u0930\u0924\u093E \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0926\u0947\u0924\u093E \u0939\u0948",
          "\u062A\u062A\u062C\u0627\u0648\u0632 \u0646\u0637\u0627\u0642 \u0627\u0644\u0643\u062A\u0644\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629\u060C \u0645\u0645\u0627 \u064A\u062F\u0644 \u0639\u0644\u0649 \u062A\u0632\u0627\u064A\u062F \u0627\u0644\u062A\u0630\u0628\u0630\u0628 \u0648\u0642\u0648\u0629 \u0627\u0644\u0633\u0648\u0642"
        );
      default:
        return "";
    }
  }
  function trendTypeStr(t) {
    return t === DIR_UP ? tl("UPTREND", "Y\xDCKSEL\u0130\u015E TREND\u0130", "\u0924\u0947\u091C\u0940 \u0915\u093E \u0930\u0941\u091D\u093E\u0928", "\u0627\u062A\u062C\u0627\u0647 \u0635\u0627\u0639\u062F") : t === DIR_DOWN ? tl("DOWNTREND", "D\xDC\u015E\xDC\u015E TREND\u0130", "\u092E\u0902\u0926\u0940 \u0915\u093E \u0930\u0941\u091D\u093E\u0928", "\u0627\u062A\u062C\u0627\u0647 \u0647\u0627\u0628\u0637") : tl("RANGE", "YATAY SEY\u0130R", "\u0926\u093E\u092F\u0930\u093E", "\u0646\u0637\u0627\u0642 \u0639\u0631\u0636\u064A");
  }
  function strengthStr(angle) {
    const a = Math.abs(angle);
    return gt(a, 45) ? tl("VERY STRONG", "\xC7OK G\xDC\xC7L\xDC", "\u092C\u0939\u0941\u0924 \u092E\u091C\u092C\u0942\u0924", "\u0642\u0648\u064A \u062C\u062F\u0627\u064B") : gt(a, 30) ? tl("STRONG", "G\xDC\xC7L\xDC", "\u092E\u091C\u092C\u0942\u0924", "\u0642\u0648\u064A") : gt(a, 15) ? tl("MODERATE", "ORTA", "\u092E\u0927\u094D\u092F\u092E", "\u0645\u062A\u0648\u0633\u0637") : tl("WEAK", "ZAYIF", "\u0915\u092E\u091C\u094B\u0930", "\u0636\u0639\u064A\u0641");
  }
  function confidenceStr(q) {
    return !lt(q, 80) ? tl("HIGH", "Y\xDCKSEK", "\u0909\u091A\u094D\u091A", "\u0645\u0631\u062A\u0641\u0639") : !lt(q, 60) ? tl("MEDIUM", "ORTA", "\u092E\u0927\u094D\u092F\u092E", "\u0645\u062A\u0648\u0633\u0637") : tl("LOW", "D\xDC\u015E\xDCK", "\u0928\u093F\u092E\u094D\u0928", "\u0645\u0646\u062E\u0641\u0636");
  }
  function positionZoneStr(p) {
    return gt(p, 66.67) ? tl("UPPER ZONE", "\xDCST B\xD6LGE", "\u090A\u092A\u0930\u0940 \u0915\u094D\u0937\u0947\u0924\u094D\u0930", "\u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0639\u0644\u064A\u0627") : lt(p, 33.33) ? tl("LOWER ZONE", "ALT B\xD6LGE", "\u0928\u093F\u091A\u0932\u093E \u0915\u094D\u0937\u0947\u0924\u094D\u0930", "\u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0633\u0641\u0644\u0649") : tl("MIDDLE ZONE", "ORTA B\xD6LGE", "\u092E\u0927\u094D\u092F \u0915\u094D\u0937\u0947\u0924\u094D\u0930", "\u0627\u0644\u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u0648\u0633\u0637\u0649");
  }
  function bodyStatusStr(s) {
    return s === "EXPANDING" ? tl("EXPANDING", "GEN\u0130\u015ELEYEN", "\u0935\u093F\u0938\u094D\u0924\u093E\u0930\u093F\u0924", "\u0645\u062A\u0648\u0633\u0639") : s === "CONTRACTING" ? tl("CONTRACTING", "DARALAN", "\u0938\u0902\u0915\u0941\u091A\u093F\u0924", "\u0645\u062A\u0642\u0644\u0635") : tl("STABLE", "STABLE", "\u0938\u094D\u0925\u093F\u0930", "\u0645\u0633\u062A\u0642\u0631");
  }
  function rangeStatusStr(s) {
    return s === "WIDE" ? tl("WIDE RANGE", "GEN\u0130\u015E ARALIK", "\u0935\u093F\u0938\u094D\u0924\u0943\u0924 \u0930\u0947\u0902\u091C", "\u0646\u0637\u0627\u0642 \u0648\u0627\u0633\u0639") : s === "NARROW" ? tl("NARROW RANGE", "DAR ARALIK", "\u0938\u0902\u0915\u0940\u0930\u094D\u0923 \u0930\u0947\u0902\u091C", "\u0646\u0637\u0627\u0642 \u0636\u064A\u0642") : tl("NORMAL RANGE", "NORMAL ARALIK", "\u0938\u093E\u092E\u093E\u0928\u094D\u092F \u0930\u0947\u0902\u091C", "\u0646\u0637\u0627\u0642 \u0637\u0628\u064A\u0639\u064A");
  }
  function pressureStr(s) {
    return s === "BUYING" ? tl("Buying pressure", "Al\u0131m bask\u0131s\u0131", "\u0916\u0930\u0940\u0926 \u0926\u092C\u093E\u0935", "\u0636\u063A\u0637 \u0634\u0631\u0627\u0626\u064A") : s === "SELLING" ? tl("Selling pressure", "Sat\u0131\u015F bask\u0131s\u0131", "\u092C\u093F\u0915\u094D\u0930\u0940 \u0926\u092C\u093E\u0935", "\u0636\u063A\u0637 \u0628\u064A\u0639\u064A") : tl("Balanced pressure", "Dengeli bask\u0131", "\u0938\u0902\u0924\u0941\u0932\u093F\u0924 \u0926\u092C\u093E\u0935", "\u0636\u063A\u0637 \u0645\u062A\u0648\u0627\u0632\u0646");
  }
  function checkProximity(price, level, threshold) {
    if (na(level))
      return [false, 0];
    const dist = Math.abs(price - level);
    const pct = !eq(price, 0) ? dist / price * 100 : 0;
    return [le(pct, threshold), pct];
  }
  function typeName(typ) {
    return typ === T_MAX_BUY ? "MAX BUY" : typ === T_MAX_SELL ? "MAX SELL" : typ === T_MIN_BUY ? "MIN BUY" : typ === T_MIN_SELL ? "MIN SELL" : "LEVEL";
  }
  function buildNarrativeParts(cBar, comp, ctx, ch, trendDelta, trendDeltaPct, bodyStatus, upperPinChg, lowerPinChg, volMom, channelPos, posStatus, resistPrice, supportPrice, contradictions, hasDivergence) {
    const f2 = (v) => str.tostring(v, "#.##");
    const currentPrice = get(C, baseOff);
    let s = `${connect("CURRENT_CANDLE")} ${patternDesc(cBar.pattern)} `;
    s += `${connect("WITH_RANGE")} ${rangeStatusStr(cBar.rangeStatus)}. `;
    if (cBar.pressureStatus === "BUYING") {
      s += `${connect("SHOWING")} ${pressureStr("BUYING")} (${gt(cBar.delta, 0) ? "+" : ""}${str.tostring(cBar.delta, "volume")}). `;
    } else if (cBar.pressureStatus === "SELLING") {
      s += `${connect("SHOWING")} ${pressureStr("SELLING")} (${str.tostring(cBar.delta, "volume")}). `;
    } else {
      s += `${connect("SHOWING")} ${pressureStr("BALANCED")}. `;
    }
    s += `${connect("BROADER_CONTEXT")} ${trendTypeStr(ctx.currentType)} `;
    s += `${connect("WITH_STRENGTH")} ${strengthStr(ch.angleDeg)} `;
    s += `${connect("AND_QUALITY")} ${confidenceStr(ctx.qualityScore)} (${str.tostring(ctx.qualityScore, "#")}/100). `;
    s += `${connect("STRUCTURE_SHOWS")} `;
    if (ctx.currentType === DIR_UP) {
      s += `${tl("Higher Highs / Higher Lows", "Y\xFCkselen Tepeler / Y\xFCkselen Dipler", "\u0909\u091A\u094D\u091A \u090A\u0902\u091A\u093E\u0908 / \u0909\u091A\u094D\u091A \u0928\u093F\u092E\u094D\u0928", "\u0642\u0645\u0645 \u0623\u0639\u0644\u0649 / \u0642\u064A\u0639\u0627\u0646 \u0623\u0639\u0644\u0649")}. `;
    } else if (ctx.currentType === DIR_DOWN) {
      s += `${tl("Lower Highs / Lower Lows", "Al\xE7alan Tepeler / Al\xE7alan Dipler", "\u0928\u093F\u092E\u094D\u0928 \u090A\u0902\u091A\u093E\u0908 / \u0928\u093F\u092E\u094D\u0928 \u0928\u093F\u092E\u094D\u0928", "\u0642\u0645\u0645 \u0623\u062F\u0646\u0649 / \u0642\u064A\u0639\u0627\u0646 \u0623\u062F\u0646\u0649")}. `;
    } else {
      s += `${tl("mixed pattern with no clear direction", "net y\xF6n olmayan kar\u0131\u015F\u0131k yap\u0131", "\u0915\u094B\u0908 \u0938\u094D\u092A\u0937\u094D\u091F \u0926\u093F\u0936\u093E \u0928\u0939\u0940\u0902 \u0915\u0947 \u0938\u093E\u0925 \u092E\u093F\u0936\u094D\u0930\u093F\u0924 \u092A\u0948\u091F\u0930\u094D\u0928", "\u0646\u0645\u0637 \u0645\u062E\u062A\u0644\u0637 \u0628\u062F\u0648\u0646 \u0627\u062A\u062C\u0627\u0647 \u0648\u0627\u0636\u062D")}. `;
    }
    if (comp.blockRelation !== "NORMAL" && comp.blockRelation !== "") {
      s += `${connect("CURRENT_BLOCK")} ${blockRelDesc(comp.blockRelation)}. `;
    }
    const part1 = s;
    s = "";
    if (hasDivergence) {
      s += `${connect("HOWEVER")}, ${connect("IMPORTANT_CONTRADICTION")}: `;
      s += `${connect("WHILE_PRICE")} `;
      if (ctx.currentType === DIR_UP)
        s += `${tl("upward", "yukar\u0131", "\u090A\u092A\u0930", "\u0635\u0639\u0648\u062F\u0627\u064B")}, `;
      else if (ctx.currentType === DIR_DOWN)
        s += `${tl("downward", "a\u015Fa\u011F\u0131", "\u0928\u0940\u091A\u0947", "\u0647\u0628\u0648\u0637\u0627\u064B")}, `;
      s += `${connect("VOLUME_SHOWS")} `;
      if (lt(trendDelta, 0)) {
        s += `${tl("selling", "sat\u0131\u015F", "\u092C\u093F\u0915\u094D\u0930\u0940", "\u0628\u064A\u0639")} ${connect("DOMINANCE_WITH")} ${f2(Math.abs(trendDeltaPct))}%. `;
        s += `${connect("THIS_DIVERGENCE")} ${tl("sellers are active despite price rise", "sat\u0131c\u0131lar fiyat art\u0131\u015F\u0131na ra\u011Fmen aktif", "\u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E \u092E\u0942\u0932\u094D\u092F \u0935\u0943\u0926\u094D\u0927\u093F \u0915\u0947 \u092C\u093E\u0935\u091C\u0942\u0926 \u0938\u0915\u094D\u0930\u093F\u092F \u0939\u0948\u0902", "\u0627\u0644\u0628\u0627\u0626\u0639\u0648\u0646 \u0646\u0634\u0637\u0648\u0646 \u0631\u063A\u0645 \u0627\u0631\u062A\u0641\u0627\u0639 \u0627\u0644\u0633\u0639\u0631")}. `;
      } else {
        s += `${tl("buying", "al\u0131m", "\u0916\u0930\u0940\u0926", "\u0634\u0631\u0627\u0621")} ${connect("DOMINANCE_WITH")} ${f2(trendDeltaPct)}%. `;
        s += `${connect("THIS_DIVERGENCE")} ${tl("buyers are accumulating despite price decline", "al\u0131c\u0131lar fiyat d\xFC\u015F\xFC\u015F\xFCne ra\u011Fmen toplan\u0131yor", "\u0916\u0930\u0940\u0926\u093E\u0930 \u092E\u0942\u0932\u094D\u092F \u0917\u093F\u0930\u093E\u0935\u091F \u0915\u0947 \u092C\u093E\u0935\u091C\u0942\u0926 \u0938\u0902\u091A\u092F \u0915\u0930 \u0930\u0939\u0947 \u0939\u0948\u0902", "\u0627\u0644\u0645\u0634\u062A\u0631\u0648\u0646 \u064A\u064F\u062C\u0645\u0651\u0639\u0648\u0646 \u0631\u063A\u0645 \u0627\u0646\u062E\u0641\u0627\u0636 \u0627\u0644\u0633\u0639\u0631")}. `;
      }
    } else {
      s += `${connect("CONFIRMS_TREND")}, `;
      if (gt(trendDelta, 0)) {
        s += `${tl("buyers", "al\u0131c\u0131lar", "\u0916\u0930\u0940\u0926\u093E\u0930", "\u0627\u0644\u0645\u0634\u062A\u0631\u0648\u0646")} ${connect("DOMINANCE_WITH")} ${f2(trendDeltaPct)}%. `;
      } else if (lt(trendDelta, 0)) {
        s += `${tl("sellers", "sat\u0131c\u0131lar", "\u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E", "\u0627\u0644\u0628\u0627\u0626\u0639\u0648\u0646")} ${connect("DOMINANCE_WITH")} ${f2(Math.abs(trendDeltaPct))}%. `;
      } else {
        s += `${tl("balanced with no dominant side", "dengeli hakimiyet yok", "\u0915\u094B\u0908 \u092A\u094D\u0930\u092D\u093E\u0935\u0940 \u092A\u0915\u094D\u0937 \u0928\u0939\u0940\u0902", "\u0645\u062A\u0648\u0627\u0632\u0646 \u0628\u062F\u0648\u0646 \u0637\u0631\u0641 \u0645\u0647\u064A\u0645\u0646")}. `;
      }
    }
    const volMomStr = volMom.includes("INCREASING") ? tl("INCREASING", "ARTIYOR", "\u092C\u0922\u093C \u0930\u0939\u093E \u0939\u0948", "\u0645\u062A\u0632\u0627\u064A\u062F") : tl("DECREASING", "AZALIYOR", "\u0918\u091F \u0930\u0939\u093E \u0939\u0948", "\u0645\u062A\u0646\u0627\u0642\u0635");
    s += `${connect("VOLUME_MOMENTUM")} ${volMomStr}, ${connect("INDICATING")} `;
    if (volMom.includes("INCREASING")) {
      s += `${tl("increased market participation", "artan piyasa kat\u0131l\u0131m\u0131", "\u092C\u0922\u093C\u0924\u0940 \u092C\u093E\u091C\u093E\u0930 \u092D\u093E\u0917\u0940\u0926\u093E\u0930\u0940", "\u062A\u0632\u0627\u064A\u062F \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064A \u0627\u0644\u0633\u0648\u0642")}. `;
    } else {
      s += `${tl("decreased market participation", "azalan piyasa kat\u0131l\u0131m\u0131", "\u0918\u091F\u0924\u0940 \u092C\u093E\u091C\u093E\u0930 \u092D\u093E\u0917\u0940\u0926\u093E\u0930\u0940", "\u062A\u0631\u0627\u062C\u0639 \u0627\u0644\u0645\u0634\u0627\u0631\u0643\u0629 \u0641\u064A \u0627\u0644\u0633\u0648\u0642")}. `;
    }
    const part2 = s;
    s = `${connect("CANDLE_BODIES")} ${bodyStatusStr(bodyStatus)}`;
    if (bodyStatus === "EXPANDING") {
      s += `, ${connect("INDICATING")} ${tl("increasing power and momentum", "artan g\xFC\xE7 ve momentum", "\u092C\u0922\u093C\u0924\u0940 \u0936\u0915\u094D\u0924\u093F \u0914\u0930 \u0917\u0924\u093F", "\u062A\u0632\u0627\u064A\u062F \u0627\u0644\u0642\u0648\u0629 \u0648\u0627\u0644\u0632\u062E\u0645")}. `;
    } else if (bodyStatus === "CONTRACTING") {
      s += `, ${tl("which may indicate weakening trend strength", "bu trend g\xFCc\xFCn\xFCn zay\u0131flamas\u0131n\u0131 g\xF6sterebilir", "\u091C\u094B \u0930\u0941\u091D\u093E\u0928 \u0915\u0940 \u0915\u092E\u091C\u094B\u0930\u0940 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0939\u094B \u0938\u0915\u0924\u093E \u0939\u0948", "\u0645\u0645\u0627 \u0642\u062F \u064A\u064F\u0634\u064A\u0631 \u0625\u0644\u0649 \u0636\u0639\u0641 \u0642\u0648\u0629 \u0627\u0644\u0627\u062A\u062C\u0627\u0647")}. `;
    } else {
      s += ". ";
    }
    if (gt(Math.abs(upperPinChg), 15) || gt(Math.abs(lowerPinChg), 15)) {
      const increased = tl("increased", "artt\u0131", "\u092C\u0922\u093C\u093E \u0939\u0948", "\u0627\u0632\u062F\u0627\u062F\u062A");
      if (gt(upperPinChg, 15)) {
        s += `${connect("UPPER_WICKS")} ${increased} ${connect("BY_PERCENT")} ${f2(upperPinChg)}%, ${connect("INDICATING_PRESSURE")} ${connect("SELL_PRESSURE_ABOVE")}. `;
      }
      if (gt(lowerPinChg, 15)) {
        s += `${connect("LOWER_WICKS")} ${increased} ${connect("BY_PERCENT")} ${f2(lowerPinChg)}%, ${connect("INDICATING_PRESSURE")} ${connect("BUY_SUPPORT")}. `;
      }
      if (lt(lowerPinChg, -15)) {
        s += `${connect("LOWER_WICKS")} ${tl("decreased", "azald\u0131", "\u0918\u091F\u093E \u0939\u0948", "\u0627\u0646\u062E\u0641\u0636\u062A")} ${connect("BY_PERCENT")} ${f2(Math.abs(lowerPinChg))}%, ${tl("which may indicate weakening support", "bu deste\u011Fin zay\u0131flamas\u0131n\u0131 g\xF6sterebilir", "\u091C\u094B \u0938\u092E\u0930\u094D\u0925\u0928 \u0915\u092E\u091C\u094B\u0930 \u0939\u094B\u0928\u0947 \u0915\u093E \u0938\u0902\u0915\u0947\u0924 \u0939\u094B \u0938\u0915\u0924\u093E \u0939\u0948", "\u0645\u0645\u0627 \u0642\u062F \u064A\u064F\u0634\u064A\u0631 \u0625\u0644\u0649 \u0636\u0639\u0641 \u0627\u0644\u062F\u0639\u0645")}. `;
      }
    }
    if (!na(channelPos)) {
      s += `${connect("PRICE_POSITION")} ${positionZoneStr(channelPos)} (${f2(channelPos)}% ${connect("OF_CHANNEL")})`;
      if (posStatus === "OVERBOUGHT")
        s += ` ${tl("in overbought zone", "a\u015F\u0131r\u0131 al\u0131m b\xF6lgesinde", "\u0905\u0927\u093F\u0915 \u0916\u0930\u0940\u0926 \u0915\u094D\u0937\u0947\u0924\u094D\u0930 \u092E\u0947\u0902", "\u0641\u064A \u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u062A\u0634\u0628\u0651\u0639 \u0627\u0644\u0634\u0631\u0627\u0626\u064A")}. `;
      else if (posStatus === "OVERSOLD")
        s += ` ${tl("in oversold zone", "a\u015F\u0131r\u0131 sat\u0131m b\xF6lgesinde", "\u0905\u0927\u093F\u0915 \u092C\u093F\u0915\u094D\u0930\u0940 \u0915\u094D\u0937\u0947\u0924\u094D\u0930 \u092E\u0947\u0902", "\u0641\u064A \u0645\u0646\u0637\u0642\u0629 \u0627\u0644\u062A\u0634\u0628\u0651\u0639 \u0627\u0644\u0628\u064A\u0639\u064A")}. `;
      else
        s += ". ";
    }
    const part3 = s;
    s = "";
    const pocUpLevel = levels.hasPOCUp ? levels.pocUp : NaN;
    const pocDnLevel = levels.hasPOCDn ? levels.pocDn : NaN;
    const coreUpLevel = levels.hasCoreUp ? levels.coreUp : NaN;
    const coreDnLevel = levels.hasCoreDn ? levels.coreDn : NaN;
    const [nearResist, resistPct] = checkProximity(currentPrice, resistPrice, 2);
    const [nearSupport, supportPct] = checkProximity(currentPrice, supportPrice, 2);
    const [nearPOCUp, pocUpPct] = checkProximity(currentPrice, pocUpLevel, 1.5);
    const [nearPOCDn, pocDnPct] = checkProximity(currentPrice, pocDnLevel, 1.5);
    const [nearCoreUp, coreUpPct] = checkProximity(currentPrice, coreUpLevel, 1);
    const [nearCoreDn, coreDnPct] = checkProximity(currentPrice, coreDnLevel, 1);
    if (nearResist || nearSupport || nearPOCUp || nearPOCDn || nearCoreUp || nearCoreDn) {
      s += `${connect("KEY_NOTE")}: `;
      if (nearResist)
        s += `${connect("NEAR_RESISTANCE")} ${fmtMintick(resistPrice)} (${connect("DISTANCE")} ${f2(resistPct)}%). `;
      if (nearSupport)
        s += `${connect("NEAR_SUPPORT")} ${fmtMintick(supportPrice)} (${connect("DISTANCE")} ${f2(supportPct)}%). `;
      if (nearPOCUp)
        s += `${connect("POC_LEVEL")} ${fmtMintick(pocUpLevel)} (${connect("DISTANCE")} ${f2(pocUpPct)}%), ${connect("HIGH_VOLUME_AREA")}. `;
      if (nearPOCDn)
        s += `${connect("POC_LEVEL")} ${fmtMintick(pocDnLevel)} (${connect("DISTANCE")} ${f2(pocDnPct)}%), ${connect("HIGH_VOLUME_AREA")}. `;
      const near = tl("Price is near ", "Fiyat \u015Fu seviyeye yak\u0131n: ", "\u092E\u0942\u0932\u094D\u092F \u0907\u0938\u0915\u0947 \u092A\u093E\u0938 \u0939\u0948: ", "\u0627\u0644\u0633\u0639\u0631 \u0642\u0631\u064A\u0628 \u0645\u0646 ");
      if (nearCoreUp) {
        s += `${near}${typeName(levels.coreUpType)} | Box ${str.tostring(levels.coreUpBox)} @ ${fmtMintick(coreUpLevel)} (${connect("DISTANCE")} ${f2(coreUpPct)}%). `;
      }
      if (nearCoreDn) {
        s += `${near}${typeName(levels.coreDnType)} | Box ${str.tostring(levels.coreDnBox)} @ ${fmtMintick(coreDnLevel)} (${connect("DISTANCE")} ${f2(coreDnPct)}%). `;
      }
    } else {
      if (!na(resistPrice) && !na(supportPrice)) {
        s += `${connect("DISTANCE_TO_LEVELS")} ${f2(resistPrice - currentPrice)}, ${connect("TO_SUPPORT")} ${f2(currentPrice - supportPrice)}. `;
      }
      if (!na(pocUpLevel) || !na(pocDnLevel)) {
        const dUp = !na(pocUpLevel) ? Math.abs(currentPrice - pocUpLevel) : NaN;
        const dDn = !na(pocDnLevel) ? Math.abs(currentPrice - pocDnLevel) : NaN;
        const nearestPOC = na(dUp) ? pocDnLevel : na(dDn) ? pocUpLevel : le(dUp, dDn) ? pocUpLevel : pocDnLevel;
        const pocPct = checkProximity(currentPrice, nearestPOC, 100)[1];
        s += `${tl(" Nearest POC: ", " En yak\u0131n POC: ", " \u0928\u093F\u0915\u091F\u0924\u092E POC: ", " \u0623\u0642\u0631\u0628 POC: ")}${fmtMintick(nearestPOC)} (${f2(pocPct)}%). `;
      }
      if (!na(coreUpLevel) || !na(coreDnLevel)) {
        const cdUp = !na(coreUpLevel) ? Math.abs(currentPrice - coreUpLevel) : NaN;
        const cdDn = !na(coreDnLevel) ? Math.abs(currentPrice - coreDnLevel) : NaN;
        const nearestCore = na(cdUp) ? coreDnLevel : na(cdDn) ? coreUpLevel : le(cdUp, cdDn) ? coreUpLevel : coreDnLevel;
        const corePct = checkProximity(currentPrice, nearestCore, 100)[1];
        s += `${tl(" Nearest core level: ", " En yak\u0131n \xE7ekirdek seviye: ", " \u0928\u093F\u0915\u091F\u0924\u092E \u0915\u094B\u0930 \u0938\u094D\u0924\u0930: ", " \u0623\u0642\u0631\u0628 \u0645\u0633\u062A\u0648\u0649 \u062C\u0648\u0647\u0631\u064A: ")}${fmtMintick(nearestCore)} (${f2(corePct)}%). `;
      }
    }
    const part4 = s;
    s = `${connect("OVERALL")}, `;
    if (contradictions > 0 || hasDivergence) {
      s += `${connect("DESPITE")} ${str.tostring(contradictions)} ${connect("CONTRADICTIONS")}, ${connect("PATTERN_MAINTAINS")} `;
      if (ctx.currentType === DIR_UP)
        s += connect("UPTREND_CHAR");
      else if (ctx.currentType === DIR_DOWN)
        s += connect("DOWNTREND_CHAR");
      else
        s += connect("CONSOLIDATION");
      s += `, ${connect("THESE_CONTRADICTIONS")}.`;
    } else {
      s += `${connect("ALL_ALIGNED")} `;
      if (ctx.currentType === DIR_UP)
        s += `${connect("UPTREND_CHAR")}.`;
      else if (ctx.currentType === DIR_DOWN)
        s += `${connect("DOWNTREND_CHAR")}.`;
      else
        s += `${connect("CONSOLIDATION")} ${connect("NO_CLEAR_DIR")}.`;
    }
    return [part1, part2, part3, part4, s];
  }
  setDrawingBar(null);
  const out = drawingOutputs(bars);
  return {
    ...empty,
    lines: out.lines ?? [],
    labels: out.labels ?? [],
    boxes: out.boxes ?? [],
    tables: out.tables ?? []
  };
}
var SmartTraderEpisode03ByAtaSabanci = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  barColorConfig,
  drawingKinds
};
export {
  SmartTraderEpisode03ByAtaSabanci,
  barColorConfig,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};

import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/ict-setup-04-sfp-sweep-liquidity-fake-choch.ts
import {
  ta,
  line,
  label,
  Series,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  swingPeriod: 21,
  maxSwingBackMethod: "All",
  maxSwingBack: 100,
  maxSwingSignal: 50,
  aShow: true,
  hShow: true,
  lShow: true,
  hnColor: "#870505",
  lnColor: "#014F07",
  hlColor: "rgba(185, 0, 0, 0.72)",
  llColor: "rgba(6, 146, 6, 0.65)",
  alert: "On",
  alertName: "SLF [TradingFinder]",
  frequency: "Once Per Bar",
  utc: "UTC",
  messageBull: "Long Signal Position Based on SLF",
  messageBear: "Short Signal Position Based on SLF"
};
var G_LOGIC = "Logical Setting";
var G_DISPLAY = "Display Setting";
var G_ALERT = "Alert";
var inputConfig = [
  { id: "swingPeriod", type: "int", title: "Swing Period", defval: 21, min: 1, group: G_LOGIC },
  {
    id: "maxSwingBackMethod",
    type: "string",
    title: "Max Swing Back Method",
    defval: "All",
    options: ["All", "Custom"],
    group: G_LOGIC
  },
  { id: "maxSwingBack", type: "int", title: "Max Swing Back", defval: 100, min: 1, group: G_LOGIC },
  { id: "maxSwingSignal", type: "int", title: "Maximum Distance Between Swing and Signal", defval: 50, min: 1, group: G_LOGIC },
  { id: "aShow", type: "bool", title: "Show All SLF", defval: true, group: G_DISPLAY },
  { id: "hShow", type: "bool", title: "Show High SLF", defval: true, group: G_DISPLAY, inline: "H" },
  { id: "lShow", type: "bool", title: "Show Low SLF", defval: true, group: G_DISPLAY, inline: "L" },
  { id: "hnColor", type: "color", title: "Name", defval: "#870505", group: G_DISPLAY, inline: "H" },
  { id: "lnColor", type: "color", title: "Name", defval: "#014F07", group: G_DISPLAY, inline: "L" },
  { id: "hlColor", type: "color", title: "Line", defval: "rgba(185, 0, 0, 0.72)", group: G_DISPLAY, inline: "H" },
  { id: "llColor", type: "color", title: "Line", defval: "rgba(6, 146, 6, 0.65)", group: G_DISPLAY, inline: "L" },
  {
    id: "alert",
    type: "string",
    title: "Alert",
    defval: "On",
    options: ["On", "Off"],
    group: G_ALERT,
    tooltip: 'If you turn on the Alert, you can receive alerts and notifications after setting the "Alert".'
  },
  { id: "alertName", type: "string", title: "Alert Name", defval: "SLF [TradingFinder]", group: G_ALERT },
  {
    id: "frequency",
    type: "string",
    title: "Message Frequency",
    defval: "Once Per Bar",
    options: ["All", "Once Per Bar", "Per Bar Close"],
    group: G_ALERT,
    tooltip: "The triggering frequency. Possible values are: All (all function calls trigger the alert), Once Per Bar (the first function call during the bar triggers the alert),  Per Bar Close (the function call triggers the alert only when it occurs during the last script iteration of the real-time bar, when it closes). The default is alert.freq_once_per_bar.)"
  },
  { id: "utc", type: "string", title: "Show Alert time by Time Zone", defval: "UTC", group: G_ALERT },
  { id: "messageBull", type: "text_area", title: "Long Position Message", defval: "Long Signal Position Based on SLF", group: G_ALERT },
  { id: "messageBear", type: "text_area", title: "Short Position Message", defval: "Short Signal Position Based on SLF", group: G_ALERT }
];
var plotConfig = [];
var drawingKinds = ["line", "label"];
var metadata = {
  title: "ICT Setup 04 [TradingFinder] SFP Sweep Liquidity Fake CHoCH/BOS",
  shortTitle: "TFlab SLF",
  overlay: true
};
var MAX_COUNT = 50;
var Z = 1e17;
var BACK_TO_BREAK = 0;
var NAME = "Sweep";
var CLEAR = "#FFFFFF00";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var le = (a, b) => !Number.isNaN(a) && !Number.isNaN(b) && !gt(a, b);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const sp = Math.trunc(cfg.swingPeriod);
  const toMs = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const A = (v) => v.map((x) => x === null || x === void 0 ? NaN : x);
  const atr = A(ta.atr(bars, 55).toArray());
  const msh = A(ta.pivothigh(new Series(bars, (b) => b.high), sp, sp).toArray());
  const msl = A(ta.pivotlow(new Series(bars, (b) => b.low), sp, sp).toArray());
  const all = cfg.maxSwingBackMethod === "All";
  resetDrawings({ line: MAX_COUNT, label: MAX_COUNT });
  try {
    setDrawingBar(0, n === 1);
    const highs = [];
    const lows = [];
    const mshLine = varDrawing();
    const mslLine = varDrawing();
    const mshLabel = varDrawing();
    const mslLabel = varDrawing();
    const mshShape = varDrawing();
    const mslShape = varDrawing();
    const realSLF = true;
    for (let b = 0; b < n; b++) {
      setDrawingBar(b, b === n - 1);
      const { open, high, low, close } = bars[b];
      const time = bars[b].time * toMs;
      const doji = le(Math.abs(open - close) / (high - low), 0.4);
      const confirmed = b < n - 1 || lastBarConfirmedOf(chart);
      const swingAt = (k) => ({
        p: NaN,
        c: bars[k].close,
        o: bars[k].open,
        t: bars[k].time * toMs,
        i: k,
        permit: true,
        aoi: Z
      });
      if (!Number.isNaN(msh[b]) && msh[b] !== 0)
        highs.push({ ...swingAt(b - sp), p: bars[b - sp].high });
      if (!Number.isNaN(msl[b]) && msl[b] !== 0)
        lows.push({ ...swingAt(b - sp), p: bars[b - sp].low });
      const hBack = all ? highs.length : cfg.maxSwingBack;
      const lBack = all ? lows.length : cfg.maxSwingBack;
      if (cfg.aShow && b > 0) {
        if (cfg.hShow && highs.length > (all ? 1 : hBack)) {
          for (let i = 1; i <= hBack; i++) {
            const s = highs[highs.length - i];
            if (!s.permit)
              continue;
            if (b <= s.aoi + BACK_TO_BREAK && b - s.i < 50) {
              if (lt(s.p, high) && gt(s.p, close) && s.aoi === Z && realSLF) {
                s.permit = false;
                const top = Math.max(s.c, s.o);
                if (doji && confirmed && lt(close, s.p) && gt(close, top)) {
                  mshLine.value = line.new(s.t, s.p, time, s.p, "bar_time", "none", cfg.hlColor, "dotted");
                  mshLine.value = line.new(s.t, top, time, top, "bar_time", "none", cfg.hlColor, "dotted");
                  mshLabel.value = label.new(
                    b,
                    high + 1.15 * atr[b],
                    NAME,
                    "bar_index",
                    "price",
                    CLEAR,
                    "label_down",
                    cfg.hnColor,
                    "small"
                  );
                  mshShape.value = label.new(
                    b,
                    high + 1.05 * atr[b],
                    "",
                    "bar_index",
                    "price",
                    cfg.hnColor,
                    "triangledown",
                    CLEAR,
                    "tiny"
                  );
                }
              }
            }
            if (lt(s.p, close) && s.aoi === Z)
              s.aoi = b;
          }
        }
        if (cfg.lShow && lows.length > (all ? 1 : lBack)) {
          for (let i = 1; i <= lBack; i++) {
            const s = lows[lows.length - i];
            if (!s.permit)
              continue;
            if (b <= s.aoi + BACK_TO_BREAK && b - s.i < 50) {
              if (gt(s.p, low) && lt(s.p, close) && s.aoi === Z && realSLF) {
                s.permit = false;
                const bottom = Math.min(s.c, s.o);
                if (doji && confirmed && gt(close, s.p) && lt(close, bottom)) {
                  mslLine.value = line.new(s.t, s.p, time, s.p, "bar_time", "none", cfg.llColor, "dotted");
                  mslLine.value = line.new(s.t, bottom, time, bottom, "bar_time", "none", cfg.llColor, "dotted");
                  mslLabel.value = label.new(
                    b,
                    low - 1.15 * atr[b],
                    NAME,
                    "bar_index",
                    "price",
                    CLEAR,
                    "label_up",
                    cfg.lnColor,
                    "small"
                  );
                  mslShape.value = label.new(
                    b,
                    low - 1.05 * atr[b],
                    "",
                    "bar_index",
                    "price",
                    cfg.lnColor,
                    "triangleup",
                    CLEAR,
                    "tiny"
                  );
                }
              }
            }
            if (gt(s.p, close) && s.aoi === Z)
              s.aoi = b;
          }
        }
      }
    }
  } finally {
    setDrawingBar(null);
  }
  const T = (x) => barTime(bars, x);
  const lines = line.all().filter((l) => [l.x1, l.y1, l.x2, l.y2].every((v) => !Number.isNaN(v))).map((l) => ({
    time1: l.x1 / toMs,
    price1: l.y1,
    time2: l.x2 / toMs,
    price2: l.y2,
    xloc: "bar_time",
    color: String(l.color),
    width: l.width,
    style: "dotted"
  }));
  const labels = label.all().filter((l) => !Number.isNaN(l.x) && !Number.isNaN(l.y)).map((l) => ({
    time: T(l.x),
    price: l.y,
    text: l.text ?? "",
    color: String(l.color),
    textColor: String(l.textcolor),
    style: l.style,
    size: l.size
  }));
  resetDrawings();
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines,
    labels
  };
}
var IctSetup04SfpSweepLiquidityFakeChoch = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  IctSetup04SfpSweepLiquidityFakeChoch,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};

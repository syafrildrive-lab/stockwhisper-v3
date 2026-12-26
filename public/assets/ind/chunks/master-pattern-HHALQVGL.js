// src/community/master-pattern.ts
import {
  ta,
  color,
  Series,
  line,
  box,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  length: 3,
  liqLength: 20,
  showMajor: true,
  showMinor: true,
  bullCss: "#00897B",
  showBullBox: true,
  showBullLvl: true,
  bearCss: "#FF5252",
  showBearBox: true,
  showBearLvl: true,
  showLiq: true,
  bullLiqCss: "#00897B",
  bearLiqCss: "#FF5252"
};
var inputConfig = [
  { id: "length", type: "int", title: "Contraction Detection Lookback", defval: 3, min: 1 },
  { id: "liqLength", type: "int", title: "Liquidity Levels", defval: 20, min: 1 },
  { id: "showMajor", type: "bool", title: "Show Major Pattern", defval: true },
  { id: "showMinor", type: "bool", title: "Show Minor Pattern", defval: true },
  { id: "bullCss", type: "color", title: "Bullish Pattern", defval: "#00897B", inline: "bull", group: "Pattern Style" },
  { id: "showBullBox", type: "bool", title: "Area", defval: true, inline: "bull", group: "Pattern Style" },
  { id: "showBullLvl", type: "bool", title: "Line", defval: true, inline: "bull", group: "Pattern Style" },
  { id: "bearCss", type: "color", title: "Bearish Pattern", defval: "#FF5252", inline: "bear", group: "Pattern Style" },
  { id: "showBearBox", type: "bool", title: "Area", defval: true, inline: "bear", group: "Pattern Style" },
  { id: "showBearLvl", type: "bool", title: "Line", defval: true, inline: "bear", group: "Pattern Style" },
  { id: "showLiq", type: "bool", title: "Show Liquidity Levels", defval: true, group: "Liquidity" },
  { id: "bullLiqCss", type: "color", title: "Upper Liquidity", defval: "#00897B", group: "Liquidity" },
  { id: "bearLiqCss", type: "color", title: "Lower Liquidity", defval: "#FF5252", group: "Liquidity" }
];
var plotConfig = [];
var drawingKinds = ["line", "box"];
var metadata = {
  title: "Master Pattern [LuxAlgo]",
  shortTitle: "LuxAlgo - Master Pattern Indicator",
  overlay: true
};
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const length = Math.trunc(cfg.length);
  const liqLength = Math.trunc(cfg.liqLength);
  const highS = new Series(bars, (b) => b.high);
  const lowS = new Series(bars, (b) => b.low);
  const phArr = ta.pivothigh(highS, length, length).toArray();
  const plArr = ta.pivotlow(lowS, length, length).toArray();
  const liqPhArr = ta.pivothigh(highS, liqLength, liqLength).toArray();
  const liqPlArr = ta.pivotlow(lowS, liqLength, liqLength).toArray();
  resetDrawings({ line: MAX_OBJECTS, box: MAX_OBJECTS });
  let phy = 0;
  let phx = 0;
  let pht = 0;
  let ply = 0;
  let plx = 0;
  let plt = 0;
  let top = NaN;
  let btm = NaN;
  let master = { area: null, avg: null, breakup: false, breakdn: false };
  const liqup = varDrawing();
  const liqdn = varDrawing();
  let liqupReach = false;
  let liqdnReach = false;
  const truthy = (x) => !isNaN(x) && x !== 0;
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const b = bars[i];
    const ph = phArr[i] ?? NaN;
    const pl = plArr[i] ?? NaN;
    if (truthy(ph)) {
      pht = Math.sign(ph - phy);
      phy = ph;
      if (pht === -1 && plt === 1) {
        top = ph;
        btm = ply;
        phx = i - length;
      }
    }
    if (truthy(pl)) {
      plt = Math.sign(pl - ply);
      ply = pl;
      if (pht === -1 && plt === 1) {
        top = phy;
        btm = pl;
        plx = i - length;
      }
    }
    const highBack = i >= length ? bars[i - length].high : NaN;
    const lowBack = i >= length ? bars[i - length].low : NaN;
    const isbull = gt(highBack, top) && gt(top, btm);
    const isbear = lt(lowBack, btm) && gt(top, btm);
    if (isbull || isbear) {
      const css = isbull ? cfg.bullCss : cfg.bearCss;
      if (master.avg)
        line.set_x2(master.avg, i - length);
      const val = (top + btm) / 2;
      const area = isbull && cfg.showBullBox || isbear && cfg.showBearBox ? box.new(
        Math.max(phx, plx),
        top,
        i - length,
        btm,
        "transparent",
        void 0,
        void 0,
        void 0,
        void 0,
        cfg.showMinor ? String(color.new(css, 50)) : "transparent"
      ) : null;
      const avg = isbull && cfg.showBullLvl || isbear && cfg.showBearLvl ? line.new(i - length, val, i, val, void 0, void 0, cfg.showMinor ? css : "transparent") : null;
      master = { area, avg, breakup: isbull, breakdn: isbear };
      top = NaN;
      btm = NaN;
    }
    if (master.breakup) {
      if (master.area && lt(b.low, box.get_bottom(master.area))) {
        if (!cfg.showMajor) {
          box.delete(master.area);
          if (master.avg)
            line.delete(master.avg);
        } else {
          box.set_border_color(master.area, cfg.bullCss);
          if (!cfg.showMinor) {
            box.set_bgcolor(master.area, String(color.new(cfg.bullCss, 50)));
            if (master.avg)
              line.set_color(master.avg, cfg.bullCss);
          }
        }
      }
    } else if (master.breakdn) {
      if (master.area && gt(b.high, box.get_top(master.area))) {
        if (!cfg.showMajor) {
          box.delete(master.area);
          if (master.avg)
            line.delete(master.avg);
        } else {
          box.set_border_color(master.area, cfg.bearCss);
          if (!cfg.showMinor) {
            box.set_bgcolor(master.area, String(color.new(cfg.bearCss, 50)));
            if (master.avg)
              line.set_color(master.avg, cfg.bearCss);
          }
        }
      }
    }
    if (master.avg)
      line.set_x2(master.avg, i);
    const liqph = liqPhArr[i] ?? NaN;
    if (truthy(liqph) && cfg.showLiq) {
      if (!liqupReach && liqup.value)
        line.set_x2(liqup.value, i - liqLength);
      liqup.value = line.new(i - liqLength, liqph, i, liqph, void 0, void 0, cfg.bullLiqCss, "dotted");
      liqupReach = false;
    } else if (!liqupReach && cfg.showLiq && liqup.value) {
      line.set_x2(liqup.value, i);
      if (gt(b.high, line.get_y1(liqup.value)))
        liqupReach = true;
    }
    const liqpl = liqPlArr[i] ?? NaN;
    if (truthy(liqpl) && cfg.showLiq) {
      if (!liqdnReach && liqdn.value)
        line.set_x2(liqdn.value, i - liqLength);
      liqdn.value = line.new(i - liqLength, liqpl, i, liqpl, void 0, void 0, cfg.bearLiqCss, "dotted");
      liqdnReach = false;
    } else if (!liqdnReach && cfg.showLiq && liqdn.value) {
      line.set_x2(liqdn.value, i);
      if (lt(b.low, line.get_y1(liqdn.value)))
        liqdnReach = true;
    }
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    ...drawingOutputs(bars)
  };
}
var MasterPattern = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  drawingKinds
};
export {
  MasterPattern,
  calculate,
  defaultInputs,
  drawingKinds,
  inputConfig,
  metadata,
  plotConfig
};

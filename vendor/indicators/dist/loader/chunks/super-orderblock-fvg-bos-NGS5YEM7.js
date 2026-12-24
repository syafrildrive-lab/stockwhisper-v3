import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/super-orderblock-fvg-bos.ts
import { taStep, color, compare } from "oakscriptjs";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var GRAY = "#787B86";
var SILVER = "#B2B5BE";
var GREEN_90 = "rgba(76,175,80,0.1)";
var RED_90 = "rgba(255,82,82,0.1)";
var GRAY_90 = "rgba(120,123,134,0.1)";
var BLACK_90 = "rgba(54,58,69,0.1)";
var BLUE_90 = "rgba(41,98,255,0.1)";
var defaultInputs = {
  plotOB: true,
  obBullColor: GREEN_90,
  obBearColor: RED_90,
  obBoxBorder: "solid",
  obBorderTransparency: 80,
  obMaxBoxSet: 10,
  filterMitOB: false,
  mitOBColor: GRAY_90,
  plotFVG: true,
  plotStructureBreakingFVG: true,
  fvgBullColor: BLACK_90,
  fvgBearColor: BLACK_90,
  fvgStructBreakingColor: BLUE_90,
  fvgBoxBorder: "solid",
  fvgBorderTransparency: 80,
  fvgMaxBoxSet: 10,
  filterMitFVG: false,
  mitFVGColor: GRAY_90,
  plotRJB: false,
  rjbBullColor: GREEN_90,
  rjbBearColor: RED_90,
  rjbBoxBorder: "solid",
  rjbBorderTransparency: 80,
  rjbMaxBoxSet: 10,
  filterMitRJB: false,
  mitRJBColor: GRAY_90,
  plotPVT: true,
  pivotLookup: 1,
  pvtTopColor: SILVER,
  pvtBottomColor: SILVER,
  plotBOS: false,
  useHighLowForBullishBoS: false,
  useHighLowForBearishBoS: false,
  bosBoxFlag: false,
  bosBoxLength: 3,
  bosBullColor: GREEN_90,
  bosBearColor: RED_90,
  bosBoxBorder: "solid",
  bosBorderTransparency: 80,
  bosMaxBoxSet: 10,
  plotHVB: true,
  hvbBullColor: GREEN,
  hvbBearColor: RED,
  hvbEMAPeriod: 12,
  hvbMultiplier: 1.5,
  plotPPDD: true,
  ppddBullColor: GREEN,
  ppddBearColor: RED,
  plotOBFVG: true,
  obfvgBullColor: GREEN,
  obfvgBearColor: RED,
  plotLabelOB: true,
  obLabelColor: GRAY,
  obLabelSize: "tiny",
  plotLabelFVG: true,
  fvgLabelColor: GRAY,
  fvgLabelSize: "tiny",
  plotLabelRJB: true,
  rjbLabelColor: GRAY,
  rjbLabelSize: "tiny",
  plotLabelBOS: true,
  bosLabelColor: GRAY,
  bosLabelSize: "tiny"
};
var BORDER_OPTIONS = ["dashed", "dotted", "solid"];
var SIZE_OPTIONS = ["huge", "large", "small", "tiny", "auto", "normal"];
var BORDER_TIP = "To disable border, set Border Width below to 0";
var MAX_TIP = "Minimum = 1, Maximum = 100";
var G_OB = "Order Blocks";
var G_FVG = "Fair Value Gaps";
var G_RJB = "Rejection Blocks";
var G_PVT = "Pivots";
var G_BOS = "Crossovers";
var G_HVB = "High Volume Bar";
var G_Q = "Qualitative indicators";
var G_LAB = "Label Options";
var CC = "Set Custom Color";
var inputConfig = [
  { id: "plotOB", type: "bool", title: "Plot OB", defval: true, group: G_OB },
  { id: "obBullColor", type: "color", title: "Bullish OB Color", defval: GREEN_90, inline: CC, group: G_OB },
  { id: "obBearColor", type: "color", title: "Bearish OB Color", defval: RED_90, inline: CC, group: G_OB },
  { id: "obBoxBorder", type: "string", title: "OB Box Border Style", defval: "solid", options: BORDER_OPTIONS, group: G_OB, tooltip: BORDER_TIP },
  { id: "obBorderTransparency", type: "int", title: "OB Border Box Transparency", defval: 80, min: 0, max: 100, group: G_OB },
  { id: "obMaxBoxSet", type: "int", title: "Maximum OB Box Displayed", defval: 10, min: 1, max: 100, group: G_OB, tooltip: MAX_TIP },
  { id: "filterMitOB", type: "bool", title: "Custom Color Mitigated OB", defval: false, group: G_OB },
  { id: "mitOBColor", type: "color", title: "Mitigated OB Color", defval: GRAY_90, group: G_OB, inline: "Set Custom Color Mit OB", tooltip: "Set Transparency to 0 to make mitigated OB disappear" },
  { id: "plotFVG", type: "bool", title: "Plot FVG", defval: true, group: G_FVG, inline: "FVG sets" },
  { id: "plotStructureBreakingFVG", type: "bool", title: "Plot Structure Breaking FVG", defval: true, group: G_FVG, inline: "FVG sets" },
  { id: "fvgBullColor", type: "color", title: "Bullish FVG Color", defval: BLACK_90, inline: CC, group: G_FVG },
  { id: "fvgBearColor", type: "color", title: "Bearish FVG Color", defval: BLACK_90, inline: CC, group: G_FVG },
  { id: "fvgStructBreakingColor", type: "color", title: "Structure Breaking FVG Color", defval: BLUE_90, inline: CC, group: G_FVG },
  { id: "fvgBoxBorder", type: "string", title: "FVG Box Border Style", defval: "solid", options: BORDER_OPTIONS, group: G_FVG, tooltip: BORDER_TIP },
  { id: "fvgBorderTransparency", type: "int", title: "FVG Border Box Transparency", defval: 80, min: 0, max: 100, group: G_FVG },
  { id: "fvgMaxBoxSet", type: "int", title: "Maximum FVG Box Displayed", defval: 10, min: 1, max: 100, group: G_FVG, tooltip: MAX_TIP },
  { id: "filterMitFVG", type: "bool", title: "Custom Color Mitigated FVG", defval: false, group: G_FVG },
  { id: "mitFVGColor", type: "color", title: "Mitigated FVG Color", defval: GRAY_90, group: G_FVG, inline: "Set Custom Color Mit FVG", tooltip: "Set Transparency to 0 to make mitigated FVG disappear" },
  { id: "plotRJB", type: "bool", title: "Plot RJB", defval: false, group: G_RJB, inline: "RJB sets" },
  { id: "rjbBullColor", type: "color", title: "Bullish RJB Color", defval: GREEN_90, inline: CC, group: G_RJB },
  { id: "rjbBearColor", type: "color", title: "Bearish RJB Color", defval: RED_90, inline: CC, group: G_RJB },
  { id: "rjbBoxBorder", type: "string", title: "RJB Box Border Style", defval: "solid", options: BORDER_OPTIONS, group: G_RJB, tooltip: BORDER_TIP },
  { id: "rjbBorderTransparency", type: "int", title: "RJB Border Box Transparency", defval: 80, min: 0, max: 100, group: G_RJB },
  { id: "rjbMaxBoxSet", type: "int", title: "Maximum RJB Box Displayed", defval: 10, min: 1, max: 100, group: G_RJB, tooltip: MAX_TIP },
  { id: "filterMitRJB", type: "bool", title: "Custom Color Mitigated RJB", defval: false, group: G_RJB },
  { id: "mitRJBColor", type: "color", title: "Mitigated RJB Color", defval: GRAY_90, group: G_RJB, inline: "Set Custom Color Mit RJB", tooltip: "Set to 100 to make mitigated RJB disappear" },
  { id: "plotPVT", type: "bool", title: "Plot Pivots", defval: true, group: G_PVT },
  { id: "pivotLookup", type: "int", title: "Pivot Lookup", defval: 1, min: 1, max: 5, group: G_PVT, tooltip: "Minimum = 1, Maximum = 5" },
  { id: "pvtTopColor", type: "color", title: "Pivot Top Color", defval: SILVER, group: G_PVT, inline: "PVT Color" },
  { id: "pvtBottomColor", type: "color", title: "Pivot Bottom Color", defval: SILVER, group: G_PVT, inline: "PVT Color" },
  { id: "plotBOS", type: "bool", title: "Plot BoS", defval: false, group: G_BOS, inline: "BOS sets" },
  { id: "useHighLowForBullishBoS", type: "bool", title: "Use High/Low for Bullish BoS (for Bearish setup)", defval: false, group: G_BOS },
  { id: "useHighLowForBearishBoS", type: "bool", title: "Use High/Low for Bearish BoS (for Bullish setup)", defval: false, group: G_BOS },
  { id: "bosBoxFlag", type: "bool", title: "BoS Box Length Manually", defval: false, group: G_BOS, tooltip: 'If activated the BoS Boxes will not extend unitl crossed by price. Instead will extend by the amount of bars choosen in the "Set BoS Box Length Manually" option' },
  { id: "bosBoxLength", type: "int", title: "BoS Box Length Manually", defval: 3, min: 1, max: 5, group: G_BOS, inline: "BoS Boxes", tooltip: 'If "Set BoS Box Length Manually" is marked, choose by how many bars. Minimum = 1, Maximum = 5' },
  { id: "bosBullColor", type: "color", title: "Bullish BoS Color", defval: GREEN_90, inline: CC, group: G_BOS },
  { id: "bosBearColor", type: "color", title: "Bearish BoS Color", defval: RED_90, inline: CC, group: G_BOS },
  { id: "bosBoxBorder", type: "string", title: "BoS Box Border Style", defval: "solid", options: BORDER_OPTIONS, group: G_BOS, tooltip: BORDER_TIP },
  { id: "bosBorderTransparency", type: "int", title: "BoS Border Box Transparency", defval: 80, min: 0, max: 100, group: G_BOS },
  { id: "bosMaxBoxSet", type: "int", title: "Maximum BoS Box Displayed", defval: 10, min: 1, max: 100, group: G_BOS, tooltip: MAX_TIP },
  { id: "plotHVB", type: "bool", title: "Plot HVB", defval: true, group: G_HVB, tooltip: "A candle where the average volume is higher than last few bars." },
  { id: "hvbBullColor", type: "color", title: "Bullish HVB Color", defval: GREEN, inline: CC, group: G_HVB },
  { id: "hvbBearColor", type: "color", title: "Bearish HVB Color", defval: RED, inline: CC, group: G_HVB },
  { id: "hvbEMAPeriod", type: "int", title: "Volume EMA Period", defval: 12, min: 1, group: G_HVB },
  { id: "hvbMultiplier", type: "float", title: "Volume Multiplier", defval: 1.5, min: 1, max: 100, group: G_HVB },
  { id: "plotPPDD", type: "bool", title: "Plot PPDD OB's", defval: true, group: G_Q, tooltip: "Premium Premium Discount Discount (PPDD) is an OB formed after liquidity sweep. It will show up by default as a triangle (Bull \u25B2 / Bear \u25BC). Also PPDD1 (by deafult maked with a x-cross \u2A2F) which is a weak OB formed after liquidity sweep, that fails to completely engulf the high/low, but closes beyond the trapped candles open price." },
  { id: "ppddBullColor", type: "color", title: "Bullish PPDD OB's Color", defval: GREEN, group: G_Q, inline: "PPDD Color" },
  { id: "ppddBearColor", type: "color", title: "Bearish PPDD OB's Color", defval: RED, group: G_Q, inline: "PPDD Color" },
  { id: "plotOBFVG", type: "bool", title: "Plot Stacked OB+FVG", defval: true, group: G_Q, tooltip: "Marks the candle (default with a diamond \u25C6) when an OB & FVG are stacked, showing momentum" },
  { id: "obfvgBullColor", type: "color", title: "Bullish Stacked OB+FVG Color", defval: GREEN, group: G_Q, inline: "OBFVG Color" },
  { id: "obfvgBearColor", type: "color", title: "Bearish Stacked OB+FVG Color", defval: RED, group: G_Q, inline: "OBFVG Color" },
  { id: "plotLabelOB", type: "bool", title: "Plot OB Label", defval: true, inline: "OB label", group: G_LAB },
  { id: "obLabelColor", type: "color", title: "Color", defval: GRAY, inline: "OB label", group: G_LAB },
  { id: "obLabelSize", type: "string", title: "Size", defval: "tiny", options: SIZE_OPTIONS, inline: "OB label", group: G_LAB },
  { id: "plotLabelFVG", type: "bool", title: "Plot FVG Label", defval: true, inline: "FVG label", group: G_LAB },
  { id: "fvgLabelColor", type: "color", title: "Color", defval: GRAY, inline: "FVG label", group: G_LAB },
  { id: "fvgLabelSize", type: "string", title: "Size", defval: "tiny", options: SIZE_OPTIONS, inline: "FVG label", group: G_LAB },
  { id: "plotLabelRJB", type: "bool", title: "Plot RJB Label", defval: true, inline: "RJB label", group: G_LAB },
  { id: "rjbLabelColor", type: "color", title: "Color", defval: GRAY, inline: "RJB label", group: G_LAB },
  { id: "rjbLabelSize", type: "string", title: "Size", defval: "tiny", options: SIZE_OPTIONS, inline: "RJB label", group: G_LAB },
  { id: "plotLabelBOS", type: "bool", title: "Plot BoS Label", defval: true, inline: "BOS label", group: G_LAB },
  { id: "bosLabelColor", type: "color", title: "Color", defval: GRAY, inline: "BOS label", group: G_LAB },
  { id: "bosLabelSize", type: "string", title: "Size", defval: "tiny", options: SIZE_OPTIONS, inline: "BOS label", group: G_LAB }
];
var plotConfig = [
  // offset = -pivotLookup (the default lookup is 1); the points are already shifted
  { id: "plot0", title: "Pivot Top", color: SILVER, lineWidth: 1, offset: -1 },
  { id: "plot1", title: "Pivot Bottom", color: SILVER, lineWidth: 1, offset: -1 }
];
var metadata = {
  title: "Super OrderBlock / FVG / BoS Tools by makuchaku & eFe",
  shortTitle: "Super OrderBlock / FVG / BoS Tools by makuchaku & eFe",
  overlay: true
};
var OB = 1;
var FVG = 2;
var RJB = 3;
var BOS = 4;
var MAX_BOXES = 500;
function copySobVars(v) {
  const clones = /* @__PURE__ */ new Map();
  const alive = v.alive.map((b) => {
    const c = { ...b };
    clones.set(b, c);
    return c;
  });
  const kinds = v.kinds.map((arr) => arr.map((b) => b ? clones.get(b) ?? { ...b } : null));
  return { alive, kinds };
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { gt, lt, ne } = compare;
  const look = cfg.pivotLookup;
  const isTrue = (v) => !Number.isNaN(v) && v !== 0;
  return {
    init() {
      const s = {
        hih: new PivotStep(look, look, true),
        lol: new PivotStep(look, look, false),
        bosUp: taStep.crossover(),
        bosDown: taStep.crossunder(),
        volEma: taStep.ema(cfg.hvbEMAPeriod),
        top: [],
        bottom: [],
        plot0: [],
        plot1: [],
        markers: [],
        barColors: [],
        steps: [],
        vars: { alive: [], kinds: Array.from({ length: 8 }, () => []) },
        lists: [],
        series: []
      };
      s.steps = [s.hih, s.lol, s.bosUp, s.bosDown, s.volEma];
      s.lists = [s.plot0, s.plot1, s.markers, s.barColors];
      s.series = [s.top, s.bottom];
      return s;
    },
    copyVars: copySobVars,
    bar(s, i, bars) {
      const v = s.vars;
      const [bearOB, bullOB, bearFVG, bullFVG, bearRJB, bullRJB, bearBOS, bullBOS] = v.kinds;
      const O = (k) => k >= 0 ? bars[k].open : NaN;
      const H = (k) => k >= 0 ? bars[k].high : NaN;
      const L = (k) => k >= 0 ? bars[k].low : NaN;
      const C = (k) => k >= 0 ? bars[k].close : NaN;
      const isUp = (k) => gt(C(k), O(k));
      const isDown = (k) => lt(C(k), O(k));
      const isObUp = (k) => isDown(k - 1) && isUp(k) && gt(C(k), H(k - 1));
      const isObDown = (k) => isUp(k - 1) && isDown(k) && lt(C(k), L(k - 1));
      const isFvgUp = (k) => gt(L(k), H(k - 2));
      const isFvgDown = (k) => lt(H(k), L(k - 2));
      const b = bars[i];
      const hih = s.hih.step(i, b.high);
      const lol = s.lol.step(i, b.low);
      const top = isTrue(hih) ? H(i - look) : i > 0 ? s.top[i - 1] : NaN;
      const bottom = isTrue(lol) ? L(i - look) : i > 0 ? s.bottom[i - 1] : NaN;
      s.top[i] = top;
      s.bottom[i] = bottom;
      const t1 = i > 0 ? s.top[i - 1] : NaN;
      const b1 = i > 0 ? s.bottom[i - 1] : NaN;
      if (i >= look) {
        const time2 = barTime(bars, i - look);
        s.plot0.push({ time: time2, value: top, color: ne(top, t1) || !cfg.plotPVT ? "transparent" : cfg.pvtTopColor });
        s.plot1.push({ time: time2, value: bottom, color: ne(bottom, b1) || !cfg.plotPVT ? "transparent" : cfg.pvtBottomColor });
      }
      const bosUp = cfg.plotBOS && s.bosUp.step(cfg.useHighLowForBullishBoS ? b.high : b.close, top);
      const bosDown = cfg.plotBOS && s.bosDown.step(cfg.useHighLowForBearishBoS ? b.low : b.close, bottom);
      const vol = b.volume ?? NaN;
      const volEma = s.volEma.step(vol);
      const newBox = (left, top_, right, bottom_, bg, borderTransp, style, text, size, textColor) => {
        const nb = {
          left,
          top: top_,
          right,
          bottom: bottom_,
          bgColor: bg,
          borderColor: String(color.new_color(bg, borderTransp)),
          borderStyle: style,
          text,
          textSize: size,
          textColor,
          deleted: false
        };
        v.alive.push(nb);
        if (v.alive.length > MAX_BOXES + 5) {
          v.alive = v.alive.filter((x) => !x.deleted);
          if (v.alive.length > MAX_BOXES + 5) {
            for (const old of v.alive.splice(0, v.alive.length - MAX_BOXES))
              old.deleted = true;
          }
        }
        return nb;
      };
      const keep = (arr, max, nb) => {
        if (arr.length > max) {
          const old = arr.shift();
          if (old)
            old.deleted = true;
        }
        arr.push(nb);
      };
      const controlBox = (arr, type) => {
        const high = H(i);
        const low = L(i);
        for (let k = arr.length - 1; k >= 0; k--) {
          const bx = arr[k];
          if (!bx || bx.deleted)
            continue;
          const crossed = gt(high, bx.bottom) && lt(low, bx.bottom) || gt(high, bx.top) && lt(low, bx.top);
          if (cfg.bosBoxFlag && type === BOS) {
            if (i + cfg.bosBoxLength - 1 === bx.right && !crossed)
              bx.right = i + cfg.bosBoxLength - 1;
          } else if (cfg.filterMitOB && type === OB || cfg.filterMitFVG && type === FVG || cfg.filterMitRJB && type === RJB) {
            if (i === bx.right && !crossed) {
              bx.right = i + 1;
            } else {
              const mit = type === OB ? cfg.mitOBColor : type === FVG ? cfg.mitFVGColor : cfg.mitRJBColor;
              bx.bgColor = mit;
              bx.borderColor = mit;
            }
          } else if (i === bx.right && !crossed) {
            bx.right = i + 1;
          }
        }
      };
      const time = b.time;
      if (isObUp(i - 1) && cfg.plotOB) {
        keep(bullOB, cfg.obMaxBoxSet, newBox(
          i - 2,
          H(i - 2),
          i,
          Math.min(L(i - 2), L(i - 1)),
          cfg.obBullColor,
          cfg.obBorderTransparency,
          cfg.obBoxBorder,
          cfg.plotLabelOB ? "OB+" : "",
          cfg.obLabelSize,
          cfg.obLabelColor
        ));
      }
      if (isObDown(i - 1) && cfg.plotOB) {
        keep(bearOB, cfg.obMaxBoxSet, newBox(
          i - 2,
          Math.max(H(i - 2), H(i - 1)),
          i,
          L(i - 2),
          cfg.obBearColor,
          cfg.obBorderTransparency,
          cfg.obBoxBorder,
          cfg.plotLabelOB ? "OB-" : "",
          cfg.obLabelSize,
          cfg.obLabelColor
        ));
      }
      if (cfg.plotOB) {
        controlBox(bearOB, OB);
        controlBox(bullOB, OB);
      }
      const fvgText = (sign) => cfg.plotLabelFVG ? `FVG${sign}` : "";
      if (isFvgUp(i)) {
        let nb = null;
        const t = top;
        const structure = cfg.plotStructureBreakingFVG && gt(C(i - 1), t) && lt(L(i - 1), t) && lt(H(i - 2), t) && gt(L(i), t);
        if (structure || cfg.plotFVG) {
          nb = newBox(
            i - 2,
            L(i),
            i,
            H(i - 2),
            structure ? cfg.fvgStructBreakingColor : cfg.fvgBullColor,
            cfg.fvgBorderTransparency,
            cfg.fvgBoxBorder,
            fvgText("+"),
            cfg.fvgLabelSize,
            cfg.fvgLabelColor
          );
        }
        keep(bullFVG, cfg.fvgMaxBoxSet, nb);
      }
      if (isFvgDown(i)) {
        let nb = null;
        const bt = bottom;
        const structure = cfg.plotStructureBreakingFVG && lt(C(i - 1), bt) && gt(H(i - 1), bt) && gt(L(i - 2), bt) && lt(H(i), bt);
        if (structure || cfg.plotFVG) {
          nb = newBox(
            i - 2,
            L(i - 2),
            i,
            H(i),
            structure ? cfg.fvgStructBreakingColor : cfg.fvgBearColor,
            cfg.fvgBorderTransparency,
            cfg.fvgBoxBorder,
            fvgText("-"),
            cfg.fvgLabelSize,
            cfg.fvgLabelColor
          );
        }
        keep(bearFVG, cfg.fvgMaxBoxSet, nb);
      }
      if (cfg.plotFVG || cfg.plotStructureBreakingFVG) {
        controlBox(bearFVG, FVG);
        controlBox(bullFVG, FVG);
      }
      if (cfg.plotRJB) {
        const rjbBox = (left, top_, bottom_, bg, sign) => newBox(
          left,
          top_,
          i,
          bottom_,
          bg,
          cfg.rjbBorderTransparency,
          cfg.rjbBoxBorder,
          cfg.plotLabelRJB ? `RJB${sign}` : "",
          cfg.rjbLabelSize,
          cfg.rjbLabelColor
        );
        const downOb = isObDown(i - 1);
        if (downOb && lt(H(i - 1), C(i - 2) + 0.2 * (H(i - 2) - C(i - 2)))) {
          keep(bearRJB, cfg.rjbMaxBoxSet, rjbBox(i - 2, H(i - 2), C(i - 2), cfg.rjbBearColor, "-"));
        }
        if (downOb && gt(H(i - 1), H(i - 2))) {
          keep(bearRJB, cfg.rjbMaxBoxSet, rjbBox(i - 1, H(i - 1), O(i - 1), cfg.rjbBearColor, "-"));
        }
        const upOb = isObUp(i - 1);
        if (upOb && gt(L(i - 1), C(i - 2) - 0.2 * (C(i - 2) - L(i - 2)))) {
          keep(bullRJB, cfg.rjbMaxBoxSet, rjbBox(i - 2, C(i - 2), L(i - 2), cfg.rjbBullColor, "+"));
        }
        if (upOb && lt(L(i - 1), L(i - 2))) {
          keep(bullRJB, cfg.rjbMaxBoxSet, rjbBox(i - 1, O(i - 1), L(i - 1), cfg.rjbBullColor, "+"));
        }
        controlBox(bearRJB, RJB);
        controlBox(bullRJB, RJB);
      }
      if (cfg.plotBOS) {
        const right = cfg.bosBoxFlag ? i + cfg.bosBoxLength : i + 1;
        if (bosUp) {
          keep(bullBOS, cfg.bosMaxBoxSet, newBox(
            i,
            top,
            right,
            bottom,
            cfg.bosBullColor,
            cfg.bosBorderTransparency,
            cfg.bosBoxBorder,
            cfg.plotLabelBOS ? "BoS+" : "",
            cfg.bosLabelSize,
            cfg.bosLabelColor
          ));
        }
        if (bosDown) {
          keep(bearBOS, cfg.bosMaxBoxSet, newBox(
            i,
            top,
            right,
            bottom,
            cfg.bosBearColor,
            cfg.bosBorderTransparency,
            cfg.bosBoxBorder,
            cfg.plotLabelBOS ? "BoS-" : "",
            cfg.bosLabelSize,
            cfg.bosLabelColor
          ));
        }
        controlBox(bearBOS, BOS);
        controlBox(bullBOS, BOS);
      }
      const t0 = top;
      const b0 = bottom;
      const maxH = Math.max(H(i), H(i - 1));
      const minL = Math.min(L(i), L(i - 1));
      const sweptTop = gt(maxH, t0) && lt(C(i), t0) || gt(maxH, t1) && lt(C(i), t1);
      const sweptBottom = lt(minL, b0) && gt(C(i), b0) || lt(minL, b1) && gt(C(i), b1);
      const premiumPremium = cfg.plotPPDD && isObDown(i) && sweptTop;
      const discountDiscount = cfg.plotPPDD && isObUp(i) && sweptBottom;
      const premiumPremium1 = cfg.plotPPDD && isUp(i - 1) && isDown(i) && lt(C(i), O(i - 1)) && sweptTop && !premiumPremium;
      const discountDiscount1 = cfg.plotPPDD && isDown(i - 1) && isUp(i) && gt(C(i), O(i - 1)) && sweptBottom && !discountDiscount;
      if (premiumPremium)
        s.markers.push({ time, position: "aboveBar", shape: "triangleDown", color: cfg.ppddBearColor, size: "tiny" });
      if (discountDiscount)
        s.markers.push({ time, position: "belowBar", shape: "triangleUp", color: cfg.ppddBullColor, size: "tiny" });
      if (premiumPremium1)
        s.markers.push({ time, position: "aboveBar", shape: "xcross", color: cfg.ppddBearColor, size: "tiny" });
      if (discountDiscount1)
        s.markers.push({ time, position: "belowBar", shape: "xcross", color: cfg.ppddBullColor, size: "tiny" });
      const isHighVolume = gt(vol, cfg.hvbMultiplier * (volEma ?? NaN));
      if (cfg.plotHVB && isHighVolume) {
        if (isUp(i))
          s.barColors.push({ time, color: cfg.hvbBullColor, id: "barcolor0" });
        else if (isDown(i))
          s.barColors.push({ time, color: cfg.hvbBearColor, id: "barcolor1" });
      }
      if (cfg.plotOBFVG && isFvgDown(i) && isObDown(i - 1)) {
        s.markers.push({ time, position: "aboveBar", shape: "diamond", color: cfg.obfvgBearColor, size: "tiny" });
      }
      if (cfg.plotOBFVG && isFvgUp(i) && isObUp(i - 1)) {
        s.markers.push({ time, position: "belowBar", shape: "diamond", color: cfg.obfvgBullColor, size: "tiny" });
      }
    },
    result(s, bars) {
      const n = bars.length;
      let interval;
      const timeOf = (k) => {
        if (k >= n && interval === void 0)
          interval = barInterval(bars);
        return barTime(bars, k, interval);
      };
      const boxes = [];
      for (const b of s.vars.alive) {
        if (b.deleted || b.left < 0 || Number.isNaN(b.top) || Number.isNaN(b.bottom))
          continue;
        boxes.push({
          time1: timeOf(b.left),
          price1: b.top,
          time2: timeOf(b.right),
          price2: b.bottom,
          bgColor: b.bgColor,
          borderColor: b.borderColor,
          borderWidth: 1,
          borderStyle: b.borderStyle,
          text: b.text,
          textSize: b.textSize,
          textColor: b.textColor,
          textHAlign: "right",
          textVAlign: "bottom"
        });
      }
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: { plot0: s.plot0.slice(), plot1: s.plot1.slice() },
        markers: s.markers.slice(),
        barColors: s.barColors.slice(),
        boxes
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
var SuperOrderblockFvgBos = { calculate, createRun, metadata, defaultInputs, inputConfig, plotConfig };
export {
  SuperOrderblockFvgBos,
  calculate,
  createRun,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

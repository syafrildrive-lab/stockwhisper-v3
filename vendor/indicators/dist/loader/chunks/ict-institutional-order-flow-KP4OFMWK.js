import {
  lastBarConfirmedOf
} from "./chunk-H55OUSQC.js";

// src/community/ict-institutional-order-flow.ts
import {
  ta,
  color,
  array,
  Series,
  line,
  label,
  box as pineBox,
  linefill,
  resetDrawings,
  setDrawingBar,
  varDrawing
} from "oakscriptjs";
var defaultInputs = {
  stShow: false,
  stColorBull: "#363A45",
  stColorBear: "#363A45",
  stLabelColor: "#FFFFFF00",
  itShow: true,
  itColorBull: "#9C27B0",
  itColorBear: "#9C27B0",
  itLabelColor: "#FFFFFF00",
  ltShow: true,
  ltColorBull: "#2962FF",
  ltColorBear: "#2962FF",
  ltLabelColor: "#FFFFFF00",
  stLabel: "High/Low",
  stTextSize: "tiny",
  itLabel: "High/Low",
  itTextSize: "small",
  ltLabel: "High/Low",
  ltTextSize: "normal",
  maxLabels: 50,
  stLiquidityShow: false,
  stLiquidityOpenColor: "rgba(54, 58, 69, 0.5)",
  stLiquidityClaimedColor: "rgba(54, 58, 69, 0.5)",
  stLiquiditySize: 1,
  itLiquidityShow: true,
  itLiquidityOpenColor: "rgba(156, 39, 176, 0.5)",
  itLiquidityClaimedColor: "rgba(156, 39, 176, 0.5)",
  itLiquiditySize: 1,
  ltLiquidityShow: true,
  ltLiquidityOpenColor: "rgba(41, 98, 255, 0.5)",
  ltLiquidityClaimedColor: "rgba(41, 98, 255, 0.5)",
  ltLiquiditySize: 1,
  liquidityOpenStyle: "\u23AF\u23AF\u23AF",
  liquidityClaimedStyle: "\xB7\xB7\xB7\xB7",
  extend: 5,
  maxLines: 50,
  maxClaimedLines: 5,
  eqShow: true,
  eqColorBull: "#434651",
  eqColorBear: "#434651",
  eqSize: 1,
  eqStyle: "\u23AF\u23AF\u23AF",
  eqLinkShow: true,
  eqLinkColor: "#787B86",
  eqLinkSize: 1,
  eqLinkStyle: "\xB7\xB7\xB7\xB7",
  eqShade: true,
  eqShadeBull: "rgba(41, 98, 255, 0.1)",
  eqShadeBear: "rgba(255, 152, 0, 0.1)",
  eqClaimedStyle: "\xB7\xB7\xB7\xB7",
  eqTolerance: 2,
  eqMax: 20,
  eqMaxClaimed: 5,
  displacementShow: false,
  displacementBull: "#bae3c5",
  displacementBear: "#ffc2c2",
  displacementFvg: true,
  displacementLength: 100,
  displacementFactor: 2,
  fvgShow: true,
  fvgColorBull: "#388E3C",
  fvgColorBear: "#1848CC",
  ifvgShow: true,
  ifvgColorBull: "#9C27B0",
  ifvgColorBear: "#FF9800",
  fvgType: "Always Display",
  fvgMitigatedShow: true,
  fvgMitigatedColorBull: "rgba(120, 123, 134, 0.05)",
  fvgMitigatedColorBear: "rgba(120, 123, 134, 0.05)",
  fvgMitigatedType: "Wick filled",
  fvgOpenShow: true,
  fvgOpenStyle: "\xB7\xB7\xB7\xB7",
  fvgOpenSize: 1,
  fvgCloseShow: true,
  fvgCloseStyle: "\xB7\xB7\xB7\xB7",
  fvgCloseSize: 1,
  fvgCeShow: true,
  fvgCeBullColor: "rgba(54, 58, 69, 0.4)",
  fvgCeBearColor: "rgba(54, 58, 69, 0.4)",
  fvgCeStyle: "\xB7\xB7\xB7\xB7",
  fvgCeSize: 1,
  fvgLinkShow: true,
  fvgLinkStyle: "\u23AF\u23AF\u23AF",
  fvgLinkSize: 2,
  fvgFill: true,
  fvgFillPercent: 95,
  fvgMergeVi: false,
  fvgMaxCount: 20,
  ifvgMaxCount: 20,
  viShow: true,
  viColorBull: "#F23645",
  viColorBear: "#F23645",
  viMitigatedShow: true,
  viMitigatedColorBull: "rgba(242, 54, 69, 0.05)",
  viMitigatedColorBear: "rgba(242, 54, 69, 0.05)",
  viFill: true,
  viFillPercent: 70,
  viMaxCount: 20,
  gapShow: true,
  gapColorBull: "#ffcc80",
  gapColorBear: "#ffcc80",
  gapFill: true,
  gapFillPercent: 70,
  gapMaxCount: 5
};
var G_MS = "ICT Market Structure \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var G_LABEL = "Label Format \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var OPTIONS_1 = ["\u25A0", "\u25A1", "\u25A3", "\u25C6", "\u25C7", "\u25C8", "\u25CF", "\u25CB", "\u25C9", "\u25B2\u25BC", "\u25B3\u25BD", "\u2191\u2193", "S/I/L Term", "High/Low"];
var OPTIONS_2 = ["tiny", "small", "normal", "large", "huge"];
var G_LIQ = "Liquidity Levels \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var G_LIQ_STYLE = "Liquidity Style \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var OPTIONS_3 = ["\u23AF\u23AF\u23AF", "----", "\xB7\xB7\xB7\xB7"];
var G_EQ = "Relative Equal Highs and Lows \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var G_DISP = "Displacement \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var G_FVG = "Fair Value Gap \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var OPTIONS_4 = ["Always Display", "Same As Displacement", "Level 1", "Level 2", "Level 3", "Level 4"];
var OPTIONS_5 = ["None", "Wick Touched", "Wick filled", "Body filled", "Wick filled half", "Body filled half"];
var G_VI = "Volume Imbalance \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var G_GAP = "Open Gaps \u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";
var inputConfig = [
  { id: "stShow", type: "bool", title: "Short\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: false, inline: "ST", group: G_MS },
  { id: "stColorBull", type: "color", title: "", defval: "#363A45", inline: "ST", group: G_MS },
  { id: "stColorBear", type: "color", title: "", defval: "#363A45", inline: "ST", group: G_MS },
  { id: "stLabelColor", type: "color", title: "", defval: "#FFFFFF00", inline: "ST", group: G_MS },
  { id: "itShow", type: "bool", title: "Intermediate\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "IT", group: G_MS },
  { id: "itColorBull", type: "color", title: "", defval: "#9C27B0", inline: "IT", group: G_MS },
  { id: "itColorBear", type: "color", title: "", defval: "#9C27B0", inline: "IT", group: G_MS },
  { id: "itLabelColor", type: "color", title: "", defval: "#FFFFFF00", inline: "IT", group: G_MS },
  { id: "ltShow", type: "bool", title: "Long\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "LT", group: G_MS },
  { id: "ltColorBull", type: "color", title: "", defval: "#2962FF", inline: "LT", group: G_MS },
  { id: "ltColorBear", type: "color", title: "", defval: "#2962FF", inline: "LT", group: G_MS },
  { id: "ltLabelColor", type: "color", title: "", defval: "#FFFFFF00", inline: "LT", group: G_MS },
  { id: "stLabel", type: "string", title: "Short\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: "High/Low", options: OPTIONS_1, inline: "1", group: G_LABEL },
  { id: "stTextSize", type: "string", title: "", defval: "tiny", options: OPTIONS_2, inline: "1", group: G_LABEL },
  { id: "itLabel", type: "string", title: "Intermediate\u2007\u2007\u2007\u2007\u2007\u2007", defval: "High/Low", options: OPTIONS_1, inline: "2", group: G_LABEL },
  { id: "itTextSize", type: "string", title: "", defval: "small", options: OPTIONS_2, inline: "2", group: G_LABEL },
  { id: "ltLabel", type: "string", title: "Long\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: "High/Low", options: OPTIONS_1, inline: "3", group: G_LABEL },
  { id: "ltTextSize", type: "string", title: "", defval: "normal", options: OPTIONS_2, inline: "3", group: G_LABEL },
  { id: "maxLabels", type: "int", title: "Maximum number of labels\u2007\u2007\u2007\u2007", defval: 50, group: G_LABEL },
  { id: "stLiquidityShow", type: "bool", title: "Short\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: false, inline: "ST liquidity", group: G_LIQ },
  { id: "stLiquidityOpenColor", type: "color", title: "", defval: "rgba(54, 58, 69, 0.5)", inline: "ST liquidity", group: G_LIQ },
  { id: "stLiquidityClaimedColor", type: "color", title: "", defval: "rgba(54, 58, 69, 0.5)", inline: "ST liquidity", group: G_LIQ },
  { id: "stLiquiditySize", type: "int", title: "", defval: 1, min: 1, max: 4, inline: "ST liquidity", group: G_LIQ },
  // Pine options = [1, 2, 3, 4]
  { id: "itLiquidityShow", type: "bool", title: "Intermediate\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "IT liquidity", group: G_LIQ },
  { id: "itLiquidityOpenColor", type: "color", title: "", defval: "rgba(156, 39, 176, 0.5)", inline: "IT liquidity", group: G_LIQ },
  { id: "itLiquidityClaimedColor", type: "color", title: "", defval: "rgba(156, 39, 176, 0.5)", inline: "IT liquidity", group: G_LIQ },
  { id: "itLiquiditySize", type: "int", title: "", defval: 1, min: 1, max: 4, inline: "IT liquidity", group: G_LIQ },
  // Pine options = [1, 2, 3, 4]
  { id: "ltLiquidityShow", type: "bool", title: "Long\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "LT liquidity", group: G_LIQ },
  { id: "ltLiquidityOpenColor", type: "color", title: "", defval: "rgba(41, 98, 255, 0.5)", inline: "LT liquidity", group: G_LIQ },
  { id: "ltLiquidityClaimedColor", type: "color", title: "", defval: "rgba(41, 98, 255, 0.5)", inline: "LT liquidity", group: G_LIQ },
  { id: "ltLiquiditySize", type: "int", title: "", defval: 1, min: 1, max: 4, inline: "LT liquidity", group: G_LIQ },
  // Pine options = [1, 2, 3, 4]
  { id: "liquidityOpenStyle", type: "string", title: "Open\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: "\u23AF\u23AF\u23AF", options: OPTIONS_3, group: G_LIQ_STYLE },
  { id: "liquidityClaimedStyle", type: "string", title: "Claimed\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: "\xB7\xB7\xB7\xB7", options: OPTIONS_3, group: G_LIQ_STYLE },
  { id: "extend", type: "int", title: "Extend", defval: 5, min: 1, group: G_LIQ_STYLE },
  { id: "maxLines", type: "int", title: "Maximum number of lines", defval: 50, min: 1, max: 250, group: G_LIQ_STYLE },
  { id: "maxClaimedLines", type: "int", title: "Maximum number of claimed lines", defval: 5, min: 0, max: 250, group: G_LIQ_STYLE },
  { id: "eqShow", type: "bool", title: "Equal Levels", defval: true, inline: "EQ", group: G_EQ },
  { id: "eqColorBull", type: "color", title: "", defval: "#434651", inline: "EQ", group: G_EQ },
  { id: "eqColorBear", type: "color", title: "", defval: "#434651", inline: "EQ", group: G_EQ },
  { id: "eqSize", type: "int", title: "", defval: 1, min: 1, max: 4, inline: "EQ", group: G_EQ },
  // Pine options = [1, 2, 3, 4]
  { id: "eqStyle", type: "string", title: "", defval: "\u23AF\u23AF\u23AF", options: OPTIONS_3, inline: "EQ", group: G_EQ },
  { id: "eqLinkShow", type: "bool", title: "link Levels\u2007\u2007", defval: true, inline: "EQ Link", group: G_EQ },
  { id: "eqLinkColor", type: "color", title: "", defval: "#787B86", inline: "EQ Link", group: G_EQ },
  { id: "eqLinkSize", type: "int", title: "\u2007\u2007\u2007\u2007\u2007\u2007", defval: 1, min: 1, max: 4, inline: "EQ Link", group: G_EQ },
  // Pine options = [1, 2, 3, 4]
  { id: "eqLinkStyle", type: "string", title: "", defval: "\xB7\xB7\xB7\xB7", options: OPTIONS_3, inline: "EQ Link", group: G_EQ },
  { id: "eqShade", type: "bool", title: "Highlight\u2007\u2007\u2007", defval: true, inline: "EQ Shade", group: G_EQ },
  { id: "eqShadeBull", type: "color", title: "", defval: "rgba(41, 98, 255, 0.1)", inline: "EQ Shade", group: G_EQ },
  { id: "eqShadeBear", type: "color", title: "", defval: "rgba(255, 152, 0, 0.1)", inline: "EQ Shade", group: G_EQ },
  { id: "eqClaimedStyle", type: "string", title: "Claimed Style", defval: "\xB7\xB7\xB7\xB7", options: OPTIONS_3, group: G_EQ },
  { id: "eqTolerance", type: "int", title: "Distance Tolerance", defval: 2, min: 1, max: 10, group: G_EQ },
  // Pine options = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  { id: "eqMax", type: "int", title: "Maximum number of Equal Levels", defval: 20, min: 1, group: G_EQ },
  { id: "eqMaxClaimed", type: "int", title: "Maximum number of Claimed Levels", defval: 5, min: 1, group: G_EQ },
  { id: "displacementShow", type: "bool", title: "Highlight\u2007\u2007\u2007\u2007", defval: false, inline: "displacement", group: G_DISP },
  { id: "displacementBull", type: "color", title: "", defval: "#bae3c5", inline: "displacement", group: G_DISP },
  { id: "displacementBear", type: "color", title: "", defval: "#ffc2c2", inline: "displacement", group: G_DISP },
  { id: "displacementFvg", type: "bool", title: "Require FVG", defval: true, group: G_DISP },
  { id: "displacementLength", type: "int", title: "Use last X bars to calculate", defval: 100, min: 1, group: G_DISP },
  { id: "displacementFactor", type: "int", title: "Displacement Strength", defval: 2, min: 1, max: 4, group: G_DISP },
  // Pine options = [1, 2, 3, 4]
  { id: "fvgShow", type: "bool", title: "FVG\u2007\u2007\u2007\u2007", defval: true, inline: "1", group: G_FVG },
  { id: "fvgColorBull", type: "color", title: "", defval: "#388E3C", inline: "1", group: G_FVG },
  { id: "fvgColorBear", type: "color", title: "", defval: "#1848CC", inline: "1", group: G_FVG },
  { id: "ifvgShow", type: "bool", title: "iFVG\u2007\u2007\u2007\u2007", defval: true, inline: "i1", group: G_FVG },
  { id: "ifvgColorBull", type: "color", title: "", defval: "#9C27B0", inline: "i1", group: G_FVG },
  { id: "ifvgColorBear", type: "color", title: "", defval: "#FF9800", inline: "i1", group: G_FVG },
  { id: "fvgType", type: "string", title: "", defval: "Always Display", options: OPTIONS_4, inline: "1", group: G_FVG },
  { id: "fvgMitigatedShow", type: "bool", title: "Mitigation", defval: true, inline: "2", group: G_FVG },
  { id: "fvgMitigatedColorBull", type: "color", title: "", defval: "rgba(120, 123, 134, 0.05)", inline: "2", group: G_FVG },
  { id: "fvgMitigatedColorBear", type: "color", title: "", defval: "rgba(120, 123, 134, 0.05)", inline: "2", group: G_FVG },
  { id: "fvgMitigatedType", type: "string", title: "", defval: "Wick filled", options: OPTIONS_5, inline: "2", group: G_FVG },
  { id: "fvgOpenShow", type: "bool", title: "Open\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "open", group: G_FVG },
  { id: "fvgOpenStyle", type: "string", title: "", defval: "\xB7\xB7\xB7\xB7", options: OPTIONS_3, inline: "open", group: G_FVG },
  { id: "fvgOpenSize", type: "int", title: "", defval: 1, min: 1, max: 4, inline: "open", group: G_FVG },
  // Pine options = [1, 2, 3, 4]
  { id: "fvgCloseShow", type: "bool", title: "Close\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "close", group: G_FVG },
  { id: "fvgCloseStyle", type: "string", title: "", defval: "\xB7\xB7\xB7\xB7", options: OPTIONS_3, inline: "close", group: G_FVG },
  { id: "fvgCloseSize", type: "int", title: "", defval: 1, min: 1, max: 4, inline: "close", group: G_FVG },
  // Pine options = [1, 2, 3, 4]
  { id: "fvgCeShow", type: "bool", title: "C.E.\u2007\u2007\u2007\u2007", defval: true, inline: "3", group: G_FVG },
  { id: "fvgCeBullColor", type: "color", title: "", defval: "rgba(54, 58, 69, 0.4)", inline: "3", group: G_FVG },
  { id: "fvgCeBearColor", type: "color", title: "", defval: "rgba(54, 58, 69, 0.4)", inline: "3", group: G_FVG },
  { id: "fvgCeStyle", type: "string", title: "", defval: "\xB7\xB7\xB7\xB7", options: OPTIONS_3, inline: "3", group: G_FVG },
  { id: "fvgCeSize", type: "int", title: "", defval: 1, min: 1, max: 4, inline: "3", group: G_FVG },
  // Pine options = [1, 2, 3, 4]
  { id: "fvgLinkShow", type: "bool", title: "Link\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "4", group: G_FVG },
  { id: "fvgLinkStyle", type: "string", title: "\u2007", defval: "\u23AF\u23AF\u23AF", options: OPTIONS_3, inline: "4", group: G_FVG },
  { id: "fvgLinkSize", type: "int", title: "", defval: 2, min: 1, max: 4, inline: "4", group: G_FVG },
  // Pine options = [1, 2, 3, 4]
  { id: "fvgFill", type: "bool", title: "Background Transparency", defval: true, inline: "fill", group: G_FVG },
  { id: "fvgFillPercent", type: "int", title: "", defval: 95, min: 50, max: 98, inline: "fill", group: G_FVG },
  // Pine options = [98, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50]
  { id: "fvgMergeVi", type: "bool", title: "Extend FVGs when overlapping with V.I.", defval: false, group: G_FVG },
  { id: "fvgMaxCount", type: "int", title: "Max number of FVGs", defval: 20, group: G_FVG },
  { id: "ifvgMaxCount", type: "int", title: "Max number of iFVGs", defval: 20, group: G_FVG },
  { id: "viShow", type: "bool", title: "Volume Imbalance", defval: true, inline: "1", group: G_VI },
  { id: "viColorBull", type: "color", title: "", defval: "#F23645", inline: "1", group: G_VI },
  { id: "viColorBear", type: "color", title: "", defval: "#F23645", inline: "1", group: G_VI },
  { id: "viMitigatedShow", type: "bool", title: "Mitigated\u2007\u2007\u2007\u2007\u2007\u2007\u2007", defval: true, inline: "2", group: G_VI },
  { id: "viMitigatedColorBull", type: "color", title: "", defval: "rgba(242, 54, 69, 0.05)", inline: "2", group: G_VI },
  { id: "viMitigatedColorBear", type: "color", title: "", defval: "rgba(242, 54, 69, 0.05)", inline: "2", group: G_VI },
  { id: "viFill", type: "bool", title: "Background Transparency", defval: true, inline: "fill", group: G_VI },
  { id: "viFillPercent", type: "int", title: "", defval: 70, min: 50, max: 98, inline: "fill", group: G_VI },
  // Pine options = [98, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50]
  { id: "viMaxCount", type: "int", title: "Max number of Imbalances", defval: 20, min: 1, max: 100, group: G_VI },
  { id: "gapShow", type: "bool", title: "Open Gaps", defval: true, inline: "1", group: G_GAP },
  { id: "gapColorBull", type: "color", title: "", defval: "#ffcc80", inline: "1", group: G_GAP },
  { id: "gapColorBear", type: "color", title: "", defval: "#ffcc80", inline: "1", group: G_GAP },
  { id: "gapFill", type: "bool", title: "Background Transparency", defval: true, inline: "fill", group: G_GAP },
  { id: "gapFillPercent", type: "int", title: "", defval: 70, min: 50, max: 98, inline: "fill", group: G_GAP },
  // Pine options = [98, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50]
  { id: "gapMaxCount", type: "int", title: "Max number of Gaps", defval: 5, group: G_GAP }
];
var plotConfig = [];
var metadata = {
  title: "ICT Institutional Order Flow (fadi)",
  shortTitle: "ICT Institutional Order Flow (fadi)",
  overlay: true
};
var MAX_OBJECTS = 500;
var MAX_BUFFER = 1e3;
var WINDOW = 1e3;
var TRANSPARENT = "#ffffff00";
var gt = (a, b) => a - b > 1e-10;
var lt = (a, b) => b - a > 1e-10;
var ge = (a, b) => a - b >= -1e-10;
var le = (a, b) => b - a >= -1e-10;
var eq = (a, b) => Math.abs(a - b) <= 1e-10;
function lineStyle(style) {
  return style === "----" ? "dashed" : style === "\xB7\xB7\xB7\xB7" ? "dotted" : "solid";
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const lastConfirmed = lastBarConfirmedOf(chart);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const body = bars.map((b) => Math.abs(b.open - b.close));
  const std = A(ta.stdev(Series.fromArray(bars, body), cfg.displacementLength));
  const atr = A(ta.atr(bars, 14));
  const tolerance = cfg.eqTolerance / 10;
  const barColors = [];
  if (cfg.displacementShow) {
    for (let i = 0; i < n; i++) {
      if (i === n - 1 && !lastConfirmed)
        continue;
      const bar = bars[i];
      if (cfg.displacementFvg) {
        if (i < 2)
          continue;
        const p1 = bars[i - 1];
        const p2 = bars[i - 2];
        const fvg = gt(p1.close, p1.open) ? lt(p2.high, bar.low) : gt(p2.low, bar.high);
        if (gt(body[i - 1], std[i - 1] * cfg.displacementFactor) && fvg) {
          barColors.push({
            time: p1.time,
            color: lt(p1.open, p1.close) ? cfg.displacementBull : cfg.displacementBear,
            id: "barcolor0"
          });
        }
      } else if (gt(body[i], std[i])) {
        barColors.push({
          time: bar.time,
          color: lt(bar.open, bar.close) ? cfg.displacementBull : cfg.displacementBear,
          id: "barcolor1"
        });
      }
    }
  }
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS, box: MAX_OBJECTS });
  const newLine = (time1, price1, time2, price2, style, lineColor, width) => line.new(time1, price1, time2, price2, "bar_time", "none", lineColor, style, width);
  const deleteLine = (l) => {
    if (l)
      line.delete(l);
  };
  const deleteBox = (b) => {
    if (b)
      pineBox.delete(b);
  };
  const tester = varDrawing(line.new(NaN, NaN, NaN, NaN, "bar_index", "none", TRANSPARENT));
  const fvgSettings = {
    show: cfg.fvgShow,
    colorBull: cfg.fvgColorBull,
    colorBear: cfg.fvgColorBear,
    mitigatedShow: cfg.fvgMitigatedShow,
    mitigatedType: cfg.fvgMitigatedType,
    mitigatedColorBull: cfg.fvgMitigatedColorBull,
    mitigatedColorBear: cfg.fvgMitigatedColorBear,
    openShow: cfg.fvgOpenShow,
    openStyle: cfg.fvgOpenStyle,
    openSize: cfg.fvgOpenSize,
    closeShow: cfg.fvgCloseShow,
    closeStyle: cfg.fvgCloseStyle,
    closeSize: cfg.fvgCloseSize,
    fill: cfg.fvgFill,
    fillPercent: cfg.fvgFillPercent,
    ceShow: cfg.fvgCeShow,
    ceStyle: cfg.fvgCeStyle,
    ceSize: cfg.fvgCeSize,
    ceBullColor: cfg.fvgCeBullColor,
    ceBearColor: cfg.fvgCeBearColor,
    linkShow: cfg.fvgLinkShow,
    linkStyle: cfg.fvgLinkStyle,
    linkSize: cfg.fvgLinkSize,
    maxCount: cfg.fvgMaxCount
  };
  const ifvgSettings = {
    ...fvgSettings,
    show: cfg.ifvgShow,
    colorBull: cfg.ifvgColorBull,
    colorBear: cfg.ifvgColorBear,
    ceSize: 0,
    maxCount: cfg.ifvgMaxCount
  };
  const viColorBull = String(color.new(cfg.viColorBull, 100));
  const viColorBear = String(color.new(cfg.viColorBear, 100));
  const viSettings = {
    show: cfg.viShow,
    colorBull: viColorBull,
    colorBear: viColorBear,
    mitigatedShow: cfg.viMitigatedShow,
    mitigatedType: "Body filled",
    mitigatedColorBull: cfg.viMitigatedColorBull,
    mitigatedColorBear: cfg.viMitigatedColorBear,
    openShow: false,
    openSize: 0,
    closeShow: false,
    closeSize: 0,
    fill: cfg.viFill,
    fillPercent: cfg.viFillPercent,
    ceShow: false,
    ceSize: 0,
    ceBullColor: "transparent",
    ceBearColor: "transparent",
    linkShow: false,
    linkSize: 0,
    maxCount: cfg.viMaxCount
  };
  const gapSettings = {
    show: cfg.gapShow,
    colorBull: String(color.new(cfg.gapColorBull, 100)),
    colorBear: String(color.new(cfg.gapColorBear, 100)),
    mitigatedShow: false,
    mitigatedType: "Body filled",
    mitigatedColorBull: viColorBull,
    mitigatedColorBear: viColorBear,
    openShow: true,
    openSize: 0,
    closeShow: true,
    closeSize: 0,
    fill: cfg.gapFill,
    fillPercent: cfg.gapFillPercent,
    ceShow: false,
    ceSize: 0,
    ceBullColor: "transparent",
    ceBearColor: "transparent",
    linkShow: false,
    linkSize: 0,
    maxCount: cfg.gapMaxCount
  };
  const fvgs = { type: "FVG", imbalance: [], settings: fvgSettings };
  const ifvgs = { type: "iFVG", imbalance: [], settings: ifvgSettings };
  const vis = { type: "VI", imbalance: [], settings: viSettings };
  const gaps = { type: "GAP", imbalance: [], settings: gapSettings };
  const fvgLevel = cfg.fvgType === "Same As Displacement" ? cfg.displacementFactor : cfg.fvgType === "Level 1" ? 1 : cfg.fvgType === "Level 2" ? 2 : cfg.fvgType === "Level 3" ? 3 : cfg.fvgType === "Level 4" ? 4 : NaN;
  const stAll = [];
  const sth = [];
  const ith = [];
  const lth = [];
  const stl = [];
  const itl = [];
  const ltl = [];
  const eqs = [];
  const eqClaimed = [];
  const clear = (imb) => {
    if (!imb.box)
      return;
    deleteLine(imb.box.open);
    deleteLine(imb.box.close);
    deleteLine(imb.box.ce);
    deleteLine(imb.box.link);
    if (imb.box.fill)
      linefill.delete(imb.box.fill);
    imb.box = void 0;
  };
  const addImbalance = (is, o, c, oTime, cTime) => {
    const imb = {
      openTime: oTime,
      closeTime: cTime,
      open: o,
      middle: (o + c) / 2,
      close: c,
      mitigated: false,
      mitigatedTime: NaN,
      invertable: false,
      inverted: false,
      isBullish: lt(o, c)
    };
    if (is.imbalance.length > 0)
      imb.invertable = imb.isBullish !== is.imbalance[0].isBullish;
    is.imbalance.unshift(imb);
    if (is.imbalance.length > is.settings.maxCount) {
      const old = is.imbalance.pop();
      if (old)
        clear(old);
    }
  };
  const first = Math.max(0, n - WINDOW);
  for (let i = first; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const bar = bars[i];
    const { open, high, low, close, time } = bar;
    const isLast = i === n - 1;
    const confirmed = !isLast || lastConfirmed;
    const p1 = i >= 1 ? bars[i - 1] : void 0;
    const p2 = i >= 2 ? bars[i - 2] : void 0;
    const open1 = p1 ? p1.open : NaN;
    const high1 = p1 ? p1.high : NaN;
    const low1 = p1 ? p1.low : NaN;
    const close1 = p1 ? p1.close : NaN;
    const time1 = p1 ? p1.time : NaN;
    const open2 = p2 ? p2.open : NaN;
    const high2 = p2 ? p2.high : NaN;
    const low2 = p2 ? p2.low : NaN;
    const close2 = p2 ? p2.close : NaN;
    const extended = time + (time - time1) * cfg.extend;
    if (confirmed) {
      const gap = gt(low, high1) || lt(high, low1);
      const fvg = lt(high, low2) || gt(low, high2);
      const prevGap = i > first ? gt(low1, high2) || lt(high1, low2) : false;
      const bodyTop = Math.max(open, close);
      const bodyBottom = Math.min(open, close);
      const bodyTop1 = Math.max(open1, close1);
      const bodyBottom1 = Math.min(open1, close1);
      const bodyTop2 = Math.max(open2, close2);
      const bodyBottom2 = Math.min(open2, close2);
      const merge = cfg.fvgMergeVi;
      if ((fvgSettings.show || ifvgSettings.show) && fvg && !gap && !prevGap) {
        let o = 0;
        let c = 0;
        if (gt(low, high2)) {
          c = gt(bodyBottom, bodyTop1) && merge ? bodyBottom : low;
          o = gt(bodyBottom1, bodyTop2) && merge ? bodyTop2 : high2;
        }
        if (lt(high, low2)) {
          c = lt(bodyTop, bodyBottom1) && merge ? bodyTop : high;
          o = gt(bodyBottom2, bodyTop1) && merge ? bodyBottom2 : low2;
        }
        if (cfg.fvgType === "Always Display" || gt(body[i - 1], std[i - 1] * fvgLevel)) {
          if (merge) {
            const bodiesApart = gt(bodyBottom1, bodyTop2) || gt(bodyBottom2, bodyTop1);
            const prevFvg = i > first && i >= 3 ? lt(high1, bars[i - 3].low) || gt(low1, bars[i - 3].high) : false;
            if (bodiesApart && prevFvg) {
              if (fvgs.imbalance.length > 0) {
                const first2 = fvgs.imbalance[0];
                first2.close = c;
                first2.closeTime = time;
                first2.middle = (first2.open + c) / 2;
              }
            } else {
              addImbalance(fvgs, o, c, time1, time);
            }
            if (viSettings.show && bodiesApart) {
              const merged = vis.imbalance.shift();
              if (merged)
                clear(merged);
            }
          } else {
            addImbalance(fvgs, o, c, time1, time);
          }
        }
      }
      if (viSettings.show && (gt(bodyBottom, bodyTop1) || lt(bodyTop, bodyBottom1)) && !gap && (!fvg && merge || !merge)) {
        const c = gt(bodyTop, bodyBottom1) ? bodyBottom : bodyTop;
        const o = gt(bodyBottom, bodyTop1) ? bodyTop1 : bodyBottom1;
        addImbalance(vis, o, c, time1, time);
      }
      if (gap) {
        const o = lt(high, low1) ? low1 : high1;
        const c = lt(high, low1) ? high : low;
        addImbalance(gaps, o, c, time1, time);
      }
    }
    for (const is of [fvgs, ifvgs, vis, gaps]) {
      for (const imb of is.imbalance) {
        if (is.type === "FVG") {
          if (imb.isBullish && imb.invertable && !imb.inverted) {
            imb.inverted = lt(close, imb.open);
            if (imb.inverted)
              addImbalance(ifvgs, imb.close, imb.open, imb.openTime, imb.closeTime);
          }
          if (!imb.isBullish && imb.invertable && !imb.inverted) {
            imb.inverted = gt(close, imb.open);
            if (imb.inverted)
              addImbalance(ifvgs, imb.close, imb.open, imb.openTime, imb.closeTime);
          }
        }
        if (!imb.mitigated) {
          switch (is.settings.mitigatedType) {
            case "None":
              imb.mitigated = false;
              break;
            case "Wick Touched":
              imb.mitigated = imb.isBullish ? lt(low, imb.close) : gt(high, imb.close);
              break;
            case "Wick filled":
              imb.mitigated = imb.isBullish ? le(low, imb.open) : ge(high, imb.open);
              break;
            case "Body filled":
              imb.mitigated = imb.isBullish ? le(Math.min(open, close), imb.open) : ge(Math.max(open, close), imb.open);
              break;
            case "Wick filled half":
              imb.mitigated = imb.isBullish ? le(low, imb.middle) : ge(high, imb.middle);
              break;
            case "Body filled half":
              imb.mitigated = imb.isBullish ? le(Math.min(open, close), imb.middle) : ge(Math.max(open, close), imb.middle);
              break;
            default:
              break;
          }
          if (imb.mitigated)
            imb.mitigatedTime = time;
        }
      }
    }
    if (isLast) {
      for (const is of [fvgs, ifvgs, vis, gaps]) {
        const s = is.settings;
        if (!s.show)
          continue;
        for (const imb of is.imbalance) {
          const buffer = imb.mitigated ? imb.mitigatedTime : extended;
          const c = imb.mitigated ? imb.isBullish ? s.mitigatedColorBull : s.mitigatedColorBear : imb.isBullish ? s.colorBull : s.colorBear;
          const cce = imb.isBullish ? s.ceBullColor : s.ceBearColor;
          const box = {
            open: newLine(imb.openTime, imb.open, buffer, imb.open, lineStyle(s.openStyle), s.openShow ? c : TRANSPARENT, s.openSize),
            close: newLine(imb.openTime, imb.close, buffer, imb.close, lineStyle(s.closeStyle), s.closeShow ? c : TRANSPARENT, s.closeSize)
          };
          imb.box = box;
          if (s.linkShow)
            box.link = newLine(buffer, imb.open, buffer, imb.close, lineStyle(s.linkStyle), c, s.linkSize);
          if (s.fill)
            box.fill = linefill.new(box.open, box.close, String(color.new(c, s.fillPercent)));
          if (s.ceShow)
            box.ce = newLine(imb.openTime, imb.middle, buffer, imb.middle, lineStyle(s.ceStyle), cce, s.ceSize);
          if (imb.mitigated && !s.mitigatedShow)
            clear(imb);
        }
      }
    }
    if (confirmed) {
      const spacing = array.median(atr.slice(Math.max(0, i - 13), i + 1)) * tolerance;
      const highAt = (k2) => i - k2 >= 0 ? bars[i - k2].high : NaN;
      const lowAt = (k2) => i - k2 >= 0 ? bars[i - k2].low : NaN;
      const testEQ = (a, b) => {
        let valid = true;
        const t = tester.value;
        line.set_xy1(t, a.index, a.price);
        line.set_xy2(t, b.index, b.price);
        const from = a.index + 1;
        const to = b.index - 1;
        const step = from <= to ? 1 : -1;
        for (let x = from; step > 0 ? x <= to : x >= to; x += step) {
          const p = line.get_price(t, x);
          const j = i - x;
          if (a.isHigh ? gt(highAt(j), p) : lt(lowAt(j), p))
            valid = false;
        }
        return valid;
      };
      const addEQ = (a, b) => {
        if (!cfg.eqShow)
          return;
        const level = {
          price: NaN,
          start: a.price,
          end: b.price,
          startTime: a.time,
          endTime: b.time,
          startIndex: a.index,
          endIndex: b.index,
          isHigh: a.isHigh,
          isLow: a.isLow,
          isClaimed: false
        };
        level.price = level.isHigh ? gt(level.start, level.end) ? level.start : level.end : lt(level.start, level.end) ? level.start : level.end;
        level.lineEq = newLine(
          level.startTime,
          level.price,
          time,
          level.price,
          lineStyle(cfg.eqStyle),
          level.isHigh ? cfg.eqColorBull : cfg.eqColorBear,
          cfg.eqSize
        );
        if (cfg.eqLinkShow) {
          level.lineLink = newLine(
            level.startTime,
            level.start,
            level.endTime,
            level.end,
            lineStyle(cfg.eqLinkStyle),
            cfg.eqLinkColor,
            cfg.eqLinkSize
          );
        }
        if (cfg.eqShade) {
          level.boxLink = pineBox.new(
            level.startTime,
            level.start,
            level.endTime,
            level.end,
            TRANSPARENT,
            void 0,
            void 0,
            void 0,
            "bar_time",
            level.isHigh ? cfg.eqShadeBull : cfg.eqShadeBear
          );
        }
        eqs.unshift(level);
        if (eqs.length > cfg.eqMax + cfg.eqMaxClaimed) {
          const old = eqs.pop();
          if (old) {
            deleteLine(old.lineEq);
            deleteLine(old.lineLink);
            deleteBox(old.boxLink);
          }
        }
      };
      const processEQ = (a, b) => {
        let matched = false;
        for (const level of eqs) {
          if (level.startIndex === a.index && !level.isClaimed) {
            if (le(level.end, b.price) && level.isHigh || ge(level.end, b.price) && level.isLow) {
              if (testEQ(a, b)) {
                level.end = b.price;
                level.endTime = b.time;
                level.endIndex = b.index;
                if (level.lineLink)
                  line.set_xy2(level.lineLink, level.endTime, level.end);
                if (level.boxLink)
                  pineBox.set_rightbottom(level.boxLink, level.endTime, level.end);
              }
            }
            matched = true;
            break;
          }
          if ((level.endIndex === b.index || level.endIndex === a.index) && (level.isLow === a.isLow || level.isLow === b.isLow)) {
            matched = true;
            break;
          }
        }
        if (!matched && testEQ(a, b))
          addEQ(a, b);
      };
      const addPivot = (price, pivotTime, index, isHigh) => {
        const pivot = {
          index,
          time: pivotTime,
          price,
          timeLast: 0,
          claimed: false,
          isHigh: false,
          isLow: false,
          isSHigherHigh: false,
          isSLowerLow: false,
          isIHigherHigh: false,
          isILowerLow: false,
          isLHigherHigh: false,
          isLLowerLow: false,
          isST: true,
          isIT: false,
          isLT: false
        };
        stAll.unshift(pivot);
        if (isHigh) {
          pivot.isHigh = true;
          if (sth.length > 0 && le(sth[0].price, price))
            pivot.isSHigherHigh = true;
          sth.unshift(pivot);
        } else {
          pivot.isLow = true;
          if (stl.length > 0 && ge(stl[0].price, price))
            pivot.isSLowerLow = true;
          stl.unshift(pivot);
        }
        if ((cfg.eqShow || cfg.eqLinkShow) && stAll.length > 2) {
          for (const p of stAll) {
            const otherBar = !Number.isNaN(p.index) && !Number.isNaN(pivot.index) && p.index !== pivot.index;
            if ((p.isHigh && pivot.isHigh || p.isLow && pivot.isLow) && otherBar) {
              if (lt(Math.abs(p.price - pivot.price), spacing))
                processEQ(p, pivot);
            }
          }
        }
        if (stAll.length > MAX_BUFFER)
          stAll.pop();
      };
      let k = 2;
      while (eq(highAt(k), highAt(k - 1)))
        k += 1;
      const isHighPivot = gt(high1, highAt(k)) && gt(high1, high);
      k = 2;
      while (eq(lowAt(k), lowAt(k - 1)))
        k += 1;
      const isLowPivot = lt(low1, lowAt(k)) && lt(low1, low);
      const index1 = i > first ? i - 1 : NaN;
      if (isHighPivot)
        addPivot(high1, time1, index1, true);
      if (isLowPivot)
        addPivot(low1, time1, index1, false);
      if (sth.length > 3) {
        const [h1, h2, h3] = sth;
        if (gt(h2.price, h3.price) && gt(h2.price, h1.price) && !h2.isIT) {
          h2.isIT = true;
          if (ith.length > 0 && le(ith[0].price, h2.price))
            h2.isIHigherHigh = true;
          ith.unshift(h2);
        }
      }
      if (stl.length > 2) {
        const [l1, l2, l3] = stl;
        if (lt(l2.price, l3.price) && lt(l2.price, l1.price) && !l2.isIT) {
          l2.isIT = true;
          if (itl.length > 0 && ge(itl[0].price, l2.price))
            l2.isILowerLow = true;
          itl.unshift(l2);
        }
      }
      if (ith.length > 2) {
        const [h1, h2, h3] = ith;
        if (gt(h2.price, h3.price) && gt(h2.price, h1.price) && !h2.isLT) {
          h2.isLT = true;
          if (lth.length > 0 && le(lth[0].price, h2.price))
            h2.isLHigherHigh = true;
          lth.unshift(h2);
        }
      }
      if (itl.length > 2) {
        const [l1, l2, l3] = itl;
        if (lt(l2.price, l3.price) && lt(l2.price, l1.price) && !l2.isLT) {
          l2.isLT = true;
          if (ltl.length > 0 && ge(ltl[0].price, l2.price))
            l2.isLLowerLow = true;
          ltl.unshift(l2);
        }
      }
      for (let s = stAll.length - 1; s >= 0; s--) {
        const pivot = stAll[s];
        if (!pivot.claimed && (pivot.isHigh && gt(high, pivot.price) || pivot.isLow && lt(low, pivot.price))) {
          pivot.claimed = true;
          pivot.timeLast = time;
        }
      }
      for (const level of eqs) {
        if (level.isClaimed)
          continue;
        if (level.isHigh)
          level.isClaimed = gt(high, level.price);
        if (level.isLow)
          level.isClaimed = lt(low, level.price);
        if (level.isClaimed) {
          eqClaimed.unshift(level);
          if (eqClaimed.length > cfg.eqMaxClaimed) {
            const old = eqClaimed.pop();
            if (old) {
              deleteLine(old.lineEq);
              deleteLine(old.lineLink);
              deleteBox(old.boxLink);
            }
          }
        }
        if (level.lineEq) {
          if (!level.isClaimed) {
            line.set_x2(level.lineEq, extended);
          } else {
            line.set_x2(level.lineEq, time);
            line.set_style(level.lineEq, lineStyle(cfg.eqClaimedStyle));
          }
        }
      }
    }
    if (isLast) {
      let add = 0;
      let claim = 0;
      for (const pivot of stAll) {
        if (pivot.claimed && claim < cfg.maxClaimedLines || !pivot.claimed && add < cfg.maxLines) {
          const useLt = pivot.isLT && cfg.ltLiquidityShow;
          const useIt = pivot.isIT && cfg.itLiquidityShow;
          const openColor = useLt ? cfg.ltLiquidityOpenColor : useIt ? cfg.itLiquidityOpenColor : cfg.stLiquidityOpenColor;
          const claimedColor = useLt ? cfg.ltLiquidityClaimedColor : useIt ? cfg.itLiquidityClaimedColor : cfg.stLiquidityClaimedColor;
          const size = useLt ? cfg.ltLiquiditySize : useIt ? cfg.itLiquiditySize : cfg.stLiquiditySize;
          if (cfg.stLiquidityShow || useIt || useLt) {
            newLine(
              pivot.time,
              pivot.price,
              pivot.claimed ? pivot.timeLast : extended,
              pivot.price,
              lineStyle(pivot.claimed ? cfg.liquidityClaimedStyle : cfg.liquidityOpenStyle),
              pivot.claimed ? claimedColor : openColor,
              size
            );
          }
          if (pivot.claimed)
            claim += 1;
          else
            add += 1;
        }
        if (claim === cfg.maxClaimedLines && add === cfg.maxLines)
          break;
      }
      add = 0;
      for (const pivot of stAll) {
        if (cfg.stShow || cfg.itShow && pivot.isIT || cfg.ltShow && pivot.isLT && add < cfg.maxLabels) {
          let labelColor = "transparent";
          let textSize = "normal";
          let textColor = "transparent";
          if (cfg.stShow) {
            labelColor = cfg.stLabelColor;
            textSize = cfg.stTextSize;
            textColor = pivot.isHigh ? cfg.stColorBull : cfg.stColorBear;
          }
          if (cfg.itShow && pivot.isIT) {
            labelColor = cfg.itLabelColor;
            textSize = cfg.itTextSize;
            textColor = pivot.isHigh ? cfg.itColorBull : cfg.itColorBear;
          }
          if (cfg.ltShow && pivot.isLT) {
            labelColor = cfg.ltLabelColor;
            textSize = cfg.ltTextSize;
            textColor = pivot.isHigh ? cfg.ltColorBull : cfg.ltColorBear;
          }
          label.new(
            pivot.time,
            pivot.price,
            labelText(pivot, cfg),
            "bar_time",
            "price",
            labelColor,
            pivot.isHigh ? "label_down" : "label_up",
            textColor,
            textSize
          );
          add += 1;
        }
        if (add === cfg.maxLabels)
          break;
      }
    }
  }
  setDrawingBar(null);
  const T = (x, xloc) => xloc === "bar_time" ? x : bars[x]?.time ?? NaN;
  const lineData = (l) => {
    const out = { time1: T(l.x1, l.xloc), price1: l.y1, time2: T(l.x2, l.xloc), price2: l.y2 };
    if (l === tester.value)
      return { ...out, color: String(l.color) };
    return { ...out, style: l.style, color: String(l.color), width: l.width };
  };
  const drawn = (l) => ![l.time1, l.price1, l.time2, l.price2].some((v) => Number.isNaN(v));
  const lines = line.all().map(lineData).filter(drawn);
  const boxes = pineBox.all().map((b) => ({
    time1: b.left,
    price1: b.top,
    time2: b.right,
    price2: b.bottom,
    borderColor: String(b.border_color),
    bgColor: String(b.bgcolor)
  }));
  const labels = label.all().map((l) => ({
    time: l.x,
    price: l.y,
    text: l.text ?? "",
    color: String(l.color),
    textColor: String(l.textcolor),
    style: l.style,
    size: l.size
  }));
  const linefills = linefill.all().map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: String(f.color) })).filter((f) => drawn(f.line1) && drawn(f.line2));
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    barColors,
    lines,
    boxes,
    labels,
    linefills
  };
}
function termText(option, term, isHigh, higherHigh, lowerLow, text) {
  if (option === "S/I/L Term")
    return text + term + (isHigh ? "H" : "L");
  if (option === "High/Low")
    return text + term + (isHigh ? higherHigh ? "-HH" : "-LH" : lowerLow ? "-LL" : "-HL");
  const symbols = Array.from(option);
  if (symbols.length === 1)
    return option;
  return text + (isHigh ? symbols[1] : symbols[0]);
}
function labelText(pivot, cfg) {
  let text = "";
  if (cfg.stShow && pivot.isST && (!pivot.isIT || !cfg.itShow) && (!pivot.isLT || !cfg.ltShow)) {
    text = termText(cfg.stLabel, "ST", pivot.isHigh, pivot.isSHigherHigh, pivot.isSLowerLow, text);
  }
  if (cfg.itShow && pivot.isIT && (!pivot.isLT || !cfg.ltShow)) {
    text = termText(cfg.itLabel, "IT", pivot.isHigh, pivot.isIHigherHigh, pivot.isILowerLow, text);
  }
  if (cfg.ltShow && pivot.isLT) {
    text = termText(cfg.ltLabel, "LT", pivot.isHigh, pivot.isLHigherHigh, pivot.isLLowerLow, text);
  }
  return text;
}
var IctInstitutionalOrderFlow = { calculate, metadata, defaultInputs, inputConfig, plotConfig };
export {
  IctInstitutionalOrderFlow,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

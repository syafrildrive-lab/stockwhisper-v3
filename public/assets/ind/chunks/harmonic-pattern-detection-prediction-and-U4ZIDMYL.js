// src/community/harmonic-pattern-detection-prediction-and.ts
import {
  ta,
  str,
  math,
  array,
  color,
  Series,
  barInterval,
  barTime,
  line,
  label,
  linefill,
  resetDrawings,
  setDrawingBar
} from "oakscriptjs";
var defaultInputs = {
  bullOn: true,
  bearOn: true,
  incOn: true,
  hsOn: true,
  lookbackOn: false,
  lookbackBars: 100,
  gartOn: true,
  gartT1: ".618 AD",
  gartT2: "1.272 AD",
  batOn: true,
  batT1: ".618 AD",
  batT2: "1.272 AD",
  bflyOn: true,
  bflyT1: ".618 AD",
  bflyT2: "1.272 AD",
  crabOn: true,
  crabT1: ".618 AD",
  crabT2: "1.618 AD",
  sharkOn: true,
  sharkT1: ".382 AD",
  sharkT2: "C",
  cyphOn: true,
  cyphT1: ".618 CD",
  cyphT2: "1.618 XA",
  enterAfterC: true,
  enterAtC: "Nearest confluent PRZ level",
  scoreAboveC: 90,
  enterAfterD: true,
  enterLimitPctD: 1,
  scoreAboveD: 90,
  entryWindow: 0.5,
  stopPct: 75,
  stopBasis: "% of distance to target 1, beyond entry",
  validationLength: 1,
  pctErr: 15,
  pctAsym: 250,
  weightErr: 4,
  timeLimit: 3,
  weightPrz: 2,
  weightD: 3,
  alertType: "Both",
  bullLineColor: "rgba(76, 175, 80, 0.8)",
  bearLineColor: "rgba(255, 82, 82, 0.8)",
  bullLabelColor: "rgba(76, 175, 80, 0.25)",
  bearLabelColor: "rgba(255, 82, 82, 0.25)",
  labelTextColor: "rgba(255, 255, 255, 0.8)"
};
var T1_OPTIONS = [
  ".382 AD",
  ".5 AD",
  ".618 AD",
  ".382 XA",
  ".5 XA",
  ".618 XA",
  "1.272 XA",
  "1.618 XA",
  ".382 CD",
  ".5 CD",
  ".618 CD",
  "1.272 CD",
  "1.618 CD",
  "A",
  "B",
  "C"
];
var T2_OPTIONS = [
  "None",
  ".618 AD",
  "1.272 AD",
  "1.618 AD",
  ".618 XA",
  "1.272 XA",
  "1.618 XA",
  ".618 CD",
  "1.272 CD",
  "1.618 CD",
  "A",
  "B",
  "C"
];
var G_INC = "Include";
var G_TYPES = "Types & Targets";
var G_ENTRY = "Entry/Stop";
var G_PATTERN = "Pattern";
var G_DISPLAY = "Display";
var INDENT = "\xA0".repeat(7);
var typeInputs = (key, title, inline, t1, t2) => [
  { id: `${key}On`, type: "bool", title, defval: true, inline, group: G_TYPES },
  { id: `${key}T1`, type: "string", title: "Target 1", defval: t1, options: T1_OPTIONS, inline, group: G_TYPES },
  { id: `${key}T2`, type: "string", title: "\xA0Target 2", defval: t2, options: T2_OPTIONS, inline, group: G_TYPES }
];
var inputConfig = [
  { id: "bullOn", type: "bool", title: "Bullish", defval: true, inline: "type_b", group: G_INC },
  { id: "bearOn", type: "bool", title: "Bearish", defval: true, inline: "type_b", group: G_INC },
  { id: "incOn", type: "bool", title: "Potential/Incomplete", defval: true, inline: "type_b", group: G_INC },
  {
    id: "hsOn",
    type: "bool",
    title: "Only high scoring",
    defval: true,
    inline: "type_b",
    group: G_INC,
    tooltip: "Only show patterns that meet your 'If score is above' entry requirement."
  },
  { id: "lookbackOn", type: "bool", title: "Lookback bars", defval: false, inline: "h", group: G_INC },
  { id: "lookbackBars", type: "int", title: "", defval: 100, inline: "h", group: G_INC },
  ...typeInputs("gart", "Gartley:" + "\xA0".repeat(4), "gart", ".618 AD", "1.272 AD"),
  ...typeInputs("bat", "Bat:" + "\xA0".repeat(10), "bat", ".618 AD", "1.272 AD"),
  ...typeInputs("bfly", "Butterfly:" + "\xA0".repeat(2), "bfly", ".618 AD", "1.272 AD"),
  ...typeInputs("crab", "Crab:" + "\xA0".repeat(8), "crab", ".618 AD", "1.618 AD"),
  ...typeInputs("shark", "Shark:" + "\xA0".repeat(7), "shark", ".382 AD", "C"),
  ...typeInputs("cyph", "Cypher:" + "\xA0".repeat(5), "cyph", ".618 CD", "1.618 XA"),
  { id: "enterAfterC", type: "bool", title: "Enter after Point C", defval: true, group: G_ENTRY },
  {
    id: "enterAtC",
    type: "string",
    title: INDENT + "Enter at",
    defval: "Nearest confluent PRZ level",
    group: G_ENTRY,
    options: [
      "Nearest confluent PRZ level",
      "Farthest confluent PRZ level",
      "Between the two confluent PRZ levels",
      "Nearest PRZ level",
      "Farthest PRZ level"
    ]
  },
  {
    id: "scoreAboveC",
    type: "float",
    title: INDENT + "If score is above",
    defval: 90,
    group: G_ENTRY,
    tooltip: "A trade will only be entered if the pattern's score is above the specified value. Note that when entering a trade after Point C, we have an incomplete score because we can't yet measure Point D's confluence with the PRZ. Therefore the final pattern score may differ from the incomplete score at the time of entry. Set this to 0 if you wish to enter a trade on every pattern."
  },
  { id: "enterAfterD", type: "bool", title: "Enter after Point D", defval: true, group: G_ENTRY },
  {
    id: "enterLimitPctD",
    type: "float",
    title: INDENT + "Enter at limit % away from D",
    defval: 1,
    min: 0,
    step: 0.1,
    group: G_ENTRY,
    tooltip: "Enter the trade after a valid point D has been confirmed, up to the limit of this % away from Point D. E.g. for a bullish pattern (long entry), if this value is set to 5%, an entry will be placed at the best possible price up to 5% above point D. If 'Entry after Point C' is also set, the entry will be at whichever level is reached first. \n\nIf the entry level is not reached, the pattern will not be included in the Success Rate and Return % statistics."
  },
  {
    id: "scoreAboveD",
    type: "float",
    title: INDENT + "If score is above",
    defval: 90,
    group: G_ENTRY,
    tooltip: "A trade will only be entered if the pattern's score is above the specified value. Set this to 0 if you wish to enter a trade on every pattern."
  },
  {
    id: "entryWindow",
    type: "float",
    title: INDENT + "Entry window (time limit)",
    defval: 0.5,
    group: G_ENTRY,
    tooltip: "Time limit for order entry, specified in pattern lengths (e.g. '0.5' means half the total pattern length). If the time limit expires before the order is filled, it will be cancelled and no trade will be entered for the pattern."
  },
  { id: "stopPct", type: "float", title: "Stop", defval: 75, min: 0, step: 1, inline: "stop", group: G_ENTRY },
  {
    id: "stopBasis",
    type: "string",
    title: "",
    defval: "% of distance to target 1, beyond entry",
    inline: "stop",
    group: G_ENTRY,
    options: ["% beyond X or D", "% beyond Farthest PRZ level", "% beyond Point D", "% beyond entry", "% of distance to target 1, beyond entry"],
    tooltip: "Set stop-loss % beyond the specified level. If price reaches this level before the first target is hit, or before the target timeout period expires, the pattern will be considered a failure.\n\n'% beyond X or D' = percentage below Point X or Point D, whichever is farther from entry\n\n'% of distance to target 1' = a percentage of the distance from the entry level to target 1. \n\n'% beyond entry' = percentage above/below the entry level. \n\n'% beyond Point D' = percentage above/below Point D. \n\n'beyond Farthest PRZ level' = percentage above/below the Farthest PRZ level"
  },
  {
    id: "validationLength",
    type: "int",
    title: "Pattern validation length (# trailing bars)",
    defval: 1,
    min: 1,
    group: G_PATTERN,
    tooltip: "The number of bars after pivot point D (or point C for incomplete patterns) before a pattern is considered valid. This affects how soon patterns will be drawn and entries can be placed."
  },
  { id: "pctErr", type: "float", title: "Allowed fib ratio error %", defval: 15, min: 0, max: 50, step: 1, inline: "err", group: G_PATTERN },
  {
    id: "pctAsym",
    type: "float",
    title: "Allowed leg length asymmetry %",
    defval: 250,
    min: 0,
    max: 1e3,
    step: 1,
    inline: "asym",
    group: G_PATTERN,
    tooltip: "A leg is considered valid if its length (\u0394X/number of bars) is within this % of the average length of the other legs in the pattern."
  },
  {
    id: "weightErr",
    type: "float",
    title: "Weight",
    defval: 4,
    min: 0,
    step: 0.1,
    inline: "err",
    group: G_PATTERN,
    tooltip: "A leg is considered valid if its retracement (\u0394Y) ratio is within this % of the defined harmonic ratio. Weight determines the weight of retracement % error in the total score calculation for a pattern."
  },
  {
    id: "timeLimit",
    type: "float",
    title: "Pattern time limit",
    defval: 3,
    min: 0.1,
    step: 0.1,
    group: G_PATTERN,
    tooltip: "Time limit for a completed pattern to reach the projected targets. Value is specified in terms of total pattern length (point X to point D), i.e. a value of 1 will allow one pattern length to elapse before the pattern times out and can no longer be considered successful. Patterns that time out will not count towards the success rates in the results table."
  },
  {
    id: "weightPrz",
    type: "float",
    title: "Weight of PRZ level confluence",
    defval: 2,
    min: 0,
    step: 0.1,
    group: G_PATTERN,
    tooltip: "Weight applied to Potential Reversal Zone fib level confluence in the total score calculation for a pattern. The closer together the two closest PRZ fib levels are, the higher the score."
  },
  {
    id: "weightD",
    type: "float",
    title: "Weight of point D / PRZ level confluence",
    defval: 3,
    min: 0,
    step: 0.1,
    group: G_PATTERN,
    tooltip: "Weight applied to the confluence of point D with the Potential Reversal Zone levels in the total score calculation for a pattern. The closer point D is to either of the two confluent PRZ fib levels, the higher the score. "
  },
  {
    id: "alertType",
    type: "string",
    title: "Alert for",
    defval: "Both",
    options: ["Potential patterns", "Complete patterns", "Both"],
    inline: "alert",
    group: "Alerts"
  },
  { id: "bullLineColor", type: "color", title: "Bullish lines", defval: "rgba(76, 175, 80, 0.8)", group: G_DISPLAY },
  { id: "bearLineColor", type: "color", title: "Bearish lines", defval: "rgba(255, 82, 82, 0.8)", group: G_DISPLAY },
  { id: "bullLabelColor", type: "color", title: "Bullish labels", defval: "rgba(76, 175, 80, 0.25)", group: G_DISPLAY },
  { id: "bearLabelColor", type: "color", title: "Bearish labels", defval: "rgba(255, 82, 82, 0.25)", group: G_DISPLAY },
  { id: "labelTextColor", type: "color", title: "Label text", defval: "rgba(255, 255, 255, 0.8)", group: G_DISPLAY }
];
var plotConfig = [];
var metadata = {
  title: "Harmonic Pattern Detection, Prediction, and Backtesting System",
  shortTitle: "Harmonics",
  overlay: true
};
var MAX_OBJECTS = 500;
var GREEN = "#4CAF50";
var RED = "#FF5252";
var WHITE = "#FFFFFF";
var GRAY = "#787B86";
var BLUE = "#2962FF";
var BLACK = "#363A45";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var na = (v) => Number.isNaN(v);
function* range(a, b) {
  if (a <= b)
    for (let i = a; i <= b; i++)
      yield i;
  else
    for (let i = a; i >= b; i--)
      yield i;
}
var F382 = math.round(0.3819660112501052, 16);
var F618 = math.round(0.6180339887498948, 16);
var F786 = math.round(0.7861513777574233, 16);
var F886 = math.round(0.8866517793121622, 16);
var F1272 = math.round(1.272019649514069, 16);
var F1414 = math.round(1.414213562373095, 16);
var F1618 = math.round(1.618033988749895, 16);
var F2618 = math.round(2.618033988749895, 16);
var FIB_FROM_STRING = {
  ".382": F382,
  ".5": 0.5,
  ".618": F618,
  ".786": F786,
  ".886": F886,
  "1.272": F1272,
  "1.414": F1414,
  "1.618": F1618,
  "2.618": F2618
};
var within = (rat, f, pErr) => le(rat, f * (1 + pErr / 100)) && ge(rat, f * (1 - pErr / 100));
function testAb(ab, xa, pErr, types) {
  const t = [false, false, false, false, false, false];
  const rat = ab / xa;
  if (types[0])
    t[0] = within(rat, F618, pErr);
  if (types[1])
    t[1] = within(rat, F382, pErr) || within(rat, 0.5, pErr);
  if (types[2])
    t[2] = within(rat, F786, pErr);
  if (types[3])
    t[3] = within(rat, F382, pErr) || within(rat, F618, pErr);
  if (types[4])
    t[4] = lt(rat, 1);
  if (types[5])
    t[5] = within(rat, F382, pErr) || within(rat, F618, pErr);
  return t;
}
function testBc(bc, ab, pErr, types) {
  const t = [false, false, false, false, false, false];
  const rat = bc / ab;
  const pass = within(rat, F886, pErr) || within(rat, F382, pErr);
  if (types[0])
    t[0] = pass;
  if (types[1])
    t[1] = pass;
  if (types[2])
    t[2] = pass;
  if (types[3])
    t[3] = pass;
  if (types[4])
    t[4] = within(rat, 1.13, pErr) || within(rat, F1618, pErr);
  if (types[5])
    t[5] = within(rat, F1272, pErr) || within(rat, F1414, pErr);
  return t;
}
function testCd(cd, bc, xa, xc, ad, pErr, types) {
  const t = [false, false, false, false, false, false];
  const rat = cd / bc;
  const rat2 = ad / xa;
  const rat3 = cd / xc;
  if (types[0])
    t[0] = (within(rat, F1272, pErr) || within(rat, F1618, pErr)) && within(rat2, F786, pErr);
  if (types[1])
    t[1] = (within(rat, F1618, pErr) || within(rat, F2618, pErr)) && within(rat2, F886, pErr);
  if (types[2])
    t[2] = (within(rat, F1618, pErr) || within(rat, F2618, pErr)) && (within(rat2, F1272, pErr) || within(rat2, F1618, pErr));
  if (types[3])
    t[3] = (within(rat, 2.24, pErr) || within(rat, 3.618, pErr)) && within(rat2, F1618, pErr);
  if (types[4])
    t[4] = (within(rat, F1618, pErr) || within(rat, 2.24, pErr)) && (within(rat2, F886, pErr) || within(rat2, 1.13, pErr));
  if (types[5])
    t[5] = within(rat3, F786, pErr);
  return t;
}
function testSym(xax, abx, bcx, cdx, pAsym) {
  const up = 1 + pAsym / 100;
  const down = 1 - pAsym / 100;
  if (!na(cdx) && (gt(cdx, (xax + abx + bcx) / 3 * up) || lt(cdx, (xax + abx + bcx) / 3 * down)))
    return false;
  if (gt(bcx, (xax + abx + cdx) / 3 * up) || lt(bcx, (xax + abx + cdx) / 3 * down))
    return false;
  if (gt(abx, (xax + bcx + cdx) / 3 * up) || lt(abx, (xax + bcx + cdx) / 3 * down))
    return false;
  if (gt(xax, (abx + bcx + cdx) / 3 * up) || lt(xax, (abx + bcx + cdx) / 3 * down))
    return false;
  return true;
}
function validateIncomplete(xX, xY, aX, aY, bX, bY, cX, cY, pErr, pAsym, types) {
  const xa = Math.abs(xY - aY);
  const ab = Math.abs(aY - bY);
  const bc = Math.abs(bY - cY);
  if (!testSym(Math.abs(xX - aX), Math.abs(aX - bX), Math.abs(bX - cX), NaN, pAsym))
    return null;
  const t = testBc(bc, ab, pErr, testAb(ab, xa, pErr, types));
  return t.some((v) => v) ? t : null;
}
function harmonicPrz(type, xY, aY, bY, cY) {
  let bcU = NaN;
  let bcL = NaN;
  let xaU = NaN;
  let xaL = NaN;
  const bc = cY - bY;
  const xa = aY - xY;
  const xc = cY - xY;
  if (type === 1) {
    bcU = cY - F1272 * bc;
    bcL = cY - F1618 * bc;
    xaU = aY - F786 * xa;
  } else if (type === 2) {
    bcU = cY - F1618 * bc;
    bcL = cY - F2618 * bc;
    xaU = aY - F886 * xa;
  } else if (type === 3) {
    bcU = cY - F1618 * bc;
    bcL = cY - F2618 * bc;
    xaU = aY - F1272 * xa;
    xaL = aY - F1618 * xa;
  } else if (type === 4) {
    bcU = cY - 2.24 * bc;
    bcL = cY - 3.618 * bc;
    xaU = aY - F1618 * xa;
  } else if (type === 5) {
    bcU = cY - F1618 * bc;
    bcL = cY - 2.24 * bc;
    xaU = aY - F886 * xa;
    xaL = aY - 1.13 * xa;
  } else if (type === 6) {
    xaU = cY - F786 * xc;
  }
  return [bcU, bcL, xaU, xaL];
}
function przClosest(l1, l2, l3, l4) {
  const a = [l1, l2, l3, l4].filter((v) => !na(v));
  let lL = NaN;
  let lH = NaN;
  if (a.length === 1) {
    lL = a[0];
    lH = a[0];
  } else if (a.length === 2) {
    lL = array.min(a);
    lH = array.max(a);
  } else if (a.length > 2) {
    array.sort(a);
    lL = a[0];
    lH = a[1];
    let ld = lH - lL;
    if (lt(a[2] - a[1], ld)) {
      ld = a[2] - a[1];
      lL = a[1];
      lH = a[2];
    }
    if (a.length === 4) {
      if (lt(a[3] - a[2], ld)) {
        lL = a[2];
        lH = a[3];
      }
    }
  }
  return [lL, lH];
}
function przRange(l1, l2, l3, l4) {
  const a = [l1, l2, l3, l4];
  return [array.max(a), array.min(a)];
}
function rAndE(type, l, l1, l2) {
  const r = Math.abs(l1) / Math.abs(l2);
  const err = (f) => Math.abs(1 - r / f);
  const min = (a, b) => na(a) || na(b) ? NaN : Math.min(a, b);
  let e = NaN;
  if (l === "xab") {
    if (type === 1)
      e = err(F618);
    else if (type === 2)
      e = min(err(F382), err(0.5));
    else if (type === 3)
      e = err(F786);
    else if (type === 4)
      e = min(err(F382), err(F618));
    else if (type === 6)
      e = min(err(F382), err(F618));
  } else if (l === "abc") {
    if (type === 5)
      e = min(err(1.13), err(F1618));
    else if (type === 6)
      e = min(err(F1272), err(F1414));
    else
      e = min(err(F382), err(F886));
  } else if (l === "bcd") {
    if (type === 1)
      e = min(err(F1272), err(F1618));
    else if (type === 2)
      e = min(err(F1618), err(F2618));
    else if (type === 3)
      e = min(err(F1618), err(F2618));
    else if (type === 4)
      e = min(err(2.24), err(3.618));
    else if (type === 5)
      e = min(err(F1618), err(2.24));
  } else {
    if (type === 1)
      e = err(F786);
    else if (type === 2)
      e = err(F886);
    else if (type === 3)
      e = min(err(F1272), err(F1618));
    else if (type === 4)
      e = err(F1618);
    else if (type === 5)
      e = min(err(F886), err(1.13));
    else if (type === 6)
      e = err(F786);
  }
  return [r, e];
}
function harmonicScore(tp, xY, aY, bY, cY, dY, wE, wP, wD) {
  const [, xbre] = rAndE(tp, "xab", aY - bY, aY - xY);
  const [, acre] = rAndE(tp, "abc", cY - bY, aY - bY);
  const [, bdre] = rAndE(tp, "bcd", cY - dY, cY - bY);
  const [, xdre] = rAndE(tp, "xad", tp === 6 ? cY - dY : aY - dY, tp === 6 ? cY - xY : aY - xY);
  const [bcN, bcF, xaN, xaF] = harmonicPrz(tp, xY, aY, bY, cY);
  const h = Math.abs(aY - xY);
  const [cpl1, cpl2] = przClosest(bcN, bcF, xaN, xaF);
  const przscore = 1 - (cpl2 - cpl1) / h;
  const eavg = array.avg([xbre, acre, bdre, xdre].filter((v) => !na(v)));
  const dCpl = gt(Math.abs(cpl1 - dY), Math.abs(cpl2 - dY)) ? Math.abs(cpl2 - dY) : Math.abs(cpl1 - dY);
  const eD = dCpl / h;
  const wA = 0;
  let s;
  if (!na(eD)) {
    s = tp === 6 ? (0 * wA + (1 - eavg) * wE + (1 - eD) * wD) / (wA + wE + wD) : (0 * wA + (1 - eavg) * wE + przscore * wP + (1 - eD) * wD) / (wA + wE + wP + wD);
  } else {
    s = tp === 6 ? (0 * wA + (1 - eavg) * wE) / (wA + wE) : (0 * wA + (1 - eavg) * wE + przscore * wP) / (wA + wE + wP);
  }
  return [s, eavg, eD, przscore];
}
function resolveTarget(tgt, xY, aY, bY, cY, dY) {
  const a = tgt.split(" ");
  if (a.length === 1)
    return tgt === "A" ? aY : tgt === "B" ? bY : tgt === "C" ? cY : NaN;
  const r = FIB_FROM_STRING[a[0]] ?? NaN;
  const b = a[1] === "AD" ? aY - dY : a[1] === "XA" ? aY - xY : a[1] === "CD" ? cY - dY : NaN;
  return gt(b * r + dY, 0) ? b * r + dY : 0;
}
function harmonicStop(stop, stopPct, bull, xY, dY, upper, lower, t1, eY) {
  const e = na(eY) ? dY : eY;
  const pos = (v) => gt(v, 0) ? v : 0;
  const min = (a, b) => na(a) || na(b) ? NaN : Math.min(a, b);
  const max = (a, b) => na(a) || na(b) ? NaN : Math.max(a, b);
  if (bull) {
    if (stop === "% beyond Point D")
      return pos(dY * (1 - stopPct / 100));
    if (stop === "% beyond X or D")
      return pos(min(xY, dY) * (1 - stopPct / 100));
    if (stop === "% beyond entry")
      return pos(e * (1 - stopPct / 100));
    if (stop === "% of distance to target 1, beyond entry")
      return pos(e - stopPct / 100 * (t1 - e));
    return pos(lower * (1 - stopPct / 100));
  }
  if (stop === "% beyond Point D")
    return dY * (1 + stopPct / 100);
  if (stop === "% beyond X or D")
    return max(xY, dY) * (1 + stopPct / 100);
  if (stop === "% beyond entry")
    return e * (1 + stopPct / 100);
  if (stop === "% of distance to target 1, beyond entry")
    return e + stopPct / 100 * (e - t1);
  return upper * (1 + stopPct / 100);
}
function fibDispTxt(tp) {
  const rb = ["0.618", "0.382 | 0.5", "0.786", "0.382 | 0.618", "NA", "0.382 | 0.618"][tp - 1];
  const rc = ["0.382 | 0.886", "0.382 | 0.886", "0.382 | 0.886", "0.382 | 0.886", "1.13 | 1.618", "1.272 | 1.414"][tp - 1];
  const rd1 = ["1.272 | 1.618", "1.618 | 2.618", "1.618 | 2.618", "2.24 | 3.618", "1.618 | 2.24", "NA"][tp - 1];
  const rd2 = ["0.786", "0.886", "1.272 | 1.618", "1.618", "0.886 | 1.13", "0.786"][tp - 1];
  return [rb, rc, rd1, rd2];
}
var harmonicSymbol = (tp) => ["\u0193", "\u{1F987}", "\u{1F98B}", "\u{1F980}", "\u{1F988}", "\u0187"][tp - 1] ?? "";
function calculate(bars, inputs = {}) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const lastBarIndex = n - 1;
  const tB = Math.trunc(cfg.validationLength);
  const { pctErr, pctAsym } = cfg;
  const typeOn = [cfg.gartOn, cfg.batOn, cfg.bflyOn, cfg.crabOn, cfg.sharkOn, cfg.cyphOn];
  const includeTps = [1, 2, 3, 4, 5, 6].filter((tp) => typeOn[tp - 1]);
  const target1 = (tp) => [cfg.gartT1, cfg.batT1, cfg.bflyT1, cfg.crabT1, cfg.sharkT1, cfg.cyphT1][tp - 1] ?? cfg.gartT1;
  const target2 = (tp) => [cfg.gartT2, cfg.batT2, cfg.bflyT2, cfg.crabT2, cfg.sharkT2, cfg.cyphT2][tp - 1] ?? cfg.gartT2;
  let bi = 0;
  const H = (k) => bi - k >= 0 && k >= 0 ? bars[bi - k].high : NaN;
  const L = (k) => bi - k >= 0 && k >= 0 ? bars[bi - k].low : NaN;
  resetDrawings({ line: MAX_OBJECTS, label: MAX_OBJECTS });
  const newLine = (x1, y1, x2, y2, css, width = 1, style = "solid") => (
    // a bar index with a fraction (a division of two bar counts) is truncated
    line.new(Math.trunc(x1), y1, Math.trunc(x2), y2, "bar_index", "none", css, style, width)
  );
  const deleteLine = (l) => {
    if (l)
      line.delete(l);
  };
  const newLabel = (x, y, text, style, css, textColor, size, tooltip = "") => label.new(Math.trunc(x), y, text, "bar_index", "price", css, style, textColor, size, void 0, tooltip);
  const deleteLabel = (l) => {
    if (l)
      label.delete(l);
  };
  const newFill = (line1, line2, css) => line1 && line2 ? linefill.new(line1, line2, css) : null;
  const completed = {};
  for (const side of ["a", "b"])
    for (let tp = 1; tp <= 6; tp++)
      completed[side + tp] = [];
  const typeToArray = (bull, tp) => completed[(bull ? "a" : "b") + tp];
  let pending = [];
  let inc = [];
  const fullIpL = [];
  const fullIpLn = [];
  const fullIpLf = [];
  const fmt = (v, f) => f === void 0 ? str.tostring(v) : str.tostring(v, f);
  const pidOf = (p) => `${fmt(p.tp)}_${fmt(p.x.x)}_${fmt(p.a.x)}_${fmt(p.b.x)}_${fmt(p.c.x)}_${fmt(p.d.x)}`;
  const getName = (p) => (p.bull ? "Bullish" : "Bearish") + " " + (["Gartley", "Bat", "Butterfly", "Crab", "Shark", "Cypher"][p.tp - 1] ?? "Undefined harmonic");
  const alertCalls = [];
  const alertMsg = (p) => na(p.d.x) ? "Potential " + getName(p) + " is forming." : getName(p) + " has formed.";
  const fireAlert = (p) => alertCalls.push({ time: bars[bi].time, message: alertMsg(p), freq: "once_per_bar_close" });
  const init = (xX, xY, aX, aY, bX, bY, cX, cY, dX, dY, tp, p = null) => {
    let validType = tp > 0 && tp < 7 ? tp : NaN;
    const bull = lt(xY, aY);
    const valid = bull ? gt(aY, bY) && gt(cY, bY) && (na(dY) ? true : gt(cY, dY)) : lt(aY, bY) && lt(cY, bY) && (na(dY) ? true : lt(cY, dY));
    if (!valid)
      validType = NaN;
    if (na(validType))
      return p;
    if (p) {
      for (const l of p.pLines)
        deleteLine(l);
      deleteLabel(p.pLabel);
    }
    const invalidD = p ? p.invalidD : null;
    const [xbr, xbre] = rAndE(validType, "xab", aY - bY, aY - xY);
    const [acr, acre] = rAndE(validType, "abc", cY - bY, aY - bY);
    const [bdr, bdre] = rAndE(validType, "bcd", cY - dY, cY - bY);
    const [xdr, xdre] = rAndE(validType, "xad", aY - dY, aY - xY);
    const [s, eavg, eD, przscore] = harmonicScore(validType, xY, aY, bY, cY, dY, cfg.weightErr, cfg.weightPrz, cfg.weightD);
    const [bcN, bcF, xaN, xaF] = harmonicPrz(validType, xY, aY, bY, cY);
    const values = {
      bull,
      tp: validType,
      x: { x: xX, y: xY },
      a: { x: aX, y: aY },
      b: { x: bX, y: bY },
      c: { x: cX, y: cY },
      d: { x: dX, y: dY },
      rXb: xbr,
      reXb: xbre,
      rAc: acr,
      reAc: acre,
      rBd: invalidD ? NaN : bdr,
      reBd: invalidD ? NaN : bdre,
      rXd: invalidD ? NaN : xdr,
      reXd: invalidD ? NaN : xdre,
      score: s,
      scoreEAvg: eavg,
      scorePrz: przscore,
      scoreED: invalidD ? NaN : eD,
      przBN: bcN,
      przBF: bcF,
      przXN: xaN,
      przXF: xaF,
      pLines: []
    };
    let obj;
    if (p) {
      obj = Object.assign(p, values);
    } else {
      obj = {
        ...values,
        t1Hit: null,
        t1: NaN,
        t2Hit: null,
        t2: NaN,
        sHit: null,
        stop: NaN,
        eHit: null,
        e: { x: NaN, y: NaN },
        invalidD: null,
        pLabel: null,
        pid: ""
      };
    }
    obj.pid = pidOf(obj);
    return obj;
  };
  const erasePatternLines = (p) => {
    for (const l of p.pLines)
      deleteLine(l);
    p.pLines = [];
  };
  const erasePattern = (p) => {
    erasePatternLines(p);
    deleteLabel(p.pLabel);
  };
  const drawPatternLines = (p, clr) => {
    erasePatternLines(p);
    const [lower, higher] = przClosest(p.przBN, p.przBF, p.przXN, p.przXF);
    const iE = na(p.d.x) ? p.bull ? higher : lower : NaN;
    const lcol = String(color.new(clr, 20));
    const lfcol = String(color.new(p.bull ? GREEN : RED, 85));
    const complete = !na(p.d.x);
    const style = complete ? "solid" : "dotted";
    const avgX = Math.trunc((p.a.x - p.x.x + (p.b.x - p.a.x) + (p.c.x - p.b.x)) / 3 * 1.5);
    const l1 = newLine(p.x.x, p.x.y, p.a.x, p.a.y, lcol, 3, style);
    const l2 = newLine(p.a.x, p.a.y, p.b.x, p.b.y, lcol, 3, style);
    const l3 = newLine(p.b.x, p.b.y, p.c.x, p.c.y, lcol, 3, style);
    const l4 = complete ? newLine(p.c.x, p.c.y, p.d.x, p.d.y, lcol, 3, style) : lt(iE, 0) ? null : newLine(p.c.x, p.c.y, p.c.x + avgX, iE, lcol, 2, "arrow_right");
    const l5 = complete ? newLine(p.x.x, p.x.y, p.b.x, p.b.y, lcol, 2, style) : null;
    const l6 = complete ? newLine(p.b.x, p.b.y, p.d.x, p.d.y, lcol, 2, style) : null;
    if (complete) {
      newFill(l1, l5, lfcol);
      newFill(l3, l6, lfcol);
    }
    p.pLines = [l1, l2, l3, l4, l5, l6];
  };
  const drawLabel = (p, clr, txtClr, txt, tooltip) => {
    deleteLabel(p.pLabel);
    const lbstyle = p.bull ? "label_up" : "label_down";
    let lbl;
    if (!na(p.d.x)) {
      lbl = newLabel(p.d.x, p.d.y, txt, lbstyle, clr, txtClr, "small", tooltip);
    } else if (p.pLines.length > 0) {
      const l4 = p.pLines[3];
      lbl = l4 ? newLabel(line.get_x2(l4), line.get_y2(l4), txt, lbstyle, clr, txtClr, "small", tooltip) : newLabel(p.c.x, p.c.y, txt, lbstyle, clr, txtClr, "small", tooltip);
    } else {
      lbl = newLabel(p.c.x, p.c.y, txt, lbstyle, clr, txtClr, "small", tooltip);
    }
    p.pLabel = lbl;
  };
  const NO_BG = String(color.new(WHITE, 100));
  const eventLine = (x1, y1, x2, y2, bull) => newLine(x1, y1, x2, y2, String(color.new(bull ? GREEN : RED, 30)), 1, "dotted");
  const eHitLbl = (x, e, dX, dY, bull, lOnly = false) => {
    if (!lOnly)
      newLabel(x, e, "\u{1F6AA}", "none", NO_BG, BLACK, "small", "Entry @ " + fmt(e, "#.#####"));
    eventLine(dX, dY, x, e, bull);
  };
  const tHitLbl = (x, tgt, eX, eY, bull) => {
    newLabel(x, tgt, "\u2705", "none", NO_BG, BLACK, "tiny", "Hit target @ " + fmt(tgt, "#.#####"));
    eventLine(eX, eY, x, tgt, bull);
  };
  const sHitLbl = (x, s, eX, eY, bull) => {
    newLabel(x, s, "\u274C", "none", NO_BG, BLACK, "tiny", "Hit stop @ " + fmt(s, "#.#####"));
    eventLine(eX, eY, x, s, bull);
  };
  const tLimit = (xX, dX) => Math.trunc((dX - xX) * cfg.timeLimit);
  const incTLimit = (xX, cX) => Math.trunc((cX - xX) / 3 * (1 + pctAsym / 100));
  const eTimeout = (xX, dX) => bi - dX > Math.trunc((dX - xX) * cfg.entryWindow);
  const stillActive = (xX, dX) => bi - tLimit(xX, dX) <= dX && eTimeout(xX, dX) === false && !na(dX);
  const noEntry = (p) => !na(p.d.x) ? lt(p.score, cfg.scoreAboveD / 100) : lt(p.score, cfg.scoreAboveC / 100);
  const entry = (p) => {
    if (noEntry(p))
      return [NaN, NaN, NaN];
    const t = p.bull;
    const [bcN, bcF, xaN, xaF] = harmonicPrz(p.tp, p.x.y, p.a.y, p.b.y, p.c.y);
    const [lPrz, hPrz] = przClosest(bcN, bcF, xaN, xaF);
    const [u, l] = przRange(bcN, bcF, xaN, xaF);
    let afterD = NaN;
    let afterC = NaN;
    const dY = p.d.y;
    if (cfg.enterAfterD)
      afterD = na(dY) ? NaN : t ? dY * (1 + cfg.enterLimitPctD / 100) : dY * (1 - cfg.enterLimitPctD / 100);
    if (cfg.enterAfterC) {
      const lvl2 = cfg.enterAtC;
      afterC = lvl2 === "Nearest confluent PRZ level" ? t ? hPrz : lPrz : lvl2 === "Farthest confluent PRZ level" ? t ? lPrz : hPrz : lvl2 === "Nearest PRZ level" ? t ? u : l : lvl2 === "Farthest PRZ level" ? t ? l : u : hPrz - (hPrz - lPrz) / 2;
    }
    afterD = lt(afterD, 0) ? 0 : afterD;
    afterC = lt(afterC, 0) ? 0 : afterC;
    const lvl = !na(afterD) && !na(afterC) ? t ? Math.max(afterD, afterC) : Math.min(afterD, afterC) : !na(afterD) ? afterD : afterC;
    return [lvl, afterC, afterD];
  };
  const entryHit = (p) => {
    if (p.eHit !== null)
      return [p.eHit, p.e.x, p.e.y];
    if (!na(p.d.x) && eTimeout(p.x.x, p.d.x) || noEntry(p))
      return [false, NaN, NaN];
    const [, afterC, afterD] = entry(p);
    const { open, high, low } = bars[bi];
    const t = p.bull;
    const dX = p.d.x;
    let bar = NaN;
    let eLvl = NaN;
    let flag = false;
    if (cfg.enterAfterC && !na(afterC) && (na(dX) || bi < dX + tB)) {
      if (t && le(low, afterC)) {
        flag = true;
        bar = bi;
        eLvl = gt(open, afterC) ? afterC : open;
      } else if (!t && ge(high, afterC)) {
        flag = true;
        bar = bi;
        eLvl = lt(open, afterC) ? afterC : open;
      }
    } else if (cfg.enterAfterD && !na(dX) && !na(afterD)) {
      if (t && le(low, afterD)) {
        flag = true;
        bar = bi;
        eLvl = gt(open, afterD) ? afterD : open;
      } else if (!t && ge(high, afterD)) {
        flag = true;
        bar = bi;
        eLvl = lt(open, afterD) ? afterD : open;
      }
    }
    if (!na(eLvl) && (p.bull && lt(p.t1, eLvl) || !p.bull && gt(p.t1, eLvl)))
      return [null, NaN, NaN];
    return [flag ? true : null, bar, eLvl];
  };
  const tradeClosed = (eX, eY, stop, t1h, t2h, t1, t2) => {
    const { open, high, low, close } = bars[bi];
    let t1Hit = null;
    let t2Hit = null;
    let sHit = null;
    let t1x = NaN;
    let t1y = NaN;
    let t2x = NaN;
    let t2y = NaN;
    const onEntryBar = bi === eX;
    if (lt(stop, t1)) {
      if (t2h === null && ge(high, t2) && !na(t2) && (!onEntryBar || lt(open, eY) || ge(close, t2))) {
        t1x = bi;
        t1y = t1;
        t2x = bi;
        t2y = t2;
        t1Hit = true;
        t2Hit = true;
      } else if (t1h === null && ge(high, t1) && (!onEntryBar || lt(open, eY) || ge(close, t1))) {
        t1x = bi;
        t1y = t1;
        t1Hit = true;
      } else if ((t2h === null || t2h === false) && lt(low, stop) && (!onEntryBar || gt(open, stop) || le(close, stop))) {
        sHit = true;
        t1Hit = t1h ? true : false;
        t2Hit = false;
        if (t1Hit === false) {
          t1x = bi;
          t1y = stop;
        }
      } else {
        t1Hit = t1h;
        t2Hit = t2h;
      }
    } else if (t2h === null && le(low, t2) && !na(t2) && (!onEntryBar || gt(open, eY) || le(close, t2))) {
      t1x = bi;
      t1y = t1;
      t2x = bi;
      t2y = t2;
      t1Hit = true;
      t2Hit = true;
    } else if (t1h === null && le(low, t1) && (!onEntryBar || gt(open, eY) || le(close, t1))) {
      t1x = bi;
      t1y = t1;
      t1Hit = true;
    } else if ((t2h === null || t2h === false) && gt(high, stop) && (!onEntryBar || lt(open, stop) || ge(close, stop))) {
      sHit = true;
      t1Hit = t1h ? true : false;
      t2Hit = false;
      if (t1Hit === false) {
        t1x = bi;
        t1y = stop;
      }
    } else {
      t1Hit = t1h;
      t2Hit = t2h;
    }
    return [t1Hit, t2Hit, sHit, t1x, t1y, t2x, t2y];
  };
  const success = (p) => {
    if (p.sHit || p.t2Hit)
      return [p.t1Hit, p.t2Hit, p.sHit, NaN, NaN, NaN, NaN];
    if (bi <= p.d.x + tLimit(p.x.x, p.d.x) && p.eHit)
      return tradeClosed(p.e.x, p.e.y, p.stop, p.t1Hit, p.t2Hit, p.t1, p.t2);
    return [p.t1Hit, p.t2Hit, p.sHit, NaN, NaN, NaN, NaN];
  };
  const successTxt = (p) => {
    const active = stillActive(p.x.x, p.d.x);
    if (p.t2Hit)
      return " (Success - Target 1, Target 2)";
    if (p.t1Hit)
      return " (Success - Target 1)";
    if (p.sHit)
      return " (Failed)";
    if (noEntry(p) && active)
      return " (No entry)";
    if ((p.eHit === false || p.eHit === null) && active === false)
      return " (Missed entry)";
    if (p.eHit === null && active)
      return " (Entry pending)";
    if (p.t1Hit === null && active)
      return " (Targets pending)";
    return " (Timed out)";
  };
  const ratToStr = (r) => na(r) ? "NA    " : fmt(r, "0.000");
  const reToStr = (r) => na(r) ? "NA    " : fmt(r, "0.0") + "%";
  const ttTxt = (p) => {
    const [rb, rc, rd1, rd2] = fibDispTxt(p.tp);
    const [, , e] = entry(p);
    const l1 = getName(p) + successTxt(p) + "\n\n";
    const l2 = (p.invalidD ? "Incomplete" : "Total") + " Score:  " + fmt(p.score * 100, "#.###") + "\n";
    const l3 = "   Leg retracement accuracy:  " + fmt((1 - p.scoreEAvg) * 100, "#.##") + "%\n";
    const l42 = "   PRZ level confluence:  " + (p.tp === 6 ? "NA" : fmt(p.scorePrz * 100, "#.##") + "%") + "\n";
    const l43 = "   Point D confluence with PRZ:  " + (p.invalidD ? "NA (D unconfirmed)" : fmt((1 - p.scoreED) * 100, "#.##") + "%") + "\n";
    const l5 = "\n              Actual     % Err       Theoretical\n";
    const l6 = "AB/XA     " + fmt(p.rXb, "0.000") + "      " + (p.tp === 5 ? "NA     " : fmt(p.reXb * 100, "00.0") + "%") + "      " + rb + "\n";
    const l7 = "BC/AB     " + fmt(p.rAc, "0.000") + "      " + fmt(p.reAc * 100, "00.0") + "%      " + rc + "\n";
    const l8 = "CD/BC     " + ratToStr(p.rBd) + "      " + (p.tp === 6 ? "NA    " : reToStr(p.reBd * 100)) + "       " + rd1 + "\n";
    const l9 = (p.tp === 6 ? "CD/XC     " : "AD/XA     ") + ratToStr(p.rXd) + "      " + reToStr(p.reXd * 100) + "       " + rd2 + "\n";
    const l91 = "\nTarget 1:  " + fmt(p.t1, "#.#####") + "\nTarget 2:  " + fmt(p.t2, "#.#####");
    const l92 = "\nEntry:  " + fmt(na(p.e.y) ? e : p.e.y, "#.#####");
    const l93 = na(p.stop) ? "" : "\nStop:  " + fmt(p.stop, "#.#####");
    return l1 + l2 + l3 + l42 + l43 + l5 + l6 + l7 + l8 + l9 + l92 + l93 + l91;
  };
  const incTtTxt = (p, e) => {
    const [rb, rc, rd1, rd2] = fibDispTxt(p.tp);
    const lvl = (v) => lt(v, 0) ? "<0" : fmt(v, "#.#####");
    const l1 = "Potential " + getName(p) + " (" + fmt(p.score * 100, "#.##") + "%)\n\n";
    const l2 = "    Potential Reversal Zone:\n";
    const l21 = "     Entry:  " + fmt(e, "#.#####") + "\n";
    const l211 = "        BC retracement (" + rd1 + ")\n";
    const l3 = "            Near:   " + lvl(p.przBN) + "\n";
    const l4 = "            Far:     " + lvl(p.przBF) + "\n";
    const l41 = "        XA retracement (" + rd2 + ")\n";
    const l42 = "            Near:   " + lvl(p.przXN) + "\n";
    const l43 = "            Far:     " + (!na(p.przXF) ? lvl(p.przXF) : "N/A") + "\n";
    const l5 = "\n              Actual     % Err       Theoretical\n";
    const l6 = "AB/XA     " + fmt(p.rXb, "0.000") + "      " + (p.tp === 5 ? "NA    " : fmt(p.reXb * 100, "00.0") + "%") + "      " + rb + "\n";
    const l7 = "BC/AB     " + fmt(p.rAc, "0.000") + "      " + fmt(p.reAc * 100, "00.0") + "%      " + rc + "\n";
    const l8 = "CD/BC      TBD          -          " + rd1 + "\n";
    const l9 = (p.tp === 6 ? "CD/XC      " : "AD/XA      ") + "TBD          -          " + rd2 + "\n";
    return l1 + l2 + (na(e) ? "" : l21) + l211 + l3 + l4 + l41 + l42 + l43 + l5 + l6 + l7 + l8 + l9;
  };
  const status = (p) => {
    const active = stillActive(p.x.x, p.d.x);
    if (p.t2Hit)
      return " \u2705\u2705";
    if (p.t1Hit)
      return " \u2705";
    if (p.sHit)
      return " \u274C";
    if (active === false && (p.eHit === false || p.eHit === null))
      return " \u26D4";
    if (active && noEntry(p))
      return " \u26D4";
    if (active)
      return " \u23F3";
    return " \u{1F55D}";
  };
  const lbTxt = (p, st) => harmonicSymbol(p.tp) + " " + fmt(math.round(p.score, 3) * 100) + st;
  const incLbTxt = (p) => "Potential " + harmonicSymbol(p.tp) + " (" + fmt(p.score * 100, "#.##") + ")";
  const labelCss = (p) => p.bull ? cfg.bullLabelColor : cfg.bearLabelColor;
  const deleteInc = (pid) => {
    for (let j = 0; j < inc.length; j++) {
      const p = inc[j];
      if (pid === p.pid) {
        inc.splice(j, 1);
        erasePattern(p);
        break;
      }
    }
  };
  const drawPattern = (p) => {
    if (!(cfg.incOn || !na(p.d.x)))
      return;
    const complete = !na(p.d.x);
    const text = complete ? lbTxt(p, status(p)) : incLbTxt(p);
    const [, e] = entry(p);
    const tt = complete ? ttTxt(p) : incTtTxt(p, e);
    drawPatternLines(p, p.bull ? cfg.bullLineColor : cfg.bearLineColor);
    if (p.invalidD) {
      const l4 = p.pLines[3];
      if (l4)
        line.set_style(l4, "dashed");
    }
    drawLabel(p, labelCss(p), cfg.labelTextColor, text, tt);
  };
  const lowestSince = (count, o = 0) => {
    if (!(count >= o))
      return NaN;
    let v = L(o);
    for (const i of range(o, count))
      if (lt(L(i), v))
        v = L(i);
    return v;
  };
  const highestSince = (count, o = 0) => {
    if (!(count >= o))
      return NaN;
    let v = H(o);
    for (const i of range(o, count))
      if (gt(H(i), v))
        v = H(i);
    return v;
  };
  const notLast = (p) => {
    const comp = typeToArray(p.bull, p.tp);
    const last = comp.length === 0 ? null : comp[comp.length - 1];
    return last === null ? true : last.x.x !== p.x.x || last.a.x !== p.a.x || last.b.x !== p.b.x;
  };
  const addIncompletePattern = (t, types, xX, xY, aX, aY, bX, bY, cX, cY) => {
    const lowest = lowestSince(bi - cX);
    const highest = highestSince(bi - cX);
    let exists = false;
    const iN = inc.length;
    const iP = pending.length;
    for (let i = 0; i < iN; i++) {
      const p = inc[iN - 1 - i];
      if (p.x.x === xX && p.a.x === aX && p.b.x === bX) {
        if (p.c.x === cX) {
          exists = true;
        } else {
          inc.splice(iN - 1 - i, 1);
          erasePattern(p);
        }
        break;
      }
    }
    if (!exists) {
      for (let i = 0; i < iP; i++) {
        const p = pending[iP - 1 - i];
        if (p.x.x === xX && p.a.x === aX && p.b.x === bX && p.c.x === cX) {
          exists = true;
          break;
        }
      }
    }
    if (exists)
      return;
    for (let tp = 1; tp <= 6; tp++) {
      if (!types[tp - 1])
        continue;
      const pat = init(xX, xY, aX, aY, bX, bY, cX, cY, NaN, NaN, tp);
      if (!pat)
        continue;
      const [, eC] = entry(pat);
      if (na(eC) || t && lt(eC, lowest) || !t && gt(eC, highest)) {
        if (notLast(pat)) {
          inc.push(pat);
          if (cfg.incOn && (!na(eC) || !cfg.enterAfterC))
            drawPattern(pat);
          if (cfg.alertType === "Potential patterns" || cfg.alertType === "Both")
            fireAlert(pat);
        }
      }
    }
  };
  const setTargets = (p) => {
    p.t1 = resolveTarget(target1(p.tp), p.x.y, p.a.y, p.b.y, p.c.y, p.d.y);
    p.t2 = resolveTarget(target2(p.tp), p.x.y, p.a.y, p.b.y, p.c.y, p.d.y);
  };
  const stopOf = (p) => {
    const [upper, lower] = przRange(p.przBN, p.przBF, p.przXN, p.przXF);
    return harmonicStop(cfg.stopBasis, cfg.stopPct, p.bull, p.x.y, p.d.y, upper, lower, p.t1, p.e.y);
  };
  const incPid = (p) => `${fmt(p.tp)}_${fmt(p.x.x)}_${fmt(p.a.x)}_${fmt(p.b.x)}_${fmt(p.c.x)}_${fmt(NaN)}`;
  const deleteFip = () => {
    for (const lbl of fullIpL)
      deleteLabel(lbl);
    fullIpL.length = 0;
    for (const ln of fullIpLn)
      deleteLine(ln);
    fullIpLn.length = 0;
    for (const lf of fullIpLf)
      linefill.delete(lf);
    fullIpLf.length = 0;
  };
  const removePending = (pid) => {
    for (let i = 0; i < pending.length; i++) {
      if (pending[i].pid === pid) {
        if (i === pending.length - 1)
          deleteFip();
        pending.splice(i, 1);
        break;
      }
    }
  };
  const addCompleted = (p, force) => {
    if (!(cfg.hsOn === false || noEntry(p) === false))
      return;
    typeToArray(p.bull, p.tp).push(p);
    if (!force) {
      if (cfg.enterAfterD)
        deleteInc(incPid(p));
      p.invalidD = false;
    }
    setTargets(p);
    drawPattern(p);
    p.stop = stopOf(p);
    if (noEntry(p) === false)
      pending.push(p);
    if (cfg.alertType === "Complete patterns" || cfg.alertType === "Both")
      fireAlert(p);
  };
  const addValidPattern = (p, force = false) => {
    let lasteH = false;
    let pat = null;
    const a = typeToArray(p.bull, p.tp);
    if (a.length > 0) {
      const last = a[a.length - 1];
      if (p.a.x !== last.a.x || p.b.x !== last.b.x || p.c.x !== last.c.x) {
        addCompleted(p, force);
        pat = p;
      } else if (p.bull && lt(p.d.y, last.d.y) || !p.bull && gt(p.d.y, last.d.y)) {
        if (le(last.score, p.score) || force || last.invalidD) {
          if (last.eHit) {
            lasteH = true;
            if (!force)
              last.invalidD = false;
            init(last.x.x, last.x.y, last.a.x, last.a.y, last.b.x, last.b.y, last.c.x, last.c.y, p.d.x, p.d.y, last.tp, last);
            last.stop = stopOf(last);
            drawPattern(last);
            setTargets(last);
            pat = last;
          } else {
            removePending(last.pid);
            erasePattern(a.pop());
            addCompleted(p, force);
            pat = p;
          }
        }
      }
    } else {
      addCompleted(p, force);
      pat = p;
    }
    if (!pat)
      return;
    if (lasteH) {
      eHitLbl(pat.e.x, pat.e.y, pat.d.x, pat.d.y, p.bull, true);
    } else {
      const [eHit, eX, eY] = entryHit(p);
      if (eHit) {
        pat.eHit = true;
        pat.e.x = eX;
        pat.e.y = eY;
        eHitLbl(eX, eY, pat.d.x, pat.d.y, pat.bull);
        drawLabel(p, labelCss(p), cfg.labelTextColor, lbTxt(p, status(p)), ttTxt(p));
      }
    }
  };
  const updatePendingPatterns = () => {
    const next = [];
    for (const ip of pending) {
      const [eH, eHx, eHy] = entryHit(ip);
      const limit = tLimit(ip.x.x, ip.d.x);
      const expired = bi === ip.d.x + limit + 1 || eH === false;
      const [t1h, t2h, sH, t1x, t1y, t2x, t2y] = success(ip);
      if (!(expired || eH && (t2h !== null || t1h === false || sH)))
        next.push(ip);
      const changed = expired || eH && (t1h !== null && ip.t1Hit === null || t2h !== null && ip.t2Hit === null) || eH !== null && ip.eHit !== null && eH !== ip.eHit || eH && ip.eHit === null || sH;
      if (!changed)
        continue;
      if (eH !== null && ip.eHit === null) {
        ip.eHit = eH;
        ip.e.x = eHx;
        ip.e.y = eHy;
        eHitLbl(eHx, eHy, ip.d.x, ip.d.y, ip.bull);
      }
      if (t1h && ip.t1Hit === null) {
        ip.t1Hit = true;
        tHitLbl(t1x, t1y, eHx, eHy, ip.bull);
      } else if (t1h === false) {
        ip.t1Hit = false;
        sHitLbl(t1x, t1y, eHx, eHy, ip.bull);
      }
      if (sH)
        ip.sHit = true;
      if (t2h) {
        ip.t2Hit = true;
        tHitLbl(t2x, t2y, eHx, eHy, ip.bull);
      }
      drawLabel(ip, labelCss(ip), cfg.labelTextColor, lbTxt(ip, status(ip)), ttTxt(ip));
    }
    return next;
  };
  const updateIncompletePatterns = () => {
    const next = [];
    const { high, low } = bars[bi];
    for (const p of inc.slice()) {
      const [upper, lower] = przRange(p.przBN, p.przBF, p.przXN, p.przXF);
      const limit = incTLimit(p.x.x, p.c.x);
      const [eH, eHx, eHy] = entryHit(p);
      if (eH && cfg.enterAfterC) {
        if (notLast(p)) {
          p.d.x = eHx;
          p.d.y = eHy;
          p.invalidD = true;
          erasePattern(p);
          addValidPattern(p, true);
        } else {
          erasePattern(p);
        }
      } else if (bi === p.c.x + limit + 1 || p.bull && (gt(high, p.c.y) || lt(low, lower)) || !p.bull && (lt(low, p.c.y) || gt(high, upper))) {
        erasePattern(p);
      } else {
        next.push(p);
      }
    }
    return next;
  };
  const validD = (p, dX, dY) => {
    if (!(dX <= incTLimit(p.x.x, p.c.x) + p.c.x))
      return false;
    if (!testSym(p.a.x - p.x.x, p.b.x - p.a.x, p.c.x - p.b.x, p.d.x - p.c.x, pctAsym))
      return false;
    const highest = highestSince(bi - p.c.x, 1);
    const lowest = lowestSince(bi - p.c.x, 1);
    if (!((p.bull && le(dY, lowest) || !p.bull && ge(dY, highest)) && (p.bull && ge(p.c.y, highest) || !p.bull && le(p.c.y, lowest)))) {
      return false;
    }
    const xa = Math.abs(p.x.y - p.a.y);
    const bc = Math.abs(p.b.y - p.c.y);
    const cd = Math.abs(p.c.y - dY);
    const ad = Math.abs(p.a.y - dY);
    const xc = Math.abs(p.x.y - p.c.y);
    const types = [1, 2, 3, 4, 5, 6].map((tp) => tp === p.tp);
    return testCd(cd, bc, xa, xc, ad, pctErr, types).some((v) => v);
  };
  const checkForValidD = () => {
    const x = bi - tB >= 0 ? bi - tB : NaN;
    let isLow = true;
    let isHigh = true;
    for (const i of range(0, tB - 1)) {
      if (lt(L(i), L(tB))) {
        isLow = false;
        break;
      }
    }
    if (isLow) {
      for (const i of range(tB + 1, tB + 3)) {
        if (lt(L(i), L(tB))) {
          isLow = false;
          break;
        }
      }
    }
    for (const i of range(0, tB - 1)) {
      if (gt(H(i), H(tB))) {
        isHigh = false;
        break;
      }
    }
    if (isHigh) {
      for (const i of range(tB + 1, tB + 3)) {
        if (gt(H(i), H(tB))) {
          isHigh = false;
          break;
        }
      }
    }
    if (!(isLow || isHigh))
      return;
    const found = [];
    for (const list of [inc, pending]) {
      for (const p of list) {
        if (isLow && p.bull && validD(p, x, L(tB))) {
          found.push(init(p.x.x, p.x.y, p.a.x, p.a.y, p.b.x, p.b.y, p.c.x, p.c.y, x, L(tB), p.tp));
        }
        if (isHigh && !p.bull && validD(p, x, H(tB))) {
          found.push(init(p.x.x, p.x.y, p.a.x, p.a.y, p.b.x, p.b.y, p.c.x, p.c.y, x, H(tB), p.tp));
        }
      }
    }
    for (const p of found)
      if (p)
        addValidPattern(p);
  };
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const A = (s) => s.toArray().map((v) => v ?? NaN);
  const pivots = [];
  for (let len = 3; len <= 20; len++) {
    pivots[len] = {
      pl: A(ta.pivotlow(lowSeries, len, len)),
      ph: A(ta.pivothigh(highSeries, len, len)),
      confLow: A(ta.pivotlow(lowSeries, len, 1)),
      confHigh: A(ta.pivothigh(highSeries, len, 1))
    };
  }
  const findPattern = (len, t) => {
    const pv = pivots[len];
    const at = (arr, k) => bi - k >= 0 && k >= 0 ? arr[bi - k] : NaN;
    const conf = 1;
    const lb = len * 25 > bi ? bi : len * 25;
    let x = -1;
    let a = -1;
    let b = -1;
    let c = -1;
    let xY = 0;
    let aY = 0;
    let bY = 0;
    let cY = 0;
    let hSince = 0;
    let lSince = 0;
    let start = NaN;
    let found = false;
    let extreme = NaN;
    for (let i = 0; i <= len; i++) {
      if (t) {
        if (na(extreme) || gt(H(i), extreme))
          extreme = H(i);
        const cv = at(pv.confHigh, i);
        if (!na(cv)) {
          if (ge(cv, extreme)) {
            c = bi - conf - i;
            cY = cv;
            start = conf + i;
          }
          break;
        }
      } else {
        if (na(extreme) || lt(L(i), extreme))
          extreme = L(i);
        const cv = at(pv.confLow, i);
        if (!na(cv)) {
          if (le(cv, extreme)) {
            c = bi - conf - i;
            cY = cv;
            start = conf + i;
          }
          break;
        }
      }
    }
    if (c > -1) {
      const track = (k) => {
        if (gt(H(k), hSince))
          hSince = H(k);
        if (lt(L(k), lSince) || eq(lSince, 0))
          lSince = L(k);
      };
      const trackStep = start <= len ? 1 : -1;
      for (let i = start; trackStep > 0 ? i <= len : i >= len; i += trackStep)
        track(i);
      let ph = NaN;
      let pl = NaN;
      const lowPoint = (ref) => {
        if (gt(hSince, ref))
          return "break";
        if (!na(ph))
          return gt(ph, ref) ? "break" : "skip";
        if (!na(pl)) {
          if (gt(pl, ref))
            return "break";
          if (lt(lSince, pl))
            return "break";
          return pl;
        }
        return "skip";
      };
      const highPoint = (ref) => {
        if (lt(lSince, ref))
          return "break";
        if (!na(pl))
          return lt(pl, ref) ? "break" : "skip";
        if (!na(ph)) {
          if (lt(ph, ref))
            return "break";
          if (gt(hSince, ph))
            return "break";
          return ph;
        }
        return "skip";
      };
      const step = start <= lb ? 1 : -1;
      for (let i = start; step > 0 ? i <= lb : i >= lb; i += step) {
        track(i + len);
        ph = at(pv.ph, i);
        pl = at(pv.pl, i);
        if (b === -1) {
          const r = t ? lowPoint(cY) : highPoint(cY);
          if (r === "break")
            break;
          if (r !== "skip") {
            b = bi - i - len;
            bY = r;
            hSince = 0;
            lSince = 0;
          }
        } else if (a === -1) {
          const r = t ? highPoint(bY) : lowPoint(bY);
          if (r === "break")
            break;
          if (r !== "skip") {
            a = bi - i - len;
            aY = r;
            hSince = 0;
            lSince = 0;
          }
        } else if (x === -1) {
          const r = t ? lowPoint(aY) : highPoint(aY);
          if (r === "break")
            break;
          if (r !== "skip") {
            found = true;
            x = bi - i - len;
            xY = r;
            break;
          }
        }
      }
    }
    if (found && (cfg.lookbackOn === false || bi >= lastBarIndex - cfg.lookbackBars)) {
      const types = validateIncomplete(x, xY, a, aY, b, bY, c, cY, pctErr, pctAsym, typeOn);
      if (types)
        addIncompletePattern(t, types, x, xY, a, aY, b, bY, c, cY);
    }
  };
  for (bi = 0; bi < n; bi++) {
    setDrawingBar(bi, bi === n - 1);
    inc = updateIncompletePatterns();
    pending = updatePendingPatterns();
    if (cfg.bullOn)
      for (let len = 3; len <= 20; len++)
        findPattern(len, true);
    if (cfg.bearOn)
      for (let len = 3; len <= 20; len++)
        findPattern(len, false);
    checkForValidD();
  }
  bi = n - 1;
  const tables = [];
  if (n > 0) {
    if (pending.length > 0) {
      const last = pending[pending.length - 1];
      if (!na(last.d.x)) {
        const bb = lastBarIndex - last.d.x;
        const limit = tLimit(last.x.x, last.d.x);
        if (bb <= limit && noEntry(last) === false && (eTimeout(last.x.x, last.d.x) === false || last.eHit) && !last.t2Hit && !last.sHit) {
          deleteFip();
          const targetAt = (dY) => resolveTarget(target1(last.tp), last.x.y, last.a.y, last.b.y, last.c.y, dY);
          const bcNt = targetAt(last.przBN);
          const bcFt = targetAt(last.przBF);
          const xaNt = targetAt(last.przXN);
          const xaFt = targetAt(last.przXF);
          const [e] = entry(last);
          const entryLvl = na(last.e.y) ? e : last.e.y;
          xabcdInProgress(last, limit > 500 ? 500 : limit, entryLvl, bcNt, bcFt, xaNt, xaFt);
        } else {
          deleteFip();
        }
      }
    } else {
      deleteFip();
    }
    const nR = includeTps.length + 3;
    const cells = [];
    const cell = (column, row, text, small = true, align = "center") => {
      cells.push({ column, row, text, textColor: WHITE, textHAlign: align, textSize: small ? "small" : "auto" });
    };
    cell(0, 0, " ", false);
    ["Patterns", "Trades", "T1 Success", "T2 Success", "Avg Return %", "Total Return %"].forEach((h, k) => cell(k + 1, 0, h));
    const pTot = [];
    const tTot = [];
    const t1Tot = [];
    const t2Tot = [];
    const arTot = [];
    const trTot = [];
    const pct = (v) => fmt(v, "#.##") + "%";
    let r = 0;
    for (const tp of includeTps) {
      r += 1;
      const a1 = typeToArray(true, tp);
      const a2 = typeToArray(false, tp);
      const ra = [];
      let t1Count = 0;
      let t2Count = 0;
      let closed = 0;
      for (const [list, bull] of [[a1, true], [a2, false]]) {
        for (const p of list) {
          if (!((p.t1Hit !== null || p.sHit) && p.eHit))
            continue;
          const ret = (level) => bull ? level / p.e.y - 1 : p.e.y / level - 1;
          if (p.t2Hit) {
            ra.push(ret(p.t2));
            t2Count += 1;
            t1Count += 1;
            closed += 1;
          } else if (p.t1Hit) {
            ra.push(ret(p.t1));
            t1Count += 1;
            closed += 1;
          } else if (p.sHit) {
            ra.push(ret(p.stop));
            closed += 1;
          }
        }
      }
      const tot = a1.length + a2.length;
      pTot.push(tot);
      tTot.push(closed);
      if (closed > 0) {
        t1Tot.push(t1Count / closed * 100);
        t2Tot.push(t2Count / closed * 100);
      }
      const avg = array.avg(ra);
      const sum = array.sum(ra);
      if (!na(avg))
        arTot.push(avg * 100);
      if (!na(sum))
        trTot.push(sum * 100);
      cell(0, r, "   " + harmonicSymbol(tp) + "   ");
      cell(1, r, fmt(tot));
      cell(2, r, fmt(closed));
      cell(3, r, closed > 0 ? pct(t1Count / closed * 100) : "NA");
      cell(4, r, closed > 0 ? pct(t2Count / closed * 100) : "NA");
      cell(5, r, !na(avg) ? pct(avg * 100) : "NA");
      cell(6, r, !na(sum) ? pct(sum * 100) : "NA");
    }
    r += 1;
    const total = (v) => !na(v) ? pct(v) : "NA";
    cell(0, r, "Total");
    cell(1, r, fmt(array.sum(pTot)));
    cell(2, r, fmt(array.sum(tTot)));
    cell(3, r, total(array.avg(t1Tot)));
    cell(4, r, total(array.avg(t2Tot)));
    cell(5, r, total(array.avg(arTot)));
    cell(6, r, total(array.sum(trTot)));
    r += 1;
    cell(
      0,
      r,
      "\u2705 = Success | \u274C = Failure | \u{1F55D} = Timed out* | \u26D4 = No entry* | \u23F3 = In progress* \n*Not included in Success Rate/Return % statistics",
      true,
      "right"
    );
    tables.push({
      position: "bottom_left",
      columns: 7,
      rows: nR,
      bgColor: String(color.new(BLACK, 30)),
      borderWidth: 1,
      cells,
      merges: [{ startColumn: 0, startRow: r, endColumn: 6, endRow: r }]
    });
  }
  function xabcdInProgress(last, limit, entryLvl, bcNt, bcFt, xaNt, xaFt) {
    const { bull } = last;
    const dX = last.d.x;
    const dY = last.d.y;
    const { stop, t1, t2 } = last;
    const red = String(color.new(RED, 50));
    const grn = String(color.new(GREEN, 50));
    const ccol = String(color.new(GRAY, 30));
    const cltxt = cfg.labelTextColor;
    const clbkg = String(color.new(BLUE, 100));
    const cproj = bull ? cfg.bullLineColor : cfg.bearLineColor;
    const cproj2 = bull ? grn : red;
    const przFill = String(color.new(RED, 80));
    const tgtFill = String(color.new(GREEN, 80));
    const midX = math.round(limit / 2);
    const avgLeg = math.round(dX - last.x.x) / 4;
    const clamp = (v) => lt(v, 0) ? 0 : v;
    const [bcN0, bcF0, xaN0, xaF0] = harmonicPrz(last.tp, last.x.y, last.a.y, last.b.y, last.c.y);
    const bcN = clamp(bcN0);
    const bcF = clamp(bcF0);
    const xaN = clamp(xaN0);
    const xaF = clamp(xaF0);
    const [highest, lowest] = przRange(bcN, bcF, xaN, xaF);
    const [lower, higher] = przClosest(bcN, bcF, xaN, xaF);
    const pH = highest - lowest;
    const ln = (l) => {
      fullIpLn.push(l);
      return l;
    };
    const lb = (x, y, text) => fullIpL.push(newLabel(x, y, text, "label_center", clbkg, cltxt, "tiny"));
    const prz = { high: null, low: null };
    const level = (v, width, fromX, fromY, labelX) => {
      if (na(v))
        return;
      const l = ln(newLine(dX, v, dX + limit, v, red, width));
      ln(newLine(fromX, fromY, dX, v, ccol, 1, "dotted"));
      lb(labelX, v, fmt(v, "#.#####"));
      if (eq(v, higher))
        prz.high = l;
      else if (eq(v, lower))
        prz.low = l;
    };
    level(bcN, 5, last.b.x, last.b.y, dX + midX);
    level(bcF, 5, last.b.x, last.b.y, dX + midX);
    level(xaN, 6, last.x.x, last.x.y, dX + Math.trunc(midX / 2));
    level(xaF, 6, last.x.x, last.x.y, dX + Math.trunc(midX / 2));
    if (prz.low !== null && prz.high !== null && prz.low !== prz.high) {
      const f2 = newFill(prz.low, prz.high, przFill);
      if (f2)
        fullIpLf.push(f2);
    }
    if (gt(stop, 0)) {
      ln(newLine(dX, stop, dX + limit, stop, red, 6));
      lb(dX + midX, stop, "Stop:  " + fmt(stop, "#.#####"));
    }
    ln(newLine(dX, entryLvl, dX + limit, entryLvl, grn, 3, "dotted"));
    const distX = (p) => {
      const qLeg = math.round(avgLeg / 4);
      const eLeg = math.round(avgLeg / 8);
      const dist = Math.abs(p - dY) / pH;
      if (gt(dist, 0.75))
        return avgLeg + qLeg + eLeg;
      if (gt(dist, 0.5))
        return avgLeg + qLeg;
      if (gt(dist, 0.25))
        return avgLeg + eLeg;
      if (gt(dist, 0.1))
        return avgLeg;
      return 0;
    };
    const fromDLine = () => ln(newLine(dX, dY, dX + avgLeg, t1, cproj, 2, "arrow_right"));
    const viaLine = (p, target) => {
      const d = distX(p);
      const x12 = dX + Math.trunc(d / 2);
      const x22 = x12 + d;
      if (ne(d, 0)) {
        ln(newLine(dX, dY, x12, p, cproj2, 2));
        ln(newLine(x12, p, x22, target, cproj2, 2, "arrow_right"));
      }
    };
    const beyondD = (p) => bull && gt(p, dY) || !bull && lt(p, dY);
    let fromD = false;
    if (!na(entryLvl)) {
      if (beyondD(entryLvl)) {
        fromDLine();
        fromD = true;
      } else {
        viaLine(entryLvl, t1);
      }
    } else {
      for (const [p, target, first] of [[bcN, bcNt, true], [bcF, bcFt, false], [xaN, xaNt, false], [xaF, xaFt, false]]) {
        if (na(p))
          continue;
        if (beyondD(p)) {
          if (first || !fromD) {
            fromDLine();
            fromD = true;
          }
        } else {
          viaLine(p, target);
        }
      }
    }
    if (!fromD)
      fromDLine();
    const lT1 = ln(newLine(dX, t1, dX + limit, t1, grn, 5));
    lb(dX + midX, t1, "T1:  " + fmt(t1, "#.#####"));
    const lT2 = ln(newLine(dX, t2, dX + limit, t2, grn, 5));
    lb(dX + midX, t2, "T2:  " + fmt(t2, "#.#####"));
    const f = newFill(lT1, lT2, tgtFill);
    if (f)
      fullIpLf.push(f);
  }
  setDrawingBar(null);
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const drawn = (l) => !na(l.x1) && !na(l.x2) && !na(l.y1) && !na(l.y2);
  const outLine = (l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: l.width,
    style: l.style
  });
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // an object with an na coordinate counts in the limit but is not drawn
    lines: line.all().filter(drawn).map(outLine),
    // a fill whose line was deleted is not drawn
    linefills: linefill.all().filter((f) => drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: outLine(f.line1), line2: outLine(f.line2), color: String(f.color) })),
    labels: label.all().filter((l) => !na(l.x) && !na(l.y)).map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: String(l.textcolor),
      style: l.style,
      size: l.size,
      ...l.tooltip ? { tooltip: l.tooltip } : {}
    })),
    tables,
    alertCalls
  };
}
var hasAlertFunction = true;
var HarmonicPatternDetectionPredictionAnd = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  HarmonicPatternDetectionPredictionAnd,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

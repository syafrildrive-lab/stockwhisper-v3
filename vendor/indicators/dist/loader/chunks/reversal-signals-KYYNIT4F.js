import {
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/reversal-signals.ts
import { taStep, color, str } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  bSh: "Completed",
  srL: true,
  ptLT: "Step Line w/ Diamonds",
  rsB: false,
  ptSR: "Circles",
  eSh: "Completed",
  rsE: false,
  ttE: false,
  tso: "None",
  war: false
};
var inputConfig = [
  { id: "bSh", type: "string", title: "Display Phases", defval: "Completed", options: ["Completed", "Detailed", "None"], group: "Momentum Phase" },
  { id: "srL", type: "bool", title: "Support & Resistance Levels", defval: true, inline: "bSh", group: "Momentum Phase" },
  { id: "ptLT", type: "string", title: "", defval: "Step Line w/ Diamonds", options: ["Circles", "Step Line", "Step Line w/ Diamonds"], inline: "bSh", group: "Momentum Phase" },
  { id: "rsB", type: "bool", title: "Momentum Phase Risk Levels", defval: false, inline: "bSh2", group: "Momentum Phase" },
  { id: "ptSR", type: "string", title: "", defval: "Circles", options: ["Circles", "Step Line"], inline: "bSh2", group: "Momentum Phase" },
  { id: "eSh", type: "string", title: "Display Phases", defval: "Completed", options: ["Completed", "Detailed", "None"], group: "Trend Exhaustion Phase" },
  { id: "rsE", type: "bool", title: "Trend Exhaustion Phase Risk Levels", defval: false, group: "Trend Exhaustion Phase" },
  { id: "ttE", type: "bool", title: "Trend Exhaustion Phase Target Levels", defval: false, group: "Trend Exhaustion Phase" },
  { id: "tso", type: "string", title: "Phase Specific Trade Setup Options", defval: "None", options: ["Momentum", "Exhaustion", "Qualified", "None"], group: "Trade Setups" },
  { id: "war", type: "bool", title: "Price Flips against the Phase Specific Trade Setups", defval: false, group: "Trade Setups" }
];
var RED = "#f23645";
var GREEN = "#089981";
var WHITE = "#ffffff";
var BLUE = "#2962ff";
var GRAY = "#787b86";
var CYAN = "#00bcd4";
var NO_COLOR = "#00000000";
var YELLOW = "#FFEB3B";
var LABEL_BLUE = "#2962FF";
var plotConfig = [
  { id: "plot0", title: "Resistance Levels", color: String(color.new(RED, 50)), lineWidth: 2, style: "steplinebr" },
  { id: "plot1", title: "Bullish Momentum Risk Levels", color: BLUE, lineWidth: 1, style: "circles" },
  { id: "plot2", title: "Support Levels", color: String(color.new(GREEN, 50)), lineWidth: 2, style: "steplinebr" },
  { id: "plot3", title: "Bearish Momentum Risk Levels", color: BLUE, lineWidth: 1, style: "circles" },
  { id: "plot4", title: "Bullish Exhaustion Target Levels", color: GRAY, lineWidth: 1, style: "circles" },
  { id: "plot5", title: "Bullish Exhaustion Risk Levels", color: CYAN, lineWidth: 1, style: "circles" },
  { id: "plot6", title: "Bearish Exhaustion Risk Levels", color: CYAN, lineWidth: 1, style: "circles" },
  { id: "plot7", title: "Bearish Exhaustion Target Levels", color: GRAY, lineWidth: 1, style: "circles" }
];
var metadata = {
  title: "Reversal Signals [LuxAlgo]",
  shortTitle: "LuxAlgo - Reversal Signals",
  overlay: true
};
var MAX_LABELS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => !isNaN(a) && !isNaN(b) && !(b - a > EPS);
var le = (a, b) => !isNaN(a) && !isNaN(b) && !(a - b > EPS);
var eq = (a, b) => Math.abs(a - b) <= EPS;
var ne = (a, b) => Math.abs(a - b) > EPS;
var DIGITS = ["\u2081", "\u2082", "\u2083", "\u2084", "\u2085", "\u2086", "\u2087", "\u2088", "\u2089", "\u2081\u2080", "\u2081\u2081", "\u2081\u2082"];
function keptLabels(all) {
  const total = all.length;
  const kept = total > MAX_LABELS + 5 ? MAX_LABELS + (total - (MAX_LABELS + 6)) % 6 : total;
  return all.slice(total - kept);
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const { srL, rsB, rsE, ttE, tso, war } = cfg;
  const BnoShw = cfg.bSh !== "None";
  const Bcmpltd = cfg.bSh === "Completed";
  const noShw = cfg.eSh !== "None";
  const cmpltd = cfg.eSh === "Completed";
  const diamonds = cfg.ptLT.includes("Diamonds");
  const trdS = tso !== "None";
  const bullPhase = String(color.new(GREEN, 25));
  const bearPhase = String(color.new(RED, 25));
  const bullPerfect8 = String(color.new(GREEN, 75));
  const bearPerfect8 = String(color.new(RED, 75));
  const bullExhaustion = String(color.new("#006400", 25));
  const bearExhaustion = String(color.new("#910000", 25));
  let tTxt = "";
  let tick = (x) => String(x);
  return {
    init(_bars, chart) {
      tTxt = tickerOf(chart);
      const mintick = mintickOf(chart);
      tick = (x) => str.tostring(x, "mintick", mintick);
      const s = {
        hi: taStep.highest(),
        lo: taStep.lowest(),
        bCCHist: [],
        sCCHist: [],
        plots: Array.from({ length: 8 }, () => []),
        markers: [],
        labels: [],
        alertCalls: [],
        steps: [],
        vars: {
          // Momentum phase (type trb): the counts are na until the first bar that resets them; trend exhaustion
          // phase (type tre); values of the bar before; trade setups; ta.valuewhen(cond, bar_index, 0 / 1)
          bSC: NaN,
          bSH: NaN,
          bSL: NaN,
          sSC: NaN,
          sSH: NaN,
          sSL: NaN,
          bCC: NaN,
          bC8: NaN,
          bCHt: NaN,
          bCH: NaN,
          bCL: NaN,
          bCLt: NaN,
          fieldBCD: NaN,
          sCC: NaN,
          sC8: NaN,
          sCHt: NaN,
          sCH: NaN,
          sCL: NaN,
          sCLt: NaN,
          fieldSCT: NaN,
          bSCPrev: NaN,
          sSCPrev: NaN,
          bSR: NaN,
          sSS: NaN,
          bSD: NaN,
          sSD: NaN,
          pbSPrev: false,
          psSPrev: false,
          sbC: false,
          ssC: false,
          bCT: NaN,
          bCD: NaN,
          sCD: NaN,
          sCT: NaN,
          sbPF: false,
          bPFc: false,
          ssPF: false,
          sPFc: false,
          lTrd: false,
          sTrd: false,
          bBl9: NaN,
          bBp9: NaN,
          bB13: NaN,
          sBl9: NaN,
          sBp9: NaN,
          sB13: NaN
        },
        lists: [],
        series: []
      };
      s.steps = [s.hi, s.lo];
      s.lists = [s.markers, s.labels, s.alertCalls];
      s.series = [s.bCCHist, s.sCCHist, ...s.plots];
      return s;
    },
    bar(s, i, bars) {
      const v = s.vars;
      let {
        bSC,
        bSH,
        bSL,
        sSC,
        sSH,
        sSL,
        bCC,
        bC8,
        bCHt,
        bCH,
        bCL,
        bCLt,
        fieldBCD,
        sCC,
        sC8,
        sCHt,
        sCH,
        sCL,
        sCLt,
        fieldSCT,
        bSCPrev,
        sSCPrev,
        bSR,
        sSS,
        bSD,
        sSD,
        pbSPrev,
        psSPrev,
        sbC,
        ssC,
        bCT,
        bCD,
        sCD,
        sCT,
        sbPF,
        bPFc,
        ssPF,
        sPFc,
        lTrd,
        sTrd,
        bBl9,
        bBp9,
        bB13,
        sBl9,
        sBp9,
        sB13
      } = v;
      const p = s.plots;
      const close = (k) => k >= 0 ? bars[k].close : NaN;
      const high = (k) => k >= 0 ? bars[k].high : NaN;
      const low = (k) => k >= 0 ? bars[k].low : NaN;
      const sRi = s.hi.step(bars[i].high, 9);
      const sSi = s.lo.step(bars[i].low, 9);
      const b = bars[i];
      const time = b.time;
      const c = b.close;
      const digit = (id, on, text, textColor, below, body = NO_COLOR) => {
        if (on) {
          s.markers.push({ id: `shape${id}`, time, position: below ? "belowBar" : "aboveBar", shape: "labelDown", color: body, text, textColor });
        }
      };
      const phase = (id, on, up, body, text) => {
        if (!on)
          return;
        s.markers.push({
          id: `shape${id}`,
          time,
          position: up ? "belowBar" : "aboveBar",
          shape: up ? "labelUp" : "labelDown",
          color: body,
          ...text ? { text } : {},
          textColor: WHITE,
          size: "tiny"
        });
      };
      const con = lt(c, close(i - 4));
      if (con) {
        bSC = bSC === 9 ? 1 : bSC + 1;
        sSC = 0;
      } else {
        sSC = sSC === 9 ? 1 : sSC + 1;
        bSC = 0;
      }
      const pbS = le(b.low, low(i - 3)) && le(b.low, low(i - 2)) || le(low(i - 1), low(i - 3)) && le(low(i - 1), low(i - 2));
      const detailed = BnoShw && !Bcmpltd;
      for (let k = 1; k <= 7; k++)
        digit(k - 1, detailed && bSC === k, DIGITS[k - 1], GREEN, false);
      digit(7, detailed && bSC === 8 && !pbS, "\u2088", GREEN, false);
      digit(8, detailed && bSC === 8 && pbS, "\u1D56\n\u2088", WHITE, false, bullPerfect8);
      phase(9, BnoShw && bSC === 9 && !pbS, true, bullPhase, "");
      phase(10, BnoShw && bSC === 9 && pbS, true, bullPhase, "\u1D56");
      const bullEarly = bSCPrev === 8 && sSC === 1;
      phase(11, BnoShw && bullEarly, true, bullPhase, "");
      const bSR1 = bSR;
      bSR = bSC === 9 || bullEarly ? sRi : gt(c, bSR1) ? 0 : bSR1;
      p[0][i] = { time, value: srL && gt(bSR, 0) ? bSR : NaN };
      if (srL && gt(bSR, 0) && ne(bSR, bSR1) && diamonds) {
        s.markers.push({ id: "shape12", time, position: "atPriceMiddle", price: bSR, shape: "diamond", color: RED, size: "tiny" });
      }
      if (bSC === 1)
        bSL = b.low;
      if (bSC > 0) {
        bSL = Math.min(b.low, bSL);
        if (eq(b.low, bSL))
          bSH = b.high;
      }
      const bSD1 = bSD;
      bSD = bSC === 9 ? 2 * bSL - bSH : lt(c, bSD1) || sSC === 9 ? 0 : bSD1;
      p[1][i] = { time, value: rsB && gt(bSD, 0) ? bSD : NaN };
      const psS = ge(b.high, high(i - 3)) && ge(b.high, high(i - 2)) || ge(high(i - 1), high(i - 3)) && ge(high(i - 1), high(i - 2));
      for (let k = 1; k <= 7; k++)
        digit(12 + k, detailed && sSC === k, DIGITS[k - 1], RED, false);
      digit(20, detailed && sSC === 8 && !psS, "\u2088", RED, false);
      digit(21, detailed && sSC === 8 && psS, "\u1D56\n\u2088", WHITE, false, bearPerfect8);
      phase(22, BnoShw && sSC === 9 && !psS, false, bearPhase, "");
      phase(23, BnoShw && sSC === 9 && psS, false, bearPhase, "\u1D56");
      const bearEarly = sSCPrev === 8 && bSC === 1;
      phase(24, BnoShw && bearEarly, false, bearPhase, "");
      const sSS1 = sSS;
      sSS = sSC === 9 || bearEarly ? sSi : lt(c, sSS1) ? 0 : sSS1;
      p[2][i] = { time, value: srL && gt(sSS, 0) ? sSS : NaN };
      if (srL && gt(sSS, 0) && ne(sSS, sSS1) && diamonds) {
        s.markers.push({ id: "shape25", time, position: "atPriceMiddle", price: sSS, shape: "diamond", color: GREEN, size: "tiny" });
      }
      if (sSC === 1)
        sSH = b.high;
      if (sSC > 0) {
        sSH = Math.max(b.high, sSH);
        if (eq(b.high, sSH))
          sSL = b.low;
      }
      const sSD1 = sSD;
      sSD = sSC === 9 ? 2 * sSH - sSL : gt(c, sSD1) || bSC === 9 ? 0 : sSD1;
      p[3][i] = { time, value: rsB && gt(sSD, 0) ? sSD : NaN };
      const bCount = le(c, low(i - 2));
      const b13 = bCount && ge(b.low, bC8);
      const bCC1 = bCC;
      if (bSC === 9 && bCC === 0 && (pbS || pbSPrev))
        sbC = true;
      else if (sSC === 9 || bCC === 13 || gt(c, bSR))
        sbC = false;
      bCC = sbC ? bSC === 9 ? bCount ? 1 : 0 : bCount ? bCC + 1 : bCC : 0;
      if (bCC === 13 && b13)
        bCC -= 1;
      const bChanged = !isNaN(bCC) && !isNaN(bCC1) && bCC !== bCC1;
      if (bCC === 8 && bChanged)
        bC8 = c;
      const shwBC = noShw && !cmpltd && sbC && bChanged;
      for (let k = 1; k <= 12; k++)
        digit(25 + k, shwBC && bCC === k, DIGITS[k - 1], GREEN, true);
      digit(38, noShw && !cmpltd && sbC && bCC === bCC1 && bCC === 12 && b13, "\u208A", GREEN, true);
      phase(39, noShw && sbC && bChanged && bCC === 13, true, bullExhaustion, "E");
      if (bCC === 1) {
        bCLt = b.low;
        bCHt = b.high;
      }
      if (sbC) {
        bCHt = Math.max(b.high, bCHt);
        bCLt = Math.min(b.low, bCLt);
        if (eq(b.high, bCHt))
          bCL = b.low;
        if (eq(b.low, bCLt))
          bCH = b.high;
      }
      const bCT1 = bCT;
      bCT = bCC === 13 ? 2 * bCHt - bCL : gt(c, bCT1) || eq(fieldBCD, 0) && sCC === 13 ? 0 : bCT1;
      p[4][i] = { time, value: ttE && gt(bCT, 0) ? bCT : NaN };
      const bCD1 = bCD;
      bCD = bCC === 13 ? 2 * bCLt - bCH : lt(c, bCD1) || eq(bCT, 0) && sCC === 13 ? 0 : bCD1;
      fieldBCD = bCD;
      p[5][i] = { time, value: rsE && gt(bCD, 0) ? bCD : NaN };
      const sCount = ge(c, high(i - 2));
      const s13 = sCount && le(b.high, sC8);
      const sCC1 = sCC;
      if (sSC === 9 && sCC === 0 && (psS || psSPrev))
        ssC = true;
      else if (bSC === 9 || sCC === 13 || lt(c, sSS))
        ssC = false;
      sCC = ssC ? sSC === 9 ? sCount ? 1 : 0 : sCount ? sCC + 1 : sCC : 0;
      if (sCC === 13 && s13)
        sCC -= 1;
      const sChanged = !isNaN(sCC) && !isNaN(sCC1) && sCC !== sCC1;
      if (sCC === 8 && sChanged)
        sC8 = c;
      const shwSC = noShw && !cmpltd && ssC && sChanged;
      for (let k = 1; k <= 12; k++)
        digit(39 + k, shwSC && sCC === k, DIGITS[k - 1], RED, true);
      digit(52, noShw && !cmpltd && ssC && sCC === sCC1 && sCC === 12 && s13, "\u208A", RED, true);
      phase(53, noShw && ssC && sChanged && sCC === 13, false, bearExhaustion, "E");
      if (sCC === 1) {
        sCLt = b.low;
        sCHt = b.high;
      }
      if (ssC) {
        sCHt = Math.max(b.high, sCHt);
        sCLt = Math.min(b.low, sCLt);
        if (eq(b.high, sCHt))
          sCL = b.low;
        if (eq(b.low, sCLt))
          sCH = b.high;
      }
      const sCD1 = sCD;
      sCD = sCC === 13 ? 2 * sCHt - sCL : gt(c, sCD1) || eq(fieldSCT, 0) && bCC === 13 ? 0 : sCD1;
      p[6][i] = { time, value: rsE && gt(sCD, 0) ? sCD : NaN };
      const sCT1 = sCT;
      sCT = sCC === 13 ? 2 * sCLt - sCH : lt(c, sCT1) || eq(sCD, 0) && bCC === 13 ? 0 : sCT1;
      fieldSCT = sCT;
      p[7][i] = { time, value: ttE && gt(sCT, 0) ? sCT : NaN };
      s.bCCHist[i] = bCC;
      s.sCCHist[i] = sCC;
      if (bSC === 9) {
        bBp9 = bBl9;
        bBl9 = i;
      }
      if (bCC === 13)
        bB13 = i;
      if (sSC === 9) {
        sBp9 = sBl9;
        sBl9 = i;
      }
      if (sCC === 13)
        sB13 = i;
      const c1 = close(i - 1);
      const c4 = close(i - 4);
      const c5 = close(i - 5);
      const sQC = sBl9 > sB13 && sB13 > sBp9 && sBp9 > bBl9;
      const sPFO = tso === "Momentum" ? sSC === 9 || bearEarly : tso === "Exhaustion" ? i >= 5 && s.sCCHist[i - 5] === 13 : sSC === 9 && sQC;
      if (sPFO)
        ssPF = true;
      else if (sPFc)
        ssPF = false;
      sPFc = ssPF && lt(c, c4) && gt(c1, c5);
      if (sPFc && trdS) {
        const stop = tso === "Exhaustion" ? sCD : sSD;
        const risky = eq(stop, 0);
        const sTT = "Short Trade Setup" + (risky ? " - Risky" : "") + "\n Signal : Completed " + tso + " plus Bearish Price Flip\n Stop    : " + tick(risky ? b.high : stop) + "\n Target : " + tick(tso === "Exhaustion" ? sCT : sSS);
        s.labels.push({
          time,
          price: b.high,
          text: "S",
          color: String(color.new(YELLOW, 25)),
          style: "label_down",
          textColor: WHITE,
          size: "small",
          tooltip: sTT + "\n\nnot a finacial advice, subject to high risk"
        });
        s.alertCalls.push({
          time,
          freq: "once_per_bar",
          message: tTxt + " : " + sTT + "\n Price    : " + tick(c) + "\n\nnot a finacial advice, subject to high risk"
        });
        sTrd = true;
        lTrd = false;
      }
      if (war && sTrd && lt(b.open, c) && sSC === 2 && !lTrd) {
        s.labels.push({
          time,
          price: b.low,
          text: "\u26A0\uFE0F",
          color: String(color.new(YELLOW, 100)),
          style: "label_up",
          textColor: YELLOW,
          size: "large",
          tooltip: "Warning\nbullish price flip detected"
        });
        sTrd = false;
      }
      if (war && sTrd && lt(b.open, c) && (ne(sSD1, 0) && gt(c, sSD1) || ne(sCD1, 0) && gt(c, sCD1))) {
        s.labels.push({
          time,
          price: b.low,
          text: "\u26A0\uFE0F",
          color: String(color.new(YELLOW, 100)),
          style: "label_up",
          textColor: YELLOW,
          size: "large",
          tooltip: "Critical Warning\nstop/risk level breached"
        });
        sTrd = false;
      }
      const bQC = bBl9 > bB13 && bB13 > bBp9 && bBp9 > sBl9;
      const bPFO = tso === "Momentum" ? bSC === 9 || bullEarly : tso === "Exhaustion" ? i >= 5 && s.bCCHist[i - 5] === 13 : bSC === 9 && bQC;
      if (bPFO)
        sbPF = true;
      else if (bPFc)
        sbPF = false;
      bPFc = sbPF && gt(c, c4) && lt(c1, c5);
      if (bPFc && trdS) {
        const stop = tso === "Exhaustion" ? bCD : bSD;
        const risky = eq(stop, 0);
        const lTT = "Long Trade Setup" + (risky ? " - Risky" : "") + "\n Signal : Completed " + tso + " plus Bullish Price Flip\n Stop    : " + tick(risky ? b.low : stop) + "\n Target : " + tick(tso === "Exhaustion" ? bCT : bSR);
        s.labels.push({
          time,
          price: b.low,
          text: "L",
          color: String(color.new(LABEL_BLUE, 25)),
          style: "label_up",
          textColor: WHITE,
          size: "small",
          tooltip: lTT + "\n\nnot a finacial advice, subject to high risk"
        });
        s.alertCalls.push({
          time,
          freq: "once_per_bar",
          message: tTxt + " : " + lTT + "\n Price    : " + tick(c) + "\n\nnot a finacial advice, subject to high risk"
        });
        lTrd = true;
        sTrd = false;
      }
      if (war && lTrd && gt(b.open, c) && bSC === 2 && !sTrd) {
        s.labels.push({
          time,
          price: b.high,
          text: "\u26A0\uFE0F",
          color: String(color.new(LABEL_BLUE, 100)),
          style: "label_down",
          textColor: YELLOW,
          size: "large",
          tooltip: "Warning\nbearish price flip detected"
        });
        lTrd = false;
      }
      if (war && lTrd && gt(b.open, c) && (lt(c, bSD1) || lt(c, bCD1))) {
        s.labels.push({
          time,
          price: b.high,
          text: "\u26A0\uFE0F",
          color: String(color.new(LABEL_BLUE, 100)),
          style: "label_down",
          textColor: YELLOW,
          size: "large",
          tooltip: "Critical Warning\nstop/risk level breached"
        });
        lTrd = false;
      }
      const xLX = (l) => gt(l, c) && lt(l, c1) || lt(l, c) && gt(l, c1);
      const pTxt = tick(c);
      const call = (message) => s.alertCalls.push({ time, message, freq: "once_per_bar" });
      if (xLX(bSR) && srL)
        call(tTxt + " crossing resistance level detected, price " + tick(bSR));
      if (xLX(bSD) || xLX(sSD) && rsB)
        call(tTxt + " crossing momentum risk level detected, price " + tick(bSD));
      if (xLX(sSS) && srL)
        call(tTxt + " crossing support level detected, price " + tick(sSS));
      if (xLX(bCD) || xLX(sCD) && rsE)
        call(tTxt + " crossing trend exhaustion risk level detected, price " + tick(bCD));
      if (bSC === 9 && cmpltd)
        call(tTxt + " bullish momentum phase completion detected, price " + pTxt);
      if (sSC === 9 && cmpltd)
        call(tTxt + " bearish momentum phase completion detected, price " + pTxt);
      if (bCC === 13 && cmpltd)
        call(tTxt + " bullish trend exhaustion phase completion detected, price " + pTxt);
      if (sCC === 13 && cmpltd)
        call(tTxt + " bearish trend exhaustion phase completion detected, price " + pTxt);
      if (gt(bSR, 0) && eq(bSR1, 0))
        call(tTxt + " bearish momentum detected, price " + pTxt);
      if (gt(sSS, 0) && eq(sSS1, 0))
        call(tTxt + " bullish momentum detected, price " + pTxt);
      if (gt(bSR, 0) && eq(bSR1, 0)) {
        s.markers.push({ id: "shape54", time, position: "atPriceTop", price: bSR, shape: "labelDown", color: NO_COLOR, text: "\u21E9", textColor: RED, size: "small" });
      }
      if (gt(sSS, 0) && eq(sSS1, 0)) {
        s.markers.push({ id: "shape55", time, position: "atPriceBottom", price: sSS, shape: "labelUp", color: NO_COLOR, text: "\u21E7", textColor: GREEN, size: "small" });
      }
      bSCPrev = bSC;
      sSCPrev = sSC;
      pbSPrev = pbS;
      psSPrev = psS;
      v.bSC = bSC;
      v.bSH = bSH;
      v.bSL = bSL;
      v.sSC = sSC;
      v.sSH = sSH;
      v.sSL = sSL;
      v.bCC = bCC;
      v.bC8 = bC8;
      v.bCHt = bCHt;
      v.bCH = bCH;
      v.bCL = bCL;
      v.bCLt = bCLt;
      v.fieldBCD = fieldBCD;
      v.sCC = sCC;
      v.sC8 = sC8;
      v.sCHt = sCHt;
      v.sCH = sCH;
      v.sCL = sCL;
      v.sCLt = sCLt;
      v.fieldSCT = fieldSCT;
      v.bSCPrev = bSCPrev;
      v.sSCPrev = sSCPrev;
      v.bSR = bSR;
      v.sSS = sSS;
      v.bSD = bSD;
      v.sSD = sSD;
      v.pbSPrev = pbSPrev;
      v.psSPrev = psSPrev;
      v.sbC = sbC;
      v.ssC = ssC;
      v.bCT = bCT;
      v.bCD = bCD;
      v.sCD = sCD;
      v.sCT = sCT;
      v.sbPF = sbPF;
      v.bPFc = bPFc;
      v.ssPF = ssPF;
      v.sPFc = sPFc;
      v.lTrd = lTrd;
      v.sTrd = sTrd;
      v.bBl9 = bBl9;
      v.bBp9 = bBp9;
      v.bB13 = bB13;
      v.sBl9 = sBl9;
      v.sBp9 = sBp9;
      v.sB13 = sB13;
    },
    result(s) {
      const p = s.plots;
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {
          plot0: p[0].slice(),
          plot1: p[1].slice(),
          plot2: p[2].slice(),
          plot3: p[3].slice(),
          plot4: p[4].slice(),
          plot5: p[5].slice(),
          plot6: p[6].slice(),
          plot7: p[7].slice()
        },
        markers: s.markers.slice(),
        labels: keptLabels(s.labels),
        alertCalls: s.alertCalls.slice()
      };
    }
  };
}
function createRun(inputs = {}, chart = {}) {
  return createBarRun(study(inputs), chart);
}
function calculate(bars, inputs = {}, chart) {
  return fullResult(createRun(inputs, chart).update(bars));
}
var ReversalSignals = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  ReversalSignals,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

import {
  foregroundColorOf,
  mintickOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/swing-volume-profiles.ts
import {
  ta,
  str,
  array,
  callsite,
  Series,
  box,
  line,
  label,
  linefill,
  resetDrawings,
  setDrawingBar,
  holdDrawing
} from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  mode: "Present",
  back: 300,
  ppLen: 47,
  vpShw: true,
  vpTVC: "rgba(251, 192, 45, 0.35)",
  vpVVC: "rgba(67, 70, 81, 0.35)",
  vpB: false,
  vpBC: "rgba(41, 98, 255, 0.05)",
  pcShw: true,
  pcC: "#ff0000",
  dpcS: true,
  dpcC: "#ff0000",
  pcE: "None",
  isVA: 68,
  vhShw: true,
  vaHC: "#2962ff",
  vlShw: true,
  vaLC: "#2962ff",
  vaB: false,
  vaBC: "rgba(41, 98, 255, 0.11)",
  liqUF: true,
  liqT: 21,
  liqC: "rgba(0, 188, 212, 0.1)",
  ppLev: "Swing High/Low",
  ppLS: "Small",
  ppP: false,
  ppC: false,
  ppV: false,
  vpLev: 27,
  vpPlc: "Left",
  vpWth: 50
};
var G_VP = "Swing Volume Profiles";
var G_PC = "Point of Control (POC)";
var G_VA = "Value Area (VA)";
var G_LQ = "Liquidity Levels / Voids";
var G_LB = "Profile Stats";
var G_OT = "Volume Profile Others";
var inputConfig = [
  { id: "mode", type: "string", title: "Mode", defval: "Present", options: ["Present", "Historical"], inline: "MOD" },
  { id: "back", type: "int", title: "    # Bars", defval: 300, min: 100, max: 5e3, step: 10, inline: "MOD" },
  {
    id: "ppLen",
    type: "int",
    title: "Swing Detection Length",
    defval: 47,
    min: 1,
    group: G_VP,
    tooltip: "The Swing High Low indicator is used to determine and anticipate potential changes in market price and reversals\n'Swing Volume Profiles [LuxAlgo]' aims at highliting the trading activity at specified price levels between two Swing Levels"
  },
  {
    id: "vpShw",
    type: "bool",
    title: "Swing Volume Profiles",
    defval: true,
    inline: "BB3",
    group: G_VP,
    tooltip: "Common Interest Profile (Total Volume) - displays total trading activity over a specified time period at specific price levels"
  },
  { id: "vpTVC", type: "color", title: "", defval: "rgba(251, 192, 45, 0.35)", inline: "BB3", group: G_VP },
  { id: "vpVVC", type: "color", title: "", defval: "rgba(67, 70, 81, 0.35)", inline: "BB3", group: G_VP },
  { id: "vpB", type: "bool", title: "Profile Range Background Fill", defval: false, inline: "BG", group: G_VP },
  { id: "vpBC", type: "color", title: "", defval: "rgba(41, 98, 255, 0.05)", inline: "BG", group: G_VP },
  {
    id: "pcShw",
    type: "bool",
    title: "Point of Control (PoC)",
    defval: true,
    inline: "PoC",
    group: G_PC,
    tooltip: "Point of Control (POC) - The price level for the time period with the highest traded volume"
  },
  { id: "pcC", type: "color", title: "", defval: "#ff0000", inline: "PoC", group: G_PC },
  {
    id: "dpcS",
    type: "bool",
    title: "Developing PoC    ",
    defval: true,
    inline: "dPoC",
    group: G_PC,
    tooltip: "Developing Point of Control, displays how POC is changing during the active market session"
  },
  { id: "dpcC", type: "color", title: "", defval: "#ff0000", inline: "dPoC", group: G_PC },
  {
    id: "pcE",
    type: "string",
    title: "Extend PoC",
    defval: "None",
    options: ["Until Last Bar", "Until Bar Cross", "Until Bar Touch", "None"],
    group: G_PC
  },
  {
    id: "isVA",
    type: "float",
    title: "Value Area Volume %",
    defval: 68,
    min: 0,
    max: 100,
    group: G_VA,
    tooltip: "Value Area (VA) \u2013 The range of price levels in which a specified percentage of all volume was traded during the time period"
  },
  {
    id: "vhShw",
    type: "bool",
    title: "Value Area High (VAH)",
    defval: true,
    inline: "VAH",
    group: G_VA,
    tooltip: "Value Area High (VAH) - The highest price level within the value area"
  },
  { id: "vaHC", type: "color", title: "", defval: "#2962ff", inline: "VAH", group: G_VA },
  {
    id: "vlShw",
    type: "bool",
    title: "Value Area Low (VAL) ",
    defval: true,
    inline: "VAL",
    group: G_VA,
    tooltip: "Value Area Low (VAL) - The lowest price level within the value area"
  },
  { id: "vaLC", type: "color", title: "", defval: "#2962ff", inline: "VAL", group: G_VA },
  { id: "vaB", type: "bool", title: "Value Area (VA) Background Fill", defval: false, inline: "vBG", group: G_VA },
  { id: "vaBC", type: "color", title: "", defval: "rgba(41, 98, 255, 0.11)", inline: "vBG", group: G_VA },
  { id: "liqUF", type: "bool", title: "Unfilled Liquidity, Thresh", defval: true, inline: "UFL", group: G_LQ },
  { id: "liqT", type: "int", title: "", defval: 21, inline: "UFL", group: G_LQ },
  { id: "liqC", type: "color", title: "", defval: "rgba(0, 188, 212, 0.1)", inline: "UFL", group: G_LQ },
  {
    id: "ppLev",
    type: "string",
    title: "Position",
    defval: "Swing High/Low",
    options: ["Swing High/Low", "Profile High/Low", "Value Area High/Low"],
    inline: "ppLS",
    group: G_LB
  },
  { id: "ppLS", type: "string", title: "Size", defval: "Small", options: ["Tiny", "Small", "Normal"], inline: "ppLS", group: G_LB },
  { id: "ppP", type: "bool", title: "Price", defval: false, inline: "Levels", group: G_LB },
  { id: "ppC", type: "bool", title: "Price Change", defval: false, inline: "Levels", group: G_LB },
  { id: "ppV", type: "bool", title: "Cumulative Volume", defval: false, inline: "Levels", group: G_LB },
  { id: "vpLev", type: "int", title: "Number of Rows", defval: 27, min: 10, max: 100, step: 1, group: G_OT },
  { id: "vpPlc", type: "string", title: "Placment", defval: "Left", options: ["Right", "Left"], group: G_OT },
  { id: "vpWth", type: "int", title: "Profile Width %", defval: 50, min: 0, max: 100, group: G_OT }
];
var plotConfig = [];
var metadata = {
  title: "Swing Volume Profiles [LuxAlgo]",
  shortTitle: "LuxAlgo - Swing Volume Profiles",
  overlay: true
};
var MAX_OBJECTS = 500;
var NO_COLOR = "#00000000";
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b > -EPS;
var signsDiffer = (a, b) => !isNaN(a) && !isNaN(b) && Math.sign(a) !== Math.sign(b);
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const {
    vpShw,
    vpTVC,
    vpVVC,
    vpB,
    vpBC,
    pcShw,
    pcC,
    dpcS,
    dpcC,
    pcE,
    vhShw,
    vaHC,
    vlShw,
    vaLC,
    vaB,
    vaBC,
    liqUF,
    liqC,
    ppLev,
    ppP,
    ppC,
    ppV,
    vpPlc
  } = cfg;
  const back = Math.trunc(cfg.back);
  const ppLen = Math.trunc(cfg.ppLen);
  const vpLev = Math.trunc(cfg.vpLev);
  const isVA = cfg.isVA / 100;
  const liqT = cfg.liqT / 100;
  const vpWth = cfg.vpWth / 100;
  const ppS = cfg.ppLS === "Tiny" ? "tiny" : cfg.ppLS === "Small" ? "small" : "normal";
  const fg = foregroundColorOf(chart);
  const MINTICK = mintickOf(chart);
  const tick = (v) => str.tostring(v, "mintick", MINTICK);
  const vol = (v) => str.tostring(v, "volume");
  const pct = (v) => str.tostring(v, "#.##");
  const last = n - 1;
  const H = (i) => i >= 0 && i < n ? bars[i].high : NaN;
  const L = (i) => i >= 0 && i < n ? bars[i].low : NaN;
  const C = (i) => i >= 0 && i < n ? bars[i].close : NaN;
  const V = (i) => i >= 0 && i < n ? bars[i].volume ?? NaN : NaN;
  const NZV = (i) => i >= 0 && i < n ? isNaN(V(i)) ? 0 : V(i) : NaN;
  resetDrawings({ box: MAX_OBJECTS, line: MAX_OBJECTS, label: MAX_OBJECTS });
  const newBox = (left, top, right, bottom, border, bg, borderStyle = "solid") => box.new(left, top, right, bottom, border, 1, borderStyle, "none", "bar_index", bg);
  const newLine = (x1, y1, x2, y2, css) => line.new(x1, y1, x2, y2, "bar_index", "none", css, "solid", 2);
  const newLabel = (x, y, text, color, style, size, tooltip) => label.new(x, y, text, "bar_index", "price", color, style, fg, size, "center", tooltip);
  const middle = (bx) => (box.get_bottom(bx) + box.get_top(bx)) / 2;
  const phArr = ta.pivothigh(new Series(bars, (b) => b.high), ppLen, ppLen).toArray();
  const plArr = ta.pivotlow(new Series(bars, (b) => b.low), ppLen, ppLen).toArray();
  const highestSite = callsite.highest();
  const lowestSite = callsite.lowest();
  const pp = { x: NaN, x1: NaN, h: NaN, l: NaN, s: "" };
  const aPOC = [];
  let dPCa = [];
  let laP = 0;
  let lbP = 0;
  let dpcLVar = 0;
  const pocLevel = [];
  const vahLevel = [];
  const valLevel = [];
  let ersten = NaN;
  const aLIQ = [{ b: new Array(vpLev).fill(false), bx: [] }];
  const calcHL = (t, len, o) => {
    let l = L(t - o);
    let h = H(t - o);
    let v = 0;
    if (!isNaN(len)) {
      const end = len - 1;
      const step = end >= 0 ? 1 : -1;
      for (let x = 0; step > 0 ? x <= end : x >= end; x += step) {
        l = Math.min(L(t - o - x), l);
        h = Math.max(H(t - o - x), h);
        v += V(t - o - x);
      }
    }
    const far = isNaN(len) ? t : t - o - len;
    l = Math.min(L(far), l);
    h = Math.max(H(far), h);
    return [h, l, v];
  };
  const addVolume = (vs, i, from, to, step) => {
    const h = H(i);
    const l = L(i);
    let row = 0;
    for (let pLev = from; pLev - to <= EPS; pLev += step) {
      if (ge(h, pLev) && lt(l, pLev + step)) {
        vs[row] = vs[row] + NZV(i) * (Math.abs(h - l) <= EPS ? 1 : step / (h - l));
      }
      row += 1;
      if (!(step > 0))
        break;
    }
  };
  const valueArea = (vs, poc) => {
    const ttV = array.sum(vs) * isVA;
    let va = vs[poc];
    laP = poc;
    lbP = poc;
    while (lt(va, ttV)) {
      if (lbP === 0 && laP === vpLev - 1)
        break;
      let vaP = 0;
      if (laP < vpLev - 1)
        vaP = vs[laP + 1];
      let vbP = 0;
      if (lbP > 0)
        vbP = vs[lbP - 1];
      if (Math.abs(vbP) <= EPS && Math.abs(vaP) <= EPS)
        break;
      if (ge(vaP, vbP)) {
        va += vaP;
        laP += 1;
      } else {
        va += vbP;
        lbP -= 1;
      }
    }
  };
  const sweep = (set, t, right) => {
    for (let no = set.bx.length - 1; no >= 0; no--) {
      if (no < set.bx.length) {
        const cBX = set.bx[no];
        const mBX = middle(cBX);
        if (signsDiffer(C(t - 1) - mBX, L(t) - mBX) || signsDiffer(C(t - 1) - mBX, H(t) - mBX)) {
          box.delete(cBX);
          set.bx.splice(no, 1);
        } else
          box.set_right(cBX, right);
      }
    }
  };
  for (let t = 0; t < n; t++) {
    setDrawingBar(t, t === last);
    const per = cfg.mode === "Present" ? last - t <= back : true;
    const nzV = NZV(t);
    const aVPvs = new Array(vpLev + 1).fill(0);
    const aVPavs = new Array(vpLev + 1).fill(0);
    const ppH = phArr[t] ?? NaN;
    const ppL = plArr[t] ?? NaN;
    if (!isNaN(ppH)) {
      pp.h = ppH;
      pp.s = "H";
    }
    if (!isNaN(ppL)) {
      pp.l = ppL;
      pp.s = "L";
    }
    const go = !isNaN(ppH) || !isNaN(ppL);
    if (go) {
      pp.x1 = pp.x;
      pp.x = t;
    }
    let vpLen = pp.x - pp.x1;
    let pHst = NaN;
    let pLst = NaN;
    let volumeSum = NaN;
    let pHta = NaN;
    let pLta = NaN;
    if (go) {
      [pHst, pLst, volumeSum] = calcHL(t, vpLen, ppLen);
      [pHta, pLta] = calcHL(t, ppLen, 0);
    }
    let pStp = (pHst - pLst) / vpLev;
    const pSpa = (pHta - pLta) / vpLev;
    if (go && nzV !== 0 && gt(pStp, 0) && t > vpLen && vpLen > 0 && per) {
      for (const l of dPCa)
        line.delete(l);
      dPCa = [];
      for (let bIt = 1; bIt <= vpLen; bIt++)
        addVolume(aVPvs, t - (bIt + ppLen), pLst, pHst, pStp);
      const vsMax = array.max(aVPvs);
      const pcL = array.indexof(aVPvs, vsMax);
      valueArea(aVPvs, pcL);
      const cLIQ = { b: new Array(vpLev).fill(false), bx: [] };
      aLIQ.unshift(cLIQ);
      for (let l = vpLev - 1; l >= 0; l--) {
        if (vpShw) {
          const width = Math.trunc(aVPvs[l] / vsMax * vpLen * vpWth);
          const sbI = vpPlc === "Right" ? t - width : t - vpLen;
          const ebI = vpPlc === "Right" ? t : sbI + width;
          const css = l >= lbP && l <= laP ? vpTVC : vpVVC;
          newBox(sbI - ppLen, pLst + (l + 0.1) * pStp, ebI - ppLen, pLst + (l + 0.9) * pStp, css, css);
        }
        if (liqUF) {
          if (lt(aVPvs[l] / vsMax, liqT)) {
            cLIQ.b[l] = true;
            cLIQ.bx.unshift(newBox(t - ppLen, pLst + (l + 0) * pStp, t - ppLen, pLst + (l + 1) * pStp, "transparent", liqC));
          } else {
            cLIQ.bx.unshift(newBox(NaN, NaN, NaN, NaN, "", ""));
            cLIQ.b[l] = false;
          }
        }
      }
      for (let bIt = 0; bIt <= vpLen; bIt++) {
        const i = t - (bIt + ppLen);
        for (let no = 0; no <= cLIQ.bx.length - 1; no++) {
          if (cLIQ.b[no]) {
            const cBX = cLIQ.bx[no];
            const mBX = middle(cBX);
            if (signsDiffer(C(i - 1) - mBX, L(i) - mBX) || signsDiffer(C(i - 1) - mBX, H(i) - mBX) || signsDiffer(C(i - 1) - mBX, C(i) - mBX)) {
              box.set_left(cBX, i);
              cLIQ.b[no] = false;
            }
          }
        }
      }
      for (let bI = ppLen; bI >= 0; bI--) {
        const i = t - bI;
        sweep(cLIQ, i, i);
        if (dpcS) {
          addVolume(aVPavs, i, pLta, pHta, pSpa);
          const level = pLta + (array.indexof(aVPavs, array.max(aVPavs)) + 0.5) * pSpa;
          if (bI === ppLen) {
            ersten = (H(t - ppLen) + L(t - ppLen)) / 2;
          } else {
            dPCa.push(newLine(i - 1, ersten, i, level, dpcC));
            ersten = level;
          }
        }
      }
      if (vpB)
        newBox(t - ppLen - vpLen, pHst, t - ppLen, pLst, vpBC, vpBC, "dotted");
      if (pcShw)
        aPOC.push(newBox(t - ppLen - vpLen, pLst + (pcL + 0.4) * pStp, t - ppLen, pLst + (pcL + 0.6) * pStp, pcC, pcC));
      const vahY = pLst + (laP + 1) * pStp;
      const valY = pLst + (lbP + 0) * pStp;
      const vah = newLine(t - ppLen - vpLen, vahY, t - ppLen, vahY, vhShw ? vaHC : NO_COLOR);
      const val = newLine(t - ppLen - vpLen, valY, t - ppLen, valY, vlShw ? vaLC : NO_COLOR);
      if (vaB)
        linefill.new(vah, val, vaBC);
      const statTip = "\n -Traded Volume : " + vol(volumeSum) + " (" + str.tostring(vpLen - 1) + " bars)\n  *Average Volume/Bar : " + vol(volumeSum / (vpLen - 1)) + "\n\nProfile High : " + tick(pHst) + " \u2191 %" + pct((pHst - pLst) / pLst * 100) + "\nProfile Low : " + tick(pLst) + " \u2193 %" + pct((pHst - pLst) / pHst * 100) + "\n -Point Of Control : " + tick(pLst + (pcL + 0.5) * pStp) + "\n\nValue Area High : " + tick(vahY) + "\nValue Area Low : " + tick(valY) + "\n -Value Area Width : %" + pct((vahY - valY) / (pHst - pLst) * 100) + "\n\nNumber of Bars (Profile) : " + str.tostring(vpLen);
      const volText = ppV ? (ppP || ppC ? "\n" : "") + vol(volumeSum) : "";
      const upChange = ppC ? (ppP ? " \u2191 %" : "\u2191 %") + pct((pp.h - pp.l) * 100 / pp.l) : "";
      const dnChange = ppC ? (ppP ? " \u2193 %" : "\u2193 %") + pct((pp.h - pp.l) * 100 / pp.h) : "";
      if (ppLev !== "Swing High/Low") {
        const uPl = ppLev === "Value Area High/Low" ? vahY : pHst;
        const lPl = ppLev === "Value Area High/Low" ? valY : pLst;
        const uTx = (ppP ? tick(uPl) : "") + (!isNaN(ppH) ? upChange + volText : "");
        const lTx = (ppP ? tick(lPl) : "") + (!isNaN(ppL) ? dnChange + volText : "");
        const x = Math.trunc(t - ppLen - vpLen / 2);
        newLabel(
          x,
          uPl,
          uTx,
          NO_COLOR,
          "label_down",
          ppS,
          " Profile High : " + tick(pHst) + "\n %" + pct((pHst - pLst) / pLst * 100) + " higher than the Profile Low" + statTip
        );
        newLabel(
          x,
          lPl,
          lTx,
          NO_COLOR,
          "label_up",
          ppS,
          " Profile Low : " + tick(pLst) + "\n %" + pct((pHst - pLst) / pHst * 100) + " lower than the Profile High" + statTip
        );
      } else {
        const plain = !ppP && !ppC && !ppV;
        if (!isNaN(ppH)) {
          newLabel(
            t - ppLen,
            pp.h,
            (ppP ? tick(pp.h) : "") + upChange + volText,
            plain ? fg : NO_COLOR,
            "label_down",
            plain ? "tiny" : ppS,
            "Swing High : " + tick(pp.h) + "\n -Price Change : %" + pct((pp.h - pp.l) * 100 / pp.l) + statTip
          );
        }
        if (!isNaN(ppL)) {
          newLabel(
            t - ppLen,
            pp.l,
            (ppP ? tick(pp.l) : "") + dnChange + volText,
            plain ? fg : NO_COLOR,
            "label_up",
            plain ? "tiny" : ppS,
            "Swing Low : " + tick(pp.l) + "\n -Price Change : %" + pct((pp.h - pp.l) * 100 / pp.h) + statTip
          );
        }
      }
    }
    if (pcShw && pcE !== "None") {
      const qBX = aPOC.length;
      for (let no = 0; no <= qBX - 1; no++) {
        if (no < aPOC.length) {
          const cBX = aPOC[no];
          const mBX = middle(cBX);
          const ced = signsDiffer(C(t - 1) - mBX, C(t) - mBX);
          const ted = signsDiffer(C(t - 1) - mBX, L(t) - mBX) || signsDiffer(C(t - 1) - mBX, H(t) - mBX);
          if (ced && pcE === "Until Bar Cross")
            aPOC.splice(no, 1);
          else if (ted && pcE === "Until Bar Touch")
            aPOC.splice(no, 1);
          else
            box.set_right(cBX, t);
        }
      }
    }
    for (const set of aLIQ)
      sweep(set, t, t);
    const isLast = t === last;
    vpLen = isLast ? last - pp.x + ppLen : 1;
    const length = vpLen > 0 ? vpLen + 1 : 1;
    pHst = highestSite(H(t), length);
    pLst = lowestSite(L(t), length);
    pStp = (pHst - pLst) / vpLev;
    if (isLast && nzV !== 0 && vpLen > 0 && gt(pStp, 0)) {
      const [, , volumeLast] = calcHL(t, vpLen, 0);
      const dPOC = [];
      for (let bI = vpLen; bI >= 1; bI--) {
        addVolume(aVPvs, t - bI, pLst, pHst, pStp);
        if (dpcS) {
          const level = () => pLst + (array.indexof(aVPvs, array.max(aVPvs)) + 0.5) * pStp;
          if (bI === last - pp.x) {
            if (dPCa.length > 0) {
              const prev = dPCa[dPCa.length - 1];
              dPOC.push(newLine(t - bI, line.get_y2(prev), t - bI + 1, level(), dpcC));
            }
          } else if (bI < last - pp.x) {
            if (dPOC.length > 0) {
              const prev = dPOC[dPOC.length - 1];
              dPOC.push(newLine(t - bI, line.get_y2(prev), t - bI + 1, level(), dpcC));
            }
          }
        }
      }
      const vsMax = array.max(aVPvs);
      const dpcL = array.indexof(aVPvs, vsMax);
      dpcLVar = dpcL;
      valueArea(aVPvs, dpcL);
      const flags = [];
      const liq = [];
      for (let l = 0; l <= vpLev - 1; l++) {
        if (vpShw) {
          const width = Math.trunc(aVPvs[l] / vsMax * vpLen * vpWth);
          const sbI = vpPlc === "Right" ? t - width : t - vpLen;
          const ebI = vpPlc === "Right" ? t : sbI + width;
          const css = l >= lbP && l <= laP ? vpTVC : vpVVC;
          newBox(sbI, pLst + (l + 0.1) * pStp, ebI, pLst + (l + 0.9) * pStp, css, css);
        }
        if (liqUF) {
          if (lt(aVPvs[l] / vsMax, liqT)) {
            flags.unshift(true);
            liq.unshift(newBox(t, pLst + (l + 0) * pStp, t, pLst + (l + 1) * pStp, "transparent", liqC));
          } else {
            liq.unshift(newBox(NaN, NaN, NaN, NaN, "", ""));
            flags.unshift(false);
          }
        }
      }
      for (let bI = 0; bI <= vpLen; bI++) {
        const i = t - bI;
        for (let no = 0; no <= liq.length - 1; no++) {
          if (flags[no]) {
            const cBX = liq[no];
            const mBX = middle(cBX);
            if (signsDiffer(C(i - 1) - mBX, L(i) - mBX) || signsDiffer(C(i - 1) - mBX, H(i) - mBX) || signsDiffer(C(i - 1) - mBX, C(i) - mBX)) {
              box.set_left(cBX, i);
              flags[no] = false;
            }
          }
        }
      }
      if (vpB)
        newBox(t - vpLen, pHst, t, pLst, vpBC, vpBC);
      if (pcShw && !dpcS)
        newBox(t - vpLen, pLst + (dpcL + 0.4) * pStp, t, pLst + (dpcL + 0.6) * pStp, pcC, pcC);
      const vahY = pLst + (laP + 1) * pStp;
      const valY = pLst + (lbP + 0) * pStp;
      const vah = holdDrawing(newLine(t - vpLen, vahY, t, vahY, vhShw ? vaHC : NO_COLOR));
      const val = holdDrawing(newLine(t - vpLen, valY, t, valY, vlShw ? vaLC : NO_COLOR));
      if (vaB)
        linefill.new(vah, val, vaBC);
      if (ppLev !== "Swing High/Low") {
        const close = C(t);
        const statTip = "\n -Traded Volume : " + vol(volumeLast) + " (" + str.tostring(vpLen - 1) + " bars)\n  *Average Volume/Bar : " + vol(volumeLast / (vpLen - 1)) + "\n\nProfile High : " + tick(pHst) + " \u2191 %" + pct((pHst - pLst) / pLst * 100) + "\nProfile Low : " + tick(pLst) + " \u2193 %" + pct((pHst - pLst) / pHst * 100) + "\n -Point Of Control : " + tick(pLst + (dpcL + 0.5) * pStp) + "\n\nValue Area High : " + tick(vahY) + "\nValue Area Low : " + tick(valY) + "\n -Value Area Width : %" + pct((vahY - valY) / (pHst - pLst) * 100) + "\n\nNumber of Bars (Profile) : " + str.tostring(vpLen) + (ppC ? "\n\n*price change caculated based on last swing high/low and last price" : "");
        const uPl = ppLev === "Value Area High/Low" ? vahY : pHst;
        const lPl = ppLev === "Value Area High/Low" ? valY : pLst;
        const volText = ppV ? (ppP || ppC ? "\n" : "") + vol(volumeLast) : "";
        const uTx = (ppP ? tick(uPl) : "") + (pp.s === "L" ? (ppC ? (ppP ? " \u2191 %" : "\u2191 %") + pct((close - pp.l) * 100 / pp.l) + "*" : "") + volText : "");
        const lTx = (ppP ? tick(lPl) : "") + (pp.s === "H" ? (ppC ? (ppP ? " \u2193 %" : "\u2193 %") + pct((pp.h - close) * 100 / pp.h) + "*" : "") + volText : "");
        const x = Math.trunc(t - vpLen / 2);
        holdDrawing(newLabel(
          x,
          uPl,
          uTx,
          NO_COLOR,
          "label_down",
          ppS,
          "Profile High : " + tick(pHst) + "\n %" + pct((pHst - pLst) / pLst * 100) + " higher than the Profile Low" + statTip
        ));
        holdDrawing(newLabel(
          x,
          lPl,
          lTx,
          NO_COLOR,
          "label_up",
          ppS,
          "Profile Low : " + tick(pLst) + "\n %" + pct((pHst - pLst) / pHst * 100) + " lower than the Profile High" + statTip
        ));
      }
    }
    pocLevel.push(pLst + (dpcLVar + 0.5) * pStp);
    vahLevel.push(pLst + (laP + 1) * pStp);
    valLevel.push(pLst + (lbP + 0) * pStp);
  }
  setDrawingBar(null);
  const tickerTxt = tickerOf(chart);
  const alertCalls = [];
  const crossed = (lv, t) => {
    if (t < 1)
      return false;
    const c = C(t), c1 = C(t - 1), v = lv[t], v1 = lv[t - 1];
    return c > v && c1 <= v1 || c < v && c1 >= v1;
  };
  for (let t = 0; t < n; t++) {
    const tail = ", price " + tick(C(t));
    const time = bars[t].time;
    if (crossed(pocLevel, t) && pcShw) {
      alertCalls.push({ time, message: tickerTxt + " : Swings Volume Profile : Price touches/crosses Point Of Control Line" + tail, freq: "once_per_bar" });
    }
    if (crossed(vahLevel, t) && vhShw) {
      alertCalls.push({ time, message: tickerTxt + " : Swings Volume Profile : Price touches/crosses Value Area High Line" + tail, freq: "once_per_bar" });
    }
    if (crossed(valLevel, t) && vlShw) {
      alertCalls.push({ time, message: tickerTxt + " : Swings Volume Profile : Price touches/crosses Value Area Low Line" + tail, freq: "once_per_bar" });
    }
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  const lineData = (l) => ({
    time1: T(l.x1),
    price1: l.y1,
    time2: T(l.x2),
    price2: l.y2,
    color: String(l.color),
    width: 2
  });
  const drawn = (l) => !isNaN(l.y1) && !isNaN(l.y2);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    // an object with an na coordinate is not drawn
    boxes: box.all().filter((b) => !isNaN(b.left) && !isNaN(b.top) && !isNaN(b.bottom) && !isNaN(b.right)).map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: String(b.bgcolor),
      borderColor: String(b.border_color),
      ...b.border_style === "dotted" ? { borderStyle: "dotted" } : {}
    })),
    lines: line.all().filter(drawn).map(lineData),
    labels: label.all().map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text ?? "",
      color: String(l.color),
      textColor: fg,
      style: l.style,
      size: l.size,
      textAlign: "center",
      tooltip: l.tooltip ?? ""
    })),
    linefills: linefill.all().filter((f) => drawn(f.line1) && drawn(f.line2)).map((f) => ({ line1: lineData(f.line1), line2: lineData(f.line2), color: vaBC })),
    alertCalls
  };
}
var SwingVolumeProfiles = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  SwingVolumeProfiles,
  calculate,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

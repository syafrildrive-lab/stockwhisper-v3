import {
  lastBarConfirmedOf,
  mintickOf,
  symbolTypeOf,
  timezoneOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barInterval,
  barTime
} from "./chunk-KSXRRFTI.js";

// src/community/market-profile-with-tpo.ts
import {
  callsite,
  color,
  math,
  str,
  time as pineTime,
  timeframe,
  periodTime
} from "oakscriptjs";
var defaultInputs = {
  autoTickSize: true,
  tickBarsBack: 48,
  targetSessionHt: 5,
  manTickSize: 100,
  valueAreaPct: 68.26,
  openColor: "#FF9800",
  pocTpoColor: "#FF5252",
  pocBoxColor: "#FF5252",
  pocLineColor: "#FF5252",
  inValueTpoColor: "#2962FF",
  inValueBoxColor: "#2962FF",
  inValueLineColor: "#2962FF",
  inValueBoxTransparency: 70,
  outOfValueTpoColor: "#4CAF50",
  outOfValueBoxColor: "#4CAF50",
  outOfValueBoxTransparency: 70,
  tpoTxtSize: "small",
  currPriceText: "  \u{1F534}",
  tpoLetterSpace: "   ",
  showTpoInfo: true,
  infoTableTxtSize: "small",
  infoTableTextColor: "#FFFFFF",
  infoTableColor: "#787B86",
  plotTpoLetters: true,
  sessionOption24hr: true,
  sessDays: "1234567",
  showSess1: true,
  sess1Name: "Asian",
  sess1Time: "0000-0759",
  showSess2: true,
  sess2Name: "London",
  sess2Time: "0800-1329",
  showSess3: true,
  sess3Name: "US",
  sess3Time: "1330-1959",
  showSess4: true,
  sess4Name: "Pre Market",
  sess4Time: "2000-0000",
  showWarning: true
};
var SIZES = ["auto", "tiny", "small", "normal", "large", "huge"];
var G_TICK = "Tick Size";
var G_MP = "Market Profile Options";
var G_SESS = "Market Session";
var inputConfig = [
  { id: "autoTickSize", type: "bool", title: "Auto Tick Size?", defval: true, group: G_TICK },
  { id: "tickBarsBack", type: "int", title: "Avg Tick Size - Bars Back", defval: 48, min: 1, group: G_TICK },
  { id: "targetSessionHt", type: "float", title: "Average Target Session Height for Tick Size", defval: 5, min: 1, group: G_TICK },
  { id: "manTickSize", type: "int", title: "Manual Tick Size", defval: 100, min: 1, group: G_TICK },
  { id: "valueAreaPct", type: "float", title: "Value Area Percent", defval: 68.26, min: 0.01, max: 100, group: G_MP, tooltip: "Values are typically 68.26 to 70" },
  { id: "openColor", type: "color", title: "Open TPO Text Color", defval: "#FF9800", group: G_MP },
  { id: "pocTpoColor", type: "color", title: "POC TPO Text Color", defval: "#FF5252", group: G_MP },
  { id: "pocBoxColor", type: "color", title: "POC Box Color", defval: "#FF5252", group: G_MP },
  { id: "pocLineColor", type: "color", title: "POC Line Color", defval: "#FF5252", group: G_MP },
  { id: "inValueTpoColor", type: "color", title: "In Value TPO Text Color", defval: "#2962FF", group: G_MP },
  { id: "inValueBoxColor", type: "color", title: "In Value Box Color", defval: "#2962FF", group: G_MP },
  { id: "inValueLineColor", type: "color", title: "In Value Line Color", defval: "#2962FF", group: G_MP },
  { id: "inValueBoxTransparency", type: "int", title: "In Value Box Transparency", defval: 70, min: 0, max: 100, group: G_MP },
  { id: "outOfValueTpoColor", type: "color", title: "Out Of Value TPO Text Color", defval: "#4CAF50", group: G_MP },
  { id: "outOfValueBoxColor", type: "color", title: "Out Of Value Box Color", defval: "#4CAF50", group: G_MP },
  { id: "outOfValueBoxTransparency", type: "int", title: "Out of Value Box Transparency", defval: 70, min: 0, max: 100, group: G_MP },
  { id: "tpoTxtSize", type: "string", title: "TPO Letter Size", defval: "small", options: SIZES, group: G_MP },
  { id: "currPriceText", type: "string", title: "Current Price Text", defval: "  \u{1F534}", group: G_MP },
  { id: "tpoLetterSpace", type: "string", title: "TPO Spacer to center over Candle", defval: "   ", group: G_MP },
  { id: "showTpoInfo", type: "bool", title: "Show TPO Info Text?", defval: true, group: G_MP },
  { id: "infoTableTxtSize", type: "string", title: "TPO Info Text Size", defval: "small", options: SIZES, group: G_MP },
  { id: "infoTableTextColor", type: "color", title: "Info Box Letter Color", defval: "#FFFFFF", group: G_MP },
  { id: "infoTableColor", type: "color", title: "Info Box Background Color", defval: "#787B86", group: G_MP },
  { id: "plotTpoLetters", type: "bool", title: "Plot TPO Letters?", defval: true, group: G_MP },
  { id: "sessionOption24hr", type: "bool", title: "Use 24hr Session? Overwrites all below settings", defval: true, group: G_SESS, tooltip: "Forced to True for CFDs/Stocks" },
  { id: "sessDays", type: "string", title: "Session Days of Week", defval: "1234567", group: G_SESS, tooltip: "1 = Sunday, 7 = Saturday" },
  { id: "showSess1", type: "bool", title: "Show Session 1?", defval: true, group: G_SESS },
  { id: "sess1Name", type: "string", title: "Session 1 Name", defval: "Asian", group: G_SESS },
  { id: "sess1Time", type: "session", title: "Session 1", defval: "0000-0759", group: G_SESS, tooltip: "Times are GMT" },
  { id: "showSess2", type: "bool", title: "Show Session 2?", defval: true, group: G_SESS },
  { id: "sess2Name", type: "string", title: "Session 1 Name", defval: "London", group: G_SESS },
  { id: "sess2Time", type: "session", title: "Session 2", defval: "0800-1329", group: G_SESS, tooltip: "Times are GMT" },
  { id: "showSess3", type: "bool", title: "Show Session 3?", defval: true, group: G_SESS },
  { id: "sess3Name", type: "string", title: "Session 1 Name", defval: "US", group: G_SESS },
  { id: "sess3Time", type: "session", title: "Session 3", defval: "1330-1959", group: G_SESS, tooltip: "Times are GMT" },
  { id: "showSess4", type: "bool", title: "Show Session 4?", defval: true, group: G_SESS },
  { id: "sess4Name", type: "string", title: "Session 1 Name", defval: "Pre Market", group: G_SESS },
  { id: "sess4Time", type: "session", title: "Session 4", defval: "2000-0000", group: G_SESS, tooltip: "Times are GMT" },
  { id: "showWarning", type: "bool", title: "Show Tick Warning?", defval: true, group: "Debug" }
];
var plotConfig = [];
var metadata = {
  title: "Market Profile with TPO",
  shortTitle: "Market Profile with TPO",
  overlay: true
};
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var ge = (a, b) => a - b >= -EPS;
var le = (a, b) => b - a >= -EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
var BLACK = "#363A45";
var RED = "#FF5252";
var WHITE = "#FFFFFF";
var LABEL_TEXT = "#363A45";
var TPO_NAME_LIST = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
  "!",
  "@",
  "#",
  "$",
  "%",
  "&",
  "*"
];
function get(arr, index) {
  if (Number.isNaN(index) || index < 0 || index >= arr.length) {
    throw new Error(`In 'array.get()' function. Index ${Number.isNaN(index) ? "na" : index} is out of bounds, array size is ${arr.length}.`);
  }
  return arr[index];
}
var indexOf = (arr, v) => arr.findIndex((x) => eq(x, v));
var lastIndexOf = (arr, v) => {
  for (let k = arr.length - 1; k >= 0; k--)
    if (eq(arr[k], v))
      return k;
  return -1;
};
var arrMax = (arr) => arr.length === 0 ? NaN : Math.max(...arr);
var arrMin = (arr) => arr.length === 0 ? NaN : Math.min(...arr);
var int = (x) => Math.trunc(x);
var sameColor = (a, b) => color.r(a) === color.r(b) && color.g(a) === color.g(b) && color.b(a) === color.b(b) && color.t(a) === color.t(b);
function buildVA(pocIndex, tpo, vaPct) {
  let left = math.round(tpo.reduce((s, v) => s + v, 0) * vaPct - get(tpo, pocIndex));
  const mid = math.round((tpo.length - 1) / 2);
  let VAL = pocIndex;
  let VAH = pocIndex;
  const max = tpo.length - 1;
  for (let i = 0; i <= max; i++) {
    if (!(left > 0))
      continue;
    let up2 = 0;
    let up1 = 0;
    let dn1 = 0;
    let dn2 = 0;
    if (VAH === max) {
      up2 = 0;
      up1 = 0;
    } else if (VAH + 1 === max) {
      up2 = 0;
      up1 = get(tpo, VAH + 1);
    } else {
      up2 = get(tpo, VAH + 2);
      up1 = get(tpo, VAH + 1);
    }
    if (VAL === 0) {
      dn2 = 0;
      dn1 = 0;
    } else if (VAL - 1 === 0) {
      dn2 = 0;
      dn1 = get(tpo, VAL - 1);
    } else {
      dn2 = get(tpo, VAL - 2);
      dn1 = get(tpo, VAL - 1);
    }
    const dH = Math.abs(VAH - mid);
    const dL = Math.abs(VAL - mid);
    const up = up1 + up2;
    const dn = dn1 + dn2;
    const oneRow = () => {
      if (up1 > dn1) {
        left -= up1;
        VAH += 1;
      } else if (up1 < dn1) {
        left -= dn1;
        VAL -= 1;
      } else if (dH < dL) {
        left -= up1;
        VAH += 1;
      } else {
        left -= dn1;
        VAL -= 1;
      }
    };
    if (VAH + 2 <= max && VAL - 2 >= 0) {
      if (up > dn && left - up >= 0) {
        left -= up;
        VAH += 2;
      } else if (dn > up && left - dn >= 0) {
        left -= dn;
        VAL -= 2;
      } else if (up > dn && left - up1 >= 0) {
        left -= up;
        VAH += 2;
      } else if (dn > up && left - dn1 >= 0) {
        left -= up;
        VAH += 2;
      } else if (up === dn) {
        if (dH < dL && left - up >= 0) {
          left -= up;
          VAH += 2;
        } else if (dH > dL && left - dn >= 0) {
          left -= dn;
          VAL -= 2;
        } else if (dH === dL && left - dn >= 0) {
          left -= dn;
          VAL -= 2;
        } else if (dH < dL) {
          left -= up1;
          VAH += 1;
        } else {
          left -= dn1;
          VAL -= 1;
        }
      } else {
        oneRow();
      }
    } else if (VAH + 1 === max || VAL - 1 === 0) {
      oneRow();
    }
  }
  return [VAL, VAH];
}
function calculate(bars, inputs = {}, chart) {
  const cfg = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const mintick = mintickOf(chart);
  const symbolType = symbolTypeOf(chart);
  const exchangeTz = timezoneOf(chart);
  const valueAreaPct = cfg.valueAreaPct / 100;
  const tickBarsBackInput = Math.trunc(cfg.tickBarsBack);
  let option24hr = cfg.sessionOption24hr;
  if (symbolType === "stock" || symbolType === "economic" || symbolType === "cfd")
    option24hr = true;
  const known = ["stock", "futures", "index", "forex", "crypto", "fund", "dr", "economic", "cfd"];
  const tz = known.includes(symbolType) ? "Etc/UTC" : exchangeTz;
  const tfInfo = timeframe.info(chartTimeframe(bars, chart) || "1D");
  const unit = n > 0 && bars[0].time >= 1e12 ? 1 : 1e3;
  const tMs = (i) => bars[i].time * unit;
  const sessionContexts = /* @__PURE__ */ new Map();
  const sessTime = (i, session) => {
    let ctx = sessionContexts.get(session);
    if (!ctx) {
      ctx = { timeframe: tfInfo.period, timezone: tz, session, timeUnit: "ms" };
      sessionContexts.set(session, ctx);
    }
    return periodTime(tMs(i), "1440", ctx, session, tz);
  };
  const sess24hr = `0000-0000:${cfg.sessDays}`;
  const sessions = [
    { session: `${cfg.sess1Time}:${cfg.sessDays}`, show: cfg.showSess1, name: cfg.sess1Name },
    { session: `${cfg.sess2Time}:${cfg.sessDays}`, show: cfg.showSess2, name: cfg.sess2Name },
    { session: `${cfg.sess3Time}:${cfg.sessDays}`, show: cfg.showSess3, name: cfg.sess3Name },
    { session: `${cfg.sess4Time}:${cfg.sessDays}`, show: cfg.showSess4, name: cfg.sess4Name }
  ];
  const sessionSites = sessions.map(() => ({ prevT: NaN, since: NaN }));
  let mode;
  let whichFixed = 0;
  if (tfInfo.ismonthly) {
    mode = "year";
    whichFixed = -4;
  } else if (tfInfo.isweekly) {
    mode = "year";
    whichFixed = -3;
  } else if (tfInfo.isdaily) {
    mode = "month";
    whichFixed = -2;
  } else if (option24hr && tfInfo.multiplier > 5 && tfInfo.isminutes) {
    mode = "dayofweek";
    whichFixed = -1;
  } else if (tfInfo.multiplier <= 5 && tfInfo.isminutes) {
    mode = "hour";
    whichFixed = 5;
  } else if (tfInfo.isseconds) {
    mode = "minute";
    whichFixed = 6;
  } else
    mode = "sessions";
  const field = (i) => {
    const t = tMs(i);
    switch (mode) {
      case "year":
        return pineTime.year(t, exchangeTz);
      case "month":
        return pineTime.month(t, exchangeTz);
      case "dayofweek":
        return pineTime.dayofweek(t, exchangeTz);
      case "hour":
        return pineTime.hour(t, exchangeTz);
      default:
        return pineTime.minute(t, exchangeTz);
    }
  };
  let prevField = NaN;
  let since = NaN;
  const smaHigh = callsite.sma();
  const smaLow = callsite.sma();
  const tickSize = new Array(n).fill(NaN);
  const openTick = new Array(n).fill(NaN);
  const H = (i) => i >= 0 ? bars[i].high : NaN;
  const L = (i) => i >= 0 ? bars[i].low : NaN;
  const tpoNames = [];
  const lines = /* @__PURE__ */ new Set();
  const boxes = /* @__PURE__ */ new Set();
  const labels = /* @__PURE__ */ new Set();
  let labelIds = [];
  let boxIDs = [];
  const lastBoxIDs = [];
  const lineIDs = [null, null, null];
  const lastLineIDs = [];
  let redPill = null;
  const delLine = (l) => {
    if (l)
      lines.delete(l);
  };
  const delBox = (b) => {
    if (b)
      boxes.delete(b);
  };
  const delLabel = (l) => {
    if (l)
      labels.delete(l);
  };
  const newLine = (x1, y, x2, css) => {
    const l = { x1, y, x2, color: css };
    lines.add(l);
    return l;
  };
  const last = n - 1;
  const lastIsConfirmedHistory = lastBarConfirmedOf(chart) && chart?.realtime !== true;
  let totalTpoCount = 0;
  let lastTick = NaN;
  let lastSessStart = 0;
  let lastInSession = false;
  let lastWhich = 0;
  for (let i = 0; i < n; i++) {
    const { open, high, low, close } = bars[i];
    let isInSession = false;
    let sessStart = i;
    let whichSess = 0;
    const tickBarsBack = tickBarsBackInput > i + 1 ? i + 1 : tickBarsBackInput;
    if (mode === "sessions") {
      let taken = -1;
      for (let k = 0; k < 4 && taken < 0; k++) {
        if (!Number.isNaN(sessTime(i, sessions[k].session)) && sessions[k].show)
          taken = k;
      }
      if (taken >= 0) {
        const site = sessionSites[taken];
        const t = sessTime(i, sessions[taken].session);
        const started = Number.isNaN(site.prevT) && !Number.isNaN(t) || lt(site.prevT, t);
        site.prevT = t;
        site.since = started ? 0 : Number.isNaN(site.since) ? NaN : site.since + 1;
        isInSession = true;
        sessStart = Number.isNaN(site.since) ? 0 : site.since;
        whichSess = taken + 1;
      } else {
        isInSession = false;
        sessStart = 0;
        whichSess = 5;
      }
    } else {
      const v = field(i);
      const changed = !Number.isNaN(prevField) && v !== prevField;
      prevField = v;
      since = changed ? 0 : Number.isNaN(since) ? NaN : since + 1;
      sessStart = Number.isNaN(since) ? 0 : since;
      whichSess = whichFixed;
      isInSession = mode === "year" || mode === "month" ? true : !Number.isNaN(sessTime(i, sess24hr));
    }
    if (symbolType === "economic")
      isInSession = false;
    const sessStartBar = i - sessStart;
    let tick;
    if (cfg.autoTickSize && sessStart === 0) {
      const avgBarHt = smaHigh(i, high, tickBarsBack) - smaLow(i, low, tickBarsBack);
      let auto = math.round_to_mintick(avgBarHt / cfg.targetSessionHt, mintick);
      if (auto === 0)
        auto = mintick;
      tick = auto;
    } else if (sessStart === 0) {
      tick = Math.trunc(cfg.manTickSize) * mintick;
    } else {
      tick = i - sessStart >= 0 ? tickSize[i - sessStart] : NaN;
    }
    tickSize[i] = tick;
    const halfTick = math.round_to_mintick(tick * 0.5, mintick);
    const requiredNames = sessStart - tpoNames.length;
    const nameMult = int(tpoNames.length / TPO_NAME_LIST.length);
    if (requiredNames >= 0) {
      for (let k = 0; k <= requiredNames; k++)
        tpoNames.push(get(TPO_NAME_LIST, tpoNames.length - TPO_NAME_LIST.length * nameMult));
    }
    let highestHigh = high;
    let lowestLow = low;
    for (let k = 0; k <= sessStart; k++) {
      if (gt(H(i - k), highestHigh))
        highestHigh = H(i - k);
      if (lt(L(i - k), lowestLow))
        lowestLow = L(i - k);
    }
    const tpoMax = int(highestHigh / tick) * tick;
    const tpoMin = int(lowestLow / tick) * tick;
    const tpoRows = (tpoMax - tpoMin) / tick;
    openTick[i] = int(open / tick) * tick;
    const tpoMid = math.round_to_mintick((tpoMin + tpoMax) / 2, mintick);
    totalTpoCount = 0;
    delLabel(redPill);
    const tpoPrice = [];
    const tpoLength = [];
    if (isInSession) {
      if (sessStart === 0) {
        lastBoxIDs.push(...boxIDs);
        if (lastLineIDs.length > 497)
          for (let k = 0; k < 3; k++)
            delLine(lastLineIDs.shift());
        lastLineIDs.push(...lineIDs);
        lineIDs[0] = null;
        lineIDs[1] = null;
        lineIDs[2] = null;
        boxIDs = [];
      }
      for (const b of boxIDs)
        delBox(b);
      boxIDs = [];
      for (const l of labelIds)
        delLabel(l);
      labelIds = [];
      for (let r = 0; le(r, tpoRows); r++) {
        const priceTickMin = tpoMin + r * tick;
        const priceTickMax = priceTickMin + tick - mintick;
        let count = 0;
        for (let k = 0; k <= sessStart; k++)
          if (ge(H(i - k), priceTickMin) && le(L(i - k), priceTickMax))
            count += 1;
        tpoLength.push(count);
        tpoPrice.push(priceTickMin);
      }
      totalTpoCount = tpoLength.reduce((s, v) => s + v, 0);
      const maxTpos = arrMax(tpoLength);
      let tpoPoc;
      if (indexOf(tpoLength, maxTpos) === lastIndexOf(tpoLength, maxTpos)) {
        tpoPoc = get(tpoPrice, indexOf(tpoLength, maxTpos));
      } else {
        const possiblePrice = [];
        const possibleDist = [];
        for (let k = 0; k < tpoLength.length; k++) {
          if (tpoLength[k] === maxTpos) {
            possiblePrice.push(tpoPrice[k]);
            possibleDist.push(Math.abs(tpoPrice[k] - tpoMid));
          }
        }
        let counter = 0;
        const candidates = possiblePrice.length;
        for (let k = 0; k < candidates; k++) {
          if (possiblePrice.length > counter) {
            if (!eq(arrMin(possibleDist), possibleDist[counter])) {
              possibleDist.splice(counter, 1);
              possiblePrice.splice(counter, 1);
            } else {
              counter += 1;
            }
          }
        }
        tpoPoc = get(possiblePrice, 0);
      }
      const pocIndex = indexOf(tpoPrice, tpoPoc);
      const [valIndex, vahIndex] = buildVA(pocIndex, tpoLength, valueAreaPct);
      const tpoVal = get(tpoPrice, valIndex);
      const tpoVah = get(tpoPrice, vahIndex);
      let lastBoxColor = cfg.outOfValueTpoColor;
      for (let r = 0; le(r, tpoRows); r++) {
        const priceTickMin = get(tpoPrice, r);
        const priceTickMax = priceTickMin + tick;
        const rowData = [];
        for (let k = sessStart; k >= 0; k--)
          if (ge(H(i - k), priceTickMin) && lt(L(i - k), priceTickMax))
            rowData.push(sessStart - k);
        const numOfTpos = rowData.length;
        const leftSide = sessStartBar;
        const isPoc = eq(priceTickMin, tpoPoc);
        if (isPoc) {
          delLine(lineIDs[0]);
          lineIDs[0] = newLine(leftSide, priceTickMin + halfTick, i + 1, cfg.pocLineColor);
        }
        const rightSide = sessStartBar + numOfTpos;
        const isInValue = ge(priceTickMin, tpoVal) && le(priceTickMin, tpoVah);
        if (eq(priceTickMin, tpoVah)) {
          delLine(lineIDs[1]);
          lineIDs[1] = newLine(leftSide, priceTickMax, i + 1, cfg.inValueLineColor);
        }
        if (eq(priceTickMin, tpoVal)) {
          delLine(lineIDs[2]);
          lineIDs[2] = newLine(leftSide, priceTickMin, i + 1, cfg.inValueLineColor);
        }
        const boxColor = isPoc ? cfg.pocBoxColor : isInValue ? cfg.inValueBoxColor : cfg.outOfValueBoxColor;
        const transparency = isInValue ? cfg.inValueBoxTransparency : cfg.outOfValueBoxTransparency;
        const lastBox = boxIDs.length > 0 ? boxIDs[boxIDs.length - 1] : null;
        if (lastBox && rightSide === lastBox.right && !isPoc && !eq(lastBox.bottom, tpoPoc) && sameColor(lastBoxColor, boxColor)) {
          lastBox.top = priceTickMax;
        } else {
          if (boxIDs.length + lastBoxIDs.length > 499 && lastBoxIDs.length > 0)
            delBox(lastBoxIDs.shift());
          if (boxIDs.length + lastBoxIDs.length > 499 && boxIDs.length > 0)
            delBox(boxIDs.shift());
          const box = {
            left: leftSide,
            top: priceTickMax,
            right: rightSide,
            bottom: priceTickMin,
            bg: String(color.new(boxColor, transparency))
          };
          boxes.add(box);
          boxIDs.push(box);
        }
        if (cfg.plotTpoLetters && i === last) {
          for (let k = 0; k < rowData.length; k++) {
            if (labelIds.length > 499)
              delLabel(labelIds.shift());
            const letterIndex = rowData[k];
            const openIdx = i - (sessStart - letterIndex);
            const atOpen = openIdx >= 0 && eq(priceTickMin, openTick[openIdx]);
            const tpoColor = isPoc ? cfg.pocTpoColor : atOpen ? cfg.openColor : isInValue ? cfg.inValueTpoColor : cfg.outOfValueTpoColor;
            const label = { x: leftSide + k, y: priceTickMin, text: cfg.tpoLetterSpace + get(tpoNames, letterIndex), textColor: tpoColor };
            labels.add(label);
            labelIds.push(label);
          }
        }
        lastBoxColor = boxColor;
      }
      const currPriceY = int(close / tick) * tick;
      const found = indexOf(tpoPrice, currPriceY);
      const currPriceYIndex = found >= 0 ? found : sessStartBar;
      const currPriceX = get(tpoLength, currPriceYIndex) + sessStartBar;
      redPill = { x: currPriceX, y: currPriceY, text: cfg.currPriceText, textColor: LABEL_TEXT };
      labels.add(redPill);
    }
    if (!isInSession || i === last && lastIsConfirmedHistory)
      delLabel(redPill);
    lastTick = tick;
    lastSessStart = sessStart;
    lastInSession = isInSession;
    lastWhich = whichSess;
  }
  const tables = [];
  if (n > 0) {
    const frame = { frameColor: BLACK, frameWidth: 2 };
    tables.push({ position: "bottom_right", columns: 1, rows: 20, bgColor: cfg.infoTableColor, ...frame, cells: [] });
    const cells = [];
    if (cfg.showTpoInfo) {
      const currentSess = lastWhich === -4 ? "Monthly" : lastWhich === -3 ? "Weekly" : lastWhich === -2 ? "Daily" : lastWhich === -1 ? "24Hr" : lastWhich >= 1 && lastWhich <= 4 ? sessions[lastWhich - 1].name : lastWhich === 5 ? "1 Hour" : lastWhich === 6 ? "1 Minute" : "n/a";
      const currentBar = lastInSession ? get(tpoNames, lastSessStart) : "n/a";
      const texts = [
        `Ticks: ${str.tostring(lastTick / mintick)}`,
        `Tick Size: $${str.tostring(lastTick)}`,
        `Total TPOs: ${str.tostring(totalTpoCount)}`,
        `Current Bar: ${currentBar}`,
        `Current Session: ${currentSess}`
      ];
      texts.forEach((text, row) => cells.push({
        column: 0,
        row,
        text,
        textColor: row === 2 && totalTpoCount > 495 ? RED : cfg.infoTableTextColor,
        textSize: cfg.infoTableTxtSize
      }));
    }
    tables.push({ position: "top_right", columns: 1, rows: 5, bgColor: cfg.infoTableColor, ...frame, cells });
    const warning = totalTpoCount > 495 && cfg.showWarning ? [{ column: 0, row: 0, text: "Please Increase Tick Size\nuntil under 500 Total TPOs", textColor: WHITE, textSize: "large" }] : [];
    tables.push({ position: "middle_right", columns: 1, rows: 1, bgColor: RED, ...frame, cells: warning });
  }
  const interval = barInterval(bars);
  const T = (index) => barTime(bars, index, interval);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: {},
    lines: [...lines].map((l) => ({ time1: T(l.x1), price1: l.y, time2: T(l.x2), price2: l.y, color: l.color })),
    boxes: [...boxes].map((b) => ({
      time1: T(b.left),
      price1: b.top,
      time2: T(b.right),
      price2: b.bottom,
      bgColor: b.bg,
      borderColor: "transparent"
    })),
    labels: [...labels].map((l) => ({
      time: T(l.x),
      price: l.y,
      text: l.text,
      textColor: l.textColor,
      style: "none",
      textAlign: "left",
      size: cfg.tpoTxtSize
    })),
    tables
  };
}
var MarketProfileWithTpo = {
  calculate,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig
};
export {
  MarketProfileWithTpo,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

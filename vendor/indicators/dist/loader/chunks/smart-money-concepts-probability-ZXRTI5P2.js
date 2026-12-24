import {
  backgroundColorOf,
  foregroundColorOf,
  tickerOf
} from "./chunk-H55OUSQC.js";
import {
  chartTimeframe
} from "./chunk-CWB3MYXU.js";
import {
  barTime
} from "./chunk-KSXRRFTI.js";
import {
  PivotStep,
  createBarRun,
  fullResult
} from "./chunk-ARMM6ERM.js";
import "./chunk-633XBUJ6.js";

// src/community/smart-money-concepts-probability.ts
import { math, str, color } from "oakscriptjs";
var hasAlertFunction = true;
var defaultInputs = {
  prd: 20,
  s1: true,
  resp: 7,
  bull: true,
  bull2: "#08EC7E",
  bull3: "#08EC7E",
  bear: true,
  bear2: "#FF2222",
  bear3: "#FF2222",
  showPD: true,
  prem: "rgba(255, 34, 34, 0.2)",
  disc: "rgba(8, 236, 126, 0.2)",
  hlloc: "Right",
  alertTicker: true,
  alertTimeframe: true,
  alertProbability: true
};
var ALERT_GROUP = "Any alert() function call";
var inputConfig = [
  { id: "prd", type: "int", title: "Structure Period", defval: 20, min: 1 },
  { id: "s1", type: "bool", title: "Structure Response  ", defval: true, inline: "resp" },
  { id: "resp", type: "int", title: "", defval: 7, min: 1, inline: "resp" },
  { id: "bull", type: "bool", title: "Bullish Structure     ", defval: true, inline: "Bullish" },
  { id: "bull2", type: "color", title: "", defval: "#08EC7E", inline: "Bullish" },
  { id: "bull3", type: "color", title: "", defval: "#08EC7E", inline: "Bullish" },
  { id: "bear", type: "bool", title: "Bearish Structure    ", defval: true, inline: "Bearish" },
  { id: "bear2", type: "color", title: "", defval: "#FF2222", inline: "Bearish" },
  { id: "bear3", type: "color", title: "", defval: "#FF2222", inline: "Bearish" },
  { id: "showPD", type: "bool", title: "Premium & Discount", defval: true, inline: "pd" },
  { id: "prem", type: "color", title: "", defval: "rgba(255, 34, 34, 0.2)", inline: "pd" },
  { id: "disc", type: "color", title: "", defval: "rgba(8, 236, 126, 0.2)", inline: "pd" },
  { id: "hlloc", type: "string", title: "", defval: "Right", options: ["Left", "Right"], inline: "pd" },
  { id: "alertTicker", type: "bool", title: "Ticker ID", defval: true, group: ALERT_GROUP },
  { id: "alertTimeframe", type: "bool", title: "Timeframe", defval: true, group: ALERT_GROUP },
  { id: "alertProbability", type: "bool", title: "Probability Percentage", defval: true, group: ALERT_GROUP }
];
var plotConfig = [];
var metadata = {
  title: "Smart Money Concepts Probability (Expo)",
  shortTitle: "Smart Money Concepts Probability (Expo)",
  overlay: true
};
var GRAY = "#787B86";
var GREEN = "#4CAF50";
var RED = "#FF5252";
var MAX_OBJECTS = 500;
var EPS = 1e-10;
var gt = (a, b) => a - b > EPS;
var lt = (a, b) => b - a > EPS;
var eq = (a, b) => Math.abs(a - b) <= EPS;
function add(list, held, o) {
  list.push(o);
  if (list.length > MAX_OBJECTS + 5) {
    for (let k = 0; k < list.length && list.length > MAX_OBJECTS; ) {
      if (held.has(list[k]))
        k++;
      else
        list.splice(k, 1);
    }
  }
  return o;
}
function study(inputs) {
  const cfg = { ...defaultInputs, ...inputs };
  const prd = Math.trunc(cfg.prd);
  const back = cfg.s1 ? Math.trunc(cfg.resp) : prd;
  const at = (x, i) => i >= 0 ? x[i] : NaN;
  const alertOn = [cfg.alertTicker, cfg.alertTimeframe, cfg.alertProbability];
  return {
    // timeframe.period of the alert messages: from the bar gaps
    key: (bars, chart) => chartTimeframe(bars, chart),
    init(bars, chart) {
      const hi = { x1: NaN, x2: NaN, y: NaN, color: cfg.bear2 };
      const lo = { x1: NaN, x2: NaN, y: NaN, color: cfg.bull2 };
      const prob1 = { x: NaN, y: NaN, text: "", textColor: foregroundColorOf(chart), style: "label_left" };
      const prob2 = { x: NaN, y: NaN, text: "", textColor: foregroundColorOf(chart), style: "label_left" };
      const s = {
        pvtHi: new PivotStep(prd, prd, true),
        pvtLo: new PivotStep(prd, prd, false),
        hi,
        lo,
        prob1,
        prob2,
        held: /* @__PURE__ */ new Set([hi, lo, prob1, prob2]),
        // alert() calls: syminfo.ticker and timeframe.period (v5: "D" for 1D) of the messages
        ticker: tickerOf(chart),
        period: chartTimeframe(bars, chart).replace(/^1([DWM])$/, "$1"),
        UpH: [],
        DnH: [],
        alertCalls: [],
        steps: [],
        vars: {
          lines: [],
          labels: [],
          vals: Array.from({ length: 9 }, () => [0, 0, 0, 0]),
          txt: ["", ""],
          Up: NaN,
          Dn: NaN,
          iUp: NaN,
          iDn: NaN,
          pos: 0
        },
        lists: [],
        series: []
      };
      s.steps = [s.pvtHi, s.pvtLo];
      s.lists = [s.alertCalls];
      s.series = [s.UpH, s.DnH];
      return s;
    },
    copyVars: (v) => ({ ...v, lines: v.lines.slice(), labels: v.labels.slice(), vals: v.vals.map((r) => r.slice()), txt: v.txt.slice() }),
    bar(s, i, bars) {
      const bar = bars[i];
      const v = s.vars;
      const { lines, labels, vals, txt } = v;
      const held = s.held;
      if (i === 0) {
        for (const l of [s.hi, s.lo])
          add(lines, held, l);
        for (const l of [s.prob1, s.prob2])
          add(labels, held, l);
      }
      const Up1 = v.Up;
      const Dn1 = v.Dn;
      const iUp1 = v.iUp;
      const iDn1 = v.iDn;
      const pos1 = i > 0 ? v.pos : NaN;
      v.Up = math.max(Up1, bar.high);
      v.Dn = math.min(Dn1, bar.low);
      const pvtHi = s.pvtHi.step(i, bar.high);
      const pvtLo = s.pvtLo.step(i, bar.low);
      if (!isNaN(pvtHi) && pvtHi !== 0)
        v.Up = pvtHi;
      if (!isNaN(pvtLo) && pvtLo !== 0)
        v.Dn = pvtLo;
      const { Up, Dn } = v;
      s.UpH[i] = Up;
      s.DnH[i] = Dn;
      if (gt(Up, Up1)) {
        v.iUp = i;
        const centerBull = math.round((iUp1 + i) / 2);
        const flat = eq(Up1, at(s.UpH, i - back));
        const draw = (text) => {
          if (!cfg.bull)
            return;
          add(labels, held, { x: centerBull, y: Up1, text, textColor: cfg.bull3, style: "label_down" });
          add(lines, held, { x1: iUp1, x2: i, y: Up1, color: cfg.bull2 });
        };
        if (v.pos <= 0) {
          draw("CHoCH");
          v.pos = 1;
          vals[6][0] += 1;
        } else if (v.pos === 1 && flat) {
          draw("SMS");
          v.pos = 2;
          vals[6][1] += 1;
        } else if (v.pos > 1 && flat) {
          draw("BMS");
          v.pos += 1;
          vals[6][2] += 1;
        }
      } else if (lt(Up, Up1)) {
        v.iUp = i - prd;
      }
      if (lt(Dn, Dn1)) {
        v.iDn = i;
        const centerBear = math.round((iDn1 + i) / 2);
        const flat = eq(Dn1, at(s.DnH, i - back));
        const draw = (text) => {
          if (!cfg.bear)
            return;
          add(labels, held, { x: centerBear, y: Dn1, text, textColor: cfg.bear3, style: "label_up" });
          add(lines, held, { x1: iDn1, x2: i, y: Dn1, color: cfg.bear2 });
        };
        if (v.pos >= 0) {
          draw("CHoCH");
          v.pos = -1;
          vals[7][0] += 1;
        } else if (v.pos === -1 && flat) {
          draw("SMS");
          v.pos = -2;
          vals[7][1] += 1;
        } else if (v.pos < -1 && flat) {
          draw("BMS");
          v.pos -= 1;
          vals[7][2] += 1;
        }
      } else if (gt(Dn, Dn1)) {
        v.iDn = i - prd;
      }
      const pos = v.pos;
      if (!isNaN(pos1) && pos !== pos1) {
        if (pos > 0 && pos1 > 0 || pos < 0 && pos1 < 0) {
          if (lt(vals[8][0], vals[8][1]))
            vals[8][2] += 1;
          else
            vals[8][3] += 1;
        } else if (gt(vals[8][0], vals[8][1])) {
          vals[8][2] += 1;
        } else {
          vals[8][3] += 1;
        }
        const [buC0, , buC1] = vals[0];
        const [buS0, , buS1] = vals[1];
        const [buB0, , buB1] = vals[2];
        const [beC0, , beC1] = vals[3];
        const [beS0, , beS1] = vals[4];
        const [beB0, , beB1] = vals[5];
        const [tbuC, tbuS, tbuB] = vals[6];
        const [tbeC, tbeS, tbeB] = vals[7];
        const set = (row2, col, count, total) => {
          vals[row2][col] = count + 1;
          vals[row2][col + 1] = math.round((count + 1) / total * 100, 2);
        };
        if ((pos1 === 1 || pos1 === 0) && pos < 0)
          set(0, 0, buC0, tbuC);
        if ((pos1 === 1 || pos1 === 0) && pos === 2)
          set(0, 2, buC1, tbuC);
        if (pos1 === 2 && pos < 0)
          set(1, 0, buS0, tbuS);
        if (pos1 === 2 && pos > 2)
          set(1, 2, buS1, tbuS);
        if (pos1 > 2 && pos < 0)
          set(2, 0, buB0, tbuB);
        if (pos1 > 2 && pos > pos1)
          set(2, 2, buB1, tbuB);
        if ((pos1 === -1 || pos1 === 0) && pos > 0)
          set(3, 0, beC0, tbeC);
        if ((pos1 === -1 || pos1 === 0) && pos === -2)
          set(3, 2, beC1, tbeC);
        if (pos1 === -2 && pos > 0)
          set(4, 0, beS0, tbeS);
        if (pos1 === -2 && pos < -2)
          set(4, 2, beS1, tbeS);
        if (pos1 < -2 && pos > 0)
          set(5, 0, beB0, tbeB);
        if (pos1 < -2 && pos < pos1)
          set(5, 2, beB1, tbeB);
        const row = pos === 1 ? 0 : pos === 2 ? 1 : pos > 2 ? 2 : pos === -1 ? 3 : pos === -2 ? 4 : pos < -2 ? 5 : -1;
        const name = row < 0 ? "" : row === 0 || row === 3 ? "SMS: " : "BMS: ";
        const val1 = row < 0 ? NaN : vals[row][1];
        const val2 = row < 0 ? NaN : vals[row][3];
        txt[0] = "CHoCH: " + str.tostring(val1, "percent");
        txt[1] = name + str.tostring(val2, "percent");
        vals[8][0] = val1;
        vals[8][1] = val2;
        if (alertOn.includes(true)) {
          const parts = [s.ticker, s.period, txt.join("\n")].filter((_, k) => alertOn[k]);
          s.alertCalls.push({ time: bar.time, message: parts.join("\n"), freq: "once_per_bar_close" });
        }
      }
    },
    result(s, bars, chart) {
      const CHART_BG = backgroundColorOf(chart);
      const CHART_FG = foregroundColorOf(chart);
      const n = bars.length;
      const { vals, txt, Up, Dn, iUp, iDn, pos } = s.vars;
      const hi = { ...s.hi };
      const lo = { ...s.lo };
      const prob1 = { ...s.prob1 };
      const prob2 = { ...s.prob2 };
      const boxes = [];
      let fillColor = "transparent";
      if (n > 0) {
        const b = n - 1;
        if (cfg.showPD) {
          const loc = cfg.hlloc === "Left" ? math.min(iUp, iDn) : math.max(iUp, iDn);
          hi.x1 = loc;
          hi.x2 = b;
          hi.y = Up;
          lo.x1 = loc;
          lo.x2 = b;
          lo.y = Dn;
          fillColor = String(color.new(GRAY, 90));
          const range = Up - Dn;
          boxes.push(
            { left: loc, top: Up - range * 0.1, right: b, bottom: Up - range * 0.25, bg: cfg.prem },
            { left: loc, top: Dn + range * 0.25, right: b, bottom: Dn + range * 0.1, bg: cfg.disc },
            { left: loc, top: Up - range * 0.45, right: b, bottom: Dn + range * 0.45, bg: String(color.new(GRAY, 80)) }
          );
        }
        prob1.x = b;
        prob1.y = Up;
        prob1.text = pos < 0 ? txt[0] : txt[1];
        prob2.x = b;
        prob2.y = Dn;
        prob2.text = pos > 0 ? txt[0] : txt[1];
      }
      const placed = /* @__PURE__ */ new Map([[s.hi, hi], [s.lo, lo], [s.prob1, prob1], [s.prob2, prob2]]);
      const lines = s.vars.lines.map((l) => placed.get(l) ?? l);
      const labels = s.vars.labels.map((l) => placed.get(l) ?? l);
      const W = vals[8][2];
      const L = vals[8][3];
      const WR = math.round(W / (W + L) * 100, 2);
      const tblVals = ["WIN: " + str.tostring(W), "LOSS: " + str.tostring(L), "Profitability: " + str.tostring(WR, "percent")];
      const tblCol = [GREEN, RED, CHART_FG];
      const table = {
        position: "top_right",
        columns: 2,
        rows: 3,
        frameColor: String(color.new(GRAY, 50)),
        frameWidth: 3,
        borderColor: CHART_BG,
        borderWidth: -2,
        cells: n > 0 ? tblVals.map((text, row) => ({
          column: 0,
          row,
          text,
          textHAlign: "center",
          bgColor: CHART_BG,
          textColor: tblCol[row],
          textSize: "auto"
        })) : []
      };
      const T = (index) => barTime(bars, index);
      const drawn = (l) => !isNaN(l.x1) && !isNaN(l.x2) && !isNaN(l.y);
      const lineOut = (l) => ({ time1: T(l.x1), price1: l.y, time2: T(l.x2), price2: l.y, color: l.color });
      return {
        metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
        plots: {},
        // an object with an na coordinate is not drawn
        lines: lines.filter(drawn).map(lineOut),
        linefills: drawn(hi) && drawn(lo) ? [{ line1: lineOut(hi), line2: lineOut(lo), color: fillColor }] : [],
        boxes: boxes.filter((x) => !isNaN(x.left) && !isNaN(x.top) && !isNaN(x.bottom)).map((x) => ({
          time1: T(x.left),
          price1: x.top,
          time2: T(x.right),
          price2: x.bottom,
          bgColor: x.bg,
          borderColor: "transparent"
        })),
        labels: labels.filter((l) => !isNaN(l.x) && !isNaN(l.y)).map((l) => ({
          time: T(l.x),
          price: l.y,
          text: l.text,
          color: "transparent",
          textColor: l.textColor,
          style: l.style
        })),
        tables: [table],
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
var SmartMoneyConceptsProbability = {
  calculate,
  createRun,
  metadata,
  defaultInputs,
  inputConfig,
  plotConfig,
  hasAlertFunction
};
export {
  SmartMoneyConceptsProbability,
  calculate,
  createRun,
  defaultInputs,
  hasAlertFunction,
  inputConfig,
  metadata,
  plotConfig
};

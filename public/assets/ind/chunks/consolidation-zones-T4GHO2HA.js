import {
  alertStates
} from "./chunk-JJ5JHFUC.js";

// src/community/consolidation-zones.ts
import {
  ta,
  Series,
  line,
  resetDrawings,
  setDrawingBar,
  varDrawing,
  drawingOutputs
} from "oakscriptjs";
var defaultInputs = {
  period: 10,
  consLen: 5,
  paintcons: true,
  zonecol: "rgba(33, 150, 243, 0.3)"
};
var inputConfig = [
  { id: "period", type: "int", title: "Loopback Period", defval: 10, min: 2, max: 50 },
  { id: "consLen", type: "int", title: "Min Consolidation Length", defval: 5, min: 2, max: 20 },
  { id: "paintcons", type: "bool", title: "Paint Consolidation Area ", defval: true },
  { id: "zonecol", type: "color", title: "Zone Color", defval: "rgba(33, 150, 243, 0.3)" }
];
var plotConfig = [
  { id: "plot0", title: "Plot", color: "transparent", lineWidth: 1, style: "stepline" },
  { id: "plot1", title: "Plot", color: "transparent", lineWidth: 1, style: "stepline" }
];
var metadata = {
  title: "Consolidation Zones - Live",
  shortTitle: "Consolidation Zones - Live",
  overlay: true
};
var truthy = (x) => !Number.isNaN(x) && x !== 0;
function calculate(bars, inputs = {}) {
  const { period: prd, consLen: conslen, paintcons, zonecol } = { ...defaultInputs, ...inputs };
  const n = bars.length;
  const highSeries = new Series(bars, (b) => b.high);
  const lowSeries = new Series(bars, (b) => b.low);
  const hbArr = ta.highestbars(highSeries, prd).toArray();
  const lbArr = ta.lowestbars(lowSeries, prd).toArray();
  const hArr = ta.highest(highSeries, conslen).toArray();
  const lArr = ta.lowest(lowSeries, conslen).toArray();
  const dirArr = new Array(n).fill(0);
  const zzArr = new Array(n).fill(NaN);
  let dir = 0;
  let ppPrev = NaN;
  let conscnt = 0;
  let condhigh = NaN;
  let condlow = NaN;
  const plot0 = [];
  const plot1 = [];
  const fillColors = [];
  const upFlags = [], downFlags = [];
  resetDrawings();
  const upline = varDrawing();
  const dnline = varDrawing();
  for (let i = 0; i < n; i++) {
    setDrawingBar(i, i === n - 1);
    const hb = hbArr[i] === 0 ? bars[i].high : NaN;
    const lb = lbArr[i] === 0 ? bars[i].low : NaN;
    if (truthy(hb) && Number.isNaN(lb))
      dir = 1;
    else if (truthy(lb) && Number.isNaN(hb))
      dir = -1;
    dirArr[i] = dir;
    let zz;
    if (truthy(hb) && truthy(lb))
      zz = dir === 1 ? hb : lb;
    else
      zz = truthy(hb) ? hb : truthy(lb) ? lb : NaN;
    zzArr[i] = zz;
    let pp = NaN;
    for (let x = 0; x <= 1e3 && x <= i; x++) {
      if (dir !== dirArr[i - x])
        break;
      const z = zzArr[i - x];
      if (truthy(z)) {
        if (Number.isNaN(pp))
          pp = z;
        else {
          if (dirArr[i - x] === 1 && z > pp)
            pp = z;
          if (dirArr[i - x] === -1 && z < pp)
            pp = z;
        }
      }
    }
    let breakoutup = false;
    let breakoutdown = false;
    if (truthy(pp - ppPrev)) {
      if (conscnt > conslen) {
        if (pp > condhigh)
          breakoutup = true;
        if (pp < condlow)
          breakoutdown = true;
      }
      if (conscnt > 0 && pp <= condhigh && pp >= condlow)
        conscnt += 1;
      else
        conscnt = 0;
    } else {
      conscnt += 1;
    }
    ppPrev = pp;
    upFlags.push(breakoutup);
    downFlags.push(breakoutdown);
    if (conscnt >= conslen) {
      if (conscnt === conslen) {
        condhigh = hArr[i];
        condlow = lArr[i];
      } else {
        if (upline.value)
          line.delete(upline.value);
        if (dnline.value)
          line.delete(dnline.value);
        condhigh = Math.max(condhigh, bars[i].high);
        condlow = Math.min(condlow, bars[i].low);
      }
      upline.value = line.new(i, condhigh, i - conscnt, condhigh, "bar_index", "none", "#FF5252", "dashed");
      dnline.value = line.new(i, condlow, i - conscnt, condlow, "bar_index", "none", "#00E676", "dashed");
    }
    plot0.push({ time: bars[i].time, value: condhigh });
    plot1.push({ time: bars[i].time, value: condlow });
    fillColors.push(paintcons && conscnt > conslen ? zonecol : "transparent");
  }
  setDrawingBar(null);
  return {
    metadata: { title: metadata.title, shorttitle: metadata.shortTitle, overlay: metadata.overlay },
    plots: { plot0, plot1 },
    fills: [{ plot1: "plot0", plot2: "plot1", options: { color: zonecol }, colors: fillColors }],
    lines: drawingOutputs(bars).lines ?? [],
    // alertcondition(breakoutup, 'Breakout Up') / alertcondition(breakoutdown, 'Breakout Down')
    alerts: alertStates(alertConditions, bars, [upFlags, downFlags])
  };
}
var alertConditions = [
  { id: "alert0", title: "Breakout Up", message: "Breakout Up" },
  { id: "alert1", title: "Breakout Down", message: "Breakout Down" }
];
var ConsolidationZones = { calculate, metadata, defaultInputs, inputConfig, plotConfig, alertConditions };
export {
  ConsolidationZones,
  alertConditions,
  calculate,
  defaultInputs,
  inputConfig,
  metadata,
  plotConfig
};

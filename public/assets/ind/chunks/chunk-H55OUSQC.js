// src/chart-context.ts
import {
  MissingSymbolDataError
} from "oakscriptjs/script";
function symbolBarsOf(requests, chart) {
  const out = requests.map((r) => chart?.bars?.(r.symbol, r.timeframe));
  const missing = requests.filter((_, i) => out[i] === void 0);
  if (missing.length)
    throw new MissingSymbolDataError(missing);
  return out;
}
function mintickOf(chart) {
  if (chart?.mintick !== void 0)
    return chart.mintick;
  if (chart?.minmove !== void 0 && chart.pricescale !== void 0)
    return chart.minmove / chart.pricescale;
  return 0.01;
}
function sessionHoursOf(chart) {
  return (typeof chart?.session === "string" ? chart.session : chart?.session?.session) ?? "";
}
function timezoneOf(chart) {
  return chart?.timezone ?? "Etc/UTC";
}
function tickeridOf(chart) {
  return chart?.tickerid ?? "";
}
function tickerOf(chart) {
  const id = tickeridOf(chart);
  return id.includes(":") ? id.slice(id.indexOf(":") + 1) : id;
}
function symbolTypeOf(chart) {
  return chart?.symbolType ?? "";
}
function currencyOf(chart) {
  return chart?.currency ?? "USD";
}
function basecurrencyOf(chart) {
  if (chart?.basecurrency !== void 0)
    return chart.basecurrency ?? "";
  const type = symbolTypeOf(chart);
  if (type !== "crypto" && type !== "forex")
    return "";
  const pair = tickerOf(chart).replace(/\.P$/, "");
  const quote = currencyOf(chart);
  return pair.length > quote.length && pair.endsWith(quote) ? pair.slice(0, -quote.length) : "";
}
function rootOf(chart) {
  if (chart?.root !== void 0)
    return chart.root ?? "";
  const ticker = tickerOf(chart);
  if (symbolTypeOf(chart) !== "futures")
    return ticker;
  return ticker.replace(/\d+!$/, "").replace(/[FGHJKMNQUVXZ]\d{4}$/, "");
}
function foregroundColorOf(chart) {
  return chart?.foregroundColor ?? "#DBDBDB";
}
function backgroundColorOf(chart) {
  return chart?.backgroundColor ?? "#0F0F0F";
}
function lastBarConfirmedOf(chart) {
  return chart?.lastBarConfirmed ?? true;
}
function nowOf(chart) {
  return chart?.now ?? Date.now();
}
function visibleRangeOf(bars, chart) {
  const toMs = chart?.timeUnit === "ms" ? 1 : 1e3;
  const last = bars.length - 1;
  if (last < 0)
    return { left: 0, right: -1, leftTime: NaN, rightTime: NaN };
  const leftTime = chart?.leftVisibleBarTime ?? bars[0].time * toMs;
  const rightTime = chart?.rightVisibleBarTime ?? bars[last].time * toMs;
  let left = 0;
  while (left < last && bars[left].time * toMs < leftTime)
    left++;
  let right = last;
  while (right > 0 && bars[right].time * toMs > rightTime)
    right--;
  return { left, right, leftTime, rightTime };
}

export {
  symbolBarsOf,
  mintickOf,
  sessionHoursOf,
  timezoneOf,
  tickeridOf,
  tickerOf,
  symbolTypeOf,
  currencyOf,
  basecurrencyOf,
  rootOf,
  foregroundColorOf,
  backgroundColorOf,
  lastBarConfirmedOf,
  nowOf,
  visibleRangeOf
};

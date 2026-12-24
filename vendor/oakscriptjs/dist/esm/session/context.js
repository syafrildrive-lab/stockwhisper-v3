/**
 * The session of a chart context, for code that does not run a whole script (a port with its own bar loop).
 *
 * The same values as the script API gives (`time(tf)`, `time_close(tf)`, `time_tradingday`, `session.*`, the periods
 * of `request.security`), from the session, corrections and holidays of the context. Bar times are in the unit of
 * the context (`timeUnit`, seconds by default, as `Bar.time`); PineScript time values are returned in ms.
 *
 * @module session/context
 */
import { info, in_seconds } from '../timeframe/index.js';
import { afterCompletion, periodsOf, resample } from '../security/resample.js';
import { parseSessionString, sessionRun } from '../time/session.js';
import { SessionBars, sessionFlags, strayPeriods } from './bars.js';
import { TradingCalendar } from './calendar.js';
const toSpec = (s) => (typeof s === 'string' ? { session: s } : s);
const cache = new WeakMap();
/**
 * Session calendars of a chart context (cached per context object).
 * @throws Error when the context has no timeframe, time zone or session
 */
export function chartSessions(chart) {
    const cached = cache.get(chart);
    if (cached)
        return cached;
    const { timeframe, timezone, session } = chart;
    if (!timeframe || !timezone || !session) {
        throw new Error('The chart context needs timeframe, timezone and session for the session functions.');
    }
    const loaded = toSpec(session);
    const regular = chart.regularSession ? toSpec(chart.regularSession) : loaded;
    const out = {
        bars: new SessionBars(new TradingCalendar(timezone, loaded), timeframe),
        regular: new SessionBars(new TradingCalendar(timezone, { holidays: loaded.holidays, ...regular }), timeframe),
        unit: chart.timeUnit === 'ms' ? 1 : 1000,
    };
    cache.set(chart, out);
    return out;
}
/** Calendars of the `session` / `timezone` arguments before the cache restarts */
const MAX_ARGUMENT_CALENDARS = 64;
const argumentCalendars = new Map();
/**
 * Calendar of a session string read in a time zone, without corrections and holidays: it depends on these only, so
 * the calls with other timeframes or other chart contexts share it and its periods (a script often reads
 * `time(timeframe.period, s)` and `time("D", s)` on every bar).
 */
function argumentCalendar(timezone, session, rule, dayPlacement) {
    const key = `${rule}|${dayPlacement}|${timezone}|${session}`;
    let calendar = argumentCalendars.get(key);
    if (!calendar) {
        calendar = new TradingCalendar(timezone, { session }, rule, dayPlacement);
        if (argumentCalendars.size >= MAX_ARGUMENT_CALENDARS)
            argumentCalendars.clear();
        argumentCalendars.set(key, calendar);
    }
    return calendar;
}
/**
 * Calendar for the `session` / `timezone` arguments of `time(tf, session, timezone)`. Without both: the loaded
 * session. As in PineScript, an explicit time zone reads the symbol session hours in that zone without corrections
 * and holidays, and an explicit session follows PineScript's session string rules.
 */
function calendarFor(bars, chart, session, timezone, dayPlacement) {
    if (!session && !timezone)
        return { bars, test: false };
    const tz = timezone ?? chart.timezone;
    // a session string that is empty or does not start with a digit is the symbol session: "regular" the regular
    // hours, "extended" and any other name the loaded hours (PineScript)
    if (session !== undefined && parseSessionString(session) === null) {
        const name = session.trim();
        const symbol = name === 'regular' && chart.regularSession ? chart.regularSession : chart.session;
        return { bars: new SessionBars(argumentCalendar(tz, toSpec(symbol).session, 'symbol', false), bars.chart.period), test: true };
    }
    return {
        bars: new SessionBars(argumentCalendar(tz, session || toSpec(chart.session).session, session ? 'script' : 'symbol', dayPlacement), bars.chart.period),
        test: true,
        // a PineScript session string: the rules of time.inSession (runs ending at 0000, days around a clock change)
        inside: session ? (time) => sessionRun(time, session, tz, in_seconds(bars.chart.period) * 1000) !== null : undefined,
    };
}
/**
 * `time(tf, session, timezone)` / `time_close(tf, session, timezone)` of a bar, as PineScript computes them (#173):
 * an intraday timeframe tests the bar with the session rules of time.inSession and aligns its periods on the start
 * of the run that contains the bar; "D" tests the bar against the day's session period (the calendar; the time
 * between two runs of a day is inside it, #182); a timeframe of more than one day ("2D", "W", "M") has no test and
 * keeps the period's time. `bars` is the calendar of the loaded session (`chartSessions(chart).bars`).
 */
export function sessionPeriods(bars, chart, timeframe, session, timezone) {
    const tf = info(timeframe);
    const { bars: calendar, test, inside } = calendarFor(bars, chart, session, timezone, !tf.isintraday);
    const open = (t) => calendar.timeOf(t, timeframe);
    const close = (t) => calendar.closeOf(t, timeframe);
    if (!test)
        return { open, close };
    if (tf.isintraday) {
        if (session !== undefined && parseSessionString(session) !== null && !calendar.chart.isdwm) {
            const tz = timezone ?? chart.timezone;
            const barMs = in_seconds(calendar.chart.period) * 1000;
            const ms = in_seconds(tf.period) * 1000;
            const run = (t) => sessionRun(t, session, tz, barMs);
            const start = (t, r) => r[0] + Math.floor((t - r[0]) / ms) * ms;
            return {
                open: (t) => { const r = run(t); return r ? start(t, r) : NaN; },
                close: (t) => { const r = run(t); return r ? Math.min(start(t, r) + ms, r[1]) : NaN; },
            };
        }
        const isIn = (t) => (inside ? inside(t) : calendar.inside(t));
        return { open: (t) => (isIn(t) ? open(t) : NaN), close: (t) => (isIn(t) ? close(t) : NaN) };
    }
    if (tf.isdaily && tf.multiplier === 1) {
        return { open: (t) => (calendar.inside(t) ? open(t) : NaN), close: (t) => (calendar.inside(t) ? close(t) : NaN) };
    }
    return { open, close };
}
/** Periods per chart, timeframe, session and time zone (no session / time zone is ""): maps of the given strings, no
 *  key to build on every bar */
const periodCache = new WeakMap();
function periodsOfChart(chart, timeframe, session, timezone) {
    const s = chartSessions(chart);
    let byTimeframe = periodCache.get(chart);
    if (!byTimeframe)
        periodCache.set(chart, (byTimeframe = new Map()));
    let bySession = byTimeframe.get(timeframe);
    if (!bySession)
        byTimeframe.set(timeframe, (bySession = new Map()));
    let byZone = bySession.get(session ?? '');
    if (!byZone)
        bySession.set(session ?? '', (byZone = new Map()));
    let p = byZone.get(timezone ?? '');
    if (!p)
        byZone.set(timezone ?? '', (p = sessionPeriods(s.bars, chart, timeframe, session, timezone)));
    return { s, p };
}
/**
 * PineScript `time(timeframe, session, timezone)` (ms) of a bar that opens at `time`: the start of its period; NaN
 * without one or outside `session` (#182). Without `session` and `timezone`, the periods of the loaded session.
 */
export function periodTime(time, timeframe, chart, session, timezone) {
    const { s, p } = periodsOfChart(chart, timeframe, session, timezone);
    return p.open(time * s.unit);
}
/** PineScript `time_close(timeframe, session, timezone)` (ms) of a bar that opens at `time` (#182). */
export function periodClose(time, timeframe, chart, session, timezone) {
    const { s, p } = periodsOfChart(chart, timeframe, session, timezone);
    return p.close(time * s.unit);
}
/** PineScript `time_tradingday` (ms, 00:00 UTC of the trading day) of a bar that opens at `time`. */
export function tradingDayTime(time, chart) {
    const s = chartSessions(chart);
    return s.bars.tradingDayTime(time * s.unit);
}
/** PineScript `session.*` flags of bars that open at `times` (in order). */
export function chartSessionFlags(times, chart) {
    const s = chartSessions(chart);
    return sessionFlags(Array.from(times, (t) => t * s.unit), s.bars, s.regular);
}
/**
 * Same-symbol `request.security` on a timeframe equal to or higher than the chart's, with the session of the context:
 * D / W / M periods follow the regular hours, corrections and holidays; intraday periods the loaded session.
 * Compute on `bars`, then bring each value series back with `mapToChart(values, group, latest, lookahead, gaps)`.
 * @throws Error when `timeframe` is lower than the chart timeframe
 */
export function resampleSession(bars, timeframe, chart) {
    const s = chartSessions(chart);
    const chartTf = s.bars.chart;
    const tf = info(timeframe || chartTf.period);
    if (tf.period === chartTf.period) {
        const group = bars.map((_, i) => i);
        return { bars, group, latest: group };
    }
    if (in_seconds(tf.period) < in_seconds(chartTf.period)) {
        throw new Error(`resampleSession: timeframe "${tf.period}" is lower than the chart timeframe "${chartTf.period}".`);
    }
    const times = bars.map((b) => b.time * s.unit);
    const calendar = tf.isdwm ? s.regular : s.bars;
    const starts = times.map((t) => calendar.timeOf(t, tf.period));
    const dayPeriods = times.map((t, i) => {
        const at = s.bars.locateBar(t);
        const periods = at ? calendar.calendar.periods(at.date) : [];
        return periods.length ? calendar.timeOf(periods[0][0], tf.period) : starts[i];
    });
    strayPeriods(starts, dayPeriods, times, s.bars, tf.isdwm ? null : in_seconds(tf.period) * 1000);
    const reaches = times.map((t) => s.bars.closeOf(t, chartTf.period) >= calendar.periodEnd(t, tf.period));
    const { group, latest } = periodsOf(starts, dayPeriods, reaches);
    // a higher-timeframe bar ends at the bar that completes it (no value from after the completion)
    const after = afterCompletion(group, latest);
    const kept = (_, i) => !after[i];
    return { bars: resample(bars.filter(kept), starts.map((x) => x / s.unit).filter(kept)).bars, group, latest };
}
/**
 * Open time of the `count`-th bar after the bar that opens at `time`, on the trading calendar of the context: the
 * closed hours, weekends, holidays and days off are skipped. `count` 0 is the bar itself. For a drawing that ends
 * `count` bars after the last bar (PineScript `bar_index + count`).
 */
export function barTimeAfter(time, count, chart) {
    const s = chartSessions(chart);
    let t = time * s.unit;
    for (let k = 0; k < count && !Number.isNaN(t); k++)
        t = s.bars.nextBarTime(t);
    return t / s.unit;
}
/**
 * Number of bars from the bar that opens at `from` to the bar that contains `to`, on the trading calendar of the
 * context (0 when `to` is in the bar of `from` or before it). For a drawing placed at a time after the last bar
 * (PineScript `time + n days` with `xloc.bar_time`): the chart shows it on the bar of that time, weekends and
 * holidays skipped. `to` is first rounded to the nearest second, a half second going up (#174: 15 ms before a bar
 * opens is on that bar, 501 ms before is on the bar before). NaN when no bar is found within 100,000 bars.
 */
export function barsUntil(from, to, chart) {
    const s = chartSessions(chart);
    const target = Math.floor((to * s.unit) / 1000 + 0.5) * 1000;
    let t = from * s.unit;
    for (let k = 0; k < 100_000; k++) {
        const next = s.bars.nextBarTime(t);
        if (Number.isNaN(next))
            return NaN;
        if (next > target)
            return k;
        t = next;
    }
    return NaN;
}
//# sourceMappingURL=context.js.map
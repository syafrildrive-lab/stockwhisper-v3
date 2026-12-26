/**
 * Time namespace
 * Mirrors PineScript's time and calendar functions.
 *
 * Every function takes an explicit time zone: UTC/GMT offset notation ("UTC-5",
 * "GMT+0530", "UTC+05:30") or an IANA name ("America/New_York"). The PineScript
 * default time zone (the exchange time zone, `syminfo.timezone`) is not known here.
 * As in PineScript, the calendar fields (`year` ... `second`) of an na time are those
 * of time 0 in the time zone.
 */
import { zonedFields, zonedToUnix } from './timezone.js';
import { parseDateString } from './datestring.js';
import { inSession as sessionContains } from './session.js';
/**
 * Returns the current time in milliseconds
 */
export function now() {
    return Date.now();
}
export function timestamp(first, ...rest) {
    if (typeof first === 'string') {
        if (rest.length === 0)
            return parseDateString(first);
        // PineScript: an na field counts as 0 (day na of January 2020 is 2019-12-31)
        const f = (v) => (v === undefined || v === null || Number.isNaN(v) ? 0 : v);
        const [year, month, day, hour, minute, second] = rest;
        return zonedToUnix(first, f(year), f(month), f(day), f(hour), f(minute), f(second));
    }
    const [month, day, hour, minute, second] = rest;
    return new Date(first, month - 1, day, hour || 0, minute || 0, second || 0).getTime();
}
// ── Calendar fields ──────────────────────────────────────────────────────────
// PineScript reads an na time as 0: year(na) is 1970 in UTC, 1969 in America/New_York (#184)
function field(time, timezone, pick) {
    return pick(zonedFields(Number.isNaN(time) ? 0 : time, timezone));
}
/**
 * Year of a UNIX time (ms) in `timezone`.
 */
export function year(time, timezone) {
    return field(time, timezone, (f) => f.year);
}
/**
 * Month (1-12) of a UNIX time (ms) in `timezone`.
 */
export function month(time, timezone) {
    return field(time, timezone, (f) => f.month);
}
/**
 * Day of the month (1-31) of a UNIX time (ms) in `timezone`.
 */
export function dayofmonth(time, timezone) {
    return field(time, timezone, (f) => f.day);
}
/**
 * Day of the week of a UNIX time (ms) in `timezone`: 1 = Sunday, 2 = Monday ... 7 = Saturday
 * (PineScript `dayofweek.sunday` ... `dayofweek.saturday`).
 */
export function dayofweek(time, timezone) {
    return field(time, timezone, (f) => f.dayOfWeek);
}
/**
 * Week number of the year of a UNIX time (ms) in `timezone`.
 *
 * Weeks start on Monday and follow ISO 8601: week 1 is the week that contains the
 * first Thursday of the year, so the first days of January can be in week 52 or 53
 * of the previous year. The PineScript reference does not define the rule.
 */
export function weekofyear(time, timezone) {
    return field(time, timezone, (f) => {
        const date = Date.UTC(f.year, f.month - 1, f.day);
        const mondayBased = (f.dayOfWeek + 5) % 7; // Monday = 0 ... Sunday = 6
        const thursday = new Date(date + (3 - mondayBased) * 86_400_000);
        const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
        return 1 + Math.floor((thursday.getTime() - yearStart) / (7 * 86_400_000));
    });
}
/**
 * Hour (0-23) of a UNIX time (ms) in `timezone`.
 */
export function hour(time, timezone) {
    return field(time, timezone, (f) => f.hour);
}
/**
 * Minute (0-59) of a UNIX time (ms) in `timezone`.
 */
export function minute(time, timezone) {
    return field(time, timezone, (f) => f.minute);
}
/**
 * Second (0-59) of a UNIX time (ms) in `timezone`.
 */
export function second(time, timezone) {
    return field(time, timezone, (f) => f.second);
}
// ── Sessions ─────────────────────────────────────────────────────────────────
/**
 * True when a bar opening at `time` is inside `session`, with the session hours read in `timezone`.
 *
 * This is the session test of PineScript `time(timeframe, session, timezone)`, which returns
 * `na` for bars outside the session: `na(time("1", "0930-1600", "America/New_York"))` is
 * `!time.inSession(barTime, "0930-1600", "America/New_York")`.
 *
 * Session format: "HHmm-HHmm", several periods separated by commas, optional days after
 * ":" (1 = Sunday ... 7 = Saturday), e.g. "0930-1600:23456" or "1000-1100,1400-1500".
 * Without days, one period covers every day and several periods cover Monday to Friday.
 * A period includes its start and excludes its end. An overnight period ("1800-0930")
 * belongs to the day it ends. "0000-0000" and "24x7" cover the whole day. A period that ends at 0000 ends at 24:00 of
 * the day it starts. On the days around a clock change the periods are placed as PineScript places them (see
 * time/session.ts); `barMs`, the duration of the bars in ms, is needed for one of these rules (the day before the
 * clocks go back).
 */
export function inSession(time, session, timezone, barMs) {
    return sessionContains(time, session, timezone, barMs);
}
//# sourceMappingURL=index.js.map
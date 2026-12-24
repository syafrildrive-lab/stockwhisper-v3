/**
 * Box namespace: functions that create, read, change and delete box drawings (`box.*`).
 *
 * @remarks
 * A box is a rectangle between two x coordinates (left, right) and two prices (top, bottom), with an optional text
 * inside. Its x coordinates are bar indexes (`xloc.bar_index`, the default), UNIX times in ms (`xloc.bar_time`) or
 * percents of the pane's width (`xloc.pane`); its top and bottom are prices, or percents of the pane's height
 * (`yloc.pane`). The getters (`box.get_top()`...) let a script test whether the price
 * entered or left a zone: gaps, ranges, supply and demand areas.
 *
 * @version 6
 */
import { all as allDrawings, checkBarIndex, isDeleted, register, remove } from '../drawing/registry.js';
export function new_box(...args) {
    let left, top, right, bottom, rest;
    if (typeof args[0] === 'object' && args[0] !== null) {
        const [tl, br, ...others] = args;
        const xloc = others[4] ?? 'bar_index';
        [left, top, right, bottom, rest] = [pointX(tl, xloc), tl.price, pointX(br, xloc), br.price, others];
    }
    else {
        [left, top, right, bottom] = args;
        rest = args.slice(4);
    }
    const [border_color, border_width, border_style, extend, xloc, bgcolor, text, text_size, text_color, text_halign, text_valign, text_wrap, text_font_family, force_overlay, text_formatting, yloc] = rest;
    left = checkBarIndex('box.new', 'left', left, xloc);
    right = checkBarIndex('box.new', 'right', right, xloc);
    return register('box', {
        left,
        top,
        right,
        bottom,
        xloc: xloc ?? 'bar_index',
        yloc: yloc ?? 'price',
        extend: extend ?? 'none',
        border_color,
        border_width: border_width ?? 1,
        border_style: border_style || 'solid',
        bgcolor,
        text,
        text_size,
        text_color,
        text_halign,
        text_valign,
        text_wrap,
        text_font_family,
        force_overlay: force_overlay ?? false,
        text_formatting,
    });
}
/**
 * Returns the x coordinate of the box's left side, for example to count how many bars a zone has been open.
 * @param id - The box.
 * @returns A bar index, a UNIX time in ms or a pane percent, by the box's xloc; NaN for a deleted box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.get(high, 10), c.i, c.low);
 *   const age = c.i - box.get_left(b); // 10
 * });
 * ```
 */
export function get_left(id) {
    return id.left;
}
/**
 * Returns the x coordinate of the box's right side.
 * @param id - The box.
 * @returns A bar index, a UNIX time in ms or a pane percent, by the box's xloc; NaN for a deleted box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.get(high, 10), c.i, c.low);
 *   const bars = box.get_right(b) - box.get_left(b); // 10
 * });
 * ```
 */
export function get_right(id) {
    return id.right;
}
/**
 * Returns the price of the box's top side, for example to test a breakout above a range.
 * @param id - The box.
 * @returns The top price; NaN for a deleted box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.get(high, 1), c.i - 1, c.get(low, 1));
 *   if (c.close > box.get_top(b)) label.new(c.i, c.high, "Breakout");
 * });
 * ```
 */
export function get_top(id) {
    return id.top;
}
/**
 * Returns the price of the box's bottom side, for example to test a breakdown below a range.
 * @param id - The box.
 * @returns The bottom price; NaN for a deleted box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.get(high, 1), c.i - 1, c.get(low, 1));
 *   if (c.close < box.get_bottom(b)) label.new(c.i, c.low, "Breakdown", { style: label.style_label_up });
 * });
 * ```
 */
export function get_bottom(id) {
    return id.bottom;
}
/**
 * Makes a new box with the same sides, colours and text as `id` (it counts toward `max_boxes_count`).
 * Changing the copy does not change the original.
 * @param id - The box to copy.
 * @returns The new box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_bgcolor(box.copy(b), color.new(color.red, 80)); // a red copy over the same bars
 * });
 * ```
 */
export function copy(id) {
    return register('box', { ...id });
}
// =============================================================================
// COORDINATE SETTERS
// =============================================================================
/**
 * Moves the box's left side. Does nothing on a deleted box.
 * @param id - The box.
 * @param left - New x: a bar index, a UNIX time in ms or a pane percent, by the box's xloc. A bar index is rounded
 *   down.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_left(b, c.i - 20);
 * });
 * ```
 */
export function set_left(id, left) {
    if (isDeleted(id))
        return id;
    left = checkBarIndex('box.set_(left*/xloc)', 'left', left, id.xloc);
    id.left = left;
    return id;
}
/**
 * Moves the box's right side, for example to stretch a zone to the current bar. Does nothing on a deleted box.
 * @param id - The box.
 * @param right - New x: a bar index, a UNIX time in ms or a pane percent, by the box's xloc. A bar index is rounded
 *   down.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_right(b, c.i + 10); // reach 10 bars into the future
 * });
 * ```
 */
export function set_right(id, right) {
    if (isDeleted(id))
        return id;
    right = checkBarIndex('box.set_(right*/xlock)', 'right', right, id.xloc);
    id.right = right;
    return id;
}
/**
 * Moves the box's top side. Does nothing on a deleted box.
 * @param id - The box.
 * @param top - New top price.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_top(b, c.get(high, 10));
 * });
 * ```
 */
export function set_top(id, top) {
    if (isDeleted(id))
        return id;
    id.top = top;
    return id;
}
/**
 * Moves the box's bottom side. Does nothing on a deleted box.
 * @param id - The box.
 * @param bottom - New bottom price.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_bottom(b, c.get(low, 10));
 * });
 * ```
 */
export function set_bottom(id, bottom) {
    if (isDeleted(id))
        return id;
    id.bottom = bottom;
    return id;
}
/**
 * Moves the box's top-left corner (left side and top price). Does nothing on a deleted box.
 * @param id - The box.
 * @param left - New x of the left side, by the box's xloc. A bar index is rounded down.
 * @param top - New top price.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_lefttop(b, c.i - 20, c.get(high, 20));
 * });
 * ```
 */
export function set_lefttop(id, left, top) {
    if (isDeleted(id))
        return id;
    left = checkBarIndex('box.set_(left*/xloc)', 'left', left, id.xloc);
    id.left = left;
    id.top = top;
    return id;
}
/**
 * Moves the box's bottom-right corner (right side and bottom price). Does nothing on a deleted box.
 * @param id - The box.
 * @param right - New x of the right side, by the box's xloc. A bar index is rounded down.
 * @param bottom - New bottom price.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i - 1, c.low);
 *   box.set_rightbottom(b, c.i, c.low);
 * });
 * ```
 */
export function set_rightbottom(id, right, bottom) {
    if (isDeleted(id))
        return id;
    right = checkBarIndex('box.set_(right*/xlock)', 'right', right, id.xloc);
    id.right = right;
    id.bottom = bottom;
    return id;
}
/**
 * Changes what the box's x coordinates are and sets its left and right sides in that unit. Does nothing on a
 * deleted box.
 * @param id - The box.
 * @param left - New x of the left side, in the unit of `xloc`.
 * @param right - New x of the right side, in the unit of `xloc`.
 * @param xloc - `xloc.bar_index` (bar indexes), `xloc.bar_time` (UNIX times in ms) or `xloc.pane` (percents of the
 *   pane's width).
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_xloc(b, c.get(time) - 3600000, c.get(time), xloc.bar_time);
 * });
 * ```
 */
export function set_xloc(id, left, right, xloc) {
    if (isDeleted(id))
        return id;
    id.left = left;
    id.right = right;
    id.xloc = xloc;
    return id;
}
/**
 * Sets whether the box continues sideways to the edge of the pane. Does nothing on a deleted box.
 * @param id - The box.
 * @param extend - `extend.none`, `extend.left`, `extend.right` or `extend.both`.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_extend(b, extend.right);
 * });
 * ```
 */
export function set_extend(id, extend) {
    if (isDeleted(id))
        return id;
    id.extend = extend;
    return id;
}
// =============================================================================
// STYLING SETTERS
// =============================================================================
/**
 * Sets the colour of the box's border. Does nothing on a deleted box.
 * @param id - The box.
 * @param borderColor - New colour (`color.red`, `"#FF0000"`, `color.new(color.red, 50)`...).
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_border_color(b, color.red);
 * });
 * ```
 */
export function set_border_color(id, borderColor) {
    if (isDeleted(id))
        return id;
    id.border_color = borderColor;
    return id;
}
/**
 * Sets the width of the box's border. Does nothing on a deleted box.
 * @param id - The box.
 * @param width - New width in pixels; 0 draws no border.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_border_width(b, 2);
 * });
 * ```
 */
export function set_border_width(id, width) {
    if (isDeleted(id))
        return id;
    id.border_width = width;
    return id;
}
/**
 * Sets the style of the box's border. Does nothing on a deleted box.
 * @param id - The box.
 * @param style - `line.style_solid`, `line.style_dotted` or `line.style_dashed`.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_border_style(b, line.style_dashed);
 * });
 * ```
 */
export function set_border_style(id, style) {
    if (isDeleted(id))
        return id;
    id.border_style = style;
    return id;
}
/**
 * Sets the fill colour of the box. Does nothing on a deleted box.
 * @param id - The box.
 * @param bgColor - New fill colour; a transparent one (`color.new(color.green, 80)`) keeps the bars visible.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_bgcolor(b, c.close > c.open ? color.new(color.green, 80) : color.new(color.red, 80));
 * });
 * ```
 */
export function set_bgcolor(id, bgColor) {
    if (isDeleted(id))
        return id;
    id.bgcolor = bgColor;
    return id;
}
// =============================================================================
// TEXT SETTERS
// =============================================================================
/**
 * Sets the text written inside the box. Does nothing on a deleted box.
 * @param id - The box.
 * @param text - New text; `\n` starts a new line.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_text(b, "Range " + str.tostring(c.high - c.low, "#.##"));
 * });
 * ```
 */
export function set_text(id, text) {
    if (isDeleted(id))
        return id;
    id.text = text;
    return id;
}
/**
 * Sets the colour of the box's text. Does nothing on a deleted box.
 * @param id - The box.
 * @param textColor - New text colour.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low, { text: "Zone" });
 *   box.set_text_color(b, color.black);
 * });
 * ```
 */
export function set_text_color(id, textColor) {
    if (isDeleted(id))
        return id;
    id.text_color = textColor;
    return id;
}
/**
 * Sets the size of the box's text. Does nothing on a deleted box.
 * @param id - The box.
 * @param size - `size.tiny`, `size.small`, `size.normal`, `size.large`, `size.huge`, `size.auto`, or a size in points.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low, { text: "Zone" });
 *   box.set_text_size(b, size.large);
 * });
 * ```
 */
export function set_text_size(id, size) {
    if (isDeleted(id))
        return id;
    id.text_size = size;
    return id;
}
/**
 * Sets the horizontal place of the text inside the box. Does nothing on a deleted box.
 * @param id - The box.
 * @param align - `text.align_left`, `text.align_center` or `text.align_right`.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low, { text: "Zone" });
 *   box.set_text_halign(b, text.align_left);
 * });
 * ```
 */
export function set_text_halign(id, align) {
    if (isDeleted(id))
        return id;
    id.text_halign = align;
    return id;
}
/**
 * Sets the vertical place of the text inside the box. Does nothing on a deleted box.
 * @param id - The box.
 * @param align - `text.align_top`, `text.align_center` or `text.align_bottom`.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low, { text: "Zone" });
 *   box.set_text_valign(b, text.align_top);
 * });
 * ```
 */
export function set_text_valign(id, align) {
    if (isDeleted(id))
        return id;
    id.text_valign = align;
    return id;
}
/**
 * Sets whether a long text wraps onto several lines to fit the width of the box. Does nothing on a deleted box.
 * @param id - The box.
 * @param wrap - `text.wrap_auto` (wrap to the box's width) or `text.wrap_none` (each line stays whole).
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 3, c.high, c.i, c.low, { text: "A long note about this zone" });
 *   box.set_text_wrap(b, text.wrap_auto);
 * });
 * ```
 */
export function set_text_wrap(id, wrap) {
    if (isDeleted(id))
        return id;
    id.text_wrap = wrap;
    return id;
}
/**
 * Sets the font of the box's text. Does nothing on a deleted box.
 * @param id - The box.
 * @param font - `font.family_default` or `font.family_monospace`.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low, { text: "123.45" });
 *   box.set_text_font_family(b, font.family_monospace);
 * });
 * ```
 */
export function set_text_font_family(id, font) {
    if (isDeleted(id))
        return id;
    id.text_font_family = font;
    return id;
}
/**
 * Removes the box from the chart and from `box.all`. Afterwards its getters return NaN and its setters do nothing;
 * deleting it again does nothing.
 * @param id - The box to delete; na (`undefined`) deletes nothing.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   if (c.i < c.n - 1) box.delete(b); // keep only the box of the last bar
 * });
 * ```
 */
export function delete_box(id) {
    remove('box', id);
}
/** x coordinate of a chart point for an object's xloc (`na` when the point has no such coordinate). */
function pointX(point, xloc) {
    const x = xloc === 'bar_time' ? point.time : point.index;
    return x ?? NaN;
}
/**
 * Returns the boxes that are still on the chart, oldest first. The array is a copy.
 * (In a script, `box.all` is read as a value, without a call.)
 * @returns The live boxes in creation order.
 * @example
 * ```js
 * eachBar((c) => {
 *   if (c.i === c.n - 1) for (const b of box.all) box.set_right(b, c.i);
 * });
 * ```
 */
export function all() {
    return allDrawings('box');
}
/**
 * Moves the box's top-left corner to a chart point: its `index` for a `xloc.bar_index` box, its `time` for a
 * `xloc.bar_time` box (NaN when the point has none), and its `price`. Does nothing on a deleted box.
 * @param id - The box.
 * @param point - The new top-left corner.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low);
 *   box.set_top_left_point(b, chart.point.from_index(c.i - 20, c.get(high, 20)));
 * });
 * ```
 */
export function set_top_left_point(id, point) {
    if (isDeleted(id))
        return id;
    id.left = pointX(point, id.xloc);
    id.top = point.price;
    return id;
}
/**
 * Moves the box's bottom-right corner to a chart point (see `box.set_top_left_point`). Does nothing on a deleted box.
 * @param id - The box.
 * @param point - The new bottom-right corner.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i - 1, c.low);
 *   box.set_bottom_right_point(b, chart.point.now(c.low));
 * });
 * ```
 */
export function set_bottom_right_point(id, point) {
    if (isDeleted(id))
        return id;
    id.right = pointX(point, id.xloc);
    id.bottom = point.price;
    return id;
}
/**
 * Makes the box's text bold, italic, both or plain. Does nothing on a deleted box.
 * @param id - The box.
 * @param formatting - `text.format_bold`, `text.format_italic`, their sum, or `text.format_none`.
 * @returns The same box.
 * @example
 * ```js
 * eachBar((c) => {
 *   const b = box.new(c.i - 10, c.high, c.i, c.low, { text: "Zone" });
 *   box.set_text_formatting(b, text.format_bold);
 * });
 * ```
 */
export function set_text_formatting(id, formatting) {
    if (isDeleted(id))
        return id;
    id.text_formatting = formatting;
    return id;
}
// Alias to match PineScript API
export { new_box as new };
export { delete_box as delete };
//# sourceMappingURL=index.js.map
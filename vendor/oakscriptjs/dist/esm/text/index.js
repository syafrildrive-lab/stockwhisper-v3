/**
 * Text namespace: the `text.format_*` constants of `label.set_text_formatting()` and `box.set_text_formatting()`
 * (`text_formatting` option), and the `text.align_*` / `text.wrap_*` constants of labels, boxes and table cells.
 *
 * The format values are flags that add up: `text.format_bold + text.format_italic` is bold italic text.
 */
/** Plain text: neither bold nor italic (the default). */
export const format_none = 0;
/** Bold text; add `text.format_italic` for bold italic. */
export const format_bold = 1;
/** Italic text; add `text.format_bold` for bold italic. */
export const format_italic = 2;
/** Text aligned to the left (`text_halign` of `table.cell()` and `box.new()`, `textalign` of `label.new()`). */
export const align_left = 'left';
/** Text centred, horizontally or vertically. */
export const align_center = 'center';
/** Text aligned to the right. */
export const align_right = 'right';
/** Text aligned to the top (`text_valign` of `table.cell()` and `box.new()`). */
export const align_top = 'top';
/** Text aligned to the bottom (`text_valign`). */
export const align_bottom = 'bottom';
/** Text wrapped onto several lines to fit the width of the box (`text_wrap` of `box.new()`). */
export const wrap_auto = 'auto';
/** Text not wrapped: each line of the text stays on one line. */
export const wrap_none = 'none';
//# sourceMappingURL=index.js.map
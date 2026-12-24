/**
 * @fileoverview Type declarations of the script globals, for type-checking a script source (plain JavaScript)
 * before it runs. A script body uses every value export of `oakscriptjs/script` but `executeScript` (the host
 * entry) as a global; these declarations give each global its type, so the TypeScript checker reports the
 * mistakes of a script with their line: `close - open` (operators on a Series), a misspelt name (`ta.smaa`), a
 * wrong argument or option, a bad shape or style string.
 *
 * In a project that runs scripts, a `tsconfig.json` next to the scripts, then `npx tsc -p .`:
 *
 * ```json
 * {
 *   "compilerOptions": {
 *     "allowJs": true, "checkJs": true, "noEmit": true, "strict": true, "noImplicitAny": false,
 *     "target": "ES2022", "module": "ESNext", "moduleResolution": "bundler", "moduleDetection": "force",
 *     "lib": ["ES2022"], "types": ["oakscriptjs/script/globals"]
 *   },
 *   "include": ["*.js"]
 * }
 * ```
 *
 * - `lib` leaves out `DOM`: its `open`, `close` and `alert` are other globals.
 * - `moduleDetection: "force"`: each script has its own top-level names (a script has no import or export).
 * - `noImplicitAny: false`: the parameters of a script's own functions have no types (plain JavaScript).
 *
 * @module script/globals
 */
export {};
//# sourceMappingURL=globals.js.map
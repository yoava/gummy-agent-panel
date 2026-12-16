/**
 * Id of the plugin's icon in Obsidian's icon registry. Obsidian puts a
 * registered id on the drawn `<svg>` as a class, so the id must be no class a
 * stylesheet rule names: the panel's own classes all start with
 * `ai-agent-panel`, which the root rule `.ai-agent-panel` colors and fills.
 */
export const AGENT_ICON = "aiap-agent-mark";

/**
 * The Gummy Agent Panel icon (ADR-012): a speech bubble with two text bars
 * and a cursor, cut out of one solid shape so the background shows through.
 * Path copied from the Gummy kit, `kit/02-agent-panel/icon/agent-panel-current.svg`
 * at `yoava/gummy-brand` commit 8a8c17e, drawn on a 16 grid and scaled to
 * Obsidian's 100x100 icon box; filled in the text color around it.
 */
export const AGENT_ICON_SVG =
	'<g transform="scale(6.25)" fill="currentColor" fill-rule="evenodd">' +
	'<path d="M 5 1.75 L 11 1.75 C 13.7 1.75 15 3.22 15 5.8 L 15 9 C 15 11.69 13.51 13 11 13 L 7.04 13 L 4.35 14.82 C 3.85 15.17 3.44 14.89 3.44 14.4 L 3.44 12.68 C 1.86 12.05 1 10.8 1 8.94 L 1 5.8 C 1 3.22 2.32 1.75 5 1.75 Z M 3.9 5 L 7.1 5 C 7.59706 5 8 5.40294 8 5.9 L 8 5.9 C 8 6.39706 7.59706 6.8 7.1 6.8 L 3.9 6.8 C 3.40294 6.8 3 6.39706 3 5.9 L 3 5.9 C 3 5.40294 3.40294 5 3.9 5 ZM 3.9 8 L 5.8 8 C 6.29706 8 6.7 8.40294 6.7 8.9 L 6.7 8.9 C 6.7 9.39706 6.29706 9.8 5.8 9.8 L 3.9 9.8 C 3.40294 9.8 3 9.39706 3 8.9 L 3 8.9 C 3 8.40294 3.40294 8 3.9 8 ZM 11.25 4 L 11.25 4 C 11.94036 4 12.5 4.55964 12.5 5.25 L 12.5 9.75 C 12.5 10.44036 11.94036 11 11.25 11 L 11.25 11 C 10.55964 11 10 10.44036 10 9.75 L 10 5.25 C 10 4.55964 10.55964 4 11.25 4 Z"/>' +
	"</g>";

/** Id of the Compact button's icon (the mock's: two arrows folding toward the middle, no dashes). */
export const COMPACT_ICON = "aiap-compact";

/** The board's four paths, drawn on lucide's 24 grid and scaled to Obsidian's 100x100 icon box. */
export const COMPACT_ICON_SVG =
	'<g transform="scale(4.1667)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
	'<path d="M12 22v-6"/><path d="M12 8V2"/><path d="m15 19-3-3-3 3"/><path d="m15 5-3 3-3-3"/>' +
	"</g>";

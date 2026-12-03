// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import luggage from './luggage.mjs';
import minimal from './minimal.mjs';
import field from './field.mjs';
import luxe from './luxe.mjs';
import roadtrip from './roadtrip.mjs';

export const THEMES = Object.fromEntries([luggage, minimal, field, luxe, roadtrip].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'luggage';

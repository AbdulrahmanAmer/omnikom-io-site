/** Build flags (set only by scripts/build.mjs). Production = both false. */
export const SHOW_PROPOSED = import.meta.env.PUBLIC_SHOW_PROPOSED === "1";
export const ALLOW_PLACEHOLDERS = import.meta.env.PUBLIC_ALLOW_PLACEHOLDERS === "1";
export const IS_PREVIEW = SHOW_PROPOSED || ALLOW_PLACEHOLDERS;

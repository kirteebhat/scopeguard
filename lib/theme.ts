export type ThemePreference = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "scopeguard-theme";

/**
 * Runs in <head> before first paint so the saved (or system) theme is applied without a flash.
 * Keep it dependency-free: it is inlined into the document as a string.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var p=localStorage.getItem("${THEME_STORAGE_KEY}");var d=p==="dark"||(p!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",d?"dark":"light")}catch(e){document.documentElement.setAttribute("data-theme","light")}})();`;

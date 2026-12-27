// Runs before first paint: light unless the visitor chose dark or their OS prefers it. Each app
// inlines it in <head>. The fonts are the kit's own Inter files, loaded by css/tokens.css, so no
// page asks a font service for anything.
export const themeScript = `(function () {
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  var dark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
})();`;

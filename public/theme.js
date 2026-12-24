// Loaded synchronously in <head> so the theme is set before first paint.
// A file rather than an inline script: the production CSP only allows script-src 'self'.
(function () {
  var stored = null;
  try {
    stored = localStorage.getItem('theme');
  } catch {
    // storage blocked: fall through to the system preference
  }
  var dark = stored ? stored === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
  // Same values as --background in src/index.css
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0c0b10' : '#fbf8f3';
})();

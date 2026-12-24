// The initial class is set by public/theme.js before React loads.
export const isDark = () => document.documentElement.classList.contains('dark');

export function setDark(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle('dark', dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(root).getPropertyValue('--background').trim());
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  } catch {
    // storage blocked: the choice lasts until reload
  }
}

/** Mostra controles de toque se o aparelho tem toque, ou se a URL tem ?touch=1 (teste no PC). */
export function wantsTouchControls(): boolean {
  const params = new URLSearchParams(window.location.search);
  if (params.get('touch') === '1') return true;
  if (params.get('touch') === '0') return false;
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/** Parâmetro de URL (usado só em DEV, ex.: ?data=2026-12-25). */
export function urlParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name);
}

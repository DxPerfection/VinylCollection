// Keeps the app shell exactly as tall as the visible screen.
// After a swipe-down refresh the browser can restore an old scroll offset or report a stale 100dvh
// (toolbar half shown), which pushed the tab bar off the bottom until the next refresh.

export function measureViewportHeight(win: Pick<Window, "innerHeight">): number {
  // innerHeight, not visualViewport: the keyboard or a pinch-zoom should not shrink the app
  return Math.round(win.innerHeight);
}

export function keepViewportHeight(win: Window = window): () => void {
  if ("scrollRestoration" in win.history) win.history.scrollRestoration = "manual";
  const sync = () => {
    win.document.documentElement.style.setProperty("--appHeight", `${measureViewportHeight(win)}px`);
    if (win.scrollY !== 0) win.scrollTo(0, 0);
  };
  sync();
  const events = ["resize", "orientationchange", "pageshow", "load"] as const;
  events.forEach((e) => win.addEventListener(e, sync));
  return () => {
    events.forEach((e) => win.removeEventListener(e, sync));
  };
}

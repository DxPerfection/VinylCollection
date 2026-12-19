// Lets the phone's Back gesture close the top sheet or full-screen panel instead of leaving the app.
// Each open layer owns one history entry. Back pops it and closes that layer; closing a layer with a
// button removes its entry again. Swapping one sheet for another in the same render reuses the entry.
import { useEffect, useRef } from "react";

type Layer = { close: () => void };

const layers: Layer[] = [];
let pendingBacks = 0;
let ignoreNextPop = false;
let listening = false;

function onPop() {
  if (ignoreNextPop) { ignoreNextPop = false; return; }
  const top = layers.pop();
  top?.close();
}

function flushBacks() {
  if (pendingBacks === 0) return;
  const count = pendingBacks;
  pendingBacks = 0;
  ignoreNextPop = true;
  window.history.go(-count);
}

export function useBackToClose(onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!listening) { window.addEventListener("popstate", onPop); listening = true; }
    const layer: Layer = { close: () => { closedByBack = true; closeRef.current(); } };
    let closedByBack = false;
    layers.push(layer);
    if (pendingBacks > 0) pendingBacks -= 1; // another layer just closed: take over its entry
    else window.history.pushState({ vinylLayer: true }, "");
    return () => {
      const index = layers.indexOf(layer);
      if (index >= 0) layers.splice(index, 1);
      if (closedByBack) return;
      pendingBacks += 1;
      setTimeout(flushBacks, 0);
    };
  }, []);
}

// For tests
export function resetBackLayers() {
  layers.length = 0;
  pendingBacks = 0;
  ignoreNextPop = false;
}

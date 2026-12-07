import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";

import { App } from "./app";
import "./styles.css";
import { keepViewportHeight } from "./lib/viewportHeight";

// The service worker lets the phone install the app and open it quickly; it updates itself in the background
registerSW({ immediate: true });
keepViewportHeight();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

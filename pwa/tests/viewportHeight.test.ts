import { describe, expect, it } from "vitest";
import { keepViewportHeight, measureViewportHeight } from "../src/lib/viewportHeight";

describe("viewport height", () => {
  it("rounds the window height", () => {
    expect(measureViewportHeight({ innerHeight: 812.4 })).toBe(812);
  });
  it("sets --appHeight", () => {
    const stop = keepViewportHeight(window);
    expect(document.documentElement.style.getPropertyValue("--appHeight")).toBe(`${window.innerHeight}px`);
    stop();
  });
});

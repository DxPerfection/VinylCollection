import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BottomSheet } from "../src/components/bottomSheet";
import { resetBackLayers } from "../src/lib/useBackToClose";

function Harness() {
  const [open, setOpen] = useState<"none" | "card" | "edit">("none");
  return (
    <div>
      <button onClick={() => setOpen("card")}>open</button>
      {open === "card" && <BottomSheet label="Card" onClose={() => setOpen("none")}>
        <button onClick={() => setOpen("edit")}>edit</button></BottomSheet>}
      {open === "edit" && <BottomSheet label="Edit" onClose={() => setOpen("none")}>edit sheet</BottomSheet>}
    </div>
  );
}

describe("Back closes sheets", () => {
  let go: ReturnType<typeof vi.spyOn>;
  let push: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    resetBackLayers();
    vi.useFakeTimers();
    push = vi.spyOn(window.history, "pushState");
    go = vi.spyOn(window.history, "go").mockImplementation(() => {});
  });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

  it("closes the open sheet on Back instead of leaving the app", () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("open"));
    expect(push).toHaveBeenCalledTimes(1);
    act(() => { window.dispatchEvent(new PopStateEvent("popstate")); });
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => { vi.runAllTimers(); });
    expect(go).not.toHaveBeenCalled();
  });

  it("removes its history entry when closed with a button, and reuses it when swapping sheets", () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("open"));
    fireEvent.click(screen.getByText("edit"));
    act(() => { vi.runAllTimers(); });
    expect(push).toHaveBeenCalledTimes(1);
    expect(go).not.toHaveBeenCalled();
    fireEvent.click(screen.getByLabelText("Close"));
    act(() => { vi.runAllTimers(); });
    expect(go).toHaveBeenCalledWith(-1);
  });
});

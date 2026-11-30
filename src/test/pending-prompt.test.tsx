import { StrictMode } from "react";
import { render, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePendingPrompt } from "@/hooks/use-pending-prompt";
afterEach(cleanup);
describe("Home to conversation", () => {
  it("sends the first real input exactly once after effect replay", async () => {
    const send = vi.fn();
    const consume = vi.fn();
    function Harness() {
      usePendingPrompt("I am stressed about exams.", consume, send);
      return null;
    }
    render(
      <StrictMode>
        <Harness />
      </StrictMode>,
    );
    await waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    expect(send).toHaveBeenCalledWith("I am stressed about exams.");
    expect(consume).toHaveBeenCalledTimes(1);
  });
  it("never sends a pending input after leaving before mounting settles", async () => {
    vi.useFakeTimers();
    const send = vi.fn();
    function Harness() {
      usePendingPrompt("A private thought", () => {}, send);
      return null;
    }
    const view = render(<Harness />);
    view.unmount();
    vi.runAllTimers();
    expect(send).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

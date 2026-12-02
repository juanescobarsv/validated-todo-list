import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DeleteModal from "./DeleteModal";

describe("DeleteModal", () => {
  it("keeps focus on the element the user moved to when the parent re-renders", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <DeleteModal visible onConfirm={vi.fn()} onCancel={vi.fn()} />
    );
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Yes, Delete" })).toHaveFocus();
    rerender(<DeleteModal visible onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Yes, Delete" })).toHaveFocus();
  });

  it("calls the latest onCancel on Escape", async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = render(
      <DeleteModal visible onConfirm={vi.fn()} onCancel={first} />
    );
    rerender(<DeleteModal visible onConfirm={vi.fn()} onCancel={second} />);
    await user.keyboard("{Escape}");
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});

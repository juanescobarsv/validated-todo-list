import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom has no showModal(). This covers opening and Escape; the inert page behind the dialog and
// the way Tab moves are tested in a real browser (tests/e2e/a11y.spec.ts).
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
  this.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    this.open = false;
    this.dispatchEvent(new Event("close"));
  });
};

afterEach(() => {
  cleanup();
  localStorage.clear();
});

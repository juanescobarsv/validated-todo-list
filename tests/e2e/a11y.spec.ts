import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const task = (id: string, taskName: string, priority: string) => ({
  id,
  taskName,
  priority,
  storyPoints: 3,
  assignee: "Ada Lovelace",
  dueDate: "2090-06-15",
  completed: false,
});
const FIRST = "Write the report";
const SECOND = "Deploy service";

async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map(({ id, nodes }) => ({
    id,
    nodes: nodes.map((node) => node.target.join(" ")),
  }));
}

const activeText = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(
    (tasks) => localStorage.setItem("tasks", JSON.stringify(tasks)),
    [
      task("1", FIRST, "Urgent"),
      task("2", SECOND, "High"),
      task("3", "Water the plants", "Normal"),
      task("4", "Read a chapter", "Low"),
    ]
  );
  await page.reload();
  await expect(page.getByRole("listitem")).toHaveCount(4);
});

for (const width of [1440, 390]) {
  test(`axe finds nothing at ${width}px: list, form errors, dialog, completed list`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    expect(await violations(page)).toEqual([]);

    await page.getByRole("button", { name: "Add Task" }).click();
    await expect(page.getByRole("alert")).toHaveCount(5);
    expect(await violations(page)).toEqual([]);

    await page.getByRole("button", { name: `Delete ${FIRST}` }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await violations(page)).toEqual([]);
    await page.keyboard.press("Escape");

    for (let left = 3; left >= 0; left--) {
      await page
        .getByRole("checkbox", { name: /^Completed/ })
        .first()
        .click();
      await expect(page.getByRole("listitem")).toHaveCount(left);
    }
    await page.getByRole("checkbox", { name: "Show Completed Tasks" }).check();
    await expect(page.getByRole("listitem")).toHaveCount(4);
    expect(await violations(page)).toEqual([]);
  });
}

test("the delete dialog keeps Tab inside and gives focus back", async ({
  page,
}) => {
  const opener = page.getByRole("button", { name: `Delete ${FIRST}` });
  await opener.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Cancel" })).toBeFocused();

  const reached = new Set<string>();
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    // Between the last and the first button focus may pass through the browser itself (body).
    reached.add(
      await page.evaluate(() => {
        const el = document.activeElement!;
        if (el === document.body) return "browser";
        return el.closest("dialog") ? "dialog" : el.outerHTML;
      })
    );
  }
  reached.delete("browser");
  expect([...reached]).toEqual(["dialog"]);

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("deleting or completing a task moves focus to the list heading and is announced", async ({
  page,
}) => {
  const announcement = page.getByRole("status");
  await page.getByRole("button", { name: `Delete ${FIRST}` }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Yes, Delete" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listitem")).toHaveCount(3);
  expect(await activeText(page)).toBe("Task List: Pending");
  await expect(announcement).toHaveText(`Task deleted: ${FIRST}`);

  await page.getByRole("checkbox", { name: `Completed: ${SECOND}` }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("listitem")).toHaveCount(2);
  expect(await activeText(page)).toBe("Task List: Pending");
  await expect(announcement).toHaveText(`Task completed: ${SECOND}`);
});

test("removing a task far down a long list does not scroll the page", async ({
  page,
}) => {
  await page.evaluate(
    (tasks) => localStorage.setItem("tasks", JSON.stringify(tasks)),
    Array.from({ length: 30 }, (_, i) =>
      task(String(i), `Long list task ${i + 1}`, "Low")
    )
  );
  await page.reload();
  const scrollY = () => page.evaluate(() => window.scrollY);
  const heading = page.getByRole("heading", { name: "Task List: Pending" });

  const remove = page.getByRole("button", { name: "Delete Long list task 20" });
  await remove.scrollIntoViewIfNeeded();
  const before = await scrollY();
  expect(before).toBeGreaterThan(1000);
  await remove.click();
  await page.getByRole("button", { name: "Yes, Delete" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(29);
  await expect(heading).toBeFocused();
  expect(await scrollY()).toBe(before);

  await page
    .getByRole("checkbox", { name: "Completed: Long list task 19" })
    .click();
  await expect(page.getByRole("listitem")).toHaveCount(28);
  await expect(heading).toBeFocused();
  expect(await scrollY()).toBe(before);
});

for (const width of [1440, 390]) {
  test(`a long name without spaces stays inside its card at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(
      (item) => {
        localStorage.setItem("tasks", JSON.stringify([item]));
      },
      { ...task("1", FIRST, "Low"), assignee: "a".repeat(200) }
    );
    await page.reload();
    const card = (await page.getByRole("listitem").boundingBox())!;
    const remove = (await page
      .getByRole("button", { name: `Delete ${FIRST}` })
      .boundingBox())!;
    expect(remove.x + remove.width).toBeLessThanOrEqual(card.x + card.width);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width);
  });
}

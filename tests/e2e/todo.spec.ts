import { expect, test, type Page } from "@playwright/test";

function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

async function addTask(page: Page, name: string) {
  await page.getByLabel("Task Name:").fill(name);
  await page.getByLabel("Priority:").selectOption("High");
  await page.getByLabel(/Story Points/).fill("5");
  await page.getByLabel("Assignee:").fill("Ada Lovelace");
  await page.getByLabel("Due Date:").fill(isoDate(2));
  await page.getByRole("button", { name: "Add Task" }).click();
  await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
}

test("add, persist, complete and delete a task", async ({ page }) => {
  // The app is fully client-side; fail loudly if it ever tries to reach the network.
  const external: string[] = [];
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "127.0.0.1") {
      external.push(url.href);
      return route.abort();
    }
    return route.continue();
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Add Task" }).click();
  await expect(
    page.getByText("Task Name must be at least 5 characters.")
  ).toBeVisible();

  await page.getByLabel("Task Name:").fill("Write the report");
  await page.getByLabel("Priority:").selectOption("Urgent");
  await page.getByLabel(/Story Points/).fill("8");
  await page.getByLabel("Assignee:").fill("Ada Lovelace");
  await page.getByLabel("Due Date:").fill(isoDate(3));
  await page.getByRole("button", { name: "Add Task" }).click();
  await expect(
    page.getByRole("heading", { name: "Write the report" })
  ).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Write the report" })
  ).toBeVisible();

  await page
    .getByRole("checkbox", { name: "Completed: Write the report" })
    .click();
  await expect(page.getByText("No tasks found!")).toBeVisible();
  await page.getByRole("checkbox", { name: "Show Completed Tasks" }).check();
  await expect(
    page.getByRole("heading", { name: "Write the report" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Delete Write the report" }).click();
  await page.getByRole("button", { name: "Yes, Delete" }).click();
  await expect(page.getByText("No tasks found!")).toBeVisible();

  expect(external).toEqual([]);
});

test("the form is empty after a submit, so a second task can be typed", async ({
  page,
}) => {
  await page.goto("/");
  for (const name of ["Write the report", "Deploy service"]) {
    // Real key presses: fill() would replace leftover text and hide a failed reset.
    await page.getByLabel("Task Name:").pressSequentially(name);
    await page.getByLabel("Priority:").selectOption("High");
    await page.getByLabel(/Story Points/).pressSequentially("5");
    await page.getByLabel("Assignee:").pressSequentially("Ada Lovelace");
    await page.getByLabel("Due Date:").fill(isoDate(2));
    await page.getByRole("button", { name: "Add Task" }).click();
    await expect(
      page.getByRole("heading", { name, exact: true })
    ).toBeVisible();
    await expect(page.getByLabel("Task Name:")).toHaveValue("");
  }
  await expect(page.getByRole("listitem")).toHaveCount(2);
});

test("two open tabs keep each other's tasks", async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto("/");
  await second.goto("/");

  await addTask(first, "Added in tab one");
  await expect(second.getByRole("listitem")).toHaveCount(1);
  await addTask(second, "Added in tab two");
  await expect(first.getByRole("listitem")).toHaveCount(2);

  await first.reload();
  await expect(first.getByRole("heading", { level: 3 })).toHaveText([
    "Added in tab one",
    "Added in tab two",
  ]);
});

test("with storage blocked the page still works and says so", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Access is denied", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await addTask(page, "Only in memory");
  await expect(page.getByRole("alert")).toContainText("Could not save");
});

test("with storage full a new task stays on the page", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    let size = 1 << 20;
    for (let i = 0; size > 0; i++) {
      try {
        localStorage.setItem(`fill-${i}`, "x".repeat(size));
      } catch {
        size >>= 1;
      }
    }
  });
  await addTask(page, "Does not fit");
  await expect(page.getByRole("alert")).toContainText("Could not save");
});

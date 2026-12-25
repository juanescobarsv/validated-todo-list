import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { isoDate } from "./test/dates";

async function addTask(
  user: ReturnType<typeof userEvent.setup>,
  overrides: { name?: string; assignee?: string; date?: string } = {}
) {
  // user-event keeps the old text of an input after a native form.reset(), which React Hook Form
  // calls; a browser does not (see tests/e2e). Clearing first puts it back in step.
  for (const label of ["Task Name:", /Story Points/, "Assignee:", "Due Date:"])
    await user.clear(screen.getByLabelText(label));
  await user.type(
    screen.getByLabelText("Task Name:"),
    overrides.name ?? "Write the report"
  );
  await user.selectOptions(screen.getByLabelText("Priority:"), "High");
  await user.type(screen.getByLabelText(/Story Points/), "5");
  await user.type(
    screen.getByLabelText("Assignee:"),
    overrides.assignee ?? "Ada Lovelace"
  );
  await user.type(
    screen.getByLabelText("Due Date:"),
    overrides.date ?? isoDate(2)
  );
  await user.click(screen.getByRole("button", { name: "Add Task" }));
}

describe("App", () => {
  it("shows validation errors and adds nothing for an empty form", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Add Task" }));
    expect(
      await screen.findByText("Task Name must be at least 5 characters.")
    ).toBeInTheDocument();
    expect(screen.getByText("No tasks found!")).toBeInTheDocument();
  });

  it("adds a valid task, shows it in the pending list and resets the form", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    expect(
      await screen.findByRole("heading", { name: "Write the report" })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Task Name:")).toHaveValue("");
    expect(JSON.parse(localStorage.getItem("tasks") ?? "[]")).toHaveLength(1);
  });

  it("restores tasks from localStorage on load", () => {
    localStorage.setItem(
      "tasks",
      JSON.stringify([
        {
          id: "1",
          taskName: "Saved earlier",
          priority: "Low",
          storyPoints: 3,
          assignee: "Grace Hopper",
          dueDate: isoDate(1),
          completed: false,
        },
      ])
    );
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "Saved earlier" })
    ).toBeInTheDocument();
  });

  it("moves a task between pending and completed views", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    const item = await screen.findByRole("listitem");
    await user.click(
      within(item).getByRole("checkbox", { name: /^Completed/ })
    );
    expect(screen.getByText("No tasks found!")).toBeInTheDocument();
    await user.click(
      screen.getByRole("checkbox", { name: "Show Completed Tasks" })
    );
    expect(
      screen.getByRole("heading", { name: "Task List: Completed" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Write the report" })
    ).toBeInTheDocument();
  });

  it("filters by task name or assignee, case-insensitively", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, { name: "Write the report", assignee: "Ada Lovelace" });
    await screen.findByRole("heading", { name: "Write the report" });
    await addTask(user, { name: "Deploy service", assignee: "Grace Hopper" });
    await screen.findByRole("heading", { name: "Deploy service" });
    const search = screen.getByPlaceholderText("Search by name or assignee:");
    await user.type(search, "GRACE");
    expect(
      screen.queryByRole("heading", { name: "Write the report" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Deploy service" })
    ).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "report");
    expect(
      screen.getByRole("heading", { name: "Write the report" })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Deploy service" })
    ).not.toBeInTheDocument();
  });

  it("ignores spaces around the search text", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, { name: "Buy some milk", assignee: "Ada Lovelace" });
    await screen.findByRole("heading", { name: "Buy some milk" });
    const search = screen.getByPlaceholderText("Search by name or assignee:");
    await user.type(search, " milk ");
    expect(search).toHaveValue(" milk ");
    expect(
      screen.getByRole("heading", { name: "Buy some milk" })
    ).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "ada ");
    expect(
      screen.getByRole("heading", { name: "Buy some milk" })
    ).toBeInTheDocument();
    await user.type(search, "x");
    expect(screen.getByText("No tasks found!")).toBeInTheDocument();
  });

  it("asks for confirmation before deleting, and cancel keeps the task", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    await user.click(await screen.findByRole("button", { name: /^Delete/ }));
    expect(
      screen.getByText("Are you sure you want to delete this task?")
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByText("Confirm Deletion")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Write the report" })
    ).toBeInTheDocument();
  });

  it("deletes the task after confirming", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    await user.click(await screen.findByRole("button", { name: /^Delete/ }));
    await user.click(screen.getByRole("button", { name: "Yes, Delete" }));
    expect(
      screen.queryByRole("heading", { name: "Write the report" })
    ).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("tasks") ?? "[]")).toHaveLength(0);
    expect(
      screen.getByRole("heading", { name: "Task List: Pending" })
    ).toHaveFocus();
  });

  it("names each task's controls and announces what happened to it", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, { name: "Write the report" });
    expect(
      await screen.findByText("Task added: Write the report")
    ).toHaveAttribute("role", "status");
    expect(
      screen.getByRole("button", { name: "Delete Write the report" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: "Completed: Write the report" })
    );
    expect(
      screen.getByText("Task completed: Write the report")
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("checkbox", { name: "Show Completed Tasks" })
    );
    await user.click(
      screen.getByRole("checkbox", { name: "Completed: Write the report" })
    );
    expect(
      screen.getByText("Task moved to pending: Write the report")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Task List: Completed" })
    ).toHaveFocus();
  });

  it("starts empty when localStorage holds corrupt data", () => {
    localStorage.setItem("tasks", "{not json");
    render(<App />);
    expect(screen.getByText("No tasks found!")).toBeInTheDocument();
  });

  it("starts empty when localStorage holds a non-array value", () => {
    localStorage.setItem("tasks", '{"a":1}');
    render(<App />);
    expect(screen.getByText("No tasks found!")).toBeInTheDocument();
  });

  it("drops malformed stored tasks and keeps the valid ones, even when overdue", () => {
    localStorage.setItem(
      "tasks",
      JSON.stringify([
        {},
        null,
        {
          id: "1",
          taskName: "Overdue but valid",
          priority: "Low",
          storyPoints: 3,
          assignee: "Grace Hopper",
          dueDate: isoDate(-30),
          completed: false,
        },
      ])
    );
    render(<App />);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: "Overdue but valid" })
    ).toBeInTheDocument();
  });

  it("marks invalid fields and links them to their error message", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Add Task" }));
    const name = screen.getByLabelText("Task Name:");
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription(
      "Task Name must be at least 5 characters."
    );
  });

  it("exposes the delete confirmation as a dialog, focuses Cancel and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user);
    const deleteButton = await screen.findByRole("button", { name: /^Delete/ });
    await user.click(deleteButton);
    expect(
      screen.getByRole("dialog", { name: "Confirm Deletion" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteButton).toHaveFocus();
  });
});

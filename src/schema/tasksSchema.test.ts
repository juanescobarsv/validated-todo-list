import { afterEach, describe, expect, it, vi } from "vitest";
import { tasksSchema } from "./tasksSchema";
import { isoDate } from "../test/dates";

const valid = () => ({
  taskName: "Write the report",
  priority: "High",
  storyPoints: "5",
  assignee: "Ada Lovelace",
  dueDate: isoDate(1),
});

const messageFor = (input: object, field: string) => {
  const result = tasksSchema.safeParse(input);
  if (result.success) return undefined;
  return result.error.issues.find((i) => i.path[0] === field)?.message;
};

describe("tasksSchema", () => {
  afterEach(() => vi.useRealTimers());

  it("accepts today as a due date, even just after local midnight", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 15, 0, 5));
    expect(
      tasksSchema.safeParse({ ...valid(), dueDate: "2030-01-15" }).success
    ).toBe(true);
    expect(
      tasksSchema.safeParse({ ...valid(), dueDate: "2030-01-14" }).success
    ).toBe(false);
  });

  it("accepts today as a due date late in the evening", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2030, 0, 15, 23, 55));
    expect(
      tasksSchema.safeParse({ ...valid(), dueDate: "2030-01-15" }).success
    ).toBe(true);
  });

  it("accepts a valid task and coerces story points to a number", () => {
    const result = tasksSchema.parse(valid());
    expect(result.storyPoints).toBe(5);
  });

  it("rejects a due date in the past", () => {
    expect(messageFor({ ...valid(), dueDate: isoDate(-1) }, "dueDate")).toBe(
      "Due Date must be a valid date in the future."
    );
  });

  it("says the assignee is required when it is empty, not that it has bad characters", () => {
    expect(messageFor({ ...valid(), assignee: "" }, "assignee")).toBe(
      "Assignee is required."
    );
    expect(messageFor({ ...valid(), assignee: "R2-D2" }, "assignee")).toBe(
      "Assignee can only contain letters, spaces, hyphens, apostrophes and periods."
    );
  });

  it.each(["José Núñez", "Miles O'Brien", "Anne-Marie", "J. R. R. Tolkien"])(
    "accepts assignee %j",
    (assignee) => {
      expect(tasksSchema.parse({ ...valid(), assignee }).assignee).toBe(
        assignee
      );
    }
  );

  it("rejects values made only of whitespace", () => {
    expect(
      messageFor({ ...valid(), taskName: " ".repeat(10) }, "taskName")
    ).toBe("Task Name must be at least 5 characters.");
    expect(messageFor({ ...valid(), assignee: "    " }, "assignee")).toBe(
      "Assignee is required."
    );
  });

  it("trims the task name and the assignee", () => {
    const task = tasksSchema.parse({
      ...valid(),
      taskName: "  Write the report ",
      assignee: " Ada Lovelace  ",
    });
    expect(task.taskName).toBe("Write the report");
    expect(task.assignee).toBe("Ada Lovelace");
  });

  it("rejects a year with five digits", () => {
    expect(messageFor({ ...valid(), dueDate: "20277-12-01" }, "dueDate")).toBe(
      "Due Date must be a valid date in the future."
    );
  });

  it("rejects an empty due date", () => {
    expect(messageFor({ ...valid(), dueDate: "" }, "dueDate")).toBeDefined();
  });

  it.each([
    ["abcd", "at least 5"],
    ["x".repeat(31), "at most 30"],
  ])("rejects task name %#", (taskName, fragment) => {
    expect(messageFor({ ...valid(), taskName }, "taskName")).toContain(
      fragment
    );
  });

  it("accepts task names at the 5 and 30 character limits", () => {
    expect(
      tasksSchema.safeParse({ ...valid(), taskName: "12345" }).success
    ).toBe(true);
    expect(
      tasksSchema.safeParse({ ...valid(), taskName: "x".repeat(30) }).success
    ).toBe(true);
  });

  it("rejects an unknown priority", () => {
    expect(messageFor({ ...valid(), priority: "Critical" }, "priority")).toBe(
      "Priority must be one of: Urgent, High, Normal, Low."
    );
  });

  it.each(["0", "21", "2.5", "-3"])(
    "rejects story points %s",
    (storyPoints) => {
      expect(
        messageFor({ ...valid(), storyPoints }, "storyPoints")
      ).toBeDefined();
    }
  );

  it.each(["1", "20"])("accepts story points %s", (storyPoints) => {
    expect(tasksSchema.safeParse({ ...valid(), storyPoints }).success).toBe(
      true
    );
  });

  it.each(["R2D2", "Ada1", "", "-", "..."])(
    "rejects assignee %j",
    (assignee) => {
      expect(messageFor({ ...valid(), assignee }, "assignee")).toBeDefined();
    }
  );
});

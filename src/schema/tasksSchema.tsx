import { z } from "zod";

/** Today as a local YYYY-MM-DD string (the format of <input type="date">), independent of the timezone. */
const todayLocalIso = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const tasksSchema = z.object({
  taskName: z
    .string()
    .trim()
    .min(5, { message: "Task Name must be at least 5 characters." })
    .max(30, { message: "Task Name must be at most 30 characters." }),
  priority: z.enum(["Urgent", "High", "Normal", "Low"], {
    error: "Priority must be one of: Urgent, High, Normal, Low.",
  }),
  storyPoints: z.coerce
    .number()
    .int(
      "Story Points must be a whole number (no fractions or decimals) and above 0."
    )
    .positive("Story Points must be a positive number above 0.")
    .min(1, { message: "Story Points must be at least 1." })
    .max(20, { message: "Story Points must be at most 20." }),
  assignee: z
    .string()
    .trim()
    .min(1, { message: "Assignee is required." })
    .regex(/^(?=.*\p{L})[\p{L}\p{M} .'’-]+$/u, {
      message:
        "Assignee can only contain letters, spaces, hyphens, apostrophes and periods.",
    }),
  // Dates are compared as text, which only works with a four-digit year.
  dueDate: z
    .string()
    .refine(
      (date) => /^\d{4}-\d\d-\d\d$/.test(date) && date >= todayLocalIso(),
      {
        message: "Due Date must be a valid date in the future.",
      }
    ),
});

export type TaskFormInput = z.input<typeof tasksSchema>;
export type TaskFormData = z.output<typeof tasksSchema>;

/**
 * A task as saved in localStorage. The form rules are not repeated here: a
 * saved task stays valid after its due date passes or the form rules change.
 */
export const storedTaskSchema = z.object({
  id: z.string(),
  taskName: z.string(),
  priority: z.string(),
  storyPoints: z.number(),
  assignee: z.string(),
  dueDate: z.string(),
  completed: z.boolean(),
});

export type Task = z.output<typeof storedTaskSchema>;

import { useEffect, useRef, useState } from "react";
import { storedTaskSchema } from "./schema/tasksSchema";
import type { Task } from "./schema/tasksSchema";

const KEY = "tasks";

type Change = (tasks: Task[]) => Task[];

interface Stored {
  tasks: Task[];
  /** List items the schema rejects. They are written back as they were. */
  unreadable: unknown[];
  /** The whole value, when it is not a list at all. */
  unreadableValue: string | null;
}

function readStored(): Stored {
  const stored: Stored = { tasks: [], unreadable: [], unreadableValue: null };
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return stored; // The browser blocks storage for this site.
  }
  if (raw === null) return stored;

  let items: unknown;
  try {
    items = JSON.parse(raw);
  } catch {
    items = null;
  }
  if (!Array.isArray(items)) return { ...stored, unreadableValue: raw };
  for (const item of items) {
    const result = storedTaskSchema.safeParse(item);
    if (result.success) stored.tasks.push(result.data);
    else stored.unreadable.push(item);
  }
  return stored;
}

/** Returns false when the browser blocks storage or it is full. */
function writeStored(stored: Stored, tasks: Task[]): boolean {
  try {
    if (stored.unreadableValue !== null)
      localStorage.setItem(
        `${KEY}-backup-${Date.now()}`,
        stored.unreadableValue
      );
    localStorage.setItem(KEY, JSON.stringify([...tasks, ...stored.unreadable]));
    return true;
  } catch {
    return false;
  }
}

/**
 * The task list, shared with every open tab through localStorage. A change is
 * applied to what storage holds at that moment, not to what this tab last saw.
 * Changes that could not be saved stay in memory and are retried with the next one.
 */
export function useStoredTasks() {
  const unsaved = useRef<Change[]>([]);
  const [state, setState] = useState(() => view(readStored(), []));

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      // The key is null when the other tab cleared everything.
      if (event.key === KEY || event.key === null)
        setState(view(readStored(), unsaved.current));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const changeTasks = (change: Change) => {
    const stored = readStored();
    unsaved.current = [...unsaved.current, change];
    const next = view(stored, unsaved.current);
    if (writeStored(stored, next.tasks)) unsaved.current = [];
    setState({ ...next, saveFailed: unsaved.current.length > 0 });
  };

  return { ...state, changeTasks };
}

function view(stored: Stored, unsaved: Change[]) {
  return {
    tasks: unsaved.reduce((tasks, change) => change(tasks), stored.tasks),
    hasUnreadable:
      stored.unreadable.length > 0 || stored.unreadableValue !== null,
    saveFailed: unsaved.length > 0,
  };
}

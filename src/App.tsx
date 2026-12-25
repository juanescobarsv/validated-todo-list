import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { storedTaskSchema, tasksSchema } from "./schema/tasksSchema";
import type { Task, TaskFormData, TaskFormInput } from "./schema/tasksSchema";

import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import DeleteModal from "./components/DeleteModal";
import "./styles/App.css";
import "./styles/DeleteModal.css";
import "./styles/TaskForm.css";
import "./styles/TaskItem.css";
import "./styles/TaskList.css";

function loadTasks(): Task[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem("tasks") ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const result = storedTaskSchema.safeParse(item);
      return result.success ? [result.data] : [];
    });
  } catch {
    return [];
  }
}

function App() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormInput, unknown, TaskFormData>({
    resolver: zodResolver(tasksSchema),
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    return loadTasks();
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [taskIdToDelete, setTaskIdToDelete] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const listHeadingRef = useRef<HTMLHeadingElement>(null);

  const announce = (action: string, id: string) => {
    const name = tasks.find((task) => task.id === id)?.taskName;
    setAnnouncement(`${action}: ${name}`);
  };

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const onSubmit = (data: TaskFormData) => {
    const newTask: Task = {
      ...data,
      id: Date.now().toString(),
      completed: false,
    };
    setTasks((prev) => [...prev, newTask]);
    setAnnouncement(`Task added: ${newTask.taskName}`);
    reset();
  };

  const handleToggleComplete = (id: string) => {
    announce(showCompleted ? "Task moved to pending" : "Task completed", id);
    // The task leaves this view and takes its checkbox with it.
    listHeadingRef.current?.focus({ preventScroll: true });
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const openDeleteConfirmModal = (id: string) => {
    setTaskIdToDelete(id);
    setShowConfirmModal(true);
  };

  const closeDeleteConfirmModal = () => {
    setTaskIdToDelete(null);
    setShowConfirmModal(false);
  };

  const confirmDeleteTask = () => {
    if (taskIdToDelete) {
      announce("Task deleted", taskIdToDelete);
      setTasks((prev) => prev.filter((task) => task.id !== taskIdToDelete));
      closeDeleteConfirmModal();
    }
  };

  // Phone keyboards often add a space after a word.
  const needle = searchTerm.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.taskName.toLowerCase().includes(needle) ||
      task.assignee.toLowerCase().includes(needle);
    const matchesCompletion = showCompleted ? task.completed : !task.completed;
    return matchesSearch && matchesCompletion;
  });

  return (
    <main className="container">
      <h1>Validated Todo List</h1>
      <TaskForm
        onSubmit={onSubmit}
        register={register}
        errors={errors}
        handleSubmit={handleSubmit}
      />
      <TaskList
        headingRef={listHeadingRef}
        tasks={filteredTasks}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        showCompleted={showCompleted}
        setShowCompleted={setShowCompleted}
        handleToggleComplete={handleToggleComplete}
        openDeleteConfirmModal={openDeleteConfirmModal}
      />
      <DeleteModal
        visible={showConfirmModal}
        onConfirm={confirmDeleteTask}
        onCancel={closeDeleteConfirmModal}
        fallbackFocusRef={listHeadingRef}
      />
      <p role="status" className="visually-hidden">
        {announcement}
      </p>
    </main>
  );
}

export default App;

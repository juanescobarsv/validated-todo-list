import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { tasksSchema } from "./schema/tasksSchema";
import type { Task, TaskFormData, TaskFormInput } from "./schema/tasksSchema";
import { useStoredTasks } from "./useStoredTasks";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import DeleteModal from "./components/DeleteModal";
import "./styles/App.css";
import "./styles/DeleteModal.css";
import "./styles/TaskForm.css";
import "./styles/TaskItem.css";
import "./styles/TaskList.css";

function App() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormInput, unknown, TaskFormData>({
    resolver: zodResolver(tasksSchema),
  });

  const { tasks, hasUnreadable, saveFailed, changeTasks } = useStoredTasks();
  const [searchTerm, setSearchTerm] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [taskIdToDelete, setTaskIdToDelete] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const listHeadingRef = useRef<HTMLHeadingElement>(null);

  const announce = (action: string, id: string) => {
    // Another tab may have deleted the task in the meantime.
    const task = tasks.find((item) => item.id === id);
    if (task) setAnnouncement(`${action}: ${task.taskName}`);
  };

  const onSubmit = (data: TaskFormData) => {
    const newTask: Task = {
      ...data,
      id: Date.now().toString(),
      completed: false,
    };
    changeTasks((prev) => [...prev, newTask]);
    // Otherwise the new task could be hidden by the search or the view.
    setSearchTerm("");
    setShowCompleted(false);
    setAnnouncement(`Task added: ${newTask.taskName}`);
    reset();
  };

  const handleToggleComplete = (id: string) => {
    announce(showCompleted ? "Task moved to pending" : "Task completed", id);
    // The task leaves this view and takes its checkbox with it.
    listHeadingRef.current?.focus({ preventScroll: true });
    const completed = !showCompleted;
    changeTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed } : task))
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
      changeTasks((prev) => prev.filter((task) => task.id !== taskIdToDelete));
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
      {saveFailed && (
        <p role="alert" className="storage-notice">
          Could not save. The browser&apos;s storage is blocked or full, so the
          latest changes will be lost when you close this page.
        </p>
      )}
      {hasUnreadable && (
        <p className="storage-notice">
          Some saved tasks could not be read and are not shown. They have not
          been deleted from this browser.
        </p>
      )}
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

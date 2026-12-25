import type { RefObject } from "react";
import type { Task } from "../schema/tasksSchema";
import TaskItem from "./TaskItem";

interface TaskListProps {
  tasks: Task[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  showCompleted: boolean;
  setShowCompleted: (value: boolean) => void;
  handleToggleComplete: (id: string) => void;
  openDeleteConfirmModal: (id: string) => void;
}

const TaskList = ({
  tasks,
  headingRef,
  searchTerm,
  setSearchTerm,
  showCompleted,
  setShowCompleted,
  handleToggleComplete,
  openDeleteConfirmModal,
}: TaskListProps) => {
  return (
    <div className="task-list-section">
      <h2 ref={headingRef} tabIndex={-1}>
        {showCompleted ? "Task List: Completed" : "Task List: Pending"}
      </h2>
      <div className="search-and-filter">
        <input
          type="text"
          aria-label="Search tasks"
          placeholder="Search by name or assignee:"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={showCompleted}
            onChange={() => setShowCompleted(!showCompleted)}
          />
          Show Completed Tasks
        </label>
      </div>

      {tasks.length === 0 ? (
        <p role="status">No tasks found!</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={handleToggleComplete}
              onDelete={openDeleteConfirmModal}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default TaskList;

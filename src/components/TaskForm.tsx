import type { UseFormRegister, FieldErrors } from "react-hook-form";
import type { TaskFormData, TaskFormInput } from "../schema/tasksSchema";

interface TaskFormProps {
  onSubmit: (data: TaskFormData) => void;
  register: UseFormRegister<TaskFormInput>;
  errors: FieldErrors<TaskFormInput>;
  handleSubmit: (
    cb: (data: TaskFormData) => void
  ) => (e?: React.BaseSyntheticEvent) => Promise<void>;
}

const TaskForm = ({
  onSubmit,
  register,
  errors,
  handleSubmit,
}: TaskFormProps) => {
  return (
    <div className="new-task-section">
      <h2>Add New Task</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <label htmlFor="taskName">Task Name:</label>
          <input
            id="taskName"
            aria-invalid={errors.taskName ? true : undefined}
            aria-describedby={errors.taskName ? "taskName-error" : undefined}
            {...register("taskName")}
          />
          {errors.taskName && (
            <span id="taskName-error" role="alert" className="error">
              {errors.taskName.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority:</label>
          <select
            id="priority"
            defaultValue=""
            aria-invalid={errors.priority ? true : undefined}
            aria-describedby={errors.priority ? "priority-error" : undefined}
            {...register("priority")}
          >
            <option value="" disabled>
              Select Priority
            </option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Normal">Normal</option>
            <option value="Low">Low</option>
          </select>
          {errors.priority && (
            <span id="priority-error" role="alert" className="error">
              {errors.priority.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="storyPoints">Story Points (Effort 1-20):</label>
          <input
            id="storyPoints"
            type="number"
            aria-invalid={errors.storyPoints ? true : undefined}
            aria-describedby={
              errors.storyPoints ? "storyPoints-error" : undefined
            }
            {...register("storyPoints")}
          />
          {errors.storyPoints && (
            <span id="storyPoints-error" role="alert" className="error">
              {errors.storyPoints.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="assignee">Assignee:</label>
          <input
            id="assignee"
            aria-invalid={errors.assignee ? true : undefined}
            aria-describedby={errors.assignee ? "assignee-error" : undefined}
            {...register("assignee")}
          />
          {errors.assignee && (
            <span id="assignee-error" role="alert" className="error">
              {errors.assignee.message}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="dueDate">Due Date:</label>
          <input
            id="dueDate"
            type="date"
            max="9999-12-31"
            aria-invalid={errors.dueDate ? true : undefined}
            aria-describedby={errors.dueDate ? "dueDate-error" : undefined}
            {...register("dueDate")}
          />
          {errors.dueDate && (
            <span id="dueDate-error" role="alert" className="error">
              {errors.dueDate.message}
            </span>
          )}
        </div>

        <button type="submit">Add Task</button>
      </form>
    </div>
  );
};

export default TaskForm;

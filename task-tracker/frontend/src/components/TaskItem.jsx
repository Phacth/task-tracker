import { useState } from "react";
import TaskForm from "./TaskForm.jsx";

const STATUS_LABEL = {
  todo: "To do",
  "in-progress": "In progress",
  done: "Done",
};

function formatDueDate(dueDate) {
  if (!dueDate) return null;
  const date = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((date - today) / (1000 * 60 * 60 * 24));

  const label = date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (diffDays < 0) return { label, tone: "overdue", suffix: "overdue" };
  if (diffDays === 0) return { label, tone: "today", suffix: "today" };
  if (diffDays === 1) return { label, tone: "soon", suffix: "tomorrow" };
  return { label, tone: "normal", suffix: null };
}

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const due = formatDueDate(task.dueDate);

  const handleStatusCycle = async () => {
    const order = ["todo", "in-progress", "done"];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    setBusy(true);
    try {
      await onUpdate(task._id, { status: next });
    } finally {
      setBusy(false);
    }
  };

  const handleEditSubmit = async (values) => {
    await onUpdate(task._id, values);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await onDelete(task._id);
    } finally {
      setBusy(false);
    }
  };

  if (isEditing) {
    return (
      <li className="task-row task-row--editing">
        <TaskForm
          initialTask={{
            title: task.title,
            description: task.description || "",
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate || "",
          }}
          onSubmit={handleEditSubmit}
          onCancel={() => setIsEditing(false)}
          submitLabel="Save changes"
        />
      </li>
    );
  }

  return (
    <li className={`task-row task-row--${task.priority} ${busy ? "task-row--busy" : ""}`}>
      <button
        type="button"
        className={`stamp stamp--${task.status}`}
        onClick={handleStatusCycle}
        title="Click to advance status"
        disabled={busy}
      >
        {STATUS_LABEL[task.status]}
      </button>

      <div className="task-row__body">
        <p className="task-row__title">{task.title}</p>
        {task.description && <p className="task-row__desc">{task.description}</p>}
        <div className="task-row__meta">
          <span className={`tag tag--${task.priority}`}>{task.priority}</span>
          {due && (
            <span className={`due due--${due.tone}`}>
              due {due.label}
              {due.suffix ? ` · ${due.suffix}` : ""}
            </span>
          )}
        </div>
      </div>

      <div className="task-row__actions">
        {confirmingDelete ? (
          <>
            <span className="confirm-text">Delete this entry?</span>
            <button type="button" className="btn btn--danger btn--sm" onClick={handleDelete} disabled={busy}>
              Confirm
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setConfirmingDelete(false)}
              disabled={busy}
            >
              Keep
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setIsEditing(true)}>
              Edit
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm btn--danger-text"
              onClick={() => setConfirmingDelete(true)}
            >
              Delete
            </button>
          </>
        )}
      </div>
    </li>
  );
}

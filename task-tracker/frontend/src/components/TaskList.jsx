import TaskItem from "./TaskItem.jsx";

export default function TaskList({ tasks, loading, error, onUpdate, onDelete, hasActiveFilters }) {
  if (loading) {
    return (
      <div className="state-panel">
        <p>Retrieving entries…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-panel state-panel--error">
        <p>{error}</p>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="state-panel">
        <p>
          {hasActiveFilters
            ? "No entries match this filter. Try widening the search."
            : "The ledger is empty. Log your first task above."}
        </p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem key={task._id} task={task} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </ul>
  );
}

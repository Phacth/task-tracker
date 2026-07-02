import { useEffect, useMemo, useState } from "react";
import Header from "./components/Header.jsx";
import TaskForm from "./components/TaskForm.jsx";
import FilterBar from "./components/FilterBar.jsx";
import TaskList from "./components/TaskList.jsx";
import ToastStack from "./components/ToastStack.jsx";
import { taskApi, ApiError } from "./api/taskApi.js";
import { useToasts } from "./hooks/useToasts.js";

const DEFAULT_FILTERS = {
  search: "",
  status: "",
  priority: "",
  sortBy: "createdAt",
  order: "desc",
};

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { toasts, notify, dismiss } = useToasts();

  // Debounce search so we don't hit the API on every keystroke
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search), 350);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const activeQuery = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  );

  const fetchTasks = async (query) => {
    setLoading(true);
    setError(null);
    try {
      const res = await taskApi.list(query);
      setTasks(res.data);
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not reach the server";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(activeQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuery.search, activeQuery.status, activeQuery.priority, activeQuery.sortBy, activeQuery.order]);

  const handleCreate = async (values) => {
    try {
      const res = await taskApi.create(values);
      setTasks((current) => [res.data, ...current]);
      notify("Task logged", "success");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not create task";
      notify(message, "error");
      throw err;
    }
  };

  const handleUpdate = async (id, updates) => {
    try {
      const res = await taskApi.update(id, updates);
      setTasks((current) => current.map((t) => (t._id === id ? res.data : t)));
      notify("Task updated", "success");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not update task";
      notify(message, "error");
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await taskApi.remove(id);
      setTasks((current) => current.filter((t) => t._id !== id));
      notify("Task removed", "info");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Could not delete task";
      notify(message, "error");
    }
  };

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const open = total - done;
  const hasActiveFilters = Boolean(filters.search || filters.status || filters.priority);

  return (
    <div className="page">
      <div className="page__inner">
        <Header total={total} open={open} done={done} />

        <section className="panel" aria-labelledby="new-entry">
          <h2 className="panel__title" id="new-entry">
            New entry
          </h2>
          <TaskForm onSubmit={handleCreate} submitLabel="Add to ledger" />
        </section>

        <section className="panel">
          <div className="panel__header-row">
            <h2 className="panel__title">The ledger</h2>
            <FilterBar filters={filters} onChange={setFilters} />
          </div>
          <TaskList
            tasks={tasks}
            loading={loading}
            error={error}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
            hasActiveFilters={hasActiveFilters}
          />
        </section>
      </div>

      <ToastStack toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}

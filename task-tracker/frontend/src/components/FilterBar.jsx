export default function FilterBar({ filters, onChange }) {
  const update = (field) => (event) => {
    onChange({ ...filters, [field]: event.target.value });
  };

  return (
    <div className="filter-bar">
      <input
        type="search"
        className="filter-bar__search"
        placeholder="Search entries…"
        value={filters.search}
        onChange={update("search")}
        aria-label="Search tasks"
      />

      <label className="filter-bar__select">
        <span>Status</span>
        <select value={filters.status} onChange={update("status")}>
          <option value="">All</option>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
      </label>

      <label className="filter-bar__select">
        <span>Priority</span>
        <select value={filters.priority} onChange={update("priority")}>
          <option value="">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>

      <label className="filter-bar__select">
        <span>Sort by</span>
        <select value={filters.sortBy} onChange={update("sortBy")}>
          <option value="createdAt">Date logged</option>
          <option value="dueDate">Due date</option>
          <option value="priority">Priority</option>
          <option value="title">Title</option>
        </select>
      </label>

      <label className="filter-bar__select">
        <span>Order</span>
        <select value={filters.order} onChange={update("order")}>
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </label>
    </div>
  );
}

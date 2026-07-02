import { useEffect, useState } from "react";

const EMPTY_TASK = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  dueDate: "",
};

function validate(values) {
  const errors = {};
  const trimmedTitle = values.title.trim();

  if (!trimmedTitle) {
    errors.title = "Title is required";
  } else if (trimmedTitle.length < 3) {
    errors.title = "Title must be at least 3 characters";
  } else if (trimmedTitle.length > 100) {
    errors.title = "Title cannot exceed 100 characters";
  }

  if (values.description.length > 1000) {
    errors.description = "Description cannot exceed 1000 characters";
  }

  if (values.dueDate) {
    const chosen = new Date(values.dueDate);
    if (Number.isNaN(chosen.getTime())) {
      errors.dueDate = "Enter a valid date";
    }
  }

  return errors;
}

export default function TaskForm({ initialTask, onSubmit, onCancel, submitLabel = "Add to ledger" }) {
  const [values, setValues] = useState(initialTask || EMPTY_TASK);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setValues(initialTask || EMPTY_TASK);
    setErrors({});
    setTouched({});
  }, [initialTask]);

  const handleChange = (field) => (event) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleBlur = (field) => () => {
    setTouched((current) => ({ ...current, [field]: true }));
    setErrors(validate(values));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setTouched({ title: true, description: true, dueDate: true });

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
        dueDate: values.dueDate || null,
      });
      if (!initialTask) {
        setValues(EMPTY_TASK);
        setTouched({});
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="task-form__row">
        <label className="field" htmlFor="title">
          <span className="field__label">Title</span>
          <input
            id="title"
            type="text"
            value={values.title}
            onChange={handleChange("title")}
            onBlur={handleBlur("title")}
            placeholder="e.g. Draft the client proposal"
            maxLength={100}
            aria-invalid={Boolean(touched.title && errors.title)}
            aria-describedby="title-error"
          />
          {touched.title && errors.title && (
            <span className="field__error" id="title-error">
              {errors.title}
            </span>
          )}
        </label>
      </div>

      <div className="task-form__row">
        <label className="field" htmlFor="description">
          <span className="field__label">Notes</span>
          <textarea
            id="description"
            value={values.description}
            onChange={handleChange("description")}
            onBlur={handleBlur("description")}
            placeholder="Optional detail worth remembering later"
            rows={3}
            maxLength={1000}
            aria-invalid={Boolean(touched.description && errors.description)}
          />
          {touched.description && errors.description && (
            <span className="field__error">{errors.description}</span>
          )}
        </label>
      </div>

      <div className="task-form__row task-form__row--split">
        <label className="field" htmlFor="status">
          <span className="field__label">Status</span>
          <select id="status" value={values.status} onChange={handleChange("status")}>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>

        <label className="field" htmlFor="priority">
          <span className="field__label">Priority</span>
          <select id="priority" value={values.priority} onChange={handleChange("priority")}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label className="field" htmlFor="dueDate">
          <span className="field__label">Due date</span>
          <input
            id="dueDate"
            type="date"
            value={values.dueDate ? String(values.dueDate).slice(0, 10) : ""}
            onChange={handleChange("dueDate")}
            onBlur={handleBlur("dueDate")}
            aria-invalid={Boolean(touched.dueDate && errors.dueDate)}
          />
          {touched.dueDate && errors.dueDate && (
            <span className="field__error">{errors.dueDate}</span>
          )}
        </label>
      </div>

      <div className="task-form__actions">
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

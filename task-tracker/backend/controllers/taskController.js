const Task = require("../models/Task");

const ALLOWED_STATUS = ["todo", "in-progress", "done"];
const ALLOWED_PRIORITY = ["low", "medium", "high"];
const ALLOWED_SORT_FIELDS = ["createdAt", "dueDate", "priority", "title"];

// Small helper so every response has a consistent shape
const sendError = (res, statusCode, message, errors = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
};

// Validate the request body for create / update.
// `isUpdate` relaxes the "required" checks since PUT may send a partial body.
const validateTaskInput = (body, isUpdate = false) => {
  const errors = {};
  const { title, description, status, priority, dueDate } = body;

  if (!isUpdate || title !== undefined) {
    if (!title || typeof title !== "string" || !title.trim()) {
      errors.title = "Title is required";
    } else if (title.trim().length < 3) {
      errors.title = "Title must be at least 3 characters long";
    } else if (title.trim().length > 100) {
      errors.title = "Title cannot exceed 100 characters";
    }
  }

  if (description !== undefined && description !== null) {
    if (typeof description !== "string") {
      errors.description = "Description must be text";
    } else if (description.length > 1000) {
      errors.description = "Description cannot exceed 1000 characters";
    }
  }

  if (status !== undefined && !ALLOWED_STATUS.includes(status)) {
    errors.status = `Status must be one of: ${ALLOWED_STATUS.join(", ")}`;
  }

  if (priority !== undefined && !ALLOWED_PRIORITY.includes(priority)) {
    errors.priority = `Priority must be one of: ${ALLOWED_PRIORITY.join(", ")}`;
  }

  if (dueDate !== undefined && dueDate !== null && dueDate !== "") {
    const parsed = new Date(dueDate);
    if (Number.isNaN(parsed.getTime())) {
      errors.dueDate = "Due date must be a valid date";
    }
  }

  return errors;
};

// GET /api/tasks
// Supports ?status=&priority=&search=&sortBy=&order=
const getTasks = async (req, res) => {
  try {
    const { status, priority, search, sortBy, order } = req.query;
    const filter = {};

    if (status) {
      if (!ALLOWED_STATUS.includes(status)) {
        return sendError(res, 400, `Invalid status filter. Use one of: ${ALLOWED_STATUS.join(", ")}`);
      }
      filter.status = status;
    }

    if (priority) {
      if (!ALLOWED_PRIORITY.includes(priority)) {
        return sendError(res, 400, `Invalid priority filter. Use one of: ${ALLOWED_PRIORITY.join(", ")}`);
      }
      filter.priority = priority;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const sortField = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : "createdAt";
    const sortOrder = order === "asc" ? 1 : -1;

    const tasks = await Task.find(filter).sort({ [sortField]: sortOrder });

    return res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    return sendError(res, 500, "Server error while fetching tasks", error.message);
  }
};

// GET /api/tasks/:id
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return sendError(res, 404, "Task not found");
    }
    return res.status(200).json({ success: true, data: task });
  } catch (error) {
    if (error.name === "CastError") {
      return sendError(res, 400, "Invalid task id");
    }
    return sendError(res, 500, "Server error while fetching task", error.message);
  }
};

// POST /api/tasks
const createTask = async (req, res) => {
  try {
    const errors = validateTaskInput(req.body, false);
    if (Object.keys(errors).length > 0) {
      return sendError(res, 400, "Validation failed", errors);
    }

    const { title, description, status, priority, dueDate } = req.body;
    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : "",
      status,
      priority,
      dueDate: dueDate || null,
    });

    return res.status(201).json({ success: true, data: task });
  } catch (error) {
    return sendError(res, 500, "Server error while creating task", error.message);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const errors = validateTaskInput(req.body, true);
    if (Object.keys(errors).length > 0) {
      return sendError(res, 400, "Validation failed", errors);
    }

    const updates = { ...req.body };
    if (updates.title !== undefined) updates.title = updates.title.trim();
    if (updates.description !== undefined) updates.description = updates.description.trim();

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return sendError(res, 404, "Task not found");
    }

    return res.status(200).json({ success: true, data: task });
  } catch (error) {
    if (error.name === "CastError") {
      return sendError(res, 400, "Invalid task id");
    }
    return sendError(res, 500, "Server error while updating task", error.message);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return sendError(res, 404, "Task not found");
    }
    return res.status(200).json({ success: true, data: task, message: "Task deleted" });
  } catch (error) {
    if (error.name === "CastError") {
      return sendError(res, 400, "Invalid task id");
    }
    return sendError(res, 500, "Server error while deleting task", error.message);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};

// Catches anything that falls through the routes (e.g. bad JSON body)
// and any unhandled errors thrown further down the chain.
const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Malformed JSON in request body" });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Unexpected server error",
  });
};

module.exports = { notFound, errorHandler };

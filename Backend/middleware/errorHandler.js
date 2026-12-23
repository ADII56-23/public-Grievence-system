export const errorHandler = (err, req, res, next) => {
  console.error("[Server Error]", err.stack || err.message);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    success: false,
    message: err.message || "An unexpected internal server error occurred",
    stack: process.env.NODE_ENV === "production" ? null : err.stack
  });
};

export const notFound = (req, res, next) => {
  const error = new Error(`Resource not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

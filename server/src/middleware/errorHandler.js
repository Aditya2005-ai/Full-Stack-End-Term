export class AppError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = "AppError";
    this.status = status;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: "Not Found",
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = err?.status || err?.statusCode || 500;
  const message = err?.message || "Internal server error";

  if (status >= 500) {
    console.error("[server error]", err);
  }

  res.status(status).json({
    error: status >= 500 ? "Internal Server Error" : "Request Error",
    message,
  });
}

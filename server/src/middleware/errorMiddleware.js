// Global error formatter
export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  console.error(`[Error Handler Exception]:`, {
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? '🥞' : err.stack
  });

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

// Route not found handler
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - API Endpoint [${req.method}] ${req.originalUrl}`);
  res.status(404);
  next(error);
};

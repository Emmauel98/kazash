import { Request, Response, NextFunction } from "express";
import { logger } from "../observability/logger";

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  logger.error("Unhandled error", {
    event: "error",
    message: err.message,
    stack: err.stack,
    route: req.originalUrl,
    userId: (req as any).user?.id || null,
    requestId: (req as any).requestId || null,
  });

  res.status(err.status || 500).json({
    error: "Internal Server Error",
  });
}

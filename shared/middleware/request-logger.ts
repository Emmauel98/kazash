import { Request, Response, NextFunction } from "express";
import { logger } from "../observability/logger";

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - start;

    logger.info("HTTP Request", {
      event: "http_request",
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      ip: req.ip,
      userId: (req as any).user?.id || null,
      requestId: (req as any).requestId || null,
    });
  });

  next();
}

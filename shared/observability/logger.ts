import { createLogger, format, transports } from "winston";

const { combine, timestamp, json, errors, colorize, printf } = format;

const devFormat = combine(
  colorize(),
  timestamp(),
  printf(({ level, message, timestamp, stack, ...meta }) => {
    return `${timestamp} [${level}]: ${stack || message} ${
      Object.keys(meta).length ? JSON.stringify(meta) : ""
    }`;
  })
);

const prodFormat = combine(
  timestamp(),
  errors({ stack: true }), // capture error.stack
  json()
);

export const logger = createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: process.env.NODE_ENV === "production" ? prodFormat : devFormat,
  transports: [new transports.Console()],
  exitOnError: false,
});

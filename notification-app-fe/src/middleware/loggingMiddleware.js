import { logEvent } from "../lib/logger";

export function loggingMiddleware(requestInfo, next) {
  if (!requestInfo || typeof next !== "function") {
    logEvent("warn", "Logging middleware received invalid request context", { requestInfo });
    return Promise.resolve(null);
  }

  logEvent("info", "Request dispatched", requestInfo);
  return Promise.resolve(next(requestInfo)).catch((error) => {
    logEvent("error", "Request failed in logging middleware", {
      message: error?.message ?? "Unknown error",
      requestInfo,
    });
    throw error;
  });
}

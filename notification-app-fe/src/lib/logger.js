const LOG_BUFFER = [];

function createLogEntry(level, message, metadata = {}) {
  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    timestamp: new Date().toISOString(),
    level,
    message,
    metadata,
  };
}

export function logEvent(level, message, metadata = {}) {
  const entry = createLogEntry(level, message, metadata);
  LOG_BUFFER.push(entry);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("app:log", { detail: entry }));
  }
  return entry;
}

export function getRecentLogs() {
  return [...LOG_BUFFER].slice(-20);
}

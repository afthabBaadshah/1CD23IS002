import { logEvent } from "../lib/logger";
import { loggingMiddleware } from "../middleware/loggingMiddleware";

function normalizeNotification(item, index) {
  return {
    id: item.id ?? `${item.notification_type ?? "notification"}-${index}`,
    title: item.title ?? item.message ?? "New notification",
    message: item.message ?? item.title ?? "You have a new update.",
    notification_type: item.notification_type ?? item.Type ?? item.type ?? "Event",
    priority: item.priority ?? "medium",
    created_at: item.created_at ?? item.createdAt ?? item.Timestamp ?? item.timestamp ?? new Date().toISOString(),
    is_read: Boolean(item.is_read ?? item.isRead ?? item.read ?? false),
  };
}

export async function fetchNotifications({ limit = 10, page = 1, notificationType = "All" } = {}) {
  const params = {
    limit,
    page,
    notification_type: notificationType === "All" ? "" : notificationType,
  };

  try {
    const data = await loggingMiddleware(
      { endpoint: "http://4.224.186.213/evaluation-service/notifications", params },
      async ({ endpoint, params: queryParams }) => {
        const query = new URLSearchParams();
        if (queryParams.limit) query.set("limit", queryParams.limit);
        if (queryParams.page) query.set("page", queryParams.page);
        if (queryParams.notification_type) query.set("notification_type", queryParams.notification_type);

        const response = await fetch(`${endpoint}?${query.toString()}`, {
          headers: {
            Authorization: "Bearer demo-token",
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        return response.json();
      },
    );

    const payload = Array.isArray(data) ? data : data?.notifications ?? data?.items ?? [];
    const notifications = payload.map(normalizeNotification);
    const filtered =
      notificationType === "All"
        ? notifications
        : notifications.filter((item) => item.notification_type === notificationType);
    const start = (page - 1) * limit;
    const paged = filtered.slice(start, start + limit);

    return {
      notifications: paged,
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
      error: "",
    };
  } catch (error) {
    logEvent("error", "Unable to load notifications from the remote API", { message: error.message });
    return {
      notifications: [],
      total: 0,
      totalPages: 1,
      error: "Unable to load notifications from the remote API. Please verify the authorization token.",
    };
  }
}

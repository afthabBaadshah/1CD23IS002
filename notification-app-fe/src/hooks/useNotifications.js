import { useEffect, useState } from "react";
import { fetchNotifications } from "../api/notifications";
import { logEvent } from "../lib/logger";
import { buildPriorityInbox } from "../lib/priority";

export function useNotifications({ page = 1, filter = "All", pageSize = 6, topN = 5 } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [priorityInbox, setPriorityInbox] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    setLoading(true);
    setError("");
    logEvent("info", "Attempting to load notifications", { page, filter, pageSize, topN });

    const data = await fetchNotifications({ limit: pageSize, page, notificationType: filter });
    const list = data.notifications ?? [];

    setNotifications(list);
    setPriorityInbox(buildPriorityInbox(list, topN));
    setTotalPages(data.totalPages ?? 1);
    setError(data.error ?? "");
    setLoading(false);

    logEvent("info", "Notifications fetched", {
      count: list.length,
      totalPages: data.totalPages ?? 1,
      topN,
    });
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      logEvent("info", "Attempting to load notifications", { page, filter, pageSize, topN });

      const data = await fetchNotifications({ limit: pageSize, page, notificationType: filter });
      if (!active) {
        return;
      }

      const list = data.notifications ?? [];
      setNotifications(list);
      setPriorityInbox(buildPriorityInbox(list, topN));
      setTotalPages(data.totalPages ?? 1);
      setError(data.error ?? "");
      setLoading(false);

      logEvent("info", "Notifications fetched", {
        count: list.length,
        totalPages: data.totalPages ?? 1,
        topN,
      });
    };

    load();

    return () => {
      active = false;
    };
  }, [page, filter, pageSize, topN]);

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, is_read: true } : item)),
    );
    setPriorityInbox((current) => current.filter((item) => item.id !== id));
    logEvent("info", "Notification marked as read", { id });
  };

  const markAsUnread = (id) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, is_read: false } : item)),
    );
    logEvent("info", "Notification marked as unread", { id });
  };

  return { notifications, priorityInbox, totalPages, loading, error, markAsRead, markAsUnread };
}

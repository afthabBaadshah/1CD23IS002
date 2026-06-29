const PRIORITY_ORDER = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function normalizeNotification(item) {
  const notificationType = String(
    item?.notification_type ?? item?.Type ?? item?.type ?? "Event"
  ).trim();

  const timestamp = Date.parse(
    item?.created_at ?? item?.createdAt ?? item?.Timestamp ?? item?.timestamp ?? 0
  );

  const isRead = Boolean(item?.is_read ?? item?.isRead ?? item?.read ?? false);

  return {
    ...item,
    notification_type: notificationType || "Event",
    created_at: item?.created_at ?? item?.createdAt ?? item?.Timestamp ?? item?.timestamp ?? new Date().toISOString(),
    is_read: isRead,
    unread: !isRead,
    timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
  };
}

export function buildPriorityInbox(items, topN = 10) {
  return items
    .map(normalizeNotification)
    .filter((item) => item.unread)
    .sort((a, b) => {
      const typeDiff = (PRIORITY_ORDER[b.notification_type] ?? 0) - (PRIORITY_ORDER[a.notification_type] ?? 0);
      if (typeDiff !== 0) {
        return typeDiff;
      }
      return b.timestamp - a.timestamp;
    })
    .slice(0, topN);
}

const API_URL = 'http://4.224.186.213/evaluation-service/notifications';
const TOP_N = 10;

const TYPE_PRIORITY = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function normalizeNotification(item) {
  const timestamp = Date.parse(item?.Timestamp ?? item?.timestamp ?? item?.created_at ?? item?.createdAt ?? 0);
  return {
    id: item?.ID ?? item?.id,
    type: item?.Type ?? item?.type ?? 'Event',
    message: item?.Message ?? item?.message ?? 'No message',
    timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
  };
}

function getPriorityInbox(notifications, topN = TOP_N) {
  return notifications
    .map(normalizeNotification)
    .sort((a, b) => {
      const typeDiff = (TYPE_PRIORITY[b.type] ?? 0) - (TYPE_PRIORITY[a.type] ?? 0);
      if (typeDiff !== 0) return typeDiff;
      return b.timestamp - a.timestamp;
    })
    .slice(0, topN);
}

async function main() {
  const response = await fetch(API_URL, {
    headers: {
      Authorization: 'Bearer demo-token',
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const payload = await response.json();
  const notifications = Array.isArray(payload) ? payload : payload.notifications ?? [];
  const priorityInbox = getPriorityInbox(notifications, TOP_N);

  console.log('Top 10 Priority Notifications');
  console.log('============================');
  priorityInbox.forEach((notification, index) => {
    console.log(`${index + 1}. [${notification.type}] ${notification.message}`);
    console.log(`   ID: ${notification.id}`);
    console.log(`   Timestamp: ${new Date(notification.timestamp).toISOString()}`);
  });
}

main().catch((error) => {
  console.error('Failed to generate priority inbox:', error.message);
  process.exitCode = 1;
});

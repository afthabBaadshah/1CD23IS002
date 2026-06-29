# Notification System Design

## Stage 1 - REST API Design and Priority Inbox Logic

### 1. Core API Endpoints

#### GET /notifications
Fetch notifications for a student with pagination and filtering.

Request headers:
- Accept: application/json

Query parameters:
- limit: number
- page: number
- notification_type: Event | Result | Placement

Example request:
```http
GET /evaluation-service/notifications?limit=10&page=1&notification_type=Placement
Accept: application/json
```

Example response:
```json
{
  "notifications": [
    {
      "id": 101,
      "student_id": 1042,
      "title": "Placement Interview Scheduled",
      "message": "Your placement interview is scheduled for tomorrow.",
      "notification_type": "Placement",
      "priority": "high",
      "is_read": false,
      "created_at": "2026-06-28T09:30:00Z"
    }
  ],
  "total": 1,
  "totalPages": 1
}
```

#### POST /notifications
Create a new notification for one or more students.

Request body:
```json
{
  "student_ids": [1042, 1043, 1044],
  "title": "Campus Event Reminder",
  "message": "Orientation week starts tomorrow.",
  "notification_type": "Event",
  "priority": "medium"
}
```

Response:
```json
{
  "message": "Notification created successfully",
  "notification_id": 501,
  "delivered": 3
}
```

#### PATCH /notifications/:id/read
Mark a notification as read.

Request body:
```json
{
  "is_read": true
}
```

Response:
```json
{
  "message": "Notification updated",
  "notification_id": 101
}
```

### 2. Notification JSON Schema
```json
{
  "id": "integer",
  "student_id": "integer",
  "title": "string",
  "message": "string",
  "notification_type": "Event | Result | Placement",
  "priority": "low | medium | high",
  "is_read": "boolean",
  "created_at": "timestamp"
}
```

### 3. Real-time Notification Mechanism
Use a publish/subscribe approach with a message broker such as Kafka or RabbitMQ. When a notification is created, the service publishes an event to a queue. Consumers then deliver the event to web sockets, push notifications, or email channels.

### 4. Priority Inbox Approach
The frontend uses the protected notifications API and ranks unread notifications by:
1. notification type priority: Placement > Result > Event
2. recency: newer notifications appear first when the type is the same

This logic is implemented in the application as a working JavaScript function that consumes the API response and returns the top unread notifications.

---

## Stage 2 - Database Design

### 1. Recommended Database
A relational database such as MySQL is suitable because notifications are structured, frequently queried by student and type, and require strong consistency.

### 2. Schema
```sql
CREATE TABLE notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  notification_type VARCHAR(30) NOT NULL,
  priority VARCHAR(20) NOT NULL DEFAULT 'medium',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 3. Why MySQL
- Strong data consistency for transactional updates
- Good indexing support for search and filtering
- Easy pagination and ordering with `LIMIT` and `OFFSET`
- Widely used and easy to deploy for a frontend assessment implementation

### 4. Scaling Challenges and Solutions
- High write volume: use partitioning by date or sharding by student range, and asynchronous workers for batch notification delivery.
- Large unread queue: maintain a separate unread-count summary table or cached counters.
- Burst traffic: use a message queue and background processors to smooth load spikes.

### 5. Example Queries
```sql
-- Fetch unread placement notifications for a student
SELECT *
FROM notifications
WHERE student_id = 1042
  AND notification_type = 'Placement'
  AND is_read = FALSE
ORDER BY created_at ASC;
```
---

## Stage 3 - Query Optimization

### Why the original query is slow
The query uses `SELECT *`, scans a large table, and may not use an index effectively if the table grows. Filtering on `isRead` and ordering by `createdAt` also forces extra work.

### Improvements
- Select only the needed columns.
- Add a composite index.
- Use pagination and limit the result set.

### Suggested index
```sql
CREATE INDEX idx_notifications_student_read_created
ON notifications (student_id, is_read, created_at);
```

### Cost of indexing
Indexes improve read speed but add write overhead. For a notification system with frequent writes, the tradeoff is usually acceptable.

### Improved query
```sql
SELECT id, student_id, title, message, notification_type, priority, is_read, created_at
FROM notifications
WHERE student_id = ?
  AND is_read = FALSE
ORDER BY created_at ASC
LIMIT 50;
```

### Query for placement notifications in the last 7 days
```sql
SELECT id, student_id, title, message, notification_type, priority, is_read, created_at
FROM notifications
WHERE student_id = ?
  AND notification_type = 'Placement'
  AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
ORDER BY created_at DESC;
```
---

## Stage 4 - Reducing Load from Repeated Page Fetches

### Better architecture
Instead of fetching notifications on every page load, cache recent notifications in memory or in a distributed cache such as Redis. Use a lightweight unread-count summary and incremental polling.

### Performance improvements
- Cache the latest page results.
- Use background refresh every few minutes.
- Store unread count separately.
- Use server-side pagination.

### Tradeoffs
- Cache consistency requires invalidation strategy.
- Stale data may appear briefly if cache is not refreshed.

---

## Stage 5 - Scaling to 50,000 Students

A simple loop over each student is not scalable. The preferred architecture is:

1. Accept a batch notification request.
2. Publish a message to a queue.
3. Use worker consumers to send messages asynchronously.
4. Track delivery state in a job table.

This removes blocking operations and allows horizontal scaling.

---

## Stage 6 - Priority Inbox and Top 10 Maintenance

The inbox prioritizes notifications by category and recency:

Priority order:
1. Placement
2. Result
3. Event

The UI uses the API endpoint:
```http
GET http://4.224.186.213/evaluation-service/notifications
```

### Efficient top-10 maintenance
- Sort by priority rank, then recency.
- Keep only the latest 10 notifications in a cached view.
- Use server-side ordering for accuracy.

---

## Stage 7 - React Frontend Implementation

### Delivered UI features
- Material UI-based notification inbox
- Filter by notification type
- Pagination
- Unread and viewed states
- Logging middleware integration
- API integration with query parameters

### Frontend run instructions
```bash
cd notification-app-fe
npm install
npm run dev
```

The application is configured to run on:
```text
http://localhost:3000
```


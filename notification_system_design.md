# Stage 1

## Priority Inbox Approach

The priority inbox is built by fetching notifications from the provided protected API and ranking unread items using two signals:

1. Notification type priority: Placement > Result > Event
2. Recency: newer notifications rank higher when the type is the same

### Working implementation
A JavaScript script is provided in the repository at [priority_inbox.js](priority_inbox.js). It:
- fetches notifications from the protected API,
- normalizes the response fields,
- sorts the items by priority and recency,
- and returns the top 10 notifications.

### Why this approach works
- It keeps the logic simple and deterministic.
- It avoids hard-coded data and uses the live API.
- It scales well for a small to medium inbox because the ranking step is inexpensive and can be repeated as new notifications arrive.

### Efficient maintenance for a continuously growing inbox
To keep the top 10 efficient over time:
- keep the full notification list in memory or cache,
- recompute the ranking whenever new notifications arrive,
- retain only the current top 10 in the UI view,
- and refresh the list periodically or incrementally when the API is polled.

### Example output
The script prints the ranked notifications in descending priority order.

---

## Notification Platform Overview

The notification platform should support the core actions needed to display notifications to authenticated users in a consistent and scalable way.

### Core actions
- Retrieve notifications for the logged-in user
- Filter notifications by type and read state
- Mark a notification as read
- Create a new notification
- Deliver notifications in real time

---

## 1. REST API Endpoints

### 1. Get Notifications
**Method:** GET  
**Endpoint:** `/api/notifications`

**Headers**
```http
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
```

**Query Parameters**
- `limit` (optional): number of notifications to return
- `page` (optional): pagination page number
- `notification_type` (optional): `Event`, `Result`, or `Placement`
- `is_read` (optional): `true` or `false`

**Request Example**
```http
GET /api/notifications?limit=10&page=1&notification_type=Placement&is_read=false
Authorization: Bearer <token>
Accept: application/json
```

**Response Example**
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
  "page": 1,
  "limit": 10
}
```

---

### 2. Create Notification
**Method:** POST  
**Endpoint:** `/api/notifications`

**Headers**
```http
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
```

**Request Body**
```json
{
  "student_id": 1042,
  "title": "Campus Event Reminder",
  "message": "Orientation week starts tomorrow.",
  "notification_type": "Event",
  "priority": "medium"
}
```

**Response Example**
```json
{
  "id": 501,
  "student_id": 1042,
  "title": "Campus Event Reminder",
  "message": "Orientation week starts tomorrow.",
  "notification_type": "Event",
  "priority": "medium",
  "is_read": false,
  "created_at": "2026-06-28T09:30:00Z"
}
```

---

### 3. Mark Notification as Read
**Method:** PATCH  
**Endpoint:** `/api/notifications/{id}/read`

**Headers**
```http
Authorization: Bearer <token>
Accept: application/json
Content-Type: application/json
```

**Request Body**
```json
{
  "is_read": true
}
```

**Response Example**
```json
{
  "message": "Notification updated successfully",
  "notification_id": 101
}
```

---

### 4. Delete Notification
**Method:** DELETE  
**Endpoint:** `/api/notifications/{id}`

**Headers**
```http
Authorization: Bearer <token>
Accept: application/json
```

**Response Example**
```json
{
  "message": "Notification deleted successfully"
}
```

---

## 2. Notification JSON Schema

```json
{
  "id": "integer",
  "student_id": "integer",
  "title": "string",
  "message": "string",
  "notification_type": "string (Event | Result | Placement)",
  "priority": "string (low | medium | high)",
  "is_read": "boolean",
  "created_at": "string (ISO 8601 timestamp)"
}
```

### Suggested field meanings
- `id`: unique notification identifier
- `student_id`: recipient of the notification
- `title`: short headline of the notification
- `message`: detailed body content
- `notification_type`: category used for filtering
- `priority`: importance level for sorting
- `is_read`: status of whether the user has viewed the notification
- `created_at`: time the notification was created

---

## 3. Recommended Response Structure

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully"
}
```

For list endpoints, the response can be wrapped as:

```json
{
  "success": true,
  "data": {
    "notifications": [],
    "total": 0,
    "page": 1,
    "limit": 10
  },
  "message": "Notifications retrieved successfully"
}
```

---

## 4. Real-Time Notification Mechanism

A suitable approach is to use a publish/subscribe model with a message broker such as Kafka or RabbitMQ.

### Flow
1. When a notification is created, the backend publishes an event.
2. The event is delivered to active user sessions through WebSockets.
3. The frontend receives the real-time event and updates the inbox instantly.

### Benefits
- Immediate delivery to the user
- Low coupling between services
- Scalable for multiple users at the same time

### Example real-time event payload
```json
{
  "event": "notification.created",
  "data": {
    "id": 502,
    "student_id": 1042,
    "title": "Result Published",
    "message": "Your result is now available.",
    "notification_type": "Result",
    "priority": "high",
    "is_read": false,
    "created_at": "2026-06-28T10:00:00Z"
  }
}
```

---

## 5. Design Notes

- Use predictable and RESTful endpoint naming
- Keep JSON request and response structures consistent
- Support pagination and filtering for better performance
- Use authentication and authorization for secure access
- Separate create, read, update, and delete actions clearly

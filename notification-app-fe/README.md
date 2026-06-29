# Notification App Frontend

A Material UI-based React application for browsing and prioritising campus notifications. The app includes:

- an all-notifications view
- a dedicated priority inbox view
- type-based filtering for Placement, Result, and Event
- unread/viewed state handling
- logging middleware around the request flow
- responsive layout for desktop and mobile screens

## Tech stack

- React 19
- Vite
- Material UI
- React Router

## Project structure

- src/App.jsx — app shell and route navigation
- src/pages/NotificationsPage.jsx — all notifications page
- src/pages/PriorityNotificationsPage.jsx — priority inbox page
- src/components/NotificationCard.jsx — notification card UI
- src/components/NotificationFilter.jsx — notification type filters
- src/hooks/useNotifications.js — notification loading and local state handling
- src/api/notifications.js — API integration layer
- src/lib/priority.js — priority inbox ranking logic
- src/middleware/loggingMiddleware.js — request logging middleware

## Requirements

- Node.js 18+
- npm

## Installation

```bash
npm install
```

## Run locally

Start the app on port 3000:

```bash
npm run dev -- --host 0.0.0.0 --port 3000
```

Then open:

```text
http://localhost:3000
```

## Build for production

```bash
npm run build
```

## Verify the app

You can verify the implementation by checking:

- the All notifications page loads correctly
- the Priority inbox page loads and shows ranked items
- filters switch between Placement, Result, Event, and All
- cards can be marked as read or unread locally
- the app builds without errors using `npm run build`

## Notes

The notifications endpoint is protected, so real API data depends on a valid authorization token. The app is already built to handle that case gracefully and display a clear error message when access is denied.

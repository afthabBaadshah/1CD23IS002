import { useState } from "react";
import {
  Alert,
  Badge,
  Box,
  CircularProgress,
  Divider,
  Pagination,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";

import { NotificationCard } from "../components/NotificationCard";
import { NotificationFilter } from "../components/NotificationFilter";
import { useNotifications } from "../hooks/useNotifications";

export function NotificationsPage() {
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);

  const { notifications, priorityInbox, totalPages, loading, error, markAsRead, markAsUnread } = useNotifications({ page, filter, pageSize: 6, topN: 4 });

  const unreadCount = notifications.filter((item) => !item.is_read).length;

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPage(1);
  };

  const handlePageChange = (_, newPage) => {
    setPage(newPage);
  };

  return (
    <Box sx={{ maxWidth: 860, mx: "auto", px: 2, py: 4 }}>
      <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
        <Badge badgeContent={unreadCount} color="primary" max={99}>
          <NotificationsIcon sx={{ fontSize: 28 }} />
        </Badge>
        <Typography variant="h5" fontWeight={700}>
          Notification Inbox
        </Typography>
      </Stack>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Priority-aware notifications sourced from the provided Notification API.
      </Typography>

      <Divider sx={{ mb: 3 }} />

      <Box sx={{ mb: 3 }}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
      </Box>

      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && <Alert severity="warning">{error}</Alert>}

      {!loading && !error && (
        <Stack spacing={2.5}>
          <Paper variant="outlined" sx={{ p: 2, borderColor: "primary.light", bgcolor: "primary.50" }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.25 }}>
              <PriorityHighIcon color="primary" />
              <Typography variant="subtitle1" fontWeight={700}>
                Priority Inbox
              </Typography>
            </Stack>
            {priorityInbox.length > 0 ? (
              <Stack spacing={1.2}>
                {priorityInbox.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onMarkRead={markAsRead}
                    onMarkUnread={markAsUnread}
                  />
                ))}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No unread notifications were ranked for the priority inbox.
              </Typography>
            )}
          </Paper>

          <Box>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.25 }}>
              All Notifications
            </Typography>
            {notifications.length > 0 ? (
              <Stack spacing={1.5}>
                {notifications.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onMarkRead={markAsRead}
                    onMarkUnread={markAsUnread}
                  />
                ))}
              </Stack>
            ) : (
              <Alert severity="info">No notifications match this filter yet.</Alert>
            )}
          </Box>
        </Stack>
      )}

      {!loading && totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={totalPages}
            page={page - 1}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Box>
  );
}

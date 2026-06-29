import { useState } from "react";
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import PriorityHighIcon from "@mui/icons-material/PriorityHigh";

import { NotificationCard } from "../components/NotificationCard";
import { NotificationFilter } from "../components/NotificationFilter";
import { useNotifications } from "../hooks/useNotifications";

export function PriorityNotificationsPage() {
  const [filter, setFilter] = useState("All");
  const [topN, setTopN] = useState(5);

  const { notifications, priorityInbox, loading, error, markAsRead, markAsUnread } = useNotifications({
    page: 1,
    filter,
    pageSize: topN,
    topN,
  });

  return (
    <Box>
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Priority Inbox
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              Review the most important unread notifications and narrow the list by category.
            </Typography>
          </Box>
          <Chip label={`${priorityInbox.length} high-value items`} color="primary" variant="outlined" />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems={{ xs: "stretch", sm: "center" }}>
          <NotificationFilter value={filter} onChange={setFilter} />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel id="topn-label">Show top</InputLabel>
            <Select
              labelId="topn-label"
              value={topN}
              label="Show top"
              onChange={(event) => setTopN(Number(event.target.value))}
            >
              <MenuItem value={3}>3 items</MenuItem>
              <MenuItem value={5}>5 items</MenuItem>
              <MenuItem value={8}>8 items</MenuItem>
              <MenuItem value={10}>10 items</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Stack>

      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && <Alert severity="warning">{error}</Alert>}

      {!loading && !error && (
        <Paper variant="outlined" sx={{ p: 2.5, borderColor: "primary.light", bgcolor: "primary.50" }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
            <PriorityHighIcon color="primary" />
            <Typography variant="subtitle1" fontWeight={700}>
              Ranked priority alerts
            </Typography>
          </Stack>

          {priorityInbox.length > 0 ? (
            <Stack spacing={1.5}>
              {priorityInbox.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  onMarkRead={() => markAsRead(notification.id)}
                  onMarkUnread={() => markAsUnread(notification.id)}
                />
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No unread notifications matched the selected priority rules.
            </Typography>
          )}

          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            The list is ranked by notification type importance and recency, then limited to the selected top {topN} entries.
          </Typography>
        </Paper>
      )}
    </Box>
  );
}

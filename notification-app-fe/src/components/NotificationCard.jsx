import { Chip, IconButton, Paper, Stack, Typography } from "@mui/material";
import CircleIcon from "@mui/icons-material/Circle";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";

const priorityColors = {
  Placement: "error",
  Result: "warning",
  Event: "info",
};

export function NotificationCard({ notification, onMarkRead, onMarkUnread }) {
  const { title, message, notification_type, priority, created_at, is_read } = notification;
  const color = priorityColors[notification_type] || "default";

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.25,
        borderRadius: 3,
        border: "1px solid",
        borderColor: is_read ? "grey.300" : "primary.light",
        bgcolor: is_read ? "grey.50" : "background.paper",
        boxShadow: is_read ? "none" : "0 8px 24px rgba(15, 23, 42, 0.06)",
      }}
    >
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
        <Stack spacing={0.8} sx={{ minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="subtitle1" fontWeight={700}>
              {title}
            </Typography>
            <Chip label={notification_type} color={color} size="small" variant="outlined" />
            {priority === "high" && (
              <Chip label="High priority" color="error" size="small" />
            )}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {message}
          </Typography>
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mt: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              {new Date(created_at).toLocaleString()}
            </Typography>
            <CircleIcon sx={{ fontSize: 8, color: "text.disabled" }} />
            <Typography variant="caption" color="text.secondary">
              {is_read ? "Viewed" : "Unread"}
            </Typography>
          </Stack>
        </Stack>
        <Stack alignItems="flex-end" spacing={0.5}>
          {is_read ? (
            <IconButton size="small" aria-label="mark as unread" onClick={() => onMarkUnread?.(notification.id)}>
              <VisibilityOffOutlinedIcon fontSize="small" />
            </IconButton>
          ) : (
            <IconButton size="small" aria-label="mark as read" onClick={() => onMarkRead?.(notification.id)}>
              <VisibilityOutlinedIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}

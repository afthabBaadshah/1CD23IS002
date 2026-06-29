import { CssBaseline, Tab, Tabs, ThemeProvider, createTheme } from "@mui/material";
import { useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { NotificationsPage } from "./pages/NotificationsPage";
import { PriorityNotificationsPage } from "./pages/PriorityNotificationsPage";

const theme = createTheme({
  palette: {
    primary: { main: "#2563eb" },
    secondary: { main: "#7c3aed" },
  },
  shape: { borderRadius: 16 },
});

function AppShell() {
  const [tab, setTab] = useState("all");
  const navigate = useNavigate();

  const handleTabChange = (_, value) => {
    setTab(value);
    navigate(value === "priority" ? "/priority" : "/all");
  };

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh" }}>
      <Tabs value={tab} onChange={handleTabChange} centered sx={{ mb: 2, pt: 2 }}>
        <Tab value="all" label="All notifications" />
        <Tab value="priority" label="Priority inbox" />
      </Tabs>
      <Routes>
        <Route path="/all" element={<NotificationsPage />} />
        <Route path="/priority" element={<PriorityNotificationsPage />} />
        <Route path="*" element={<Navigate to="/all" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ThemeProvider>
  );
}
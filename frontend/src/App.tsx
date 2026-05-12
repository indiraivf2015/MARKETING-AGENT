import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "./lib/auth-store";
import { AppLayout } from "./components/AppLayout";
import LoginPage from "./pages/Login";
import OverviewPage from "./pages/Overview";
import ResearchPage from "./pages/Research";
import CampaignsPage from "./pages/Campaigns";
import LeadsPage from "./pages/Leads";
import LeadDetailPage from "./pages/LeadDetail";
import CallsPage from "./pages/Calls";
import CallDetailPage from "./pages/CallDetail";
import AppointmentsPage from "./pages/Appointments";
import FollowupsPage from "./pages/Followups";
import SettingsPage from "./pages/Settings";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthed = useAuthStore((s) => s.isAuthenticated());
  const location = useLocation();
  if (!isAuthed) return <Navigate to="/login" state={{ from: location }} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview" element={<OverviewPage />} />
        <Route path="research" element={<ResearchPage />} />
        <Route path="campaigns" element={<CampaignsPage />} />
        <Route path="leads" element={<LeadsPage />} />
        <Route path="leads/:id" element={<LeadDetailPage />} />
        <Route path="calls" element={<CallsPage />} />
        <Route path="calls/:id" element={<CallDetailPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="followups" element={<FollowupsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/overview" replace />} />
    </Routes>
  );
}

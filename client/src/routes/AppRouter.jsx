import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PageLayout } from '../layouts/PageLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { PublicOnlyRoute } from '../components/auth/PublicOnlyRoute';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ModulePlaceholderPage } from '../pages/ModulePlaceholderPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<PageLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/companies"
            element={
              <ModulePlaceholderPage
                title="Companies"
                subtitle="Target accounts, search, filters, and intent scores"
                stepHint="Step 07"
              />
            }
          />
          <Route
            path="/contacts"
            element={
              <ModulePlaceholderPage
                title="Contacts"
                subtitle="Decision-makers and stakeholders associated with target companies"
                stepHint="Step 08"
              />
            }
          />
          <Route
            path="/leads"
            element={
              <ModulePlaceholderPage
                title="Leads"
                subtitle="Sales pipeline, representative assignments, and follow-ups"
                stepHint="Step 08"
              />
            }
          />
          <Route
            path="/activity"
            element={
              <ModulePlaceholderPage
                title="Website Activity"
                subtitle="Tracked visitor sessions and engagement events"
                stepHint="Step 09"
              />
            }
          />
          <Route
            path="/campaigns"
            element={
              <ModulePlaceholderPage
                title="Campaigns"
                subtitle="Account-based marketing campaigns and target account selection"
                stepHint="Step 11"
              />
            }
          />
          <Route
            path="/tasks"
            element={
              <ModulePlaceholderPage
                title="Tasks"
                subtitle="Sales follow-up tasks and due-date tracking"
                stepHint="Step 12"
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <ModulePlaceholderPage
                title="Analytics"
                subtitle="Database-driven sales and marketing performance metrics"
                stepHint="Step 13"
              />
            }
          />
          <Route
            path="/settings"
            element={
              <ModulePlaceholderPage
                title="Settings"
                subtitle="User profile, role management, and platform preferences"
                stepHint="Step 06"
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

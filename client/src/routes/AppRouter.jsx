import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PageLayout } from '../layouts/PageLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { PublicOnlyRoute } from '../components/auth/PublicOnlyRoute';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { CompaniesPage } from '../pages/CompaniesPage';
import { CompanyDetailPage } from '../pages/CompanyDetailPage';
import { ContactsPage } from '../pages/ContactsPage';
import { ContactDetailPage } from '../pages/ContactDetailPage';
import { LeadsPage } from '../pages/LeadsPage';
import { LeadDetailPage } from '../pages/LeadDetailPage';
import { ActivityPage } from '../pages/ActivityPage';
import { DemoLayout } from '../demo-website/DemoLayout';
import { DemoHomePage } from '../demo-website/pages/DemoHomePage';
import { DemoProductPage } from '../demo-website/pages/DemoProductPage';
import { DemoPricingPage } from '../demo-website/pages/DemoPricingPage';
import { DemoAboutPage } from '../demo-website/pages/DemoAboutPage';
import { DemoContactPage } from '../demo-website/pages/DemoContactPage';
import { ModulePlaceholderPage } from '../pages/ModulePlaceholderPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/demo" element={<DemoLayout />}>
          <Route index element={<DemoHomePage />} />
          <Route path="product" element={<DemoProductPage />} />
          <Route path="pricing" element={<DemoPricingPage />} />
          <Route path="about" element={<DemoAboutPage />} />
          <Route path="contact" element={<DemoContactPage />} />
        </Route>

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<PageLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyDetailPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/contacts/:id" element={<ContactDetailPage />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/leads/:id" element={<LeadDetailPage />} />
          <Route path="/activity" element={<ActivityPage />} />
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

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/figtree';
import '@fontsource-variable/bricolage-grotesque';
import './styles.css';
import { ToastProvider } from './components/ui';
import { AppShell } from './components/AppShell';
import { InboxPage } from './pages/Inbox';
import { AgentsPage } from './pages/Agents';
import { AttentionPage } from './pages/Attention';
import { FollowupsPage } from './pages/Followups';
import { LoginPage, OnboardingPage } from './pages/Onboarding';
import { ProfilePage, SettingsPage, UsersPage } from './pages/Settings';
import { DashboardPage } from './pages/Dashboard';
import { AccountPage } from './pages/Account';
import { IntegrationsPage } from './pages/Integrations';
import { DataDeletionPage, NotFoundPage } from './pages/Misc';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, staleTime: 30_000 } },
});

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/login', Component: LoginPage },
  { path: '/onboarding', Component: OnboardingPage },
  { path: '/data-deletion/:code', Component: DataDeletionPage },
  {
    Component: AppShell,
    children: [
      { path: '/dashboard', Component: DashboardPage },
      { path: '/inbox', Component: InboxPage },
      { path: '/agents', Component: AgentsPage },
      { path: '/attention', Component: AttentionPage },
      { path: '/comments', element: <Navigate to="/attention" replace /> },
      { path: '/followups', Component: FollowupsPage },
      { path: '/profile', Component: ProfilePage },
      { path: '/settings', Component: SettingsPage },
      { path: '/team', Component: UsersPage },
      { path: '/integrations', Component: IntegrationsPage },
      { path: '/accounts/:id', Component: AccountPage },
    ],
  },
  { path: '*', Component: NotFoundPage },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>,
);

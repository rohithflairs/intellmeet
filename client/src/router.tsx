import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { RouteError } from '@/components/route-error';
import { LandingPage } from '@/features/marketing/LandingPage';
import { NotFoundPage } from '@/features/marketing/NotFoundPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { SignupPage } from '@/features/auth/SignupPage';

// Lazily code-split the authenticated app (keeps first paint + auth pages lean).
const lazyPage = (loader: () => Promise<Record<string, React.ComponentType>>, name: string) => ({
  lazy: async () => {
    const mod = await loader();
    return { Component: mod[name] };
  },
});

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteError />,
    children: [
      {
        path: '/app/meetings/:id/room',
        ...lazyPage(() => import('@/features/meetings/VideoRoomPage'), 'VideoRoomPage'),
      },
      {
        path: '/app',
        element: <AppShell />,
        children: [
          { index: true, element: <Navigate to="/app/dashboard" replace /> },
          { path: 'dashboard', ...lazyPage(() => import('@/features/dashboard/DashboardPage'), 'DashboardPage') },
          { path: 'meetings', ...lazyPage(() => import('@/features/meetings/MeetingsPage'), 'MeetingsPage') },
          { path: 'history', ...lazyPage(() => import('@/features/post-meeting/HistoryPage'), 'HistoryPage') },
          { path: 'history/:id', ...lazyPage(() => import('@/features/post-meeting/MeetingDetailPage'), 'MeetingDetailPage') },
          { path: 'teams', ...lazyPage(() => import('@/features/teams/TeamsPage'), 'TeamsPage') },
          { path: 'teams/:id', ...lazyPage(() => import('@/features/teams/TeamBoardPage'), 'TeamBoardPage') },
          { path: 'analytics', ...lazyPage(() => import('@/features/analytics/AnalyticsPage'), 'AnalyticsPage') },
          { path: 'profile', ...lazyPage(() => import('@/features/auth/ProfilePage'), 'ProfilePage') },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);

import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from './layout/AppLayout'
import SessionGate from './guards/SessionGate'
import {
  SignInPage,
  DashboardPage,
  ApiKeysPage,
  UsagePage,
  DocsPage,
  DevPanelPage,
} from '@/pages'

// Browser router keeps routes declarative and colocated with navigation metadata.
export const router = createBrowserRouter([
  {
    element: <SessionGate />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/api-keys', element: <ApiKeysPage /> },
          { path: '/usage', element: <UsagePage /> },
          { path: '/docs', element: <DocsPage /> },
          { path: '/dev', element: <DevPanelPage /> },
        ],
      },
    ],
  },
  {
    path: '/signin',
    element: <SignInPage />,
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
])


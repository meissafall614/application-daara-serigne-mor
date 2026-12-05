import { createBrowserRouter } from 'react-router-dom';
import { allNavItems } from '@/config/navigation';
import { AdminLayout } from '@/layouts/AdminLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';

// Chaque rubrique reçoit une page provisoire, remplacée au fil des étapes.
const sectionRoutes = allNavItems
  .filter((item) => item.to !== '/')
  .map((item) => ({
    path: item.to.slice(1),
    element: <PlaceholderPage title={item.label} icon={item.icon} />,
  }));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AdminLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      ...sectionRoutes,
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

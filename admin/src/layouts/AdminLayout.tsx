import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';

export function AdminLayout() {
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const { pathname } = useLocation();
  const sidebarOpen = openForPath === pathname;

  return (
    <div className="min-h-screen lg:pl-64">
      <Sidebar open={sidebarOpen} onClose={() => setOpenForPath(null)} />
      <div className="flex min-h-screen flex-col">
        <Topbar onMenuClick={() => setOpenForPath(pathname)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

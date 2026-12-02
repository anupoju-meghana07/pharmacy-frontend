import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';

export default function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="admin-shell">
      <AdminSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      <div className="admin-main-wrap">
        <AdminHeader setIsSidebarOpen={setIsSidebarOpen} />

        <main className="admin-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

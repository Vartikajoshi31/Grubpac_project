import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { NotificationPanel } from './NotificationPanel';
import { ToastContainer } from '../ui/ToastContainer';
import { useBoardStore } from '../../store/boardStore';
import { tasksApi } from '../../api/tasksApi';

export const AppLayout: React.FC = () => {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const { isInitialized, setInitialData } = useBoardStore();

  useEffect(() => {
    if (!isInitialized) {
      tasksApi.fetchMockData().then((data) => {
        setInitialData(data);
      }).catch((err) => {
        console.error('Failed to load initial mock data:', err);
      });
    }
  }, [isInitialized, setInitialData]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        onToggleNotificationPanel={() => setIsNotificationOpen(!isNotificationOpen)}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
      />

      <div className="flex-1 flex w-full">
        <Sidebar
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      <NotificationPanel
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />

      <ToastContainer />
    </div>
  );
};

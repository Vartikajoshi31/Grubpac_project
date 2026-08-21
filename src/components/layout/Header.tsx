import React from 'react';
import { Bell, LogOut, Kanban, Menu } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { Button } from '../ui/Button';

export interface HeaderProps {
  onToggleNotificationPanel: () => void;
  onToggleMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleNotificationPanel,
  onToggleMobileSidebar,
}) => {
  const { user, logout } = useAuthStore();
  const { unreadCount } = useNotificationStore();

  return (
    <header className="sticky top-0 z-30 w-full h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between transition-colors">
      {/* Left section: Logo & Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="p-2 md:hidden text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
          aria-label="Open mobile navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-brand-600 dark:bg-brand-500 text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-md shadow-brand-500/20">
            <Kanban className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-none">
              SprintDesk
            </h1>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              Sprint Workspace v1.0
            </span>
          </div>
        </div>
      </div>

      {/* Right section: Theme, Notifications, User Profile & Logout */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Notification Bell */}
        <button
          onClick={onToggleNotificationPanel}
          className="relative p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          aria-label={`View notifications (${unreadCount} unread)`}
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold text-white bg-red-500 rounded-full animate-pulse">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <div className="h-5 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

        {/* User Info & Logout */}
        {user && (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <img
                src={user.image || 'https://i.pravatar.cc/150'}
                alt={user.firstName || user.username}
                className="w-8 h-8 rounded-full border border-slate-300 dark:border-slate-700 object-cover"
              />
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-none">
                  {user.firstName ? `${user.firstName} ${user.lastName}` : user.username}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  @{user.username}
                </span>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              leftIcon={<LogOut className="w-4 h-4 text-slate-500" />}
              className="text-xs"
              title="Logout"
              aria-label="Logout"
            >
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

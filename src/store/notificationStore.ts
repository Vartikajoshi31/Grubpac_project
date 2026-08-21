import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NotificationItem } from '../types/notification';

interface NotificationState {
  notifications: NotificationItem[];
  unreadCount: number;
  addNotification: (notification: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) => void;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  setNotifications: (notifications: NotificationItem[]) => void;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],
      unreadCount: 0,

      addNotification: (item) => {
        const current = get().notifications;
        const newId = Date.now() + Math.floor(Math.random() * 1000);
        const newNotif: NotificationItem = {
          ...item,
          id: newId,
          read: false,
          createdAt: new Date().toISOString(),
        };

        const updated = [newNotif, ...current];
        const unreadCount = updated.filter((n) => !n.read).length;

        set({ notifications: updated, unreadCount });
      },

      markAsRead: (id: number) => {
        const updated = get().notifications.map((n) =>
          n.id === id ? { ...n, read: true } : n
        );
        const unreadCount = updated.filter((n) => !n.read).length;
        set({ notifications: updated, unreadCount });
      },

      markAllAsRead: () => {
        const updated = get().notifications.map((n) => ({ ...n, read: true }));
        set({ notifications: updated, unreadCount: 0 });
      },

      setNotifications: (notifications: NotificationItem[]) => {
        const unreadCount = notifications.filter((n) => !n.read).length;
        set({ notifications, unreadCount });
      },

      clearNotifications: () => {
        set({ notifications: [], unreadCount: 0 });
      },
    }),
    {
      name: 'sprintdesk_notifications',
    }
  )
);

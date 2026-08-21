export type NotificationType = 'task' | 'review' | 'system';

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface JSONPlaceholderPost {
  userId: number;
  id: number;
  title: string;
  body: string;
}

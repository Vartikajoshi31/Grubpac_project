import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NotificationPanel } from '../components/layout/NotificationPanel';
import { useNotificationStore } from '../store/notificationStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const createWrapper = () => {
  const queryClient = new QueryClient();
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('NotificationPanel Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useNotificationStore.setState({
      notifications: [
        {
          id: 101,
          title: 'Task assigned',
          message: 'Assigned to Kanban task',
          type: 'task',
          read: false,
          createdAt: new Date().toISOString(),
        },
      ],
      unreadCount: 1,
    });
  });

  it('renders notifications list when open', () => {
    render(<NotificationPanel isOpen={true} onClose={() => {}} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('Task assigned')).toBeInTheDocument();
  });

  it('marks notification as read on button click', () => {
    render(<NotificationPanel isOpen={true} onClose={() => {}} />, {
      wrapper: createWrapper(),
    });

    const markReadBtn = screen.getByRole('button', { name: /mark notification as read/i });
    fireEvent.click(markReadBtn);

    expect(useNotificationStore.getState().unreadCount).toBe(0);
  });
});

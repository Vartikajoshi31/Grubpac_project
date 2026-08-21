import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '../api/notificationsApi';
import { useNotificationStore } from '../store/notificationStore';
import { usePageVisibility } from './usePageVisibility';
import { useToast } from './useToast';

export const useNotificationPolling = (isPanelOpen: boolean = false) => {
  const isVisible = usePageVisibility();
  const { addNotification } = useNotificationStore();
  const { info } = useToast();
  const seenPostIdsRef = useRef<Set<number>>(new Set());

  const { data, error, isLoading } = useQuery({
    queryKey: ['notification-posts'],
    queryFn: () => notificationsApi.pollLatestPosts(),
    refetchInterval: isVisible ? 10000 : false, // Pause polling when tab hidden!
    refetchOnWindowFocus: isVisible,
    enabled: isVisible,
  });

  useEffect(() => {
    if (data && data.length > 0) {
      data.forEach((post) => {
        // If this post ID has not been seen yet in current session
        if (!seenPostIdsRef.current.has(post.id)) {
          seenPostIdsRef.current.add(post.id);

          const title = `New Update #${post.id}`;
          const message = post.title;

          addNotification({
            title,
            message,
            type: 'system',
          });

          // Show toast if panel is closed
          if (!isPanelOpen) {
            info(`New Notification: ${post.title.slice(0, 40)}...`, 'System Alert');
          }
        }
      });
    }
  }, [data, isPanelOpen, addNotification, info]);

  return {
    isLoading,
    error,
    isPolling: isVisible,
  };
};

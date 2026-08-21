import { JSONPlaceholderPost } from '../types/notification';

export const notificationsApi = {
  async pollLatestPosts(): Promise<JSONPlaceholderPost[]> {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=5');
    if (!response.ok) {
      throw new Error(`Failed to poll notifications: ${response.statusText}`);
    }
    return response.json();
  },
};

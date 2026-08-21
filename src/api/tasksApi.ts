import { Task, User, Sprint, TaskComment } from '../types/task';
import { NotificationItem } from '../types/notification';

export interface MockDataPayload {
  users: User[];
  sprints: Sprint[];
  tasks: Task[];
  comments: TaskComment[];
  notifications: NotificationItem[];
}

export const tasksApi = {
  async fetchMockData(): Promise<MockDataPayload> {
    const response = await fetch('/mock-data.json');
    if (!response.ok) {
      throw new Error(`Failed to load mock data: ${response.statusText}`);
    }
    return response.json();
  },
};

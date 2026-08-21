import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useBoardStore } from '../store/boardStore';
import { Task } from '../types/task';

const initialMockTasks: Task[] = [
  {
    id: 1,
    title: 'Initial Task 1',
    description: 'Desc 1',
    status: 'backlog',
    priority: 'high',
    assigneeId: 1,
    dueDate: '2026-08-25',
    sprintId: 3,
    order: 1,
    createdAt: '2026-08-15T09:00:00Z',
    completedAt: null,
    updatedAt: '2026-08-15T09:00:00Z',
  },
  {
    id: 2,
    title: 'Initial Task 2',
    description: 'Desc 2',
    status: 'in-progress',
    priority: 'medium',
    assigneeId: 2,
    dueDate: '2026-08-26',
    sprintId: 3,
    order: 1,
    createdAt: '2026-08-15T10:00:00Z',
    completedAt: null,
    updatedAt: '2026-08-15T10:00:00Z',
  },
];

describe('Zustand boardStore', () => {
  beforeEach(() => {
    act(() => {
      useBoardStore.setState({
        tasks: [...initialMockTasks],
        users: [
          { id: 1, name: 'Alice', email: 'alice@example.com', avatar: '' },
          { id: 2, name: 'Bob', email: 'bob@example.com', avatar: '' },
        ],
        sprints: [{ id: 3, name: 'Sprint 3', startDate: '2026-08-17', endDate: '2026-08-28' }],
        comments: [],
        history: [],
        isInitialized: true,
      });
    });
  });

  it('should initialize with tasks', () => {
    expect(useBoardStore.getState().tasks).toHaveLength(2);
  });

  it('should add a new task', () => {
    act(() => {
      useBoardStore.getState().addTask({
        title: 'New Added Task',
        description: 'New Description',
        priority: 'high',
        assigneeId: 1,
        dueDate: '2026-08-30',
        status: 'backlog',
      });
    });

    const tasks = useBoardStore.getState().tasks;
    expect(tasks).toHaveLength(3);
    expect(tasks[0]?.title).toBe('New Added Task');
    expect(tasks[0]?.status).toBe('backlog');
  });

  it('should move task between columns and update completedAt when moved to done', () => {
    act(() => {
      useBoardStore.getState().moveTask(1, 'done');
    });

    const task1 = useBoardStore.getState().tasks.find((t) => t.id === 1);
    expect(task1?.status).toBe('done');
    expect(task1?.completedAt).not.toBeNull();
  });

  it('should update task details', () => {
    act(() => {
      useBoardStore.getState().updateTask(1, {
        title: 'Updated Title',
        priority: 'low',
      });
    });

    const task1 = useBoardStore.getState().tasks.find((t) => t.id === 1);
    expect(task1?.title).toBe('Updated Title');
    expect(task1?.priority).toBe('low');
  });

  it('should delete task', () => {
    act(() => {
      useBoardStore.getState().deleteTask(1);
    });

    const tasks = useBoardStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks.find((t) => t.id === 1)).toBeUndefined();
  });

  it('should support undo for drag-and-drop actions', () => {
    act(() => {
      useBoardStore.getState().moveTask(1, 'done');
    });

    expect(useBoardStore.getState().tasks.find((t) => t.id === 1)?.status).toBe('done');

    act(() => {
      useBoardStore.getState().undoLastAction();
    });

    expect(useBoardStore.getState().tasks.find((t) => t.id === 1)?.status).toBe('backlog');
  });
});

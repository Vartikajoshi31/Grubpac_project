import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task, TaskStatus, TaskComment, User, Sprint, BoardFilter, TaskCreatePayload, TaskUpdatePayload } from '../types/task';

interface HistoryState {
  tasks: Task[];
  actionName: string;
}

interface BoardState {
  tasks: Task[];
  users: User[];
  sprints: Sprint[];
  comments: TaskComment[];
  selectedTaskId: number | null;
  filter: BoardFilter;
  history: HistoryState[];
  isInitialized: boolean;

  // Actions
  setInitialData: (data: { tasks: Task[]; users: User[]; sprints: Sprint[]; comments: TaskComment[] }) => void;
  moveTask: (taskId: number, newStatus: TaskStatus, newIndex?: number) => void;
  reorderTasks: (status: TaskStatus, startIndex: number, endIndex: number) => void;
  addTask: (payload: TaskCreatePayload) => Task;
  updateTask: (taskId: number, payload: TaskUpdatePayload) => void;
  deleteTask: (taskId: number) => void;
  addComment: (taskId: number, authorId: number, message: string) => TaskComment;
  setSelectedTaskId: (taskId: number | null) => void;
  setFilter: (filter: Partial<BoardFilter>) => void;
  resetFilter: () => void;
  undoLastAction: () => void;
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      tasks: [],
      users: [],
      sprints: [],
      comments: [],
      selectedTaskId: null,
      filter: {
        priority: 'all',
        assigneeId: 'all',
        searchQuery: '',
      },
      history: [],
      isInitialized: false,

      setInitialData: (data) => {
        // Only set if not previously initialized or empty
        if (!get().isInitialized || get().tasks.length === 0) {
          set({
            tasks: data.tasks,
            users: data.users,
            sprints: data.sprints,
            comments: data.comments,
            isInitialized: true,
          });
        } else {
          // Keep current tasks state but update users/sprints/comments if missing
          set({
            users: data.users.length > 0 ? data.users : get().users,
            sprints: data.sprints.length > 0 ? data.sprints : get().sprints,
            comments: data.comments.length > 0 ? data.comments : get().comments,
          });
        }
      },

      moveTask: (taskId, newStatus, newIndex) => {
        const tasks = get().tasks;
        const targetTask = tasks.find((t) => t.id === taskId);
        if (!targetTask) return;

        // Save current snapshot for undo
        const snapshot: HistoryState = {
          tasks: JSON.parse(JSON.stringify(tasks)),
          actionName: `Moved "${targetTask.title}" to ${newStatus}`,
        };

        const now = new Date().toISOString();
        const updatedTask: Task = {
          ...targetTask,
          status: newStatus,
          updatedAt: now,
          completedAt: newStatus === 'done' ? (targetTask.completedAt || now) : null,
        };

        let updatedTasks = tasks.map((t) => (t.id === taskId ? updatedTask : t));

        if (typeof newIndex === 'number') {
          const columnTasks = updatedTasks.filter((t) => t.status === newStatus && t.id !== taskId);
          columnTasks.splice(newIndex, 0, updatedTask);
          columnTasks.forEach((t, i) => {
            t.order = i + 1;
          });
        }

        set((state) => ({
          tasks: updatedTasks,
          history: [snapshot, ...state.history.slice(0, 9)], // keep last 10 snapshots
        }));
      },

      reorderTasks: (status, startIndex, endIndex) => {
        const tasks = get().tasks;
        const columnTasks = tasks.filter((t) => t.status === status).sort((a, b) => a.order - b.order);
        if (!columnTasks[startIndex] || !columnTasks[endIndex]) return;

        const snapshot: HistoryState = {
          tasks: JSON.parse(JSON.stringify(tasks)),
          actionName: `Reordered tasks in ${status}`,
        };

        const [removed] = columnTasks.splice(startIndex, 1);
        if (removed) {
          columnTasks.splice(endIndex, 0, removed);
        }

        columnTasks.forEach((t, i) => {
          t.order = i + 1;
        });

        const updatedTasks = tasks.map((t) => {
          const updatedColumnTask = columnTasks.find((ct) => ct.id === t.id);
          return updatedColumnTask || t;
        });

        set((state) => ({
          tasks: updatedTasks,
          history: [snapshot, ...state.history.slice(0, 9)],
        }));
      },

      addTask: (payload) => {
        const tasks = get().tasks;
        const maxId = tasks.reduce((max, t) => Math.max(max, t.id), 0);
        const newId = maxId + 1;
        const status = payload.status || 'backlog';
        const now = new Date().toISOString();

        const columnTasksCount = tasks.filter((t) => t.status === status).length;

        const newTask: Task = {
          id: newId,
          title: payload.title,
          description: payload.description,
          status,
          priority: payload.priority,
          assigneeId: Number(payload.assigneeId),
          dueDate: payload.dueDate,
          sprintId: payload.sprintId || 3,
          order: columnTasksCount + 1,
          createdAt: now,
          completedAt: status === 'done' ? now : null,
          updatedAt: now,
        };

        set({ tasks: [newTask, ...tasks] });
        return newTask;
      },

      updateTask: (taskId, payload) => {
        const tasks = get().tasks;
        const now = new Date().toISOString();

        const updatedTasks = tasks.map((t) => {
          if (t.id === taskId) {
            const isBecomingDone = payload.status === 'done' && t.status !== 'done';
            const isLeavingDone = payload.status && payload.status !== 'done' && t.status === 'done';

            let completedAt = t.completedAt;
            if (isBecomingDone) completedAt = now;
            if (isLeavingDone) completedAt = null;

            return {
              ...t,
              ...payload,
              completedAt,
              updatedAt: now,
            };
          }
          return t;
        });

        set({ tasks: updatedTasks });
      },

      deleteTask: (taskId) => {
        const tasks = get().tasks;
        const updatedTasks = tasks.filter((t) => t.id !== taskId);
        set((state) => ({
          tasks: updatedTasks,
          selectedTaskId: state.selectedTaskId === taskId ? null : state.selectedTaskId,
        }));
      },

      addComment: (taskId, authorId, message) => {
        const comments = get().comments;
        const maxId = comments.reduce((max, c) => Math.max(max, c.id), 0);
        const newComment: TaskComment = {
          id: maxId + 1,
          taskId,
          authorId,
          message,
          createdAt: new Date().toISOString(),
        };

        set({ comments: [...comments, newComment] });
        return newComment;
      },

      setSelectedTaskId: (taskId) => {
        set({ selectedTaskId: taskId });
      },

      setFilter: (newFilter) => {
        set((state) => ({
          filter: { ...state.filter, ...newFilter },
        }));
      },

      resetFilter: () => {
        set({
          filter: {
            priority: 'all',
            assigneeId: 'all',
            searchQuery: '',
          },
        });
      },

      undoLastAction: () => {
        const history = get().history;
        if (history.length === 0) return;

        const [lastState, ...remainingHistory] = history;
        if (lastState) {
          set({
            tasks: lastState.tasks,
            history: remainingHistory,
          });
        }
      },
    }),
    {
      name: 'sprintdesk_board_state',
      partialize: (state) => ({
        tasks: state.tasks,
        users: state.users,
        sprints: state.sprints,
        comments: state.comments,
        isInitialized: state.isInitialized,
      }),
    }
  )
);

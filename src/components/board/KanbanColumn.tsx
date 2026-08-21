import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus, User, TaskComment } from '../../types/task';
import { TaskCard } from './TaskCard';

export interface KanbanColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  users: User[];
  comments: TaskComment[];
  color: string;
  onTaskClick: (taskId: number) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  id,
  title,
  tasks,
  users,
  comments,
  color,
  onTaskClick,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { type: 'column', columnId: id },
  });

  const taskIds = tasks.map((t) => t.id);
  const userMap = new Map(users.map((u) => [u.id, u]));

  const getCommentCount = (taskId: number) =>
    comments.filter((c) => c.taskId === taskId).length;

  return (
    <div className="flex flex-col w-full min-w-[280px] bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 shrink-0 transition-colors">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${color}`} />
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
          <span className="px-2 py-0.5 text-xs font-semibold bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full shadow-xs border border-slate-200 dark:border-slate-700">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Task Drop Zone Container */}
      <div
        ref={setNodeRef}
        className={`flex-1 min-h-[400px] flex flex-col gap-3 p-1 rounded-xl transition-colors ${
          isOver ? 'bg-brand-500/10 border-2 border-dashed border-brand-500/50' : ''
        }`}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              assignee={userMap.get(task.assigneeId)}
              commentCount={getCommentCount(task.id)}
              onClick={() => onTaskClick(task.id)}
            />
          ))}
        </SortableContext>

        {/* Empty state placeholder */}
        {tasks.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl p-6 text-center text-xs text-slate-400 dark:text-slate-500">
            No tasks in {title}
          </div>
        )}
      </div>
    </div>
  );
};

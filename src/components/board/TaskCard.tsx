import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, User, TaskPriority } from '../../types/task';
import { Calendar, AlertCircle, MessageSquare } from 'lucide-react';
import { formatDate, isOverdue } from '../../utils/date';

export interface TaskCardProps {
  task: Task;
  assignee?: User;
  commentCount?: number;
  onClick: () => void;
}

const priorityColors: Record<TaskPriority, { bg: string; text: string; border: string }> = {
  high: {
    bg: 'bg-red-50 dark:bg-red-950/40',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-200 dark:border-red-800',
  },
  medium: {
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
  },
  low: {
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800',
  },
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, assignee, commentCount = 0, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const overdue = task.status !== 'done' && isOverdue(task.dueDate);
  const priorityStyle = priorityColors[task.priority];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`group p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs hover:shadow-md transition-all cursor-grab active:cursor-grabbing select-none ${
        isDragging ? 'ring-2 ring-brand-500 shadow-xl' : ''
      }`}
      role="button"
      tabIndex={0}
      aria-label={`Task: ${task.title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      {/* Priority & Status Tag */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span
          className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border uppercase tracking-wider ${priorityStyle.bg} ${priorityStyle.text} ${priorityStyle.border}`}
        >
          {task.priority}
        </span>
        <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
          #{task.id}
        </span>
      </div>

      {/* Title */}
      <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-2 mb-1">
        {task.title}
      </h4>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-3">
          {task.description}
        </p>
      )}

      {/* Footer Info: Due date, comments & Assignee */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        <div className="flex items-center gap-3">
          {/* Due date */}
          <div
            className={`flex items-center gap-1 text-[11px] ${
              overdue
                ? 'text-red-600 dark:text-red-400 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {overdue ? <AlertCircle className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
            <span>{formatDate(task.dueDate)}</span>
          </div>

          {/* Comments count */}
          {commentCount > 0 && (
            <div className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{commentCount}</span>
            </div>
          )}
        </div>

        {/* Assignee Avatar */}
        {assignee ? (
          <img
            src={assignee.avatar}
            alt={assignee.name}
            title={`Assigned to ${assignee.name}`}
            className="w-6 h-6 rounded-full border border-slate-300 dark:border-slate-700 object-cover"
          />
        ) : (
          <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-300 flex items-center justify-center">
            ?
          </div>
        )}
      </div>
    </div>
  );
};

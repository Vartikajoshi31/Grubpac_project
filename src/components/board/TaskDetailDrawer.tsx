import React, { useState, useEffect } from 'react';
import { X, Trash2, Send, Clock, User as UserIcon } from 'lucide-react';
import { TaskPriority, TaskStatus } from '../../types/task';
import { useBoardStore } from '../../store/boardStore';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/useToast';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { formatDate, formatRelativeTime } from '../../utils/date';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

export interface TaskDetailDrawerProps {
  taskId: number | null;
  onClose: () => void;
}

export const TaskDetailDrawer: React.FC<TaskDetailDrawerProps> = ({ taskId, onClose }) => {
  const { tasks, users, comments, updateTask, deleteTask, addComment } = useBoardStore();
  const { user: currentUser } = useAuthStore();
  const { success } = useToast();

  const task = tasks.find((t) => t.id === taskId);
  const taskComments = comments.filter((c) => c.taskId === taskId);
  const userMap = new Map(users.map((u) => [u.id, u]));

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('backlog');
  const [assigneeId, setAssigneeId] = useState<number>(1);
  const [dueDate, setDueDate] = useState<string>('');
  const [newComment, setNewComment] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setStatus(task.status);
      setAssigneeId(task.assigneeId);
      setDueDate(task.dueDate);
    }
  }, [task]);

  if (!task) return null;

  const handleSaveTask = () => {
    updateTask(task.id, {
      title,
      description,
      priority,
      status,
      assigneeId,
      dueDate,
    });
    setIsEditing(false);
    success('Task details updated');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const authorId = currentUser ? currentUser.id : 1;
    addComment(task.id, authorId, newComment.trim());
    setNewComment('');
    success('Comment added');
  };

  const assignee = userMap.get(task.assigneeId);

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        role="dialog"
        aria-label="Task details side drawer"
      >
        <div
          className="absolute right-0 top-0 bottom-0 w-full sm:w-[500px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col z-50 animate-slide-left overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900 z-10">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                TASK-{task.id}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold uppercase bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                {task.status}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors"
                title="Delete task"
                aria-label="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Close task details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 space-y-6 flex-1">
            {/* Title & Description */}
            {isEditing ? (
              <div className="space-y-4">
                <Input
                  label="Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Description
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Select
                    label="Status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    options={[
                      { value: 'backlog', label: 'Backlog' },
                      { value: 'in-progress', label: 'In Progress' },
                      { value: 'review', label: 'Review' },
                      { value: 'done', label: 'Done' },
                    ]}
                  />
                  <Select
                    label="Priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    options={[
                      { value: 'high', label: 'High' },
                      { value: 'medium', label: 'Medium' },
                      { value: 'low', label: 'Low' },
                    ]}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Select
                    label="Assignee"
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(Number(e.target.value))}
                    options={users.map((u) => ({ value: u.id, label: u.name }))}
                  />
                  <Input
                    type="date"
                    label="Due Date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" onClick={handleSaveTask}>
                    Save Changes
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex justify-between items-start gap-4">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {task.title}
                  </h2>
                  <Button size="sm" variant="outline" onClick={() => setIsEditing(true)}>
                    Edit
                  </Button>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 whitespace-pre-line leading-relaxed">
                  {task.description || 'No description provided.'}
                </p>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-4 mt-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">Assignee</span>
                    <div className="flex items-center gap-2 font-medium">
                      {assignee ? (
                        <>
                          <img
                            src={assignee.avatar}
                            alt={assignee.name}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span>{assignee.name}</span>
                        </>
                      ) : (
                        <div className="flex items-center gap-1">
                          <UserIcon className="w-4 h-4 text-slate-400" />
                          <span>Unassigned</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">Due Date</span>
                    <span className="font-medium">{formatDate(task.dueDate)}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">Priority</span>
                    <span className="font-semibold uppercase text-brand-600 dark:text-brand-400">
                      {task.priority}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block mb-1">Created At</span>
                    <span className="font-medium">{formatDate(task.createdAt)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Comments Section */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Comments ({taskComments.length})
              </h3>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="flex gap-2">
                <Input
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" leftIcon={<Send className="w-4 h-4" />}>
                  Post
                </Button>
              </form>

              {/* Comments List */}
              <div className="space-y-3 pt-2">
                {taskComments.map((comment) => {
                  const author = userMap.get(comment.authorId);
                  return (
                    <div
                      key={comment.id}
                      className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <img
                            src={author?.avatar || 'https://i.pravatar.cc/150'}
                            alt={author?.name || 'User'}
                            className="w-5 h-5 rounded-full object-cover"
                          />
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {author?.name || `User #${comment.authorId}`}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 pl-7">
                        {comment.message}
                      </p>
                    </div>
                  );
                })}

                {taskComments.length === 0 && (
                  <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-4">
                    No comments yet. Be the first to leave feedback!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          deleteTask(task.id);
          success(`Task "${task.title}" deleted`);
          onClose();
        }}
        taskTitle={task.title}
      />
    </>
  );
};

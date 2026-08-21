import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoardStore } from '../store/boardStore';
import { useNotificationStore } from '../store/notificationStore';
import { Button } from '../components/ui/Button';
import { DataTable, Column } from '../components/ui/DataTable';
import { Task } from '../types/task';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Kanban,
  BarChart3,
  ArrowRight,
  TrendingUp,
  ListTodo,
} from 'lucide-react';
import { formatDate } from '../utils/date';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { tasks, users } = useBoardStore();
  const { notifications } = useNotificationStore();

  const userMap = new Map(users.map((u) => [u.id, u]));

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in-progress').length;
  const reviewTasks = tasks.filter((t) => t.status === 'review').length;
  const backlogTasks = tasks.filter((t) => t.status === 'backlog').length;

  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const taskColumns: Column<Task>[] = [
    { key: 'id', header: 'ID', render: (t) => <span className="font-semibold">#{t.id}</span> },
    { key: 'title', header: 'Task Title' },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <span className="capitalize text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {t.status}
        </span>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (t) => (
        <span className="uppercase text-[11px] font-bold text-brand-600 dark:text-brand-400">
          {t.priority}
        </span>
      ),
    },
    {
      key: 'assigneeId',
      header: 'Assignee',
      render: (t) => {
        const assignee = userMap.get(t.assigneeId);
        return assignee ? (
          <div className="flex items-center gap-2">
            <img src={assignee.avatar} alt={assignee.name} className="w-5 h-5 rounded-full object-cover" />
            <span>{assignee.name}</span>
          </div>
        ) : (
          'Unassigned'
        );
      },
    },
    { key: 'dueDate', header: 'Due Date', render: (t) => formatDate(t.dueDate) },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner & Navigation */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-brand-600 to-brand-800 dark:from-brand-900 dark:to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl">
        <div className="space-y-2 max-w-xl">
          <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider bg-white/20 rounded-full">
            Sprint 3 Workspace
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Software Development Sprint Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-brand-100">
            Track real-time sprint velocity, manage backlog tasks, and analyze team productivity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={() => navigate('/board')}
            className="bg-white text-brand-700 hover:bg-slate-100 font-semibold"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Go to Kanban Board
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/analytics')}
            className="border-white/40 text-white hover:bg-white/10"
            rightIcon={<BarChart3 className="w-4 h-4" />}
          >
            Analytics
          </Button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Total Tasks</span>
            <ListTodo className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{totalTasks}</div>
          <span className="text-[11px] text-slate-400">Across 4 columns</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{completedTasks}</div>
          <span className="text-[11px] text-slate-400">{progressPercent}% completion</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">In Progress</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{inProgressTasks}</div>
          <span className="text-[11px] text-slate-400">Active engineering</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Under Review</span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{reviewTasks}</div>
          <span className="text-[11px] text-slate-400">QA & Code review</span>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Backlog</span>
            <Kanban className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-700 dark:text-slate-300">{backlogTasks}</div>
          <span className="text-[11px] text-slate-400">Ready to pull</span>
        </div>
      </div>

      {/* Progress Bar & Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sprint Completion Progress */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-600" />
                Sprint 3 Progress
              </h3>
              <p className="text-xs text-slate-500">Overall completion status based on completed tasks</p>
            </div>
            <span className="text-xl font-bold text-brand-600 dark:text-brand-400">{progressPercent}%</span>
          </div>

          <div className="w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-4 gap-2 text-center text-xs pt-2">
            <div className="p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
              <span className="block text-slate-400 text-[10px]">Backlog</span>
              <span className="font-bold">{backlogTasks}</span>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
              <span className="block text-slate-400 text-[10px]">In Progress</span>
              <span className="font-bold">{inProgressTasks}</span>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
              <span className="block text-slate-400 text-[10px]">Review</span>
              <span className="font-bold">{reviewTasks}</span>
            </div>
            <div className="p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
              <span className="block text-slate-400 text-[10px]">Done</span>
              <span className="font-bold">{completedTasks}</span>
            </div>
          </div>
        </div>

        {/* Recent Notifications Feed */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
              Recent Activity
            </h3>
            <p className="text-xs text-slate-500 mb-4">Latest system updates & notifications</p>

            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {notifications.slice(0, 4).map((n) => (
                <div key={n.id} className="text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 space-y-0.5">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">{n.title}</div>
                  <div className="text-slate-500 dark:text-slate-400 line-clamp-1">{n.message}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Task Overview DataTable */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Sprint Tasks Directory
        </h3>
        <DataTable
          data={tasks}
          columns={taskColumns}
          keyExtractor={(t) => t.id}
          pageSize={5}
        />
      </div>
    </div>
  );
};

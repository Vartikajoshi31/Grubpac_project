import React, { useState, useMemo } from 'react';
import { useBoardStore } from '../store/boardStore';
import { VelocityChart } from '../components/analytics/VelocityChart';
import { StatusDistributionChart } from '../components/analytics/StatusDistributionChart';
import { PriorityBreakdownChart } from '../components/analytics/PriorityBreakdownChart';
import { CompletionTrendChart } from '../components/analytics/CompletionTrendChart';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Download, Filter, BarChart2 } from 'lucide-react';
import { exportContainerAsPng } from '../utils/exportChart';
import { useToast } from '../hooks/useToast';

export const AnalyticsPage: React.FC = () => {
  const { tasks, sprints } = useBoardStore();
  const { success } = useToast();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (startDate) {
        const start = new Date(startDate).getTime();
        const taskDate = new Date(t.createdAt).getTime();
        if (taskDate < start) return false;
      }
      if (endDate) {
        const end = new Date(endDate).getTime();
        const taskDate = new Date(t.createdAt).getTime();
        if (taskDate > end) return false;
      }
      return true;
    });
  }, [tasks, startDate, endDate]);

  const handleExportPng = () => {
    exportContainerAsPng('analytics-dashboard-container', 'sprintdesk-analytics.png');
    success('Exporting analytics chart as PNG image');
  };

  return (
    <div id="analytics-dashboard-container" className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            Sprint Performance Analytics
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time data metrics calculated dynamically from active Kanban sprint tasks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPng}
            leftIcon={<Download className="w-4 h-4" />}
          >
            Export PNG
          </Button>
        </div>
      </div>

      {/* Date Range Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-end gap-4 bg-slate-100/60 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 pb-2">
          <Filter className="w-4 h-4 text-brand-600" />
          Filter Date Range:
        </div>
        <div className="w-full sm:w-48">
          <Input
            type="date"
            label="From Date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Input
            type="date"
            label="To Date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        {(startDate || endDate) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
            className="text-xs text-slate-500"
          >
            Reset Range
          </Button>
        )}
      </div>

      {/* Analytics Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Velocity */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Sprint Velocity
          </h3>
          <p className="text-xs text-slate-500">Completed tasks vs total capacity per sprint</p>
          <VelocityChart sprints={sprints} tasks={filteredTasks} />
        </div>

        {/* Chart 2: Task Status Distribution */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Task Status Distribution
          </h3>
          <p className="text-xs text-slate-500">Proportion of tasks across board columns</p>
          <StatusDistributionChart tasks={filteredTasks} />
        </div>

        {/* Chart 3: Priority Breakdown */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Priority Breakdown Across Columns
          </h3>
          <p className="text-xs text-slate-500">High, medium, and low priority count per status</p>
          <PriorityBreakdownChart tasks={filteredTasks} />
        </div>

        {/* Chart 4: Completion Trend */}
        <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Cumulative Task Completion Trend
          </h3>
          <p className="text-xs text-slate-500">Task completion progress over time</p>
          <CompletionTrendChart tasks={filteredTasks} />
        </div>
      </div>
    </div>
  );
};

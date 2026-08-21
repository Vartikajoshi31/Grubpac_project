import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Task } from '../../types/task';
import { formatDate } from '../../utils/date';

export interface CompletionTrendChartProps {
  tasks: Task[];
}

export const CompletionTrendChart: React.FC<CompletionTrendChartProps> = ({ tasks }) => {
  const completedTasks = tasks
    .filter((t) => t.status === 'done' && t.completedAt)
    .sort((a, b) => new Date(a.completedAt!).getTime() - new Date(b.completedAt!).getTime());

  // Aggregate cumulative count by date
  const dateMap = new Map<string, number>();
  let count = 0;

  completedTasks.forEach((task) => {
    const dateStr = formatDate(task.completedAt);
    count += 1;
    dateMap.set(dateStr, count);
  });

  const data = Array.from(dateMap.entries()).map(([date, cumulative]) => ({
    date,
    Completed: cumulative,
  }));

  const fallbackData = data.length > 0 ? data : [
    { date: 'Aug 10', Completed: 0 },
    { date: 'Aug 15', Completed: 1 },
    { date: 'Aug 18', Completed: 3 },
    { date: 'Aug 19', Completed: 6 },
  ];

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={fallbackData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="completionGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
          <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#0f172a',
              borderColor: '#1e293b',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '12px',
            }}
          />
          <Area
            type="monotone"
            dataKey="Completed"
            stroke="#10b981"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#completionGrad)"
            animationDuration={1000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

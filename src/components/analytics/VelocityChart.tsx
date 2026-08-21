import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Sprint, Task } from '../../types/task';

export interface VelocityChartProps {
  sprints: Sprint[];
  tasks: Task[];
}

export const VelocityChart: React.FC<VelocityChartProps> = ({ sprints, tasks }) => {
  const data = sprints.map((sprint) => {
    const sprintTasks = tasks.filter((t) => t.sprintId === sprint.id);
    const completedTasks = sprintTasks.filter((t) => t.status === 'done').length;
    const totalTasks = sprintTasks.length;

    return {
      name: sprint.name,
      Completed: completedTasks,
      Total: totalTasks,
    };
  });

  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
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
          <Bar dataKey="Completed" fill="#0c94e8" radius={[4, 4, 0, 0]} animationDuration={1000} />
          <Bar dataKey="Total" fill="#cbd5e1" radius={[4, 4, 0, 0]} animationDuration={1000} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

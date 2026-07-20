import React from 'react';
import type { Task } from '../services/api';
import { CheckCircle2, Circle, Clock, ListTodo, TrendingUp } from 'lucide-react';

interface StatsPanelProps {
  tasks: Task[];
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ tasks }) => {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const inProgress = tasks.filter((t) => t.status === 'in progress').length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
      {/* Total Card */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 dark:text-slate-400">Total Tasks</p>
          <h3 className="text-3xl font-bold mt-1 text-slate-100 dark:text-slate-100">{total}</h3>
        </div>
        <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
          <ListTodo size={24} />
        </div>
      </div>

      {/* Pending Card */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 dark:text-slate-400">Pending</p>
          <h3 className="text-3xl font-bold mt-1 text-amber-500">{pending}</h3>
        </div>
        <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
          <Circle size={24} />
        </div>
      </div>

      {/* In Progress Card */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 dark:text-slate-400">In Progress</p>
          <h3 className="text-3xl font-bold mt-1 text-sky-500">{inProgress}</h3>
        </div>
        <div className="p-3 bg-sky-500/10 text-sky-400 rounded-xl">
          <Clock size={24} />
        </div>
      </div>

      {/* Completed Card */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 dark:text-slate-400">Completed</p>
          <h3 className="text-3xl font-bold mt-1 text-emerald-500">{completed}</h3>
        </div>
        <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
          <CheckCircle2 size={24} />
        </div>
      </div>

      {/* Progress Chart Card */}
      <div className="glass-card glass-card-hover p-5 rounded-2xl flex flex-col justify-center">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-slate-400 dark:text-slate-400">Completion</span>
          <span className="text-sm font-bold text-indigo-400 flex items-center gap-1">
            <TrendingUp size={14} />
            {completionRate}%
          </span>
        </div>
        <div className="w-full bg-slate-800/80 rounded-full h-3 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>
    </div>
  );
};

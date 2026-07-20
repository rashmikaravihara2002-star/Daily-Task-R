import React from 'react';
import type { Task } from '../services/api';
import { Pencil, Trash2, Calendar, CheckCircle2, Circle, AlertCircle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusToggle: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusToggle,
}) => {
  // Format Date
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // Check if task is overdue (ignoring time)
  const isOverdueTask = () => {
    if (task.status === 'completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

  const isOverdue = isOverdueTask();

  // Styling maps based on priority
  const priorityStyles = {
    high: {
      cardGlow: 'hover:border-rose-500/20 shadow-rose-950/5',
      badge: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      label: 'High Priority',
    },
    medium: {
      cardGlow: 'hover:border-amber-500/20 shadow-amber-950/5',
      badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      label: 'Medium Priority',
    },
    low: {
      cardGlow: 'hover:border-emerald-500/20 shadow-emerald-950/5',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      label: 'Low Priority',
    },
  };

  const priority = priorityStyles[task.priority] || priorityStyles.medium;

  return (
    <div
      className={`glass-card glass-card-hover p-6 rounded-2xl border transition-all duration-300 relative group flex flex-col justify-between h-full ${
        task.status === 'completed'
          ? 'opacity-65 border-slate-800/40 bg-slate-900/20'
          : isOverdue
          ? 'border-rose-550/40 border-rose-500/35 bg-rose-950/5'
          : 'border-slate-800'
      } ${priority.cardGlow}`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded-full ${priority.badge}`}>
              {priority.label}
            </span>

            {/* Overdue Badge */}
            {isOverdue && (
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border border-rose-500/30 bg-rose-500/10 text-rose-400 rounded-full flex items-center gap-1">
                <AlertCircle size={10} />
                Overdue
              </span>
            )}
          </div>

          {/* Quick Complete Switch */}
          <button
            onClick={() => onStatusToggle(task)}
            className={`p-1.5 rounded-xl transition-all ${
              task.status === 'completed'
                ? 'text-emerald-500 hover:bg-emerald-500/10'
                : 'text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10'
            }`}
            title={task.status === 'completed' ? 'Mark Incomplete' : 'Mark Completed'}
          >
            {task.status === 'completed' ? (
              <CheckCircle2 size={20} className="fill-emerald-500/5" />
            ) : (
              <Circle size={20} />
            )}
          </button>
        </div>

        {/* Task Title */}
        <h4
          className={`text-base font-bold text-slate-100 dark:text-slate-100 group-hover:text-white transition-colors mb-2 break-words ${
            task.status === 'completed' ? 'line-through text-slate-500 dark:text-slate-500' : ''
          }`}
        >
          {task.title}
        </h4>

        {/* Task Description */}
        <p
          className={`text-sm text-slate-400 dark:text-slate-400 mb-6 line-clamp-3 break-words ${
            task.status === 'completed' ? 'text-slate-600 dark:text-slate-600' : ''
          }`}
        >
          {task.description || 'No description provided.'}
        </p>
      </div>

      {/* Footer Info & Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800/60 mt-auto">
        {/* Due Date */}
        <div className="flex items-center gap-1.5 text-xs text-slate-450 font-medium">
          <Calendar size={13} className={isOverdue ? 'text-rose-400' : 'text-slate-400'} />
          <span className={task.status === 'completed' ? 'text-slate-600' : isOverdue ? 'text-rose-400 font-bold' : 'text-slate-300'}>
            {formatDate(task.dueDate)}
          </span>
        </div>

        {/* Actions Button Group */}
        <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200">
          <button
            onClick={() => onEdit(task)}
            className="p-2 bg-slate-850 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 rounded-xl transition-all"
            title="Edit Task"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="p-2 bg-slate-850 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 rounded-xl transition-all"
            title="Delete Task"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

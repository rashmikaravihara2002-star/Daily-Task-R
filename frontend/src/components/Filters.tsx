import React from 'react';
import type { Task } from '../services/api';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

interface FiltersProps {
  search: string;
  setSearch: (val: string) => void;
  priorityFilter: string;
  setPriorityFilter: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  sortBy: string;
  setSortBy: (val: string) => void;
  tasks: Task[];
}

export const Filters: React.FC<FiltersProps> = ({
  search,
  setSearch,
  priorityFilter,
  setPriorityFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  tasks,
}) => {
  // Compute counts for status badges
  const totalCount = tasks.length;
  const pendingCount = tasks.filter(t => t.status === 'pending').length;
  const inProgressCount = tasks.filter(t => t.status === 'in progress').length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;

  // Compute counts for priority badges
  const highCount = tasks.filter(t => t.priority === 'high').length;
  const mediumCount = tasks.filter(t => t.priority === 'medium').length;
  const lowCount = tasks.filter(t => t.priority === 'low').length;

  return (
    <div className="glass-panel p-5 rounded-2xl mb-8 flex flex-col gap-5">
      {/* Top row: Search & Sort */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search tasks by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-slate-900/60 border border-slate-700/50 rounded-xl text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all text-sm"
          />
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
            <ArrowUpDown size={16} />
            <span>Sort by:</span>
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3 bg-slate-900/60 border border-slate-700/50 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-indigo-500/80 focus:ring-2 focus:ring-indigo-500/20 transition-all"
          >
            <option value="dueDateAsc">Due Date (Soonest First)</option>
            <option value="dueDateDesc">Due Date (Latest First)</option>
            <option value="createdAtDesc">Date Created (Newest First)</option>
            <option value="createdAtAsc">Date Created (Oldest First)</option>
            <option value="priorityDesc">Priority (High to Low)</option>
          </select>
        </div>
      </div>

      <hr className="border-slate-800" />

      {/* Bottom row: Filters */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        {/* Status filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-2 flex items-center gap-1.5">
            <SlidersHorizontal size={12} /> Status:
          </span>
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            All <span className="ml-1 opacity-60">({totalCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === 'pending'
                ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Pending <span className="ml-1 opacity-60">({pendingCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('in progress')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === 'in progress'
                ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/20'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            In Progress <span className="ml-1 opacity-60">({inProgressCount})</span>
          </button>
          <button
            onClick={() => setStatusFilter('completed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === 'completed'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            Completed <span className="ml-1 opacity-60">({completedCount})</span>
          </button>
        </div>

        {/* Priority filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-2">Priority:</span>
          <button
            onClick={() => setPriorityFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              priorityFilter === 'all'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setPriorityFilter('high')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              priorityFilter === 'high'
                ? 'bg-rose-550/20 text-rose-400 border border-rose-500/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            } ${priorityFilter === 'high' ? 'font-bold' : ''}`}
            style={priorityFilter === 'high' ? { backgroundColor: 'rgba(244, 63, 94, 0.2)' } : {}}
          >
            High <span className="ml-1 opacity-60">({highCount})</span>
          </button>
          <button
            onClick={() => setPriorityFilter('medium')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              priorityFilter === 'medium'
                ? 'bg-amber-550/20 text-amber-400 border border-amber-500/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            } ${priorityFilter === 'medium' ? 'font-bold' : ''}`}
            style={priorityFilter === 'medium' ? { backgroundColor: 'rgba(245, 158, 11, 0.2)' } : {}}
          >
            Medium <span className="ml-1 opacity-60">({mediumCount})</span>
          </button>
          <button
            onClick={() => setPriorityFilter('low')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              priorityFilter === 'low'
                ? 'bg-emerald-550/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            } ${priorityFilter === 'low' ? 'font-bold' : ''}`}
            style={priorityFilter === 'low' ? { backgroundColor: 'rgba(16, 185, 129, 0.2)' } : {}}
          >
            Low <span className="ml-1 opacity-60">({lowCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
};

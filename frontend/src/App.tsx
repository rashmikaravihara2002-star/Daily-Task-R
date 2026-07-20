import { useState, useEffect, useMemo } from 'react';
import { api } from './services/api';
import type { Task, TaskInput } from './services/api';
import { StatsPanel } from './components/StatsPanel';
import { Filters } from './components/Filters';
import { TaskCard } from './components/TaskCard';
import { TaskForm } from './components/TaskForm';
import { Plus, Database, Sun, Moon, AlertTriangle, HelpCircle, Loader2 } from 'lucide-react';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dbMode, setDbMode] = useState('Checking...');
  const [isMongo, setIsMongo] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Filters & Sorting state
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDateAsc');

  // Form Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Toasts state
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Show a toast notification helper
  const triggerToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Fetch tasks and status from Backend
  const loadData = async () => {
    try {
      setLoading(true);
      const dataResponse = await api.getTasks();
      setTasks(dataResponse.data);
      setDbMode(dataResponse.dbStatus);

      // Check detailed backend status
      const statusResponse = await api.getStatus();
      setIsMongo(statusResponse.mongodbConnected);
      setError(null);
    } catch (err: any) {
      setError('Connection to backend API failed. Please ensure the backend is running.');
      triggerToast('Unable to connect to backend server', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Initialize and check theme
  useEffect(() => {
    loadData();
    // Theme local storage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      setTheme('light');
      document.body.classList.add('light-theme');
    }
  }, []);

  // Handle Theme Toggle
  const toggleTheme = () => {
    if (theme === 'dark') {
      setTheme('light');
      document.body.classList.add('light-theme');
      localStorage.setItem('theme', 'light');
      triggerToast('Switched to light mode', 'info');
    } else {
      setTheme('dark');
      document.body.classList.remove('light-theme');
      localStorage.setItem('theme', 'dark');
      triggerToast('Switched to dark mode', 'info');
    }
  };

  // Create Task
  const handleCreateTask = async (taskInput: TaskInput) => {
    try {
      const response = await api.createTask(taskInput);
      if (response.success) {
        triggerToast('Task created successfully!', 'success');
        loadData();
      }
    } catch (err: any) {
      triggerToast('Failed to create task', 'error');
      throw err;
    }
  };

  // Update Task
  const handleUpdateTask = async (taskInput: TaskInput) => {
    if (!editingTask) return;
    try {
      const response = await api.updateTask(editingTask._id, taskInput);
      if (response.success) {
        triggerToast('Task updated successfully!', 'success');
        loadData();
      }
    } catch (err: any) {
      triggerToast('Failed to update task', 'error');
      throw err;
    }
  };

  // Delete Task
  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const response = await api.deleteTask(id);
      if (response.success) {
        triggerToast('Task deleted successfully!', 'success');
        loadData();
      }
    } catch (err: any) {
      triggerToast('Failed to delete task', 'error');
      console.error(err);
    }
  };

  // Toggle status shortcut (Completed vs Pending)
  const handleStatusToggle = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const response = await api.updateTask(task._id, { status: newStatus });
      if (response.success) {
        triggerToast(
          newStatus === 'completed' ? 'Task marked as completed!' : 'Task status reset to pending.',
          'success'
        );
        loadData();
      }
    } catch (err: any) {
      triggerToast('Failed to toggle task status', 'error');
      console.error(err);
    }
  };

  // Open edit modal
  const startEdit = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  // Open create modal
  const startCreate = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  // Process sorting & filtering
  const processedTasks = useMemo(() => {
    let result = [...tasks];

    // Search filter
    if (search.trim()) {
      const keyword = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(keyword) ||
          (t.description && t.description.toLowerCase().includes(keyword))
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter((t) => t.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // Sorting
    result.sort((a, b) => {
      if (sortBy === 'dueDateAsc') {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (sortBy === 'dueDateDesc') {
        return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
      }
      if (sortBy === 'createdAtDesc') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'createdAtAsc') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === 'priorityDesc') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      return 0;
    });

    return result;
  }, [tasks, search, priorityFilter, statusFilter, sortBy]);

  return (
    <div className="min-h-screen pb-12 transition-colors duration-300">
      {/* Header Panel */}
      <header className="glass-panel sticky top-0 z-40 px-6 py-4 shadow-lg border-x-0 border-t-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30 text-white font-extrabold text-xl">
              T
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100 dark:text-slate-100 header-brand">
                TaskFlow
              </h1>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide">DAILY TASK MANAGER</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Database indicator */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                isMongo
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
              }`}
              title={
                isMongo
                  ? 'Connected to local/remote MongoDB database'
                  : 'MongoDB connection failed; running in JSON file mode (tasks.json)'
              }
            >
              <Database size={13} className={isMongo ? 'animate-pulse' : ''} />
              <span>DB: {dbMode}</span>
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-slate-100 rounded-xl transition-all"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-6 mt-8">
        {/* Error notification header */}
        {error && (
          <div className="mb-6 px-5 py-4 border border-rose-500/30 bg-rose-500/10 rounded-2xl flex items-center gap-3 text-rose-400">
            <AlertTriangle size={20} className="shrink-0 animate-bounce" />
            <div className="text-sm font-medium">
              {error}{' '}
              <button onClick={loadData} className="underline font-bold hover:text-rose-350 ml-2">
                Retry Connection
              </button>
            </div>
          </div>
        )}

        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-100 dark:text-slate-100">Welcome Back</h2>
            <p className="text-sm text-slate-400">Create, monitor, and optimize your daily tasks list.</p>
          </div>
          <button
            onClick={startCreate}
            className="sm:self-center px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 hover:-translate-y-0.5 active:translate-y-0 active:shadow-indigo-600/15 transition-all text-sm self-start"
          >
            <Plus size={16} />
            <span>Add Task</span>
          </button>
        </div>

        {/* Statistics Dashboard Panel */}
        <StatsPanel tasks={tasks} />

        {/* Searching, Filtering and Sorting */}
        <Filters
          search={search}
          setSearch={setSearch}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          tasks={tasks}
        />

        {/* Task Grid & List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-indigo-500 mb-3" size={32} />
            <p className="text-sm text-slate-400">Syncing task list from server...</p>
          </div>
        ) : processedTasks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-5 duration-300">
            {processedTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={startEdit}
                onDelete={handleDeleteTask}
                onStatusToggle={handleStatusToggle}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel text-center py-16 px-6 rounded-2xl border border-slate-800">
            <HelpCircle size={48} className="mx-auto text-slate-500 mb-4" />
            <h3 className="text-lg font-bold text-slate-200">No Tasks Found</h3>
            <p className="text-sm text-slate-400 mt-1 max-w-sm mx-auto">
              {tasks.length === 0
                ? "Your dashboard is clean! Let's get started by creating your very first daily task."
                : "No tasks match your selected search terms or filters. Try adjusting them!"}
            </p>
            {tasks.length === 0 ? (
              <button
                onClick={startCreate}
                className="mt-6 px-4 py-2 bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 font-semibold border border-indigo-500/20 rounded-xl text-xs transition-all"
              >
                Create First Task
              </button>
            ) : (
              <button
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  setPriorityFilter('all');
                }}
                className="mt-6 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition-all"
              >
                Reset All Filters
              </button>
            )}
          </div>
        )}
      </main>

      {/* Task Creation/Editing Form Modal */}
      <TaskForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        initialTask={editingTask}
      />

      {/* Toast Notification Container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold pointer-events-auto flex items-center justify-between gap-3 animate-in slide-in-from-right-10 duration-200 ${
              t.type === 'success'
                ? 'bg-slate-900 border-emerald-500/30 text-emerald-400'
                : t.type === 'error'
                ? 'bg-slate-900 border-rose-500/30 text-rose-455 text-rose-400'
                : 'bg-slate-900 border-indigo-500/30 text-indigo-400'
            }`}
          >
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

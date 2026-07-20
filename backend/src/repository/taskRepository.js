import fs from 'fs/promises';
import path from 'path';
import Task from '../models/Task.js';
import { getDbStatus } from '../config/db.js';

const JSON_FILE_PATH = path.resolve('tasks.json');

const readTasksFromFile = async () => {
  try {
    const data = await fs.readFile(JSON_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.writeFile(JSON_FILE_PATH, JSON.stringify([], null, 2));
      return [];
    }
    throw error;
  }
};

const writeTasksToFile = async (tasks) => {
  await fs.writeFile(JSON_FILE_PATH, JSON.stringify(tasks, null, 2));
};

export const taskRepository = {
  getAll: async () => {
    if (getDbStatus()) {
      return await Task.find().sort({ createdAt: -1 });
    } else {
      const tasks = await readTasksFromFile();
      return tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
  },

  getById: async (id) => {
    if (getDbStatus()) {
      return await Task.findById(id);
    } else {
      const tasks = await readTasksFromFile();
      return tasks.find(t => t._id === id) || null;
    }
  },

  create: async (taskData) => {
    if (getDbStatus()) {
      return await Task.create(taskData);
    } else {
      const tasks = await readTasksFromFile();
      const newTask = {
        _id: 'mock_' + Date.now() + Math.random().toString(36).substring(2, 9),
        title: taskData.title,
        description: taskData.description || '',
        priority: taskData.priority || 'medium',
        status: taskData.status || 'pending',
        dueDate: taskData.dueDate,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      tasks.push(newTask);
      await writeTasksToFile(tasks);
      return newTask;
    }
  },

  update: async (id, taskData) => {
    if (getDbStatus()) {
      return await Task.findByIdAndUpdate(id, taskData, { new: true, runValidators: true });
    } else {
      const tasks = await readTasksFromFile();
      const taskIndex = tasks.findIndex(t => t._id === id);
      if (taskIndex === -1) return null;

      const updatedTask = {
        ...tasks[taskIndex],
        ...taskData,
        updatedAt: new Date().toISOString()
      };
      tasks[taskIndex] = updatedTask;
      await writeTasksToFile(tasks);
      return updatedTask;
    }
  },

  delete: async (id) => {
    if (getDbStatus()) {
      return await Task.findByIdAndDelete(id);
    } else {
      const tasks = await readTasksFromFile();
      const taskIndex = tasks.findIndex(t => t._id === id);
      if (taskIndex === -1) return null;

      const deletedTask = tasks[taskIndex];
      const filteredTasks = tasks.filter(t => t._id !== id);
      await writeTasksToFile(filteredTasks);
      return deletedTask;
    }
  }
};

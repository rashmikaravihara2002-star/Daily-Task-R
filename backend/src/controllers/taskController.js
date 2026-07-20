import { taskRepository } from '../repository/taskRepository.js';
import { getDbStatus } from '../config/db.js';

export const getTasks = async (req, res) => {
  try {
    const tasks = await taskRepository.getAll();
    res.json({
      success: true,
      dbStatus: getDbStatus() ? 'MongoDB' : 'JSON File Fallback',
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks',
      error: error.message
    });
  }
};

export const getTask = async (req, res) => {
  try {
    const task = await taskRepository.getById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve task',
      error: error.message
    });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;

    const errors = {};
    if (!title || typeof title !== 'string' || title.trim() === '') {
      errors.title = 'Title is required';
    }
    if (!dueDate || isNaN(Date.parse(dueDate))) {
      errors.dueDate = 'A valid due date is required';
    }
    if (priority && !['low', 'medium', 'high'].includes(priority)) {
      errors.priority = 'Priority must be low, medium, or high';
    }
    if (status && !['pending', 'in progress', 'completed'].includes(status)) {
      errors.status = 'Status must be pending, in progress, or completed';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const newTask = await taskRepository.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'medium',
      status: status || 'pending',
      dueDate: new Date(dueDate)
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: newTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create task',
      error: error.message
    });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { title, description, priority, status, dueDate } = req.body;
    const { id } = req.params;

    const existingTask = await taskRepository.getById(id);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    const errors = {};
    if (title !== undefined && (!title || typeof title !== 'string' || title.trim() === '')) {
      errors.title = 'Title cannot be empty';
    }
    if (dueDate !== undefined && (!dueDate || isNaN(Date.parse(dueDate)))) {
      errors.dueDate = 'A valid due date is required';
    }
    if (priority !== undefined && !['low', 'medium', 'high'].includes(priority)) {
      errors.priority = 'Priority must be low, medium, or high';
    }
    if (status !== undefined && !['pending', 'in progress', 'completed'].includes(status)) {
      errors.status = 'Status must be pending, in progress, or completed';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description ? description.trim() : '';
    if (priority !== undefined) updateData.priority = priority;
    if (status !== undefined) updateData.status = status;
    if (dueDate !== undefined) updateData.dueDate = new Date(dueDate);

    const updatedTask = await taskRepository.update(id, updateData);

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update task',
      error: error.message
    });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const deletedTask = await taskRepository.delete(req.params.id);
    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    res.json({
      success: true,
      message: 'Task deleted successfully',
      data: deletedTask
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete task',
      error: error.message
    });
  }
};

export const getStatus = (req, res) => {
  res.json({
    success: true,
    dbStatus: getDbStatus() ? 'MongoDB' : 'JSON File Fallback',
    mongodbConnected: getDbStatus()
  });
};

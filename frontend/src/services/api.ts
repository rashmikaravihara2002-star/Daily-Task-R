import axios from 'axios';

export interface Task {
  _id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in progress' | 'completed';
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in progress' | 'completed';
  dueDate: string;
}

export interface TasksResponse {
  success: boolean;
  dbStatus: string;
  data: Task[];
}

export interface TaskResponse {
  success: boolean;
  message?: string;
  data: Task;
}

export interface StatusResponse {
  success: boolean;
  dbStatus: string;
  mongodbConnected: boolean;
}

const API_BASE_URL = 'http://localhost:5000/api/tasks';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  getTasks: async (): Promise<TasksResponse> => {
    const response = await apiClient.get<TasksResponse>('/');
    return response.data;
  },

  getTask: async (id: string): Promise<TaskResponse> => {
    const response = await apiClient.get<TaskResponse>(`/${id}`);
    return response.data;
  },

  createTask: async (task: TaskInput): Promise<TaskResponse> => {
    const response = await apiClient.post<TaskResponse>('/', task);
    return response.data;
  },

  updateTask: async (id: string, task: Partial<TaskInput>): Promise<TaskResponse> => {
    const response = await apiClient.put<TaskResponse>(`/${id}`, task);
    return response.data;
  },

  deleteTask: async (id: string): Promise<{ success: boolean; message: string; data: Task }> => {
    const response = await apiClient.delete<{ success: boolean; message: string; data: Task }>(`/${id}`);
    return response.data;
  },

  getStatus: async (): Promise<StatusResponse> => {
    const response = await apiClient.get<StatusResponse>('/status');
    return response.data;
  }
};

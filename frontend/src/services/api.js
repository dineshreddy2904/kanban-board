import axios from 'axios';

const api = axios.create({
  // Vite proxy matches /api to localhost:5000/api
  baseURL: '/api',
});

export const boardService = {
  getBoard: () => api.get('/board'),
  updateBoard: (data) => api.patch('/board', data),
  createColumn: (data) => api.post('/board/columns', data),
  updateColumn: (id, data) => api.patch(`/board/columns/${id}`, data),
  deleteColumn: (id) => api.delete(`/board/columns/${id}`)
};

export const taskService = {
  getTasks: () => api.get('/tasks'),
  createTask: (data) => api.post('/tasks', data),
  updateTask: (id, data) => api.patch(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
};

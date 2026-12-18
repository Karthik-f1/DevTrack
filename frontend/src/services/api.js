import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000
});

export function errorMessage(error) {
  return error.response?.data?.message ||
    (error.code === 'ECONNABORTED' ? 'Request timed out. Please try again.' :
      !error.response ? 'Cannot connect to the API. Check that the backend is running.' :
        'Something went wrong. Please try again.');
}

export async function getTasks() {
  return (await api.get('/tasks')).data;
}

export async function createTask(task) {
  return (await api.post('/tasks', task)).data;
}

export async function updateTask(id, changes) {
  return (await api.patch('/tasks/' + id, changes)).data;
}

export async function deleteTask(id) {
  return (await api.delete('/tasks/' + id)).data;
}

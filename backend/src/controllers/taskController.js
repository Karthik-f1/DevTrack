import Task from '../models/Task.js';
import { HttpError } from '../middleware/errors.js';
import { STATUSES, PRIORITIES, TYPES } from '../utils/taskValidation.js';

export async function listTasks(req, res) {
  const filter = {};
  for (const [field, values] of [
    ['status', STATUSES], ['priority', PRIORITIES], ['type', TYPES]
  ]) {
    if (req.query[field] !== undefined) {
      if (!values.includes(req.query[field])) {
        throw new HttpError(400, `Invalid ${field} filter.`);
      }
      filter[field] = req.query[field];
    }
  }
  const tasks = await Task.find(filter).sort({ createdAt: -1 });
  res.json(tasks);
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found.');
  res.json(task);
}

export async function createTask(req, res) {
  const task = await Task.create(req.taskData);
  res.status(201).json(task);
}

export async function updateTask(req, res) {
  const task = await Task.findByIdAndUpdate(
    req.params.id, req.taskData, { new: true, runValidators: true }
  );
  if (!task) throw new HttpError(404, 'Task not found.');
  res.json(task);
}

export async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found.');
  res.json({ message: 'Task deleted successfully.' });
}

import mongoose from 'mongoose';
import { validateTask } from '../utils/taskValidation.js';
import { HttpError } from './errors.js';

export function validateId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return next(new HttpError(400, 'Invalid task ID.'));
  }
  next();
}

export function validateBody(partial = false) {
  return (req, res, next) => {
    const result = validateTask(req.body, partial);
    if (result.error) return next(new HttpError(400, result.error));
    req.taskData = result.data;
    next();
  };
}

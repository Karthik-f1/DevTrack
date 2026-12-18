import mongoose from 'mongoose';
import { STATUSES, PRIORITIES, TYPES } from '../utils/taskValidation.js';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  status: { type: String, enum: STATUSES, default: 'To Do' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  type: { type: String, enum: TYPES, default: 'Task' }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Task', taskSchema);

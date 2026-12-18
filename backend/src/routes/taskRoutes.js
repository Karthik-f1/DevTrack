import { Router } from 'express';
import { listTasks, getTask, createTask, updateTask, deleteTask } from '../controllers/taskController.js';
import { validateBody, validateId } from '../middleware/validateTask.js';

const router = Router();

router.route('/')
  .get(listTasks)
  .post(validateBody(), createTask);

router.route('/:id')
  .get(validateId, getTask)
  .patch(validateId, validateBody(true), updateTask)
  .delete(validateId, deleteTask);

export default router;

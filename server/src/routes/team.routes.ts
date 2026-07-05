import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  addMember,
  createTask,
  createTeam,
  deleteTask,
  getTeam,
  listTasks,
  listTeams,
  updateTask,
} from '../controllers/team.controller';
import {
  addMemberSchema,
  createTaskSchema,
  createTeamSchema,
  updateTaskSchema,
} from '../validators/team.validators';

const router = Router();
router.use(requireAuth);

router.post('/', validate(createTeamSchema), createTeam);
router.get('/', listTeams);
router.get('/:id', getTeam);
router.post('/:id/members', validate(addMemberSchema), addMember);

router.get('/:id/tasks', listTasks);
router.post('/:id/tasks', validate(createTaskSchema), createTask);

// Task-level operations (task id is globally unique).
router.patch('/tasks/:taskId', validate(updateTaskSchema), updateTask);
router.delete('/tasks/:taskId', deleteTask);

export default router;

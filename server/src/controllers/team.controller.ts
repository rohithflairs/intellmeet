import type { Request, Response } from 'express';
import { Team } from '../models/Team';
import { Task } from '../models/Task';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { isTeamMember, teamPopulate, taskPopulate } from '../services/team.service';
import { emitToTeam } from '../sockets/kanban.handlers';
import type { CreateTaskInput, CreateTeamInput, UpdateTaskInput } from '../validators/team.validators';

export const createTeam = asyncHandler(async (req: Request, res: Response) => {
  const { name, description } = req.body as CreateTeamInput;
  const team = await Team.create({
    name,
    description,
    owner: req.user!.id,
    members: [req.user!.id],
  });
  await team.populate(teamPopulate);
  res.status(201).json({ team: team.toJSON() });
});

export const listTeams = asyncHandler(async (req: Request, res: Response) => {
  const teams = await Team.find({
    $or: [{ owner: req.user!.id }, { members: req.user!.id }],
  })
    .populate(teamPopulate)
    .sort({ createdAt: -1 });
  res.json({ teams: teams.map((t) => t.toJSON()) });
});

export const getTeam = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.findById(req.params.id).populate(teamPopulate);
  if (!team) throw ApiError.notFound('Team not found');
  if (!isTeamMember(team, req.user!.id)) throw ApiError.forbidden();
  res.json({ team: team.toJSON() });
});

export const addMember = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');
  if (team.owner.toString() !== req.user!.id) throw ApiError.forbidden('Only the owner can add members');

  const user = await User.findOne({ email: (req.body.email as string).toLowerCase() });
  if (!user) throw ApiError.notFound('No user with that email');
  if (team.members.some((m) => m.toString() === user.id)) {
    throw ApiError.conflict('User is already a member');
  }
  team.members.push(user._id);
  await team.save();
  await team.populate(teamPopulate);
  res.json({ team: team.toJSON() });
});

// ── Tasks ───────────────────────────────────────────────────────────

export const listTasks = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');
  if (!isTeamMember(team, req.user!.id)) throw ApiError.forbidden();
  const tasks = await Task.find({ team: team._id }).populate(taskPopulate).sort({ order: 1, createdAt: 1 });
  res.json({ tasks: tasks.map((t) => t.toJSON()) });
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const team = await Team.findById(req.params.id);
  if (!team) throw ApiError.notFound('Team not found');
  if (!isTeamMember(team, req.user!.id)) throw ApiError.forbidden();

  const body = req.body as CreateTaskInput;
  const count = await Task.countDocuments({ team: team._id, status: body.status ?? 'todo' });
  const task = await Task.create({
    team: team._id,
    title: body.title,
    description: body.description,
    status: body.status ?? 'todo',
    assignee: body.assignee || undefined,
    sourceMeeting: body.sourceMeeting || undefined,
    order: count,
    createdBy: req.user!.id,
  });
  await task.populate(taskPopulate);
  const json = task.toJSON();
  emitToTeam(team.id, 'kanban:task-updated', { task: json });
  res.status(201).json({ task: json });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) throw ApiError.notFound('Task not found');
  const team = await Team.findById(task.team);
  if (!team || !isTeamMember(team, req.user!.id)) throw ApiError.forbidden();

  const body = req.body as UpdateTaskInput;
  if (body.title !== undefined) task.title = body.title;
  if (body.description !== undefined) task.description = body.description;
  if (body.status !== undefined) task.status = body.status;
  if (body.order !== undefined) task.order = body.order;
  if (body.assignee !== undefined) task.assignee = (body.assignee || undefined) as never;
  await task.save();
  await task.populate(taskPopulate);
  const json = task.toJSON();
  emitToTeam(team.id, 'kanban:task-updated', { task: json });
  res.json({ task: json });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) throw ApiError.notFound('Task not found');
  const team = await Team.findById(task.team);
  if (!team || !isTeamMember(team, req.user!.id)) throw ApiError.forbidden();
  await Task.deleteOne({ _id: task._id });
  emitToTeam(team.id, 'kanban:task-deleted', { taskId: task.id });
  res.json({ message: 'Task deleted' });
});

import type { Request, Response } from 'express';
import { User, type UserDoc } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { REFRESH_COOKIE, verifyRefreshToken } from '../utils/token';
import {
  clearSession,
  getOrCreateDemoUser,
  issueSession,
} from '../services/auth.service';
import type { LoginInput, RegisterInput, UpdateMeInput } from '../validators/auth.validators';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body as RegisterInput;
  const exists = await User.findOne({ email });
  if (exists) throw ApiError.conflict('An account with that email already exists.');
  const user = (await User.create({ name, email, password })) as UserDoc;
  res.status(201).json(issueSession(res, user));
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as LoginInput;
  const user = (await User.findOne({ email }).select('+password')) as UserDoc | null;
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password.');
  }
  res.json(issueSession(res, user));
});

export const demoLogin = asyncHandler(async (_req: Request, res: Response) => {
  const user = await getOrCreateDemoUser();
  res.json(issueSession(res, user));
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw ApiError.unauthorized('No refresh token');
  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid refresh token');
  }
  const user = (await User.findById(payload.sub)) as UserDoc | null;
  if (!user || user.tokenVersion !== payload.ver) {
    throw ApiError.unauthorized('Session expired');
  }
  res.json(issueSession(res, user));
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      // Invalidate outstanding refresh tokens for this user.
      await User.findByIdAndUpdate(payload.sub, { $inc: { tokenVersion: 1 } });
    } catch {
      /* ignore */
    }
  }
  clearSession(res);
  res.json({ message: 'Logged out' });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ user: user.toJSON() });
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const updates = req.body as UpdateMeInput;
  const user = await User.findByIdAndUpdate(req.user!.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!user) throw ApiError.notFound('User not found');
  res.json({ user: user.toJSON() });
});

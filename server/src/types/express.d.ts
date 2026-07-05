import 'express';

export interface AuthUser {
  id: string;
  role: 'admin' | 'member';
  name: string;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

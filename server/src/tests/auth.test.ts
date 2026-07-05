import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Application } from 'express';
import { createApp } from '../app';
import { connectDb, disconnectDb } from '../config/db';

let app: Application;

beforeAll(async () => {
  await connectDb(); // in-memory Mongo (no MONGO_URI in test env)
  app = createApp();
});

afterAll(async () => {
  await disconnectDb();
});

describe('auth routes', () => {
  it('registers a new user and returns an access token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'secret12' });
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.user.email).toBe('test@example.com');
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects a duplicate email with 409', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dupe', email: 'dupe@example.com', password: 'secret12' });
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dupe', email: 'dupe@example.com', password: 'secret12' });
    expect(res.status).toBe(409);
  });

  it('rejects invalid input with 400 and field errors', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'x', email: 'not-an-email', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toBeTruthy();
  });

  it('logs in and accesses a protected route with the token', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Login', email: 'login@example.com', password: 'secret12' });
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'secret12' });
    expect(login.status).toBe(200);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('login@example.com');
  });

  it('rejects a protected route without a token (401)', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

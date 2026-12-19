import express from 'express';
import request from 'supertest';

import { config } from '../config/env.js';
import { signAccessToken } from '../utils/tokens.js';

// Load the real middleware with small limits in this isolated Jest module.
Object.assign(config, { NODE_ENV: 'development', RATE_LIMIT_MAX: 2, AUTH_RATE_LIMIT_MAX: 1 });
const { globalLimiter, authLimiter } = await import('../middleware/rateLimit.js');
const app = express();
app.use('/api/v1', globalLimiter, (_req, res) => res.sendStatus(200));
app.post('/login', authLimiter, (req, res) => res.sendStatus(req.query.fail ? 401 : 200));

it('isolates students on the same IP and reserves capacity to submit', async () => {
  const send = (id, action = 'answer') =>
    request(app)
      .post('/api/v1/attempts/123/' + action)
      .set('Authorization', 'Bearer ' + signAccessToken({ id }));
  await send('student-a').expect(200);
  await send('student-a').expect(200);
  await send('student-a').expect(429).expect('Retry-After', /[0-9]+/);
  await send('student-b').expect(200);
  await send('student-a', 'submit').expect(200);
});

it('shares the anonymous IP limit across invalid credentials', async () => {
  await request(app).get('/api/v1').expect(200);
  await request(app).get('/api/v1').set('Authorization', 'Bearer invalid').expect(200);
  await request(app).get('/api/v1').set('Authorization', 'Bearer other').expect(429);
});

it('counts failed logins while allowing successful logins from a shared IP', async () => {
  await request(app).post('/login').expect(200);
  await request(app).post('/login').expect(200);
  await request(app).post('/login?fail=true').expect(401);
  await request(app).post('/login?fail=true').expect(429);
});

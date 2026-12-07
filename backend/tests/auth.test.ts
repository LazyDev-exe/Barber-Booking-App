import request from 'supertest';
import { app } from '../src/app';

describe('Auth API (/api/auth)', () => {
  it('registers, sets httpOnly cookies, fetches /me, refreshes, and revokes on logout', async () => {
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Zain Ali',
      email: 'zain@test.com',
      phone: '+923001234567',
      password: 'Password123!',
      role: 'customer',
    });

    expect(registerRes.status).toBe(201);
    expect(registerRes.body.success).toBe(true);
    expect(registerRes.body.data.user.email).toBe('zain@test.com');
    expect(registerRes.body.data.accessToken).toBeTruthy();

    const cookies = registerRes.headers['set-cookie'] as unknown as string[];
    expect(Array.isArray(cookies)).toBe(true);
    expect(cookies.some((c: string) => c.startsWith('bh_access_token='))).toBe(true);
    expect(cookies.some((c: string) => c.startsWith('bh_refresh_token='))).toBe(true);

    // /me via cookie
    const meRes = await request(app).get('/api/auth/me').set('Cookie', cookies);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('zain@test.com');

    // /refresh via cookie
    const refreshRes = await request(app).post('/api/auth/refresh').set('Cookie', cookies).send({});
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();

    // /logout revokes tokenVersion
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${registerRes.body.data.accessToken}`);
    expect(logoutRes.status).toBe(200);

    // Old access token must now be rejected
    const revokedRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${registerRes.body.data.accessToken}`);
    expect(revokedRes.status).toBe(401);
  });

  it('rejects duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'dup@test.com',
      password: 'Password123!',
      role: 'customer',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'dup@test.com',
      password: 'Password123!',
      role: 'customer',
    });
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });
});

const request = require('supertest');
const app = require('../app');

describe('Health & API validation', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('cse343-lab10-backend');
  });

  test('GET / returns API metadata', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body.endpoints).toContain('/api/health');
    expect(res.body.endpoints).toContain('/api/todos');
  });

  test('POST /api/todos rejects empty title with 400', async () => {
    const res = await request(app).post('/api/todos').send({ title: '   ' });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe('Title is required');
  });

  test('Unknown route returns 404', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.statusCode).toBe(404);
  });
});

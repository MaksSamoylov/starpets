import { test, expect } from '../base.test';
import { validateJsonSchema } from '@helpers/schema';
import { NEW_USER, INVALID_CREDENTIALS } from '../../../data/api.dataset';

test.describe('POST /users/add', () => {
  test('creates a user and returns 201', async ({ apiContext }) => {
    const response = await apiContext.post('/users/add', { data: NEW_USER });

    expect(response.status()).toBe(201);

    const body: Record<string, unknown> = await response.json();

    validateJsonSchema(body, 'POST_users_add');

    expect(body['firstName']).toBe(NEW_USER.firstName);
    expect(body['lastName']).toBe(NEW_USER.lastName);
    expect(typeof body['id']).toBe('number');
  });
});

test.describe('POST /auth/login', () => {
  test('empty body with error message', async ({ apiContext }) => {
    const response = await apiContext.post('/auth/login', { data: {} });

    expect(response.status()).toBe(400);

    const body: Record<string, unknown> = await response.json();
    expect(typeof body['message']).toBe('string');
    expect(body['message'] as string).toContain('required');
  });

  test('missing password', async ({ apiContext }) => {
    const response = await apiContext.post('/auth/login', {
      data: { username: 'emilys' },
    });

    expect(response.status()).toBe(400);

    const body: Record<string, unknown> = await response.json();
    expect(body['message'] as string).toContain('required');
  });

  test('invalid credentials', async ({ apiContext }) => {
    const response = await apiContext.post('/auth/login', {
      data: INVALID_CREDENTIALS,
    });

    expect(response.status()).toBe(400);

    const body: Record<string, unknown> = await response.json();
    expect(body['message']).toBe('Invalid credentials');
  });
});

test.describe('GET /auth/me', () => {
  test('request without token', async ({ apiContext }) => {
    const response = await apiContext.get('/auth/me');

    expect(response.status()).toBe(401);

    const body: Record<string, unknown> = await response.json();
    expect(typeof body['message']).toBe('string');
    expect(body['message'] as string).toContain('Access Token');
  });
});

test.describe('POST /users/add — idempotency key', () => {
  /**
   * REAL-BACKEND CONTRACT (StarPets):
   *
   * When the client sends X-Idempotency-Key on repeated POST requests
   * (network retry after timeout, double-click) the server MUST:
   *   1. 1st request  → create resource, cache response, return 201.
   *   2. 2nd+ request → return the SAME cached 201, skip processing.
   *
   * This prevents double-charges and duplicate pet delivery.
   *
   * dummyjson does not implement idempotency — every request creates a new
   * resource with a new id. That is expected here. We verify that:
   *   - all 3 requests succeed (2xx)
   *   - the header is accepted without error
   *
   * When the real StarPets API is available, uncomment the id-equality
   * assertions to enforce the actual contract.
   */
  test('three requests with same key', async ({ apiContext }) => {
    const idempotencyKey = `idem-${Date.now()}`;
    const headers = { 'X-Idempotency-Key': idempotencyKey };

    const [r1, r2, r3] = await Promise.all([
      apiContext.post('/users/add', { data: NEW_USER, headers }),
      apiContext.post('/users/add', { data: NEW_USER, headers }),
      apiContext.post('/users/add', { data: NEW_USER, headers }),
    ]);

    for (const r of [r1, r2, r3]) {
      expect([200, 201]).toContain(r.status());
    }

    const [b1, b2, b3]: Record<string, unknown>[] = await Promise.all([
      r1.json(), r2.json(), r3.json(),
    ]);

    // dummyjson generates a new id each time — IDs will differ.
    // On real StarPets backend uncomment to enforce idempotency:
    // expect(b2['id']).toBe(b1['id']);
    // expect(b3['id']).toBe(b1['id']);

    for (const b of [b1, b2, b3]) {
      expect(typeof b['id']).toBe('number');
    }
  });
});

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { z } from 'zod';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { validate } from '../src/middleware/validateMiddleware.js';
import { errorHandler, notFound } from '../src/middleware/errorMiddleware.js';

describe('Phase 1 Backend Foundation', () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/v1/health returns service status and security headers', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.ok(res.headers.get('x-content-type-options'));

    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ok');
    assert.equal(body.data.service, 'HIRE.AI 2.0 API');
    assert.equal(typeof body.data.phase, 'number');
    assert.ok(body.data.phase >= 1);
    assert.ok(body.data.database);
    assert.equal(typeof body.data.database.configured, 'boolean');
    assert.ok(body.data.timestamp);
  });

  it('returns structured 404 for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/v1/does-not-exist`);
    assert.equal(res.status, 404);

    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
  });

  it('returns structured 400 INVALID_JSON for malformed JSON body', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"broken": ',
    });
    assert.equal(res.status, 400);

    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'INVALID_JSON');
  });

  it('validate middleware rejects invalid payloads and forwards sanitized values', async () => {
    const testApp = express();
    testApp.use(express.json());
    testApp.post(
      '/test/:id',
      validate({
        params: z.object({ id: z.string().min(3) }),
        body: z.object({
          email: z.string().email(),
          age: z.coerce.number().int().min(18),
        }),
      }),
      (req, res) => {
        res.json({ success: true, params: req.params, body: req.body });
      }
    );
    testApp.use(notFound);
    testApp.use(errorHandler);

    const testServer = await new Promise((resolve) => {
      const s = testApp.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const { port } = testServer.address();
      const url = `http://127.0.0.1:${port}`;

      const badRes = await fetch(`${url}/test/ab`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-an-email', age: 12 }),
      });
      assert.equal(badRes.status, 400);
      const badJson = await badRes.json();
      assert.equal(badJson.error.code, 'VALIDATION_ERROR');
      assert.equal(badJson.error.details.length, 3);

      const okRes = await fetch(`${url}/test/abc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'user@example.com', age: '24' }),
      });
      assert.equal(okRes.status, 200);
      const okJson = await okRes.json();
      assert.equal(okJson.body.age, 24);
    } finally {
      await new Promise((resolve) => testServer.close(resolve));
    }
  });

  it('allows configured CLIENT_URL via CORS and rejects untrusted origins', async () => {
    const allowedRes = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(allowedRes.status, 200);
    assert.equal(
      allowedRes.headers.get('access-control-allow-origin'),
      'http://localhost:5173'
    );

    const blockedRes = await fetch(`${baseUrl}/api/v1/health`, {
      headers: { Origin: 'https://evil-site.example.com' },
    });
    assert.equal(blockedRes.status, 403);
    assert.equal(blockedRes.headers.get('access-control-allow-origin'), null);
    const blockedJson = await blockedRes.json();
    assert.equal(blockedJson.error.code, 'CORS_FORBIDDEN');
  });

  it('loadEnv enforces production MONGO_URI and URI scheme validation', () => {
    assert.throws(
      () => loadEnv({ NODE_ENV: 'production', PORT: '5000' }),
      /MONGO_URI is required/
    );
    assert.throws(
      () => loadEnv({ NODE_ENV: 'development', MONGO_URI: 'http://invalid-db' }),
      /MONGO_URI must start with/
    );
    const devCfg = loadEnv({ NODE_ENV: 'development', PORT: '5050' });
    assert.equal(devCfg.PORT, 5050);
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { CandidateProfile } from '../src/models/CandidateProfile.js';
import { createAuthMiddleware } from '../src/middleware/authMiddleware.js';
import { authorize } from '../src/middleware/roleMiddleware.js';
import { validate } from '../src/middleware/validateMiddleware.js';
import { errorHandler } from '../src/middleware/errorMiddleware.js';
import { registerSchema } from '../src/validators/authValidator.js';
import { updateProfileSchema } from '../src/validators/profileValidator.js';

describe('Phase 2 Auth, RBAC & Candidate Profile', () => {
  it('User model hashes/verifies passwords and excludes passwordHash from toSafeJSON', async () => {
    const hash = await bcrypt.hash('StrongPass123!', 10);
    const user = new User({
      name: 'Jane Doe',
      email: 'jane@example.com',
      passwordHash: hash,
      role: 'candidate',
    });

    assert.equal(user.validateSync(), undefined);
    assert.equal(await user.comparePassword('StrongPass123!'), true);
    assert.equal(await user.comparePassword('WrongPassword'), false);

    const safe = user.toSafeJSON();
    assert.equal(safe.email, 'jane@example.com');
    assert.equal(safe.passwordHash, undefined);
  });

  it('CandidateProfile model validates experience and skill proficiency bounds', () => {
    const valid = new CandidateProfile({
      userId: '507f1f77bcf86cd799439011',
      yearsOfExperience: 4,
      targetRole: 'Backend Engineer',
      skills: [{ name: 'Node.js', proficiency: 'advanced' }],
    });
    assert.equal(valid.validateSync(), undefined);

    const invalid = new CandidateProfile({
      userId: '507f1f77bcf86cd799439011',
      yearsOfExperience: -2,
      skills: [{ name: 'Node.js', proficiency: 'wizard' }],
    });
    const err = invalid.validateSync();
    assert.ok(err);
    assert.ok(err.errors.yearsOfExperience);
  });

  it('Zod validators enforce recruiter company requirement and reject unsafe URLs', () => {
    const badRecruiter = registerSchema.body.safeParse({
      name: 'Recruiter',
      email: 'rec@acme.com',
      password: 'Password123',
      role: 'recruiter',
      company: '',
    });
    assert.equal(badRecruiter.success, false);

    const xssUrl = updateProfileSchema.body.safeParse({
      links: { github: 'javascript:alert(1)' },
    });
    assert.equal(xssUrl.success, false);

    const goodProfile = updateProfileSchema.body.safeParse({
      targetRole: 'Full-Stack Engineer',
      links: { github: 'https://github.com/octocat' },
    });
    assert.equal(goodProfile.success, true);
  });

  it('Auth & RBAC middleware enforce JWT verification and role isolation', async () => {
    const fakeUsers = new Map([
      [
        'cand1',
        {
          _id: 'cand1',
          name: 'Cand One',
          email: 'c@test.com',
          role: 'candidate',
          company: '',
          isActive: true,
        },
      ],
      [
        'rec1',
        {
          _id: 'rec1',
          name: 'Rec One',
          email: 'r@test.com',
          role: 'recruiter',
          company: 'Acme',
          isActive: true,
        },
      ],
    ]);

    const mockAuth = createAuthMiddleware({
      UserModel: {
        findById: async (id) => fakeUsers.get(id) || null,
      },
    });

    const app = express();
    app.use(express.json());
    app.get('/recruiter-only', mockAuth, authorize('recruiter'), (req, res) => {
      res.json({ success: true, user: req.user });
    });
    app.post('/validated', validate(registerSchema), (req, res) => {
      res.json({ success: true, body: req.body });
    });
    app.use(errorHandler);

    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const url = `http://127.0.0.1:${server.address().port}`;

      // Missing token -> 401
      const noToken = await fetch(`${url}/recruiter-only`);
      assert.equal(noToken.status, 401);

      // Candidate hitting recruiter endpoint -> 403
      const candToken = jwt.sign({ sub: 'cand1', role: 'candidate' }, env.JWT_SECRET);
      const candRes = await fetch(`${url}/recruiter-only`, {
        headers: { Authorization: `Bearer ${candToken}` },
      });
      assert.equal(candRes.status, 403);

      // Recruiter hitting recruiter endpoint -> 200
      const recToken = jwt.sign({ sub: 'rec1', role: 'recruiter' }, env.JWT_SECRET);
      const recRes = await fetch(`${url}/recruiter-only`, {
        headers: { Authorization: `Bearer ${recToken}` },
      });
      assert.equal(recRes.status, 200);
      const recJson = await recRes.json();
      assert.equal(recJson.user.role, 'recruiter');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('DB-backed auth routes fail fast with 503 DATABASE_UNAVAILABLE when Atlas is unconfigured', async () => {
    const app = createApp();
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const url = `http://127.0.0.1:${server.address().port}`;
      const res = await fetch(`${url}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'a@b.com', password: 'password123' }),
      });
      assert.equal(res.status, 503);
      const json = await res.json();
      assert.equal(json.error.code, 'DATABASE_UNAVAILABLE');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});

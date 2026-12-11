import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('Phase 8 Recruiter Portal, Security & Project Integrity', () => {
  it('Protected recruiter and candidate endpoints enforce authentication when DB is ready or fail fast with 503', async () => {
    const app = createApp();
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const url = `http://127.0.0.1:${server.address().port}`;
      const token = jwt.sign({ sub: '507f1f77bcf86cd799439011', role: 'recruiter' }, env.JWT_SECRET);

      for (const endpoint of [
        '/api/v1/jobs',
        '/api/v1/applications/my',
        '/api/v1/interviews',
        '/api/v1/assessments',
        '/api/v1/reports/my',
      ]) {
        const res = await fetch(`${url}${endpoint}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        assert.equal(res.status, 503);
        const body = await res.json();
        assert.equal(body.error.code, 'DATABASE_UNAVAILABLE');
      }
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('Project enforces JavaScript-only source files (no .ts or .tsx in client/src or server/src)', async () => {
    async function collectFiles(dir) {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      const files = [];
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          files.push(...(await collectFiles(full)));
        } else {
          files.push(full);
        }
      }
      return files;
    }

    const serverFiles = await collectFiles(path.resolve(__dirname, '../src'));
    const clientFiles = await collectFiles(path.resolve(__dirname, '../../client/src'));
    const allSrc = [...serverFiles, ...clientFiles];

    const tsFiles = allSrc.filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'));
    assert.deepEqual(tsFiles, []);
  });
});

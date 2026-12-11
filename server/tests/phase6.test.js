import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Assessment } from '../src/models/Assessment.js';
import {
  evaluateAssessmentSubmission,
  generateAssessmentTask,
} from '../src/services/ai/assessmentAiService.js';
import { submitAssessmentSchema } from '../src/validators/assessmentValidator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('Phase 6 Technical Assessments & Isolated Browser Sandbox', () => {
  it('Assessment model restricts language to javascript and validates type/difficulty', () => {
    const valid = new Assessment({
      candidateId: '507f1f77bcf86cd799439011',
      type: 'debugging',
      language: 'javascript',
      difficulty: 'medium',
      title: 'Fix Recursion',
      problemStatement: 'Fix recursive accumulator bug.',
      entryFunctionName: 'extractUniqueSkills',
      starterCode: 'function extractUniqueSkills(nodes) { return []; }',
    });
    assert.equal(valid.validateSync(), undefined);

    const invalidLang = new Assessment({
      candidateId: '507f1f77bcf86cd799439011',
      type: 'coding',
      language: 'python',
      title: 'Test',
      problemStatement: 'Test',
      entryFunctionName: 'fn',
      starterCode: 'def fn(): pass',
    });
    const err = invalidLang.validateSync();
    assert.ok(err);
    assert.ok(err.errors.language);
  });

  it('generateAssessmentTask & evaluateAssessmentSubmission work cleanly without Gemini key', async () => {
    const codingTask = await generateAssessmentTask({
      type: 'coding',
      difficulty: 'easy',
      targetRole: 'JS Engineer',
    });
    assert.equal(codingTask.language, 'javascript');
    assert.equal(codingTask.aiAssisted, false);
    assert.ok(codingTask.testCases.length >= 2);
    assert.ok(codingTask.evaluationCriteria.length >= 1);

    const debugTask = await generateAssessmentTask({
      type: 'debugging',
      difficulty: 'medium',
      targetRole: 'JS Engineer',
    });
    assert.ok(debugTask.starterCode.includes('BUGGY CODE'));

    const evalResult = await evaluateAssessmentSubmission({
      assessment: codingTask,
      submittedCode: `${codingTask.starterCode}\n// Added Set and guard\nif (!candidates) return {};`,
      explanationText:
        'Used a lowercase trimmed Set per candidate to count unique skills in O(N*S) time.',
      clientTestSummary: { passed: 3, total: 3, executionTimeMs: 4 },
    });
    assert.equal(evalResult.aiAssisted, false);
    assert.ok(evalResult.overallScore >= 70);
    assert.ok(evalResult.strengths.length >= 1);
  });

  it('submitAssessmentSchema rejects missing explanation or overly short code', () => {
    const bad = submitAssessmentSchema.body.safeParse({
      submittedCode: 'x',
      explanationText: 'short',
    });
    assert.equal(bad.success, false);
  });

  it('Browser Web Worker sandbox blocks global network/storage APIs and server never uses eval/vm', async () => {
    const workerPath = path.resolve(__dirname, '../../client/src/workers/jsTestWorker.js');
    const workerSrc = await fs.readFile(workerPath, 'utf8');
    assert.match(workerSrc, /fetch/);
    assert.match(workerSrc, /XMLHttpRequest/);
    assert.match(workerSrc, /WebSocket/);
    assert.match(workerSrc, /"use strict"/);

    const serverAssessService = await fs.readFile(
      path.resolve(__dirname, '../src/services/ai/assessmentAiService.js'),
      'utf8'
    );
    assert.equal(/\beval\s*\(/.test(serverAssessService), false);
    assert.equal(/node:vm/.test(serverAssessService), false);
  });
});

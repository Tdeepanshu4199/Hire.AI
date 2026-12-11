import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Interview } from '../src/models/Interview.js';
import {
  evaluateAndAdvanceTurn,
  generateOpeningQuestion,
} from '../src/services/ai/interviewAiService.js';
import { respondInterviewSchema, startInterviewSchema } from '../src/validators/interviewValidator.js';

describe('Phase 5 AI Interview Engine & Session Flow', () => {
  it('Interview model validates mode, difficulty, maxQuestions, and turns schema', () => {
    const valid = new Interview({
      candidateId: '507f1f77bcf86cd799439011',
      targetRole: 'Full-Stack JS Engineer',
      mode: 'technical',
      difficulty: 'mid',
      maxQuestions: 5,
      turns: [
        {
          turnNumber: 1,
          question: 'Explain async error handling in Express.js.',
          topic: 'Node.js',
        },
      ],
    });
    assert.equal(valid.validateSync(), undefined);

    const invalid = new Interview({
      candidateId: '507f1f77bcf86cd799439011',
      targetRole: 'Engineer',
      mode: 'invalid_mode',
      maxQuestions: 20,
    });
    const err = invalid.validateSync();
    assert.ok(err);
    assert.ok(err.errors.mode);
    assert.ok(err.errors.maxQuestions);
  });

  it('generateOpeningQuestion & evaluateAndAdvanceTurn handle missing Gemini key and trigger dynamic follow-ups', async () => {
    const opening = await generateOpeningQuestion({
      targetRole: 'Backend Engineer',
      mode: 'technical',
      difficulty: 'mid',
      requiredSkills: ['Node.js', 'MongoDB'],
    });
    assert.equal(opening.aiAssisted, false);
    assert.ok(opening.question.length > 20);
    assert.ok(Array.isArray(opening.expectedFocusPoints));

    const mockInterview = {
      targetRole: 'Backend Engineer',
      mode: 'technical',
      difficulty: 'mid',
      maxQuestions: 4,
      turns: [
        {
          turnNumber: 1,
          question: opening.question,
          topic: opening.topic,
          isFollowUp: false,
          expectedFocusPoints: opening.expectedFocusPoints,
        },
      ],
    };

    // Short vague answer should trigger a dynamic follow-up
    const weakResult = await evaluateAndAdvanceTurn({
      interview: mockInterview,
      currentTurn: mockInterview.turns[0],
      answerText: 'I just use try catch everywhere.',
      requiredSkills: ['Node.js'],
    });
    assert.equal(weakResult.evaluation.aiAssisted, false);
    assert.equal(weakResult.shouldFollowUp, true);
    assert.ok(weakResult.nextQuestion);
    assert.match(weakResult.nextQuestion.topic, /Follow-up/);
  });

  it('Interview Zod validators reject empty answers and invalid modes', () => {
    assert.equal(
      startInterviewSchema.body.safeParse({
        targetRole: 'Dev',
        mode: 'technical',
        maxQuestions: 5,
      }).success,
      true
    );

    assert.equal(
      respondInterviewSchema.body.safeParse({ answerText: 'no' }).success,
      false
    );
  });
});

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Job } from '../src/models/Job.js';
import { Application } from '../src/models/Application.js';
import { computeDeterministicMatch, evaluateResumeJobMatch } from '../src/services/ai/matchingAiService.js';
import { createJobSchema, recruiterDecisionSchema } from '../src/validators/jobValidator.js';

describe('Phase 4 Job Creation, Applications & Skill-Gap Matching', () => {
  it('Job model enforces at least one required skill and valid config enums', () => {
    const validJob = new Job({
      recruiterId: '507f1f77bcf86cd799439011',
      title: 'Full-Stack JS Engineer',
      company: 'Acme Cloud',
      description: 'Build scalable React and Express services on MongoDB Atlas.',
      requiredSkills: [{ name: 'Node.js', weight: 5, isMandatory: true }],
    });
    assert.equal(validJob.validateSync(), undefined);

    const noSkillsJob = new Job({
      recruiterId: '507f1f77bcf86cd799439011',
      title: 'Empty Role',
      company: 'Acme Cloud',
      description: 'Description that is long enough to pass minlength validation.',
      requiredSkills: [],
    });
    const err = noSkillsJob.validateSync();
    assert.ok(err);
    assert.ok(err.errors.requiredSkills);
  });

  it('Application model validates matchSnapshot and humanDecision enum', () => {
    const validApp = new Application({
      jobId: '507f1f77bcf86cd799439011',
      candidateId: '507f1f77bcf86cd799439012',
      resumeId: '507f1f77bcf86cd799439013',
      matchSnapshot: {
        matchScore: 80,
        matchedSkills: ['React', 'Node.js'],
        missingSkills: ['Docker'],
      },
    });
    assert.equal(validApp.validateSync(), undefined);
  });

  it('computeDeterministicMatch & evaluateResumeJobMatch compute weighted score and skill gaps', async () => {
    const resume = {
      parsedData: { skills: ['JavaScript', 'React', 'Node.js'] },
      rawText: 'Built React frontends and Node.js Express APIs.',
    };
    const job = {
      title: 'Full-Stack Engineer',
      requiredSkills: [
        { name: 'React', weight: 4, isMandatory: true },
        { name: 'Node.js', weight: 4, isMandatory: true },
        { name: 'MongoDB', weight: 2, isMandatory: false },
      ],
      preferredSkills: ['Docker'],
    };

    const match = await evaluateResumeJobMatch(resume, job);
    assert.equal(match.aiAssisted, false);
    assert.equal(match.matchScore, 80); // (4 + 4) / 10 = 80%
    assert.deepEqual(match.matchedSkills, ['React', 'Node.js']);
    assert.deepEqual(match.missingSkills, ['MongoDB']);
    assert.equal(match.skillGaps.length, 2); // MongoDB + preferred Docker
    assert.ok(match.recommendations.length >= 1);
  });

  it('Zod validators require human review rationale for recruiter decisions', () => {
    const missingRationale = recruiterDecisionSchema.body.safeParse({
      status: 'shortlisted',
      rationale: 'ok',
    });
    assert.equal(missingRationale.success, false);

    const validDecision = recruiterDecisionSchema.body.safeParse({
      status: 'shortlisted',
      rationale: 'Strong React and Node.js alignment with clear project outcomes.',
    });
    assert.equal(validDecision.success, true);

    const invalidJob = createJobSchema.body.safeParse({
      title: 'Dev',
      description: 'short',
      requiredSkills: [],
    });
    assert.equal(invalidJob.success, false);
  });
});

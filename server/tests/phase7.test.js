import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { EvaluationReport } from '../src/models/EvaluationReport.js';
import {
  computeDeterministicReport,
  synthesizeEvaluationReport,
} from '../src/services/ai/evaluationAiService.js';
import {
  compareCandidatesSchema,
  humanReviewSchema,
  synthesizeReportSchema,
} from '../src/validators/reportValidator.js';

describe('Phase 7 Evaluation Reports & Explainable Evidence', () => {
  it('EvaluationReport model validates 5 competency dimensions and humanReview status', () => {
    const valid = new EvaluationReport({
      candidateId: '507f1f77bcf86cd799439011',
      reportType: 'comprehensive',
      scores: {
        overall: 84,
        technicalKnowledge: 86,
        problemSolving: 85,
        debugging: 82,
        communication: 80,
        codeQuality: 87,
      },
      evidence: [
        {
          dimension: 'codeQuality',
          claim: 'Passed 3/3 isolated browser tests.',
          sourceType: 'assessment_code',
          sourceRef: 'Merge Intervals',
          quoteOrSnippet: 'return merged;',
          impact: 'positive',
        },
      ],
    });
    assert.equal(valid.validateSync(), undefined);
    assert.match(valid.disclaimer, /never as a sole hiring decision/i);
  });

  it('synthesizeEvaluationReport combines interview and assessment signals with transparent evidence', async () => {
    const interview = {
      targetRole: 'Full-Stack JS Engineer',
      turns: [
        {
          turnNumber: 1,
          topic: 'Node.js Error Handling',
          answerText: 'We wrap async handlers and map operational AppError classes cleanly.',
          aiEvaluation: {
            score: 8.5,
            clarityScore: 9,
            depthScore: 8,
            strengths: ['Clear async error boundary pattern'],
            detectedGaps: [],
          },
        },
      ],
    };

    const assessment = {
      title: 'Debug Weighted Score Calculator',
      type: 'debugging',
      submittedCode: 'function computeWeightedScore(items) { if (!items.length) return 0; }',
      explanationText: 'Fixed off-by-one loop and division by total weight.',
      clientTestSummary: { passed: 3, total: 3 },
      evaluation: {
        overallScore: 90,
        codeQualityScore: 88,
        problemSolvingScore: 92,
        debuggingScore: 94,
        technicalKnowledgeScore: 86,
        strengths: ['Fixed all 3 edge-case bugs'],
        weaknesses: [],
      },
    };

    const report = await synthesizeEvaluationReport({ interview, assessment });
    assert.equal(report.aiAssisted, false);
    assert.ok(report.scores.overall >= 80);
    assert.ok(report.evidence.length >= 2);
    assert.ok(report.improvementPlan.length >= 1);

    const direct = computeDeterministicReport({ interview, assessment: null });
    assert.match(direct.aiConfidenceNote, /no coding\/debugging assessment included/);
  });

  it('Report Zod schemas enforce synthesis inputs, human review comments, and 2-4 compare applicants', () => {
    assert.equal(synthesizeReportSchema.body.safeParse({}).success, false);
    assert.equal(
      synthesizeReportSchema.body.safeParse({
        interviewId: '507f1f77bcf86cd799439011',
      }).success,
      true
    );

    assert.equal(
      humanReviewSchema.body.safeParse({
        status: 'reviewed',
        recruiterComments: 'Verified problem solving evidence.',
      }).success,
      true
    );

    assert.equal(
      compareCandidatesSchema.body.safeParse({
        jobId: '507f1f77bcf86cd799439011',
        applicationIds: ['507f1f77bcf86cd799439012'],
      }).success,
      false
    );
  });
});

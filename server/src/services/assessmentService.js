import { Application } from '../models/Application.js';
import { Assessment } from '../models/Assessment.js';
import { Job } from '../models/Job.js';
import { AppError } from '../utils/AppError.js';
import {
  evaluateAssessmentSubmission,
  generateAssessmentTask,
} from './ai/assessmentAiService.js';

export async function createAssessment(candidateId, payload) {
  let requiredSkills = [];

  if (payload.jobId) {
    const job = await Job.findById(payload.jobId);
    if (!job) {
      throw new AppError('Referenced job not found.', 404, 'JOB_NOT_FOUND');
    }
    requiredSkills = (job.requiredSkills || []).map((s) => s.name);
  }

  if (payload.applicationId) {
    const app = await Application.findOne({ _id: payload.applicationId, candidateId });
    if (!app) {
      throw new AppError('Referenced application not found.', 404, 'APPLICATION_NOT_FOUND');
    }
    if (app.status === 'applied') {
      app.status = 'in_assessment';
      await app.save();
    }
  }

  const task = await generateAssessmentTask({
    type: payload.type,
    difficulty: payload.difficulty,
    targetRole: payload.targetRole,
    requiredSkills,
  });

  return Assessment.create({
    candidateId,
    jobId: payload.jobId || null,
    applicationId: payload.applicationId || null,
    targetRole: payload.targetRole,
    type: payload.type,
    language: 'javascript',
    difficulty: payload.difficulty,
    title: task.title,
    problemStatement: task.problemStatement,
    entryFunctionName: task.entryFunctionName,
    starterCode: task.starterCode,
    expectedOutcomes: task.expectedOutcomes,
    evaluationCriteria: task.evaluationCriteria,
    testCases: task.testCases,
    status: 'in_progress',
  });
}

export async function listCandidateAssessments(candidateId) {
  return Assessment.find({ candidateId })
    .select('-testCases.args -testCases.expectedOutput')
    .populate('jobId', 'title company')
    .sort({ createdAt: -1 });
}

export async function getAssessmentForUser(user, assessmentId) {
  const assessment = await Assessment.findById(assessmentId).populate(
    'jobId',
    'title company recruiterId'
  );
  if (!assessment) {
    throw new AppError('Assessment not found.', 404, 'ASSESSMENT_NOT_FOUND');
  }

  const isCandidateOwner = assessment.candidateId.toString() === user.id;
  const isRecruiterOwner =
    user.role === 'recruiter' && assessment.jobId?.recruiterId?.toString() === user.id;

  if (!isCandidateOwner && !isRecruiterOwner) {
    throw new AppError('Access denied to this assessment.', 403, 'FORBIDDEN');
  }

  return assessment;
}

export async function submitAssessmentSolution(candidateId, assessmentId, payload) {
  const assessment = await Assessment.findOne({ _id: assessmentId, candidateId });
  if (!assessment) {
    throw new AppError('Assessment not found.', 404, 'ASSESSMENT_NOT_FOUND');
  }

  const evaluation = await evaluateAssessmentSubmission({
    assessment,
    submittedCode: payload.submittedCode,
    explanationText: payload.explanationText,
    clientTestSummary: payload.clientTestSummary,
  });

  assessment.submittedCode = payload.submittedCode;
  assessment.explanationText = payload.explanationText;
  if (payload.clientTestSummary) {
    assessment.clientTestSummary = payload.clientTestSummary;
  }
  assessment.evaluation = evaluation;
  assessment.status = 'evaluated';
  assessment.submittedAt = new Date();

  await assessment.save();
  return assessment;
}

import { Application } from '../models/Application.js';
import { Interview } from '../models/Interview.js';
import { Job } from '../models/Job.js';
import { AppError } from '../utils/AppError.js';
import {
  evaluateAndAdvanceTurn,
  generateOpeningQuestion,
} from './ai/interviewAiService.js';

export async function startInterviewSession(candidateId, payload) {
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

  const opening = await generateOpeningQuestion({
    targetRole: payload.targetRole,
    mode: payload.mode,
    difficulty: payload.difficulty,
    requiredSkills,
  });

  const interview = await Interview.create({
    candidateId,
    jobId: payload.jobId || null,
    applicationId: payload.applicationId || null,
    targetRole: payload.targetRole,
    mode: payload.mode,
    difficulty: payload.difficulty,
    maxQuestions: payload.maxQuestions,
    status: 'in_progress',
    turns: [
      {
        turnNumber: 1,
        question: opening.question,
        topic: opening.topic,
        difficulty: payload.difficulty,
        isFollowUp: false,
        expectedFocusPoints: opening.expectedFocusPoints || [],
        askedAt: new Date(),
      },
    ],
  });

  return interview;
}

export async function submitInterviewAnswer(candidateId, interviewId, payload) {
  const interview = await Interview.findOne({ _id: interviewId, candidateId });
  if (!interview) {
    throw new AppError('Interview session not found.', 404, 'INTERVIEW_NOT_FOUND');
  }

  if (interview.status !== 'in_progress') {
    throw new AppError(
      'This interview session is already completed.',
      400,
      'INTERVIEW_COMPLETED'
    );
  }

  const currentTurn = interview.turns[interview.turns.length - 1];
  if (!currentTurn || currentTurn.answerText) {
    throw new AppError('No pending question to answer.', 400, 'NO_ACTIVE_QUESTION');
  }

  let requiredSkills = [];
  if (interview.jobId) {
    const job = await Job.findById(interview.jobId);
    requiredSkills = (job?.requiredSkills || []).map((s) => s.name);
  }

  const stepResult = await evaluateAndAdvanceTurn({
    interview,
    currentTurn,
    answerText: payload.answerText,
    requiredSkills,
  });

  currentTurn.answerText = payload.answerText;
  currentTurn.answerInputMode = payload.answerInputMode || 'text';
  currentTurn.durationSeconds = payload.durationSeconds || 0;
  currentTurn.answeredAt = new Date();
  currentTurn.aiEvaluation = stepResult.evaluation;

  if (stepResult.nextQuestion && interview.turns.length < interview.maxQuestions) {
    interview.turns.push({
      turnNumber: interview.turns.length + 1,
      question: stepResult.nextQuestion.question,
      topic: stepResult.nextQuestion.topic,
      difficulty: interview.difficulty,
      isFollowUp: Boolean(stepResult.shouldFollowUp),
      parentTurnNumber: stepResult.shouldFollowUp ? currentTurn.turnNumber : null,
      expectedFocusPoints: stepResult.nextQuestion.expectedFocusPoints || [],
      askedAt: new Date(),
    });
  } else {
    interview.status = 'completed';
    interview.completedAt = new Date();
  }

  await interview.save();
  return interview;
}

export async function completeInterviewSession(candidateId, interviewId) {
  const interview = await Interview.findOne({ _id: interviewId, candidateId });
  if (!interview) {
    throw new AppError('Interview session not found.', 404, 'INTERVIEW_NOT_FOUND');
  }

  if (interview.status === 'in_progress') {
    interview.status = 'completed';
    interview.completedAt = new Date();
    await interview.save();
  }

  return interview;
}

export async function listCandidateInterviews(candidateId) {
  return Interview.find({ candidateId })
    .populate('jobId', 'title company')
    .sort({ createdAt: -1 });
}

export async function getInterviewById(user, interviewId) {
  const interview = await Interview.findById(interviewId).populate('jobId', 'title company recruiterId');
  if (!interview) {
    throw new AppError('Interview session not found.', 404, 'INTERVIEW_NOT_FOUND');
  }

  const isCandidateOwner = interview.candidateId.toString() === user.id;
  const isRecruiterOwner =
    user.role === 'recruiter' && interview.jobId?.recruiterId?.toString() === user.id;

  if (!isCandidateOwner && !isRecruiterOwner) {
    throw new AppError('Access denied to this interview session.', 403, 'FORBIDDEN');
  }

  return interview;
}

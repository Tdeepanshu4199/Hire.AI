import { asyncHandler } from '../utils/asyncHandler.js';
import {
  completeInterviewSession,
  getInterviewById,
  listCandidateInterviews,
  startInterviewSession,
  submitInterviewAnswer,
} from '../services/interviewService.js';

export const startInterview = asyncHandler(async (req, res) => {
  const interview = await startInterviewSession(req.user.id, req.body);
  res.status(201).json({ success: true, data: interview });
});

export const getInterviews = asyncHandler(async (req, res) => {
  const interviews = await listCandidateInterviews(req.user.id);
  res.status(200).json({ success: true, data: interviews });
});

export const getInterview = asyncHandler(async (req, res) => {
  const interview = await getInterviewById(req.user, req.params.id);
  res.status(200).json({ success: true, data: interview });
});

export const respondToInterview = asyncHandler(async (req, res) => {
  const interview = await submitInterviewAnswer(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, data: interview });
});

export const completeInterview = asyncHandler(async (req, res) => {
  const interview = await completeInterviewSession(req.user.id, req.params.id);
  res.status(200).json({ success: true, data: interview });
});

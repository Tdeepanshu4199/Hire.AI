import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createAssessment,
  getAssessmentForUser,
  listCandidateAssessments,
  submitAssessmentSolution,
} from '../services/assessmentService.js';

export const generateAssessment = asyncHandler(async (req, res) => {
  const assessment = await createAssessment(req.user.id, req.body);
  res.status(201).json({ success: true, data: assessment });
});

export const getAssessments = asyncHandler(async (req, res) => {
  const list = await listCandidateAssessments(req.user.id);
  res.status(200).json({ success: true, data: list });
});

export const getAssessment = asyncHandler(async (req, res) => {
  const assessment = await getAssessmentForUser(req.user, req.params.id);
  res.status(200).json({ success: true, data: assessment });
});

export const submitAssessment = asyncHandler(async (req, res) => {
  const updated = await submitAssessmentSolution(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, data: updated });
});

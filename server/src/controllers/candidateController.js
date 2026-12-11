import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getCandidateProfile,
  upsertCandidateProfile,
  getCandidateDashboardSummary,
} from '../services/candidateService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const result = await getCandidateProfile(req.user.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const result = await upsertCandidateProfile(req.user.id, req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getDashboard = asyncHandler(async (req, res) => {
  const result = await getCandidateDashboardSummary(req.user.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

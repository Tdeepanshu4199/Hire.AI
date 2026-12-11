import { asyncHandler } from '../utils/asyncHandler.js';
import {
  applyToJob,
  getApplicationDetail,
  listApplicantsForJob,
  listMyApplications,
  previewJobMatch,
  recordHumanDecision,
} from '../services/applicationService.js';

export const matchPreview = asyncHandler(async (req, res) => {
  const result = await previewJobMatch(req.user.id, req.body);
  res.status(200).json({ success: true, data: result });
});

export const apply = asyncHandler(async (req, res) => {
  const application = await applyToJob(req.user.id, req.body);
  res.status(201).json({ success: true, data: application });
});

export const myApplications = asyncHandler(async (req, res) => {
  const applications = await listMyApplications(req.user.id);
  res.status(200).json({ success: true, data: applications });
});

export const jobApplicants = asyncHandler(async (req, res) => {
  const result = await listApplicantsForJob(req.user.id, req.params.jobId);
  res.status(200).json({ success: true, data: result });
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await getApplicationDetail(req.user, req.params.id);
  res.status(200).json({ success: true, data: application });
});

export const updateDecision = asyncHandler(async (req, res) => {
  const updated = await recordHumanDecision(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, data: updated });
});

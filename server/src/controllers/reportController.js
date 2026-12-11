import { asyncHandler } from '../utils/asyncHandler.js';
import {
  compareApplicationsForJob,
  getReportById,
  listCandidateReports,
  submitHumanReportReview,
  synthesizeAndSaveReport,
} from '../services/reportService.js';

export const synthesizeReport = asyncHandler(async (req, res) => {
  const report = await synthesizeAndSaveReport(req.user.id, req.body);
  res.status(201).json({ success: true, data: report });
});

export const getMyReports = asyncHandler(async (req, res) => {
  const reports = await listCandidateReports(req.user.id);
  res.status(200).json({ success: true, data: reports });
});

export const getReport = asyncHandler(async (req, res) => {
  const report = await getReportById(req.user, req.params.id);
  res.status(200).json({ success: true, data: report });
});

export const reviewReport = asyncHandler(async (req, res) => {
  const updated = await submitHumanReportReview(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, data: updated });
});

export const compareCandidates = asyncHandler(async (req, res) => {
  const comparison = await compareApplicationsForJob(req.user.id, req.body);
  res.status(200).json({ success: true, data: comparison });
});

import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createJobOpening,
  deleteJobOpening,
  getJobByIdForUser,
  listJobsForUser,
  updateJobOpening,
} from '../services/jobService.js';

export const createJob = asyncHandler(async (req, res) => {
  const job = await createJobOpening(req.user, req.body);
  res.status(201).json({ success: true, data: job });
});

export const getJobs = asyncHandler(async (req, res) => {
  const jobs = await listJobsForUser(req.user, req.query);
  res.status(200).json({ success: true, data: jobs });
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await getJobByIdForUser(req.user, req.params.id);
  res.status(200).json({ success: true, data: job });
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await updateJobOpening(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, data: job });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const result = await deleteJobOpening(req.user.id, req.params.id);
  res.status(200).json({ success: true, data: result });
});

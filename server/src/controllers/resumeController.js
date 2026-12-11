import { asyncHandler } from '../utils/asyncHandler.js';
import {
  processAndSaveResume,
  listCandidateResumes,
  getResumeById,
  activateResume,
  reanalyzeResume,
  deleteResume,
} from '../services/resumeService.js';

export const uploadResume = asyncHandler(async (req, res) => {
  const resume = await processAndSaveResume(req.user.id, req.file);
  res.status(201).json({
    success: true,
    data: resume,
  });
});

export const getResumes = asyncHandler(async (req, res) => {
  const resumes = await listCandidateResumes(req.user.id);
  res.status(200).json({
    success: true,
    data: resumes,
  });
});

export const getResume = asyncHandler(async (req, res) => {
  const resume = await getResumeById(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    data: resume,
  });
});

export const setActiveResume = asyncHandler(async (req, res) => {
  const result = await activateResume(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const analyzeResume = asyncHandler(async (req, res) => {
  const resume = await reanalyzeResume(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    data: resume,
  });
});

export const removeResume = asyncHandler(async (req, res) => {
  const result = await deleteResume(req.user.id, req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

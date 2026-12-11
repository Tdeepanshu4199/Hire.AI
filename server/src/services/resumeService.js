import crypto from 'node:crypto';
import { Resume } from '../models/Resume.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { AppError } from '../utils/AppError.js';
import { extractTextFromPdfBuffer } from '../utils/pdfExtractor.js';
import { analyzeResumeText } from './ai/resumeAiService.js';

export async function processAndSaveResume(candidateId, file) {
  const fileHash = crypto.createHash('sha256').update(file.buffer).digest('hex');
  const rawText = await extractTextFromPdfBuffer(file.buffer);
  const analysis = await analyzeResumeText(rawText);

  const resume = await Resume.create({
    candidateId,
    originalFileName: file.originalname.slice(0, 255),
    mimeType: 'application/pdf',
    fileSize: file.size,
    fileHash,
    rawText,
    parsedData: analysis.parsedData,
    aiAnalysis: analysis.aiAnalysis,
    analysisStatus: analysis.analysisStatus,
    aiStatusMessage: analysis.aiStatusMessage,
  });

  // Automatically link as activeResumeId if candidate has none yet
  const profile = await CandidateProfile.findOne({ userId: candidateId });
  if (profile && !profile.activeResumeId) {
    profile.activeResumeId = resume._id;
    await profile.save();
  }

  return resume;
}

export async function listCandidateResumes(candidateId) {
  return Resume.find({ candidateId })
    .select('-rawText')
    .sort({ createdAt: -1 });
}

export async function getResumeById(candidateId, resumeId) {
  const resume = await Resume.findOne({ _id: resumeId, candidateId });
  if (!resume) {
    throw new AppError('Resume not found.', 404, 'RESUME_NOT_FOUND');
  }
  return resume;
}

export async function activateResume(candidateId, resumeId) {
  const resume = await Resume.findOne({ _id: resumeId, candidateId });
  if (!resume) {
    throw new AppError('Resume not found.', 404, 'RESUME_NOT_FOUND');
  }

  const profile = await CandidateProfile.findOneAndUpdate(
    { userId: candidateId },
    { $set: { activeResumeId: resume._id } },
    { new: true, upsert: true }
  );

  return { resumeId: resume._id, profile };
}

export async function reanalyzeResume(candidateId, resumeId) {
  const resume = await Resume.findOne({ _id: resumeId, candidateId });
  if (!resume) {
    throw new AppError('Resume not found.', 404, 'RESUME_NOT_FOUND');
  }

  const analysis = await analyzeResumeText(resume.rawText);
  resume.parsedData = analysis.parsedData;
  resume.aiAnalysis = analysis.aiAnalysis;
  resume.analysisStatus = analysis.analysisStatus;
  resume.aiStatusMessage = analysis.aiStatusMessage;
  await resume.save();

  return resume;
}

export async function deleteResume(candidateId, resumeId) {
  const deleted = await Resume.findOneAndDelete({ _id: resumeId, candidateId });
  if (!deleted) {
    throw new AppError('Resume not found.', 404, 'RESUME_NOT_FOUND');
  }

  await CandidateProfile.updateOne(
    { userId: candidateId, activeResumeId: resumeId },
    { $set: { activeResumeId: null } }
  );

  return { deletedId: resumeId };
}

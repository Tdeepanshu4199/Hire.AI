import { Application } from '../models/Application.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { Job } from '../models/Job.js';
import { Resume } from '../models/Resume.js';
import { AppError } from '../utils/AppError.js';
import { evaluateResumeJobMatch } from './ai/matchingAiService.js';

export async function previewJobMatch(candidateId, { jobId, resumeId }) {
  const [job, resume, profile] = await Promise.all([
    Job.findById(jobId),
    Resume.findOne({ _id: resumeId, candidateId }),
    CandidateProfile.findOne({ userId: candidateId }),
  ]);

  if (!job || job.status !== 'open') {
    throw new AppError('Open job not found.', 404, 'JOB_NOT_FOUND');
  }
  if (!resume) {
    throw new AppError('Resume not found for your account.', 404, 'RESUME_NOT_FOUND');
  }

  const match = await evaluateResumeJobMatch(resume, job, profile);

  return {
    job: {
      id: job._id,
      title: job.title,
      company: job.company,
      experienceLevel: job.experienceLevel,
      requiredSkills: job.requiredSkills,
      preferredSkills: job.preferredSkills,
    },
    resume: {
      id: resume._id,
      originalFileName: resume.originalFileName,
      extractedSkills: resume.parsedData?.skills || [],
    },
    match,
  };
}

export async function applyToJob(candidateId, { jobId, resumeId }) {
  const [job, resume, profile, existing] = await Promise.all([
    Job.findById(jobId),
    Resume.findOne({ _id: resumeId, candidateId }),
    CandidateProfile.findOne({ userId: candidateId }),
    Application.findOne({ jobId, candidateId }),
  ]);

  if (!job || job.status !== 'open') {
    throw new AppError('This job is not open for applications.', 404, 'JOB_NOT_FOUND');
  }
  if (!resume) {
    throw new AppError('Selected resume not found.', 404, 'RESUME_NOT_FOUND');
  }
  if (existing) {
    throw new AppError('You have already applied to this job.', 409, 'ALREADY_APPLIED');
  }

  const matchSnapshot = await evaluateResumeJobMatch(resume, job, profile);

  const application = await Application.create({
    jobId,
    candidateId,
    resumeId,
    status: 'applied',
    matchSnapshot,
  });

  await Job.updateOne({ _id: jobId }, { $inc: { applicantCount: 1 } });

  return application;
}

export async function listMyApplications(candidateId) {
  return Application.find({ candidateId })
    .populate('jobId', 'title company location employmentType experienceLevel status interviewConfig')
    .populate('resumeId', 'originalFileName')
    .sort({ createdAt: -1 });
}

export async function listApplicantsForJob(recruiterId, jobId) {
  const job = await Job.findOne({ _id: jobId, recruiterId });
  if (!job) {
    throw new AppError('Job not found or access denied.', 404, 'JOB_NOT_FOUND');
  }

  const applications = await Application.find({ jobId })
    .populate('candidateId', 'name email')
    .populate('resumeId', 'originalFileName parsedData.skills aiAnalysis.atsScore')
    .populate('latestReportId', 'scores reportType humanReview')
    .sort({ 'matchSnapshot.matchScore': -1, createdAt: -1 });

  return { job, applications };
}

export async function getApplicationDetail(user, applicationId) {
  const application = await Application.findById(applicationId)
    .populate('jobId')
    .populate('candidateId', 'name email')
    .populate('resumeId', 'originalFileName parsedData aiAnalysis')
    .populate('latestReportId');

  if (!application) {
    throw new AppError('Application not found.', 404, 'APPLICATION_NOT_FOUND');
  }

  const isCandidateOwner = application.candidateId._id.toString() === user.id;
  const isRecruiterOwner = application.jobId?.recruiterId?.toString() === user.id;

  if (!isCandidateOwner && !isRecruiterOwner) {
    throw new AppError('Access denied to this application.', 403, 'FORBIDDEN');
  }

  return application;
}

export async function recordHumanDecision(recruiterId, applicationId, payload) {
  const application = await Application.findById(applicationId).populate('jobId');
  if (!application) {
    throw new AppError('Application not found.', 404, 'APPLICATION_NOT_FOUND');
  }

  if (application.jobId?.recruiterId?.toString() !== recruiterId) {
    throw new AppError('You do not own this job opening.', 403, 'FORBIDDEN');
  }

  application.status = payload.status;
  if (payload.recruiterNotes !== undefined) {
    application.recruiterNotes = payload.recruiterNotes;
  }

  if (['shortlisted', 'rejected', 'hired'].includes(payload.status)) {
    application.humanDecision = {
      status: payload.status,
      reviewedBy: recruiterId,
      reviewedAt: new Date(),
      rationale: payload.rationale,
    };
  }

  await application.save();
  return application;
}

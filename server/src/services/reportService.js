import { Application } from '../models/Application.js';
import { Assessment } from '../models/Assessment.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { EvaluationReport } from '../models/EvaluationReport.js';
import { Interview } from '../models/Interview.js';
import { Job } from '../models/Job.js';
import { AppError } from '../utils/AppError.js';
import { synthesizeEvaluationReport } from './ai/evaluationAiService.js';

export async function synthesizeAndSaveReport(candidateId, payload) {
  let interview = null;
  let assessment = null;
  let application = null;
  let job = null;

  if (payload.interviewId) {
    interview = await Interview.findOne({ _id: payload.interviewId, candidateId });
    if (!interview) {
      throw new AppError('Interview session not found.', 404, 'INTERVIEW_NOT_FOUND');
    }
  }

  if (payload.assessmentId) {
    assessment = await Assessment.findOne({ _id: payload.assessmentId, candidateId });
    if (!assessment) {
      throw new AppError('Assessment not found.', 404, 'ASSESSMENT_NOT_FOUND');
    }
  }

  const resolvedAppId =
    payload.applicationId || interview?.applicationId || assessment?.applicationId || null;
  if (resolvedAppId) {
    application = await Application.findOne({ _id: resolvedAppId, candidateId });
    if (!application) {
      throw new AppError('Application not found.', 404, 'APPLICATION_NOT_FOUND');
    }
  }

  const resolvedJobId =
    payload.jobId || application?.jobId || interview?.jobId || assessment?.jobId || null;
  if (resolvedJobId) {
    job = await Job.findById(resolvedJobId);
  }

  const reportType =
    interview && assessment
      ? 'comprehensive'
      : interview
        ? 'interview'
        : 'assessment';

  const synthesized = await synthesizeEvaluationReport({
    interview,
    assessment,
    job,
  });

  const report = await EvaluationReport.create({
    candidateId,
    jobId: job?._id || null,
    applicationId: application?._id || null,
    interviewId: interview?._id || null,
    assessmentId: assessment?._id || null,
    targetRole: job?.title || interview?.targetRole || assessment?.targetRole || 'Software Engineer',
    reportType,
    scores: synthesized.scores,
    evidence: synthesized.evidence,
    strengths: synthesized.strengths,
    weaknesses: synthesized.weaknesses,
    improvementPlan: synthesized.improvementPlan,
    aiAssisted: synthesized.aiAssisted,
    aiConfidenceNote: synthesized.aiConfidenceNote,
  });

  await CandidateProfile.updateOne(
    { userId: candidateId },
    { $set: { readinessScore: synthesized.scores.overall } }
  );

  if (application) {
    application.latestReportId = report._id;
    if (['applied', 'in_assessment'].includes(application.status)) {
      application.status = 'under_review';
    }
    await application.save();
  }

  return report;
}

export async function listCandidateReports(candidateId) {
  return EvaluationReport.find({ candidateId })
    .populate('jobId', 'title company')
    .sort({ createdAt: -1 });
}

export async function getReportById(user, reportId) {
  const report = await EvaluationReport.findById(reportId)
    .populate('candidateId', 'name email')
    .populate('jobId', 'title company recruiterId')
    .populate('interviewId', 'mode targetRole status createdAt')
    .populate('assessmentId', 'title type difficulty status clientTestSummary');

  if (!report) {
    throw new AppError('Evaluation report not found.', 404, 'REPORT_NOT_FOUND');
  }

  const isCandidateOwner = report.candidateId?._id.toString() === user.id;
  const isRecruiterOwner =
    user.role === 'recruiter' && report.jobId?.recruiterId?.toString() === user.id;

  if (!isCandidateOwner && !isRecruiterOwner) {
    throw new AppError('Access denied to this evaluation report.', 403, 'FORBIDDEN');
  }

  return report;
}

export async function submitHumanReportReview(recruiterId, reportId, payload) {
  const report = await EvaluationReport.findById(reportId).populate('jobId', 'recruiterId');
  if (!report) {
    throw new AppError('Evaluation report not found.', 404, 'REPORT_NOT_FOUND');
  }

  if (!report.jobId || report.jobId.recruiterId?.toString() !== recruiterId) {
    throw new AppError(
      'You can only review reports tied to your own job openings.',
      403,
      'FORBIDDEN'
    );
  }

  report.humanReview = {
    status: payload.status,
    reviewedBy: recruiterId,
    recruiterComments: payload.recruiterComments,
    adjustedRecommendation: payload.adjustedRecommendation || '',
    reviewedAt: new Date(),
  };

  await report.save();
  return report;
}

export async function compareApplicationsForJob(recruiterId, { jobId, applicationIds }) {
  const job = await Job.findOne({ _id: jobId, recruiterId });
  if (!job) {
    throw new AppError('Job opening not found or access denied.', 404, 'JOB_NOT_FOUND');
  }

  const applications = await Application.find({
    _id: { $in: applicationIds },
    jobId,
  })
    .populate('candidateId', 'name email')
    .populate('resumeId', 'originalFileName parsedData.skills aiAnalysis.atsScore')
    .populate('latestReportId');

  if (applications.length < 2) {
    throw new AppError(
      'At least two valid applications for this job are required for comparison.',
      400,
      'INSUFFICIENT_APPLICANTS'
    );
  }

  return {
    job: {
      id: job._id,
      title: job.title,
      company: job.company,
      requiredSkills: job.requiredSkills,
    },
    candidates: applications.map((app) => ({
      applicationId: app._id,
      candidate: app.candidateId,
      applicationStatus: app.status,
      matchScore: app.matchSnapshot?.matchScore ?? 0,
      matchedSkills: app.matchSnapshot?.matchedSkills || [],
      missingSkills: app.matchSnapshot?.missingSkills || [],
      report: app.latestReportId
        ? {
            id: app.latestReportId._id,
            reportType: app.latestReportId.reportType,
            scores: app.latestReportId.scores,
            strengths: app.latestReportId.strengths,
            weaknesses: app.latestReportId.weaknesses,
            humanReview: app.latestReportId.humanReview,
          }
        : null,
      humanDecision: app.humanDecision,
    })),
  };
}

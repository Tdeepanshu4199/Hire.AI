import { Job } from '../models/Job.js';
import { AppError } from '../utils/AppError.js';

export async function createJobOpening(recruiterUser, payload) {
  const companyName = payload.company?.trim() || recruiterUser.company?.trim();
  if (!companyName) {
    throw new AppError('Company name is required for job openings.', 400, 'VALIDATION_ERROR');
  }

  return Job.create({
    ...payload,
    recruiterId: recruiterUser.id,
    company: companyName,
  });
}

export async function listJobsForUser(user, query = {}) {
  const { search, experienceLevel, status } = query;

  if (user.role === 'recruiter') {
    const filter = { recruiterId: user.id };
    if (status && ['draft', 'open', 'closed'].includes(status)) {
      filter.status = status;
    }
    return Job.find(filter).sort({ createdAt: -1 });
  }

  const filter = { status: 'open' };
  if (experienceLevel && ['entry', 'mid', 'senior', 'lead'].includes(experienceLevel)) {
    filter.experienceLevel = experienceLevel;
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: regex },
      { company: regex },
      { 'requiredSkills.name': regex },
    ];
  }

  return Job.find(filter).sort({ createdAt: -1 });
}

export async function getJobByIdForUser(user, jobId) {
  const job = await Job.findById(jobId);
  if (!job) {
    throw new AppError('Job opening not found.', 404, 'JOB_NOT_FOUND');
  }

  if (job.status === 'draft' && job.recruiterId.toString() !== user.id) {
    throw new AppError('You do not have access to this draft job.', 403, 'FORBIDDEN');
  }

  return job;
}

export async function updateJobOpening(recruiterId, jobId, payload) {
  const job = await Job.findOne({ _id: jobId, recruiterId });
  if (!job) {
    throw new AppError('Job opening not found or access denied.', 404, 'JOB_NOT_FOUND');
  }

  Object.assign(job, payload);
  await job.save();
  return job;
}

export async function deleteJobOpening(recruiterId, jobId) {
  const job = await Job.findOneAndDelete({ _id: jobId, recruiterId });
  if (!job) {
    throw new AppError('Job opening not found or access denied.', 404, 'JOB_NOT_FOUND');
  }
  return { deletedId: jobId };
}

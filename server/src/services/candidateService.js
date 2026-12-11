import { CandidateProfile } from '../models/CandidateProfile.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

export async function getCandidateProfile(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  let profile = await CandidateProfile.findOne({ userId });
  if (!profile) {
    profile = await CandidateProfile.create({ userId });
  }

  return {
    user: user.toSafeJSON(),
    profile,
  };
}

export async function upsertCandidateProfile(userId, payload) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
  }

  if (payload.name) {
    user.name = payload.name.trim();
    await user.save();
  }

  // Deduplicate skills case-insensitively while preserving latest proficiency
  const dedupedMap = new Map();
  for (const skill of payload.skills || []) {
    const key = skill.name.trim().toLowerCase();
    if (!key) continue;
    dedupedMap.set(key, {
      name: skill.name.trim(),
      proficiency: skill.proficiency || 'intermediate',
      source: skill.source || 'manual',
    });
  }

  const profile = await CandidateProfile.findOneAndUpdate(
    { userId },
    {
      $set: {
        headline: payload.headline ?? '',
        bio: payload.bio ?? '',
        location: payload.location ?? '',
        yearsOfExperience: payload.yearsOfExperience ?? 0,
        targetRole: payload.targetRole ?? '',
        skills: Array.from(dedupedMap.values()),
        links: {
          github: payload.links?.github || '',
          linkedin: payload.links?.linkedin || '',
          portfolio: payload.links?.portfolio || '',
        },
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
    }
  );

  return {
    user: user.toSafeJSON(),
    profile,
  };
}

export async function getCandidateDashboardSummary(userId) {
  const { user, profile } = await getCandidateProfile(userId);

  const completionChecks = [
    Boolean(profile.headline),
    Boolean(profile.targetRole),
    Boolean(profile.bio),
    (profile.skills?.length || 0) >= 3,
    Boolean(profile.activeResumeId),
  ];
  const profileCompleteness = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  return {
    user,
    profile,
    stats: {
      profileCompleteness,
      skillsCount: profile.skills?.length || 0,
      readinessScore: profile.readinessScore,
      hasActiveResume: Boolean(profile.activeResumeId),
    },
  };
}

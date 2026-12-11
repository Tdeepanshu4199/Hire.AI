import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    proficiency: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    source: {
      type: String,
      enum: ['manual', 'resume'],
      default: 'manual',
    },
  },
  { _id: false }
);

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
      max: 60,
      default: 0,
    },
    targetRole: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    skills: {
      type: [skillSchema],
      default: [],
    },
    links: {
      github: { type: String, trim: true, default: '' },
      linkedin: { type: String, trim: true, default: '' },
      portfolio: { type: String, trim: true, default: '' },
    },
    activeResumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    readinessScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

candidateProfileSchema.index({ targetRole: 1 });

export const CandidateProfile =
  mongoose.models.CandidateProfile ||
  mongoose.model('CandidateProfile', candidateProfileSchema);

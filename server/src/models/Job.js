import mongoose from 'mongoose';

const requiredSkillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    weight: {
      type: Number,
      min: 1,
      max: 5,
      default: 3,
    },
    isMandatory: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const jobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      trim: true,
      default: 'Remote',
      maxlength: 120,
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      default: 'full-time',
    },
    experienceLevel: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead'],
      default: 'mid',
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true,
      minlength: 20,
      maxlength: 8000,
    },
    requiredSkills: {
      type: [requiredSkillSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'At least one required skill must be specified.',
      },
    },
    preferredSkills: {
      type: [String],
      default: [],
    },
    interviewConfig: {
      modes: {
        type: [String],
        enum: ['technical', 'hr'],
        default: ['technical', 'hr'],
      },
      includeCodingAssessment: {
        type: Boolean,
        default: true,
      },
      assessmentLanguage: {
        type: String,
        enum: ['javascript'],
        default: 'javascript',
      },
      difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard'],
        default: 'medium',
      },
      questionCount: {
        type: Number,
        min: 3,
        max: 10,
        default: 5,
      },
    },
    status: {
      type: String,
      enum: ['draft', 'open', 'closed'],
      default: 'open',
      index: true,
    },
    applicantCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ title: 'text', description: 'text', company: 'text' });

export const Job = mongoose.models.Job || mongoose.model('Job', jobSchema);

import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
    },
    status: {
      type: String,
      enum: [
        'applied',
        'in_assessment',
        'under_review',
        'shortlisted',
        'rejected',
        'hired',
      ],
      default: 'applied',
    },
    matchSnapshot: {
      matchScore: { type: Number, min: 0, max: 100, required: true },
      aiAssisted: { type: Boolean, default: false },
      matchedSkills: { type: [String], default: [] },
      missingSkills: { type: [String], default: [] },
      skillGaps: {
        type: [
          {
            skill: { type: String, required: true },
            importance: {
              type: String,
              enum: ['mandatory', 'weighted', 'preferred'],
              default: 'weighted',
            },
            gapNote: { type: String, default: '' },
          },
        ],
        default: [],
      },
      recommendations: { type: [String], default: [] },
      readinessVerdict: { type: String, default: '' },
      evaluatedAt: { type: Date, default: Date.now },
    },
    latestReportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'EvaluationReport',
      default: null,
    },
    recruiterNotes: {
      type: String,
      maxlength: 3000,
      default: '',
    },
    humanDecision: {
      status: {
        type: String,
        enum: ['pending', 'shortlisted', 'rejected', 'hired'],
        default: 'pending',
      },
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      reviewedAt: {
        type: Date,
        default: null,
      },
      rationale: {
        type: String,
        maxlength: 2000,
        default: '',
      },
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

export const Application =
  mongoose.models.Application || mongoose.model('Application', applicationSchema);

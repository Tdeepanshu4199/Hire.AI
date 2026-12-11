import mongoose from 'mongoose';

const evidenceSchema = new mongoose.Schema(
  {
    dimension: {
      type: String,
      enum: [
        'technicalKnowledge',
        'problemSolving',
        'debugging',
        'communication',
        'codeQuality',
      ],
      required: true,
    },
    claim: { type: String, required: true },
    sourceType: {
      type: String,
      enum: ['interview_turn', 'assessment_code', 'assessment_explanation', 'resume'],
      required: true,
    },
    sourceRef: { type: String, default: '' },
    quoteOrSnippet: { type: String, default: '' },
    impact: {
      type: String,
      enum: ['positive', 'negative', 'neutral'],
      default: 'neutral',
    },
  },
  { _id: false }
);

const improvementStepSchema = new mongoose.Schema(
  {
    area: { type: String, required: true },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    actionSteps: { type: [String], default: [] },
  },
  { _id: false }
);

const evaluationReportSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      default: null,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      default: null,
      index: true,
    },
    interviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Interview',
      default: null,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assessment',
      default: null,
    },
    targetRole: {
      type: String,
      default: 'Software Engineer',
      trim: true,
    },
    reportType: {
      type: String,
      enum: ['interview', 'assessment', 'comprehensive'],
      required: true,
    },
    scores: {
      overall: { type: Number, min: 0, max: 100, required: true },
      technicalKnowledge: { type: Number, min: 0, max: 100, required: true },
      problemSolving: { type: Number, min: 0, max: 100, required: true },
      debugging: { type: Number, min: 0, max: 100, required: true },
      communication: { type: Number, min: 0, max: 100, required: true },
      codeQuality: { type: Number, min: 0, max: 100, required: true },
    },
    evidence: {
      type: [evidenceSchema],
      default: [],
    },
    strengths: {
      type: [String],
      default: [],
    },
    weaknesses: {
      type: [String],
      default: [],
    },
    improvementPlan: {
      type: [improvementStepSchema],
      default: [],
    },
    aiAssisted: {
      type: Boolean,
      default: false,
    },
    aiConfidenceNote: {
      type: String,
      default: '',
    },
    disclaimer: {
      type: String,
      default:
        'Automated evaluation evidence intended strictly to assist human review—never as a sole hiring decision.',
    },
    humanReview: {
      status: {
        type: String,
        enum: ['pending_review', 'reviewed', 'overridden'],
        default: 'pending_review',
      },
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
      },
      recruiterComments: { type: String, default: '' },
      adjustedRecommendation: { type: String, default: '' },
      reviewedAt: { type: Date, default: null },
    },
  },
  {
    timestamps: true,
  }
);

evaluationReportSchema.index({ candidateId: 1, createdAt: -1 });

export const EvaluationReport =
  mongoose.models.EvaluationReport ||
  mongoose.model('EvaluationReport', evaluationReportSchema);

import mongoose from 'mongoose';

const interviewTurnSchema = new mongoose.Schema(
  {
    turnNumber: { type: Number, required: true, min: 1 },
    question: { type: String, required: true },
    topic: { type: String, default: 'General' },
    difficulty: {
      type: String,
      enum: ['entry', 'mid', 'senior'],
      default: 'mid',
    },
    isFollowUp: { type: Boolean, default: false },
    parentTurnNumber: { type: Number, default: null },
    expectedFocusPoints: { type: [String], default: [] },
    answerText: { type: String, default: '' },
    answerInputMode: {
      type: String,
      enum: ['text', 'voice'],
      default: 'text',
    },
    durationSeconds: { type: Number, min: 0, default: 0 },
    aiEvaluation: {
      score: { type: Number, min: 0, max: 10, default: null },
      clarityScore: { type: Number, min: 0, max: 10, default: null },
      depthScore: { type: Number, min: 0, max: 10, default: null },
      strengths: { type: [String], default: [] },
      detectedGaps: { type: [String], default: [] },
      rubricNotes: { type: String, default: '' },
      aiAssisted: { type: Boolean, default: false },
    },
    askedAt: { type: Date, default: Date.now },
    answeredAt: { type: Date, default: null },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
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
    },
    targetRole: {
      type: String,
      required: [true, 'Target role is required'],
      trim: true,
      maxlength: 120,
    },
    mode: {
      type: String,
      enum: ['technical', 'hr', 'mixed'],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['entry', 'mid', 'senior'],
      default: 'mid',
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'abandoned'],
      default: 'in_progress',
      index: true,
    },
    maxQuestions: {
      type: Number,
      min: 3,
      max: 10,
      default: 5,
    },
    turns: {
      type: [interviewTurnSchema],
      default: [],
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

interviewSchema.index({ candidateId: 1, createdAt: -1 });

export const Interview =
  mongoose.models.Interview || mongoose.model('Interview', interviewSchema);

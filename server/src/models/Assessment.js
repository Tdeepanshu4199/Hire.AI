import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    inputDescription: { type: String, default: '' },
    args: { type: [mongoose.Schema.Types.Mixed], default: [] },
    expectedOutput: { type: mongoose.Schema.Types.Mixed, required: true },
    isHidden: { type: Boolean, default: false },
  },
  { _id: false }
);

const criterionSchema = new mongoose.Schema(
  {
    criterion: { type: String, required: true },
    weight: { type: Number, min: 1, max: 100, default: 25 },
    description: { type: String, default: '' },
  },
  { _id: false }
);

const assessmentSchema = new mongoose.Schema(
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
      trim: true,
      default: 'Software Engineer',
    },
    type: {
      type: String,
      enum: ['coding', 'debugging'],
      required: true,
    },
    language: {
      type: String,
      enum: ['javascript'],
      default: 'javascript',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    problemStatement: {
      type: String,
      required: true,
    },
    entryFunctionName: {
      type: String,
      required: true,
      trim: true,
    },
    starterCode: {
      type: String,
      required: true,
    },
    expectedOutcomes: {
      type: [String],
      default: [],
    },
    evaluationCriteria: {
      type: [criterionSchema],
      default: [],
    },
    testCases: {
      type: [testCaseSchema],
      default: [],
    },
    submittedCode: {
      type: String,
      default: '',
    },
    explanationText: {
      type: String,
      default: '',
    },
    clientTestSummary: {
      passed: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
      executionTimeMs: { type: Number, default: 0 },
      timedOut: { type: Boolean, default: false },
      runtimeError: { type: String, default: '' },
      details: {
        type: [
          {
            name: String,
            passed: Boolean,
            actual: mongoose.Schema.Types.Mixed,
            expected: mongoose.Schema.Types.Mixed,
            error: String,
          },
        ],
        default: [],
      },
    },
    evaluation: {
      overallScore: { type: Number, min: 0, max: 100, default: null },
      codeQualityScore: { type: Number, min: 0, max: 100, default: null },
      problemSolvingScore: { type: Number, min: 0, max: 100, default: null },
      debuggingScore: { type: Number, min: 0, max: 100, default: null },
      technicalKnowledgeScore: { type: Number, min: 0, max: 100, default: null },
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      feedbackNotes: { type: String, default: '' },
      aiAssisted: { type: Boolean, default: false },
    },
    status: {
      type: String,
      enum: ['assigned', 'in_progress', 'submitted', 'evaluated'],
      default: 'assigned',
      index: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

assessmentSchema.index({ candidateId: 1, createdAt: -1 });

export const Assessment =
  mongoose.models.Assessment || mongoose.model('Assessment', assessmentSchema);

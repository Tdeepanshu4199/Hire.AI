import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    originalFileName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      enum: ['application/pdf'],
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 1,
      max: 5 * 1024 * 1024,
    },
    fileHash: {
      type: String,
      required: true,
      index: true,
    },
    rawText: {
      type: String,
      required: true,
    },
    parsedData: {
      summary: { type: String, default: '' },
      skills: { type: [String], default: [] },
      experience: {
        type: [
          {
            company: { type: String, default: '' },
            role: { type: String, default: '' },
            duration: { type: String, default: '' },
            highlights: { type: [String], default: [] },
          },
        ],
        default: [],
      },
      education: {
        type: [
          {
            institution: { type: String, default: '' },
            degree: { type: String, default: '' },
            year: { type: String, default: '' },
          },
        ],
        default: [],
      },
      projects: {
        type: [
          {
            name: { type: String, default: '' },
            description: { type: String, default: '' },
            techStack: { type: [String], default: [] },
          },
        ],
        default: [],
      },
      certifications: { type: [String], default: [] },
    },
    aiAnalysis: {
      atsScore: { type: Number, min: 0, max: 100, default: null },
      strengths: { type: [String], default: [] },
      weaknesses: { type: [String], default: [] },
      suggestedRoles: { type: [String], default: [] },
      recommendations: {
        type: [
          {
            area: { type: String, default: '' },
            action: { type: String, default: '' },
            priority: {
              type: String,
              enum: ['high', 'medium', 'low'],
              default: 'medium',
            },
          },
        ],
        default: [],
      },
    },
    analysisStatus: {
      type: String,
      enum: ['pending', 'completed', 'awaiting_ai', 'failed'],
      default: 'pending',
    },
    aiStatusMessage: {
      type: String,
      default: '',
    },
    errorMessage: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

resumeSchema.index({ candidateId: 1, createdAt: -1 });

export const Resume = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);

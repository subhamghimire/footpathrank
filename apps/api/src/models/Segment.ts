import mongoose from 'mongoose';
import { Segment } from '@footpathrank/shared';

const segmentSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  municipality: { type: String, trim: true },
  ward: { type: String, trim: true },
  street: { type: String, trim: true },

  geometry: {
    type: { type: String, enum: ['LineString'], required: true },
    coordinates: { type: [[Number]], required: true },
  },
  
  lengthMeters: { type: Number, default: 0 },

  // Computed fields
  score: { type: Number, default: 0 },
  subScores: {
    accessibility: { type: Number, default: 0 },
    safety: { type: Number, default: 0 },
    continuity: { type: Number, default: 0 },
    cleanliness: { type: Number, default: 0 },
  },
  penalties: { type: Number, default: 0 },
  confidence: { type: Number, default: 0 },
  scoreUpdatedAt: { type: Date },

  stats: {
    reportCountApproved: { type: Number, default: 0 },
    reportCountTotal: { type: Number, default: 0 },
  },

  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: { type: Date },
}, { timestamps: true });

// Indexes for geo spatial queries and text search
segmentSchema.index({ geometry: '2dsphere' });
segmentSchema.index({ name: 'text', municipality: 'text', street: 'text' });

export const SegmentModel = mongoose.model<Omit<Segment, 'id'> & { createdAt: Date, updatedAt: Date }>('Segment', segmentSchema);

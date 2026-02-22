import mongoose from 'mongoose';
import { Report } from '@footpathrank/shared';

const reportSchema = new mongoose.Schema({
  segmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Segment', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },

  // Accessibility
  widthScore: { type: Number, min: 0, max: 5, required: true },
  surfaceScore: { type: Number, min: 0, max: 5, required: true },
  slopeScore: { type: Number, min: 0, max: 5, required: true },
  obstructionLevel: { type: Number, min: 0, max: 5, required: true },
  curbRamp: { type: Boolean, required: true },
  tactile: { type: Boolean, required: true },

  // Safety
  lightingScore: { type: Number, min: 0, max: 5, required: true },
  crossingSafetyScore: { type: Number, min: 0, max: 5, required: true },

  // Continuity
  continuityScore: { type: Number, min: 0, max: 5, required: true },
  encroachment: { type: Boolean, required: true },

  // Cleanliness
  cleanlinessScore: { type: Number, min: 0, max: 5, required: true },
  drainageHazard: { type: Number, min: 0, max: 5, required: true },

  notes: { type: String },
  landmarkText: { type: String },
  
  photos: [{
    url: String,
    caption: String
  }],
  
  location: {
    type: { type: String, enum: ['Point'], required: true },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  }

}, { timestamps: true });

// geospatial index on location, compound index for aggregations
reportSchema.index({ location: '2dsphere' });
reportSchema.index({ segmentId: 1, status: 1 });

export const ReportModel = mongoose.model<Omit<Report, 'id'>>('Report', reportSchema);

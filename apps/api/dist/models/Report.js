"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const reportSchema = new mongoose_1.default.Schema({
    segmentId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'Segment', required: true },
    userId: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'User', required: true },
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
exports.ReportModel = mongoose_1.default.model('Report', reportSchema);

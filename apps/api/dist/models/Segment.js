"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SegmentModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const segmentSchema = new mongoose_1.default.Schema({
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
    createdBy: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'User', required: true },
    verifiedBy: { type: mongoose_1.default.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date },
}, { timestamps: true });
// Indexes for geo spatial queries and text search
segmentSchema.index({ geometry: '2dsphere' });
segmentSchema.index({ name: 'text', municipality: 'text', street: 'text' });
exports.SegmentModel = mongoose_1.default.model('Segment', segmentSchema);

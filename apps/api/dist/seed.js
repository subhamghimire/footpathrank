"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const models_1 = require("./models");
const shared_1 = require("@footpathrank/shared");
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../../.env') });
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:secret@localhost:27017/footpathranker?authSource=admin';
async function seed() {
    try {
        await mongoose_1.default.connect(MONGODB_URI);
        console.log('Connected to MongoDB');
        // Clear db
        await models_1.UserModel.deleteMany({});
        await models_1.SegmentModel.deleteMany({});
        await models_1.ReportModel.deleteMany({});
        console.log('Cleared existing data');
        // 1. Create Users
        const adminHash = Buffer.from('password').toString('base64');
        const admin = await models_1.UserModel.create({ email: 'admin@demo.com', name: 'Admin', passwordHash: adminHash, role: 'ADMIN' });
        const surveyor = await models_1.UserModel.create({ email: 'surveyor@demo.com', name: 'Surveyor', passwordHash: adminHash, role: 'SURVEYOR' });
        const user = await models_1.UserModel.create({ email: 'user@demo.com', name: 'Citizen User', passwordHash: adminHash, role: 'USER' });
        console.log('Created Demo Users');
        // 2. Create Segments (Kathmandu)
        // Map center ~ 27.7172, 85.3240
        const seg1 = await models_1.SegmentModel.create({
            name: 'Durbar Marg Footpath',
            municipality: 'Kathmandu',
            street: 'Durbar Marg',
            geometry: {
                type: 'LineString',
                coordinates: [
                    [85.3175, 27.7130],
                    [85.3180, 27.7150]
                ]
            },
            createdBy: admin._id
        });
        const seg2 = await models_1.SegmentModel.create({
            name: 'Thamel Narrow Walkway',
            municipality: 'Kathmandu',
            street: 'Thamel Marg',
            geometry: {
                type: 'LineString',
                coordinates: [
                    [85.3090, 27.7145],
                    [85.3110, 27.7160]
                ]
            },
            createdBy: surveyor._id
        });
        // 3. Create Reports
        // Good report for Durbar Marg
        const r1 = await models_1.ReportModel.create({
            segmentId: seg1._id,
            userId: surveyor._id,
            status: 'approved',
            widthScore: 5,
            surfaceScore: 4,
            slopeScore: 5,
            obstructionLevel: 1,
            curbRamp: true,
            tactile: true,
            lightingScore: 4,
            crossingSafetyScore: 4,
            continuityScore: 5,
            encroachment: false,
            cleanlinessScore: 4,
            drainageHazard: 1,
            location: { type: 'Point', coordinates: [85.3175, 27.7130] },
            photos: []
        });
        // Bad report for Thamel
        const r2 = await models_1.ReportModel.create({
            segmentId: seg2._id,
            userId: user._id,
            status: 'approved', // Simulating an approved report
            widthScore: 2,
            surfaceScore: 2,
            slopeScore: 3,
            obstructionLevel: 4,
            curbRamp: false,
            tactile: false,
            lightingScore: 2,
            crossingSafetyScore: 1,
            continuityScore: 2,
            encroachment: true,
            cleanlinessScore: 2,
            drainageHazard: 4,
            location: { type: 'Point', coordinates: [85.3090, 27.7145] },
            photos: []
        });
        console.log('Created Demo Reports');
        // 4. Update Segment Scores manually for seed
        const c1 = (0, shared_1.scoreSegment)([r1]);
        await models_1.SegmentModel.findByIdAndUpdate(seg1._id, {
            score: c1.score,
            subScores: c1.subScores,
            penalties: c1.penalties,
            confidence: c1.confidence,
            'stats.reportCountApproved': 1
        });
        const c2 = (0, shared_1.scoreSegment)([r2]);
        await models_1.SegmentModel.findByIdAndUpdate(seg2._id, {
            score: c2.score,
            subScores: c2.subScores,
            penalties: c2.penalties,
            confidence: c2.confidence,
            'stats.reportCountApproved': 1
        });
        console.log('Updated Segment Scores');
        console.log('✅ Seed Complete!');
        process.exit(0);
    }
    catch (err) {
        console.error('Seed Error:', err);
        process.exit(1);
    }
}
seed();

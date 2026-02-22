import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { UserModel, SegmentModel, ReportModel } from './models';
import { scoreSegment } from '@footpathrank/shared';

dotenv.config({ path: path.join(__dirname, '../../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:secret@localhost:27017/footpathranker?authSource=admin';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear db
    await UserModel.deleteMany({});
    await SegmentModel.deleteMany({});
    await ReportModel.deleteMany({});
    console.log('Cleared existing data');

    // 1. Create Users
    const adminHash = Buffer.from('password').toString('base64');
    const admin = await UserModel.create({ email: 'admin@demo.com', name: 'Admin', passwordHash: adminHash, role: 'ADMIN' });
    const surveyor = await UserModel.create({ email: 'surveyor@demo.com', name: 'Surveyor', passwordHash: adminHash, role: 'SURVEYOR' });
    const user = await UserModel.create({ email: 'user@demo.com', name: 'Citizen User', passwordHash: adminHash, role: 'USER' });

    console.log('Created Demo Users');

    // 2. Create Segments (Kathmandu)
    // Map center ~ 27.7172, 85.3240
    const seg1 = await SegmentModel.create({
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

    const seg2 = await SegmentModel.create({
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
    const r1 = await ReportModel.create({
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
    const r2 = await ReportModel.create({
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
    const c1 = scoreSegment([r1] as any);
    await SegmentModel.findByIdAndUpdate(seg1._id, {
        score: c1.score,
        subScores: c1.subScores,
        penalties: c1.penalties,
        confidence: c1.confidence,
        'stats.reportCountApproved': 1
    });

    const c2 = scoreSegment([r2] as any);
    await SegmentModel.findByIdAndUpdate(seg2._id, {
        score: c2.score,
        subScores: c2.subScores,
        penalties: c2.penalties,
        confidence: c2.confidence,
        'stats.reportCountApproved': 1
    });

    console.log('Updated Segment Scores');
    console.log('✅ Seed Complete!');
    process.exit(0);

  } catch (err) {
    console.error('Seed Error:', err);
    process.exit(1);
  }
}

seed();

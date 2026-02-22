import { Router } from 'express';
import { reportSchema, scoreSegment } from '@footpathrank/shared';
import { ReportModel, SegmentModel } from '../models';
import { requireAuth, requireRole } from '../middlewares/auth';

const router = Router();

// Recompute segment score based on recent approved reports
const recomputeSegmentScore = async (segmentId: string) => {
  const reports = await ReportModel.find({ segmentId, status: 'approved' })
    .sort({ createdAt: -1 })
    .limit(50); // Use last 50 approved reports
    
  const computed = scoreSegment(reports as any);
  
  await SegmentModel.findByIdAndUpdate(segmentId, {
    score: computed.score,
    subScores: computed.subScores,
    penalties: computed.penalties,
    confidence: computed.confidence,
    scoreUpdatedAt: new Date(),
    'stats.reportCountApproved': reports.length
  });
};

// GET /segments/:id/reports
router.get('/segments/:id/reports', async (req, res) => {
  try {
    const reports = await ReportModel.find({ segmentId: req.params.id, status: 'approved' })
      .populate('userId', 'name role')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /segments/:id/reports
router.post('/segments/:id/reports', requireAuth, async (req, res) => {
  try {
    const data = reportSchema.parse(req.body);
    const segmentId = req.params.id;

    // Check if segment exists
    const segment = await SegmentModel.findById(segmentId);
    if (!segment) {
        return res.status(404).json({ error: 'Segment not found' });
    }

    // Auto-approve if Surveyor/Admin, else pending
    const status = ['SURVEYOR', 'ADMIN', 'MUNICIPAL'].includes(req.user!.role) ? 'approved' : 'pending';

    const report = await ReportModel.create({
      ...data,
      segmentId,
      userId: req.user!.id,
      status
    });

    // Update total count
    await SegmentModel.findByIdAndUpdate(segmentId, {
        $inc: { 'stats.reportCountTotal': 1 }
    });

    if (status === 'approved') {
      await recomputeSegmentScore(segmentId);
    }

    res.status(201).json(report);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Admin Queue
router.get('/admin/reports/pending', requireAuth, requireRole(['ADMIN', 'MUNICIPAL']), async (req, res) => {
    try {
        const reports = await ReportModel.find({ status: 'pending' }).populate('segmentId userId');
        res.json(reports);
    } catch(err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Admin Review Report
router.patch('/admin/reports/:id/review', requireAuth, requireRole(['ADMIN', 'MUNICIPAL']), async (req, res) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const report = await ReportModel.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (report && status === 'approved') {
             await recomputeSegmentScore(report.segmentId.toString());
        }
        res.json(report);
    } catch(err: any) {
        res.status(500).json({ error: err.message });
    }
});


export default router;

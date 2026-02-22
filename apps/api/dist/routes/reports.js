"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const shared_1 = require("@footpathrank/shared");
const models_1 = require("../models");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// Recompute segment score based on recent approved reports
const recomputeSegmentScore = async (segmentId) => {
    const reports = await models_1.ReportModel.find({ segmentId, status: 'approved' })
        .sort({ createdAt: -1 })
        .limit(50); // Use last 50 approved reports
    const computed = (0, shared_1.scoreSegment)(reports);
    await models_1.SegmentModel.findByIdAndUpdate(segmentId, {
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
        const reports = await models_1.ReportModel.find({ segmentId: req.params.id, status: 'approved' })
            .populate('userId', 'name role')
            .sort({ createdAt: -1 });
        res.json(reports);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// POST /segments/:id/reports
router.post('/segments/:id/reports', auth_1.requireAuth, async (req, res) => {
    try {
        const data = shared_1.reportSchema.parse(req.body);
        const segmentId = req.params.id;
        // Check if segment exists
        const segment = await models_1.SegmentModel.findById(segmentId);
        if (!segment) {
            return res.status(404).json({ error: 'Segment not found' });
        }
        // Auto-approve if Surveyor/Admin, else pending
        const status = ['SURVEYOR', 'ADMIN', 'MUNICIPAL'].includes(req.user.role) ? 'approved' : 'pending';
        const report = await models_1.ReportModel.create({
            ...data,
            segmentId,
            userId: req.user.id,
            status
        });
        // Update total count
        await models_1.SegmentModel.findByIdAndUpdate(segmentId, {
            $inc: { 'stats.reportCountTotal': 1 }
        });
        if (status === 'approved') {
            await recomputeSegmentScore(segmentId);
        }
        res.status(201).json(report);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// Admin Queue
router.get('/admin/reports/pending', auth_1.requireAuth, (0, auth_1.requireRole)(['ADMIN', 'MUNICIPAL']), async (req, res) => {
    try {
        const reports = await models_1.ReportModel.find({ status: 'pending' }).populate('segmentId userId');
        res.json(reports);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Admin Review Report
router.patch('/admin/reports/:id/review', auth_1.requireAuth, (0, auth_1.requireRole)(['ADMIN', 'MUNICIPAL']), async (req, res) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }
        const report = await models_1.ReportModel.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (report && status === 'approved') {
            await recomputeSegmentScore(report.segmentId.toString());
        }
        res.json(report);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;

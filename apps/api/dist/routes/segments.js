"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const models_1 = require("../models");
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// GET /segments?bbox=lng1,lat1,lng2,lat2
router.get('/', async (req, res) => {
    try {
        const { bbox } = req.query;
        let query = {};
        if (bbox && typeof bbox === 'string') {
            const [lng1, lat1, lng2, lat2] = bbox.split(',').map(Number);
            query.geometry = {
                $geoIntersects: {
                    $geometry: {
                        type: "Polygon",
                        coordinates: [[
                                [lng1, lat1],
                                [lng2, lat1],
                                [lng2, lat2],
                                [lng1, lat2],
                                [lng1, lat1]
                            ]]
                    }
                }
            };
        }
        const segments = await models_1.SegmentModel.find(query).limit(100);
        res.json(segments);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const segment = await models_1.SegmentModel.findById(req.params.id);
        if (!segment)
            return res.status(404).json({ error: 'Not found' });
        res.json(segment);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// POST /segments - Create a new segment
router.post('/', auth_1.requireAuth, async (req, res) => {
    try {
        const segment = await models_1.SegmentModel.create({
            ...req.body,
            createdBy: req.user.id
        });
        res.status(201).json(segment);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
// PATCH /segments/:id - Admin/Surveyor verify segment
router.patch('/:id', auth_1.requireAuth, (0, auth_1.requireRole)(['ADMIN', 'MUNICIPAL', 'SURVEYOR']), async (req, res) => {
    try {
        const updatePayload = { ...req.body };
        if (req.body.verify === true) {
            updatePayload.verifiedBy = req.user.id;
            updatePayload.verifiedAt = new Date();
        }
        const segment = await models_1.SegmentModel.findByIdAndUpdate(req.params.id, updatePayload, { new: true });
        res.json(segment);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
exports.default = router;

import { Router } from 'express';
import { SegmentModel, ReportModel } from '../models';
import { requireAuth, requireRole } from '../middlewares/auth';
import { scoreSegment, Report } from '@footpathrank/shared';

const router = Router();

// GET /segments?bbox=lng1,lat1,lng2,lat2
router.get('/', async (req, res) => {
  try {
    const { bbox } = req.query;
    let query: any = {};
    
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

    const segments = await SegmentModel.find(query).limit(100);
    res.json(segments);
  } catch(err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const segment = await SegmentModel.findById(req.params.id);
    if (!segment) return res.status(404).json({ error: 'Not found' });
    res.json(segment);
  } catch(err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /segments - Create a new segment
router.post('/', requireAuth, async (req, res) => {
  try {
    const segment = await SegmentModel.create({
      ...req.body,
      createdBy: req.user!.id
    });
    res.status(201).json(segment);
  } catch(err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /segments/:id - Admin/Surveyor verify segment
router.patch('/:id', requireAuth, requireRole(['ADMIN', 'MUNICIPAL', 'SURVEYOR']), async (req, res) => {
  try {
    const updatePayload = { ...req.body };
    if (req.body.verify === true) {
      updatePayload.verifiedBy = req.user!.id;
      updatePayload.verifiedAt = new Date();
    }
    const segment = await SegmentModel.findByIdAndUpdate(req.params.id, updatePayload, { new: true });
    res.json(segment);
  } catch(err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;

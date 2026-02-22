import { z } from 'zod';

export const reportSchema = z.object({
  // Accessibility
  widthScore: z.number().min(0).max(5),
  surfaceScore: z.number().min(0).max(5),
  slopeScore: z.number().min(0).max(5),
  obstructionLevel: z.number().min(0).max(5),
  curbRamp: z.boolean(),
  tactile: z.boolean(),
  
  // Safety
  lightingScore: z.number().min(0).max(5),
  crossingSafetyScore: z.number().min(0).max(5),
  
  // Continuity
  continuityScore: z.number().min(0).max(5),
  encroachment: z.boolean(),
  
  // Cleanliness
  cleanlinessScore: z.number().min(0).max(5),
  drainageHazard: z.number().min(0).max(5),
  
  notes: z.string().optional(),
  landmarkText: z.string().optional(),
  photos: z.array(z.object({ url: z.string(), caption: z.string().optional() })).max(5),
  
  location: z.object({
    type: z.literal('Point'),
    coordinates: z.tuple([z.number(), z.number()]) // [lng, lat]
  }),
  segmentId: z.string() // Optional if creating a new segment, required if attaching
});

export type ReportInput = z.infer<typeof reportSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const registerSchema = loginSchema.extend({
  name: z.string().min(2),
  phone: z.string().optional()
});

export type Role = 'USER' | 'SURVEYOR' | 'ADMIN' | 'MUNICIPAL';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  phone?: string;
  createdAt: Date;
}

export type ReportStatus = 'pending' | 'approved' | 'rejected';

export interface Report {
  id: string;
  segmentId: string;
  userId: string;
  status: ReportStatus;
  
  // Accessibility (0-5)
  widthScore: number;
  surfaceScore: number;
  slopeScore: number;
  obstructionLevel: number;
  curbRamp: boolean;
  tactile: boolean;
  
  // Safety (0-5)
  lightingScore: number;
  crossingSafetyScore: number;
  
  // Continuity (0-5)
  continuityScore: number;
  encroachment: boolean;
  
  // Cleanliness (0-5)
  cleanlinessScore: number;
  drainageHazard: number;
  
  notes?: string;
  landmarkText?: string;
  photos: Array<{ url: string; caption?: string }>;
  
  // [lng, lat]
  location: { type: 'Point'; coordinates: [number, number] };
  createdAt: Date;
  updatedAt: Date;
}

export interface Segment {
  id: string;
  name?: string;
  municipality?: string;
  ward?: string;
  street?: string;
  
  // LineString geometry
  geometry: { type: 'LineString'; coordinates: Array<[number, number]> };
  lengthMeters: number;
  
  // Computed scores (0-100)
  score: number;
  subScores: {
    accessibility: number;
    safety: number;
    continuity: number;
    cleanliness: number;
  };
  penalties: number;
  confidence: number;
  scoreUpdatedAt: Date;
  
  stats: {
    reportCountApproved: number;
    reportCountTotal: number;
  };
  
  createdBy: string;
  verifiedBy?: string;
  verifiedAt?: Date;
}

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
    widthScore: number;
    surfaceScore: number;
    slopeScore: number;
    obstructionLevel: number;
    curbRamp: boolean;
    tactile: boolean;
    lightingScore: number;
    crossingSafetyScore: number;
    continuityScore: number;
    encroachment: boolean;
    cleanlinessScore: number;
    drainageHazard: number;
    notes?: string;
    landmarkText?: string;
    photos: Array<{
        url: string;
        caption?: string;
    }>;
    location: {
        type: 'Point';
        coordinates: [number, number];
    };
    createdAt: Date;
    updatedAt: Date;
}
export interface Segment {
    id: string;
    name?: string;
    municipality?: string;
    ward?: string;
    street?: string;
    geometry: {
        type: 'LineString';
        coordinates: Array<[number, number]>;
    };
    lengthMeters: number;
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

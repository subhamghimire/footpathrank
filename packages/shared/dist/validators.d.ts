import { z } from 'zod';
export declare const reportSchema: z.ZodObject<{
    widthScore: z.ZodNumber;
    surfaceScore: z.ZodNumber;
    slopeScore: z.ZodNumber;
    obstructionLevel: z.ZodNumber;
    curbRamp: z.ZodBoolean;
    tactile: z.ZodBoolean;
    lightingScore: z.ZodNumber;
    crossingSafetyScore: z.ZodNumber;
    continuityScore: z.ZodNumber;
    encroachment: z.ZodBoolean;
    cleanlinessScore: z.ZodNumber;
    drainageHazard: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
    landmarkText: z.ZodOptional<z.ZodString>;
    photos: z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        caption: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        caption?: string | undefined;
    }, {
        url: string;
        caption?: string | undefined;
    }>, "many">;
    location: z.ZodObject<{
        type: z.ZodLiteral<"Point">;
        coordinates: z.ZodTuple<[z.ZodNumber, z.ZodNumber], null>;
    }, "strip", z.ZodTypeAny, {
        type: "Point";
        coordinates: [number, number];
    }, {
        type: "Point";
        coordinates: [number, number];
    }>;
    segmentId: z.ZodString;
}, "strip", z.ZodTypeAny, {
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
    photos: {
        url: string;
        caption?: string | undefined;
    }[];
    location: {
        type: "Point";
        coordinates: [number, number];
    };
    segmentId: string;
    notes?: string | undefined;
    landmarkText?: string | undefined;
}, {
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
    photos: {
        url: string;
        caption?: string | undefined;
    }[];
    location: {
        type: "Point";
        coordinates: [number, number];
    };
    segmentId: string;
    notes?: string | undefined;
    landmarkText?: string | undefined;
}>;
export type ReportInput = z.infer<typeof reportSchema>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
} & {
    name: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
    name: string;
    phone?: string | undefined;
}, {
    email: string;
    password: string;
    name: string;
    phone?: string | undefined;
}>;

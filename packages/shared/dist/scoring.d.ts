import { Report } from './types';
interface ScoreResult {
    score: number;
    subScores: {
        accessibility: number;
        safety: number;
        continuity: number;
        cleanliness: number;
    };
    penalties: number;
    confidence: number;
}
export declare function scoreSegment(reports: Report[]): ScoreResult;
export {};

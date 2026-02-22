// Weights
const W_ACC = 0.35;
const W_SAF = 0.30;
const W_CON = 0.25;
const W_CLN = 0.10;
function normalize(val, max = 5) {
    return (val / max) * 100;
}
export function scoreSegment(reports) {
    if (!reports || reports.length === 0) {
        return {
            score: 0,
            subScores: { accessibility: 0, safety: 0, continuity: 0, cleanliness: 0 },
            penalties: 0,
            confidence: 0
        };
    }
    // Averages across all passed reports
    let t_acc = 0, t_saf = 0, t_con = 0, t_cln = 0;
    let hasCurbRampPenalty = false;
    let hasEncroachment = false;
    let heavyObstruction = false;
    let severeDrainage = false;
    let mostRecentTimestamp = 0;
    for (const r of reports) {
        // Accessibility subscore (width, surface, slope)
        const acc = normalize((r.widthScore + r.surfaceScore + r.slopeScore) / 3);
        t_acc += acc;
        // Safety
        const saf = normalize((r.lightingScore + r.crossingSafetyScore) / 2);
        t_saf += saf;
        // Continuity
        const con = normalize(r.continuityScore);
        t_con += con;
        // Cleanliness
        const cln = normalize(r.cleanlinessScore);
        t_cln += cln;
        // Penalties tracking
        if (!r.curbRamp)
            hasCurbRampPenalty = true;
        if (r.encroachment)
            hasEncroachment = true;
        if (r.obstructionLevel >= 4)
            heavyObstruction = true;
        if (r.drainageHazard >= 4)
            severeDrainage = true;
        // Recency
        if (r.createdAt.getTime() > mostRecentTimestamp) {
            mostRecentTimestamp = r.createdAt.getTime();
        }
    }
    const n = reports.length;
    const subScores = {
        accessibility: t_acc / n,
        safety: t_saf / n,
        continuity: t_con / n,
        cleanliness: t_cln / n,
    };
    // Base score 0-100
    let baseScore = (subScores.accessibility * W_ACC) +
        (subScores.safety * W_SAF) +
        (subScores.continuity * W_CON) +
        (subScores.cleanliness * W_CLN);
    // Penalties
    let penalties = 0;
    if (heavyObstruction)
        penalties += 10;
    if (hasEncroachment)
        penalties += 15;
    if (hasCurbRampPenalty)
        penalties += 8;
    if (severeDrainage)
        penalties += 8;
    const finalScore = Math.max(0, Math.min(100, baseScore - penalties));
    // Compute confidence (based on n and recency)
    // confidence = min(1, log(1+n)/log(1+10)) * recencyFactor
    const logTerm = Math.log(1 + n) / Math.log(11);
    const now = Date.now();
    const daysSince = (now - mostRecentTimestamp) / (1000 * 60 * 60 * 24);
    let recencyFactor = 1;
    if (daysSince > 180) {
        recencyFactor = Math.max(0.5, 1 - (daysSince - 180) * 0.005);
    }
    const confidence = Math.min(1, logTerm) * recencyFactor;
    return {
        score: Math.round(finalScore),
        subScores: {
            accessibility: Math.round(subScores.accessibility),
            safety: Math.round(subScores.safety),
            continuity: Math.round(subScores.continuity),
            cleanliness: Math.round(subScores.cleanliness)
        },
        penalties,
        confidence: Number(confidence.toFixed(2))
    };
}

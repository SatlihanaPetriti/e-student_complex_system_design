// Exponential backoff me jitter: pritje me e gjate pas cdo deshtimi,
// me nje pjese te rastesishme qe konsumatoret te mos riprovojne te gjithe njekohesisht.
export const backoffMs = (
    attempt: number,
    random: () => number = Math.random,
    baseMs = 1000,
    capMs = 60_000,
): number => {
    const exponential = Math.min(capMs, baseMs * 2 ** attempt);
    return Math.round(exponential * (0.5 + random() * 0.5));
};

import { backoffMs } from './backoff.js';

describe('backoffMs', () => {
    it('grows exponentially and stays between 50% and 100% of the step', () => {
        expect(backoffMs(1, () => 0)).toBe(1000);
        expect(backoffMs(1, () => 1)).toBe(2000);
        expect(backoffMs(3, () => 1)).toBe(8000);
    });

    it('never goes above the cap', () => {
        expect(backoffMs(20, () => 1)).toBe(60_000);
    });
});

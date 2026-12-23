import { RequestStatus } from './Entity/document-request.entity.js';
import { FINAL_STATES, nextStatus, RequestAction, TRANSITIONS } from './request-state-machine.js';

describe('request state machine', () => {
    it('follows the allowed transitions', () => {
        expect(nextStatus(RequestStatus.SUBMITTED, RequestAction.CHECK_PASSED)).toBe(RequestStatus.IN_PREPARATION);
        expect(nextStatus(RequestStatus.SUBMITTED, RequestAction.CHECK_TIMED_OUT)).toBe(RequestStatus.IN_PREPARATION);
        expect(nextStatus(RequestStatus.SUBMITTED, RequestAction.HAS_DEBTS)).toBe(RequestStatus.REJECTED);
        expect(nextStatus(RequestStatus.IN_PREPARATION, RequestAction.APPROVE)).toBe(RequestStatus.READY);
        expect(nextStatus(RequestStatus.IN_PREPARATION, RequestAction.REJECT)).toBe(RequestStatus.REJECTED);
    });

    it('refuses forbidden transitions', () => {
        expect(nextStatus(RequestStatus.SUBMITTED, RequestAction.APPROVE)).toBeNull();
        expect(nextStatus(RequestStatus.READY, RequestAction.REJECT)).toBeNull();
        expect(nextStatus(RequestStatus.REJECTED, RequestAction.APPROVE)).toBeNull();
    });

    it('has no transitions out of the final states (READY, REJECTED)', () => {
        for (const state of FINAL_STATES) {
            expect(Object.keys(TRANSITIONS[state])).toHaveLength(0);
        }
    });

    // Liveness: nga cdo gjendje mund te arrihet nje gjendje perfundimtare.
    it('can reach a final state from every state', () => {
        const canFinish = (state: RequestStatus, seen = new Set<RequestStatus>()): boolean => {
            if (FINAL_STATES.has(state)) return true;
            if (seen.has(state)) return false;
            seen.add(state);
            return Object.values(TRANSITIONS[state]).some((next) => canFinish(next as RequestStatus, seen));
        };
        for (const state of Object.values(RequestStatus)) {
            expect(canFinish(state)).toBe(true);
        }
    });
});

import { RequestStatus } from './Entity/document-request.entity.js';

// Automati i kerkeses (Leksioni 3): M = (Q, Σ, δ, q0, F)
//   Q  = {SUBMITTED, IN_PREPARATION, READY, REJECTED}
//   Σ  = veprimet me poshte
//   q0 = SUBMITTED
//   F  = {READY, REJECTED}
export enum RequestAction {
    CHECK_PASSED = 'check_passed',
    CHECK_TIMED_OUT = 'check_timed_out',
    HAS_DEBTS = 'has_debts',
    APPROVE = 'approve',
    REJECT = 'reject',
}

// δ: tabela e tranzicioneve. Cdo kombinim qe s'eshte ketu eshte i ndaluar.
export const TRANSITIONS: Record<RequestStatus, Partial<Record<RequestAction, RequestStatus>>> = {
    [RequestStatus.SUBMITTED]: {
        [RequestAction.CHECK_PASSED]: RequestStatus.IN_PREPARATION,
        [RequestAction.CHECK_TIMED_OUT]: RequestStatus.IN_PREPARATION,
        [RequestAction.HAS_DEBTS]: RequestStatus.REJECTED,
    },
    [RequestStatus.IN_PREPARATION]: {
        [RequestAction.APPROVE]: RequestStatus.READY,
        [RequestAction.REJECT]: RequestStatus.REJECTED,
    },
    [RequestStatus.READY]: {},
    [RequestStatus.REJECTED]: {},
};

export const FINAL_STATES: ReadonlySet<RequestStatus> = new Set([RequestStatus.READY, RequestStatus.REJECTED]);

export const nextStatus = (current: RequestStatus, action: RequestAction): RequestStatus | null =>
    TRANSITIONS[current][action] ?? null;

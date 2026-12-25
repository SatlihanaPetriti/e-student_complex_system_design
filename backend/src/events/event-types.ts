import { DocumentType } from '../requests/Entity/document-request.entity.js';

// Kontratat e eventeve: fakte qe kane ndodhur tashme.
// Cdo event ka event_id unik (UUID); me te konsumatoret heqin dyfishimet.
export enum EventType {
    REQUEST_SUBMITTED = 'RequestSubmitted',
    REQUEST_APPROVED = 'RequestApproved',
    REQUEST_REJECTED = 'RequestRejected',
    DOCUMENT_ISSUED = 'DocumentIssued',
}

export interface StudentInfo {
    student_id: number;
    student_name: string;
    student_email: string;
}

export interface RequestSubmittedPayload extends StudentInfo {
    request_id: string;
    document_type: DocumentType;
}

export interface RequestApprovedPayload extends StudentInfo {
    request_id: string;
    document_type: DocumentType;
    version: number;
}

export interface RequestRejectedPayload extends StudentInfo {
    request_id: string;
    document_type: DocumentType;
    reason: string;
    version: number;
}

export interface DocumentIssuedPayload extends StudentInfo {
    document_id: number;
    request_id: string;
    document_type: DocumentType;
    code: string;
}

export interface EventPayloads {
    [EventType.REQUEST_SUBMITTED]: RequestSubmittedPayload;
    [EventType.REQUEST_APPROVED]: RequestApprovedPayload;
    [EventType.REQUEST_REJECTED]: RequestRejectedPayload;
    [EventType.DOCUMENT_ISSUED]: DocumentIssuedPayload;
}

export interface DomainEvent<T extends EventType = EventType> {
    event_id: string;
    type: T;
    payload: EventPayloads[T];
}

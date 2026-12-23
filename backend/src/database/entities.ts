import { IssuedDocumentEntity } from '../documents/Entity/issued-document.entity.js';
import { OutboxEntity } from '../events/Entity/outbox.entity.js';
import { ProcessedEventEntity } from '../events/Entity/processed-event.entity.js';
import { StudentObligationEntity } from '../finance/Entity/student-obligation.entity.js';
import { DocumentRequestEntity } from '../requests/Entity/document-request.entity.js';
import { UserEntity } from '../users/Entity/user.entity.js';

export const ENTITIES = [
    UserEntity,
    StudentObligationEntity,
    DocumentRequestEntity,
    IssuedDocumentEntity,
    OutboxEntity,
    ProcessedEventEntity,
];

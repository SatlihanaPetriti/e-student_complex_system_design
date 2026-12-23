import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { DocumentType } from '../../requests/Entity/document-request.entity.js';

// Tabela e modulit Documents. Te dhenat e studentit vijne me eventin,
// keshtu qe moduli nuk lexon tabelat e moduleve te tjere.
@Entity('issued_documents')
export class IssuedDocumentEntity {
    @PrimaryGeneratedColumn()
    id: number;

    // Nje dokument per kerkese, edhe nese eventi vjen dy here.
    @Column({ type: 'varchar', length: 36, unique: true })
    request_id: string;

    // Emertimi (Leksioni 2): kodi unik eshte emri i dokumentit.
    @Column({ type: 'varchar', length: 20, unique: true })
    code: string;

    @Column({ type: 'int' })
    student_id: number;

    @Column({ type: 'varchar', length: 170 })
    student_name: string;

    @Column({ type: 'varchar', length: 40 })
    document_type: DocumentType;

    @CreateDateColumn()
    issued_at: Date;
}

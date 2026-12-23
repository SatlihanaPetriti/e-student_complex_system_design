import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import { DocumentType } from '../requests/Entity/document-request.entity.js';
import { IssuedDocumentEntity } from './Entity/issued-document.entity.js';

const TITLES: Record<DocumentType, string> = {
    [DocumentType.STUDENT_CERTIFICATE]: 'Vertetim Studenti',
    [DocumentType.TRANSCRIPT]: 'Liste Notash',
};

const BODIES: Record<DocumentType, (name: string) => string> = {
    [DocumentType.STUDENT_CERTIFICATE]: (name) =>
        `Vertetohet se ${name} eshte student/e aktiv/e ne kete universitet per vitin akademik ne vazhdim.`,
    [DocumentType.TRANSCRIPT]: (name) => `Ky dokument permban listen zyrtare te notave te studentit/es ${name}.`,
};

@Injectable()
export class PdfService {
    constructor(private readonly configService: ConfigService) {}

    public verifyUrl(code: string): string {
        const base = this.configService.get<string>('PUBLIC_VERIFY_URL') ?? 'http://localhost:5173/verify';
        return `${base.replace(/\/$/, '')}/${code}`;
    }

    public async render(document: IssuedDocumentEntity): Promise<Buffer> {
        const url = this.verifyUrl(document.code);
        const qr = await QRCode.toBuffer(url, { margin: 1, width: 160 });
        const universityName = this.configService.get<string>('UNIVERSITY_NAME') ?? 'Universiteti';

        return new Promise<Buffer>((resolve, reject) => {
            const pdf = new PDFDocument({ size: 'A4', margin: 60 });
            const chunks: Buffer[] = [];
            pdf.on('data', (chunk: Buffer) => chunks.push(chunk));
            pdf.on('end', () => resolve(Buffer.concat(chunks)));
            pdf.on('error', reject);

            pdf.fontSize(18).text(universityName, { align: 'center' });
            pdf.moveDown(2);
            pdf.fontSize(22).text(TITLES[document.document_type], { align: 'center' });
            pdf.moveDown(2);
            pdf.fontSize(12).text(BODIES[document.document_type](document.student_name), { align: 'left' });
            pdf.moveDown();
            pdf.text(`Data e leshimit: ${document.issued_at.toLocaleDateString('sq-AL')}`);
            pdf.text(`Kodi i dokumentit: ${document.code}`);
            pdf.moveDown(2);
            pdf.image(qr, { width: 120 });
            pdf.moveDown(0.5);
            pdf.fontSize(9).text(`Verifikoni dokumentin: ${url}`);
            pdf.end();
        });
    }
}

import { randomInt } from 'node:crypto';

// Pa 0/O dhe 1/I, qe kodi te lexohet pa gabim.
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// P.sh. UNI-2026-4F8K2Q
export const generateDocumentCode = (date: Date = new Date()): string => {
    let suffix = '';
    for (let i = 0; i < 6; i++) suffix += ALPHABET[randomInt(ALPHABET.length)];
    return `UNI-${date.getFullYear()}-${suffix}`;
};

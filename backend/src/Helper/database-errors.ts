import { QueryFailedError } from 'typeorm';

// True kur databaza refuzon nje rresht te dyfishte (UNIQUE / PRIMARY KEY).
// MySQL: ER_DUP_ENTRY. SQLite (testet): SQLITE_CONSTRAINT_*.
export const isUniqueViolation = (error: unknown): boolean => {
    if (!(error instanceof QueryFailedError)) return false;
    const driverError = (error as QueryFailedError & { driverError?: { code?: string } }).driverError;
    const code = driverError?.code ?? '';
    return code === 'ER_DUP_ENTRY' || code.startsWith('SQLITE_CONSTRAINT');
};

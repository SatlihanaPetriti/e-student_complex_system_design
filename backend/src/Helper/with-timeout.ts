export const TIMEOUT = Symbol('timeout');

// Klient-sherbim (Leksioni 1): klienti nuk pret pafund.
// Kthen rezultatin e premtimit, ose TIMEOUT nese kalon afati.
export const withTimeout = async <T>(promise: Promise<T>, ms: number): Promise<T | typeof TIMEOUT> => {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<typeof TIMEOUT>((resolve) => {
        timer = setTimeout(() => resolve(TIMEOUT), ms);
    });
    try {
        return await Promise.race([promise, timeout]);
    } finally {
        clearTimeout(timer);
    }
};

// Nxjerr mesazhin e gabimit nga pergjigja e backend-it (NestJS).
// ValidationPipe kthen nje liste mesazhesh; gabimet e tjera nje tekst.
export const getErrorMessage = (error) => {
    if (error?.code === "ECONNABORTED") return "Serveri nuk u pergjigj ne kohe. Provo perseri.";
    if (error?.code === "ERR_NETWORK") return "Nuk u lidh dot me serverin.";
    const message = error?.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    return message ?? error?.message ?? "Ndodhi nje gabim";
};

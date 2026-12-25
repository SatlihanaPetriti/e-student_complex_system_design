// Nxjerr mesazhin e gabimit nga pergjigja e backend-it (NestJS).
// ValidationPipe kthen nje liste mesazhesh; gabimet e tjera nje tekst.
export const getErrorMessage = (error) => {
    const message = error?.response?.data?.message;
    if (Array.isArray(message)) return message.join(", ");
    return message ?? error?.message ?? "Ndodhi nje gabim";
};

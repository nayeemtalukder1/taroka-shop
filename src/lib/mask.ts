/** Demo viewers see the shape of customer details, never the details. */
export const maskPhone = (s: string) => `${s.slice(0, 3)}******${s.slice(-2)}`;
export const maskText = (s: string | null) => (s ? `${s.slice(0, 1)}•••••` : "");

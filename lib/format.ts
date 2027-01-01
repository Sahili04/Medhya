const zone = "Asia/Kolkata";
export const day = (d: Date | string = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(new Date(d));
export const daysAgo = (n: number) => day(new Date(Date.now() - n * 864e5));
export const when = (d: string) => new Intl.DateTimeFormat("en-IN", { timeZone: zone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(d));
export const minutes = (seconds: number) => `${Math.round(seconds / 60)} min`;
export const average = (n: number[]) => (n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length) : 0);
export const LEVELS = ["", "First exposure", "Recognition", "Guided practice", "Fill-in recall", "Independent recall", "Recitation", "Mastered", "Revision due"];
export const xpLevel = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1;
export const weekdayLetter = (d: string) => new Intl.DateTimeFormat("en-IN", { weekday: "narrow", timeZone: "UTC" }).format(new Date(d));

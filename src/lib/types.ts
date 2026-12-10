export interface Code { id: string; label?: string; image: Blob }
export interface Ticket {
  id: string; title: string;
  provider: string; // the name; presets are matched case-insensitively (src/lib/providers.ts)
  providerIcon?: string; providerColor?: string; // custom provider only: icon key, swatch key
  startDate: string; endDate?: string; time?: string; // YYYY-MM-DD, HH:MM
  link?: string; note?: string; codes: Code[]; createdAt: number;
}

export interface Code { id: string; label?: string; image: Blob }
export interface Ticket {
  id: string; title: string; provider: string;
  startDate: string; endDate?: string; time?: string; // YYYY-MM-DD, HH:MM
  link?: string; note?: string; codes: Code[]; createdAt: number;
}

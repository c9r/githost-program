export interface Order { id: number; customer: string; cents: number; placed: string }

export const orders: Order[] = [
  { id: 1, customer: "harbor", cents: 12950, placed: "2026-06-03" },
  { id: 2, customer: "harbor", cents: 4000, placed: "2026-06-24" },
  { id: 3, customer: "harbor", cents: 7525, placed: "2026-06-27" },
  { id: 4, customer: "finch", cents: 2100, placed: "2026-06-30" },
  { id: 5, customer: "finch", cents: 9900, placed: "2026-07-11" },
  { id: 6, customer: "harbor", cents: 3300, placed: "2026-07-26" },
];

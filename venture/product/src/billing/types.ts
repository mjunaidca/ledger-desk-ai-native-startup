// Step 37: the shapes of billing, with no imports, so the billing page can use them without the rest of the Worker.
export interface Terms {
  price: string;
  /** A bigger client month's own price, from `from` bank and card transactions on. Null: one price for every size. */
  bigger: { from: number; price: string } | null;
  included: number;
  extra: string;
  currency: string;
}
export type SentKind = "customer" | "price" | "item" | "invoice" | "credit";
export type InvoiceStatus = "draft" | "open" | "paid" | "void" | "uncollectible";
export interface Plan extends Terms { email: string; acceptedAt: string }
export interface Charge {
  id: string; clientId: string; month: string; billMonth: string; signedAt: string;
  transactions: number | null; free: "first_month" | null; amount: string;
  dispute: "open" | "upheld" | "refused" | null; credited: boolean;
  /** What we told the firm when the dispute was decided. */
  answer: string | null;
}
export interface Bill { id: string; billMonth: string; status: InvoiceStatus; total: string; remaining: string; dueAt: string | null; payUrl: string | null }
export type DisputeAnswer = "raised" | "already" | "too_late" | "no_charge";

// Assumed by Claude: None.

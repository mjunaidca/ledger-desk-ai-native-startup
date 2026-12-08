// MADE-UP books for "Example Air", a made-up 9-person HVAC firm in Florida.
// No real firm, vendor, person or customer. Amounts are whole cents.
// Step 16 test data only: the worker reads it through get_spend, never directly.

export const CATEGORIES = [
  "parts_materials",
  "fuel",
  "tools_equipment",
  "subcontractors",
  "office",
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface ExpenseLine {
  date: string; // YYYY-MM-DD
  vendor: string; // made up
  category: Category;
  amount_cents: number; // a negative amount is a return or credit
}

export const BOOKS_AS_OF = "2026-12-07";

export const SAMPLE_BOOKS: readonly ExpenseLine[] = [
  // October 2026
  { date: "2026-10-03", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 152_340 },
  { date: "2026-10-08", vendor: "Sunbelt Parts Co (made up)", category: "parts_materials", amount_cents: 38_910 },
  { date: "2026-10-14", vendor: "Gulf Copper & Line Set (made up)", category: "parts_materials", amount_cents: 61_200 },
  { date: "2026-10-21", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 204_775 },
  { date: "2026-10-31", vendor: "Bay Filters Wholesale (made up)", category: "parts_materials", amount_cents: 9_480 }, // last day of October: not November
  { date: "2026-10-05", vendor: "Fuel card (made up)", category: "fuel", amount_cents: 48_212 },
  { date: "2026-10-19", vendor: "Fuel card (made up)", category: "fuel", amount_cents: 51_067 },
  { date: "2026-10-12", vendor: "Tool Depot (made up)", category: "tools_equipment", amount_cents: 32_999 },
  { date: "2026-10-26", vendor: "Duct Pro Subcontracting (made up)", category: "subcontractors", amount_cents: 275_000 },
  { date: "2026-10-30", vendor: "Office supplies (made up)", category: "office", amount_cents: 7_421 },

  // November 2026: parts and materials (13 lines, one of them a return credit)
  { date: "2026-11-02", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 184_217 },
  { date: "2026-11-04", vendor: "Sunbelt Parts Co (made up)", category: "parts_materials", amount_cents: 42_650 },
  { date: "2026-11-06", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 96_833 },
  { date: "2026-11-09", vendor: "Gulf Copper & Line Set (made up)", category: "parts_materials", amount_cents: 31_275 },
  { date: "2026-11-11", vendor: "Sunbelt Parts Co (made up)", category: "parts_materials", amount_cents: 12_999 },
  { date: "2026-11-13", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 228_450 },
  { date: "2026-11-16", vendor: "Bay Filters Wholesale (made up)", category: "parts_materials", amount_cents: 8_740 },
  { date: "2026-11-17", vendor: "Coastal HVAC Supply return credit (made up)", category: "parts_materials", amount_cents: -15_000 },
  { date: "2026-11-18", vendor: "Gulf Copper & Line Set (made up)", category: "parts_materials", amount_cents: 54_320 },
  { date: "2026-11-20", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 71_105 },
  { date: "2026-11-23", vendor: "Sunbelt Parts Co (made up)", category: "parts_materials", amount_cents: 19_388 },
  { date: "2026-11-25", vendor: "Bay Filters Wholesale (made up)", category: "parts_materials", amount_cents: 6_215 },
  { date: "2026-11-30", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 113_460 },

  // November 2026: other categories
  { date: "2026-11-05", vendor: "Fuel card (made up)", category: "fuel", amount_cents: 49_880 },
  { date: "2026-11-19", vendor: "Fuel card (made up)", category: "fuel", amount_cents: 46_315 },
  { date: "2026-11-10", vendor: "Tool Depot (made up)", category: "tools_equipment", amount_cents: 18_450 },
  { date: "2026-11-24", vendor: "Duct Pro Subcontracting (made up)", category: "subcontractors", amount_cents: 310_000 },
  { date: "2026-11-27", vendor: "Office supplies (made up)", category: "office", amount_cents: 5_960 },

  // December 2026 (first day): not November
  { date: "2026-12-01", vendor: "Coastal HVAC Supply (made up)", category: "parts_materials", amount_cents: 77_777 },
];
